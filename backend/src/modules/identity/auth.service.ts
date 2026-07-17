import { BadRequestException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { MoreThan, Repository } from 'typeorm';
import { RoleCode } from '../../common/enums/role.enum';
import { AuditService } from '../audit/audit.service';
import { AuthTokensDto, RequestOtpDto, VerifyOtpDto } from './dto';
import { OtpSession, Panchayat, Role, User, UserRole } from './entities';

/**
 * OTP + JWT authentication (plan section 3: "Mobile OTP plus JWT access
 * tokens"). SMS dispatch is stubbed - wire in the SMS provider from
 * plan section 7 before go-live; in non-production environments the OTP is
 * returned in the response so the app team can test without an SMS budget.
 */
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(OtpSession) private readonly otpSessions: Repository<OtpSession>,
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(UserRole) private readonly userRoles: Repository<UserRole>,
    @InjectRepository(Role) private readonly roles: Repository<Role>,
    @InjectRepository(Panchayat) private readonly panchayats: Repository<Panchayat>,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly auditService: AuditService,
  ) {}

  async requestOtp(dto: RequestOtpDto): Promise<{ sent: true; devOtp?: string }> {
    const panchayat = await this.panchayats.findOne({ where: { code: dto.panchayatCode } });
    if (!panchayat) {
      throw new BadRequestException('Unknown panchayat code');
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const otpHash = await bcrypt.hash(otp, 10);
    const ttlSeconds = this.config.get<number>('auth.otpTtlSeconds')!;

    await this.otpSessions.save(
      this.otpSessions.create({
        phone: dto.phone,
        otpHash,
        expiresAt: new Date(Date.now() + ttlSeconds * 1000),
      }),
    );

    this.logger.log(`OTP issued for ${dto.phone} (panchayat ${dto.panchayatCode})`);

    const isProd = this.config.get<string>('env') === 'production';
    return isProd ? { sent: true } : { sent: true, devOtp: otp };
  }

  async verifyOtp(dto: VerifyOtpDto): Promise<AuthTokensDto> {
    const panchayat = await this.panchayats.findOne({ where: { code: dto.panchayatCode } });
    if (!panchayat) {
      throw new BadRequestException('Unknown panchayat code');
    }

    const session = await this.otpSessions.findOne({
      where: { phone: dto.phone, expiresAt: MoreThan(new Date()) },
      order: { createdAt: 'DESC' },
    });
    if (!session || session.consumedAt) {
      throw new UnauthorizedException('OTP expired or not requested');
    }

    const maxAttempts = this.config.get<number>('auth.otpMaxAttempts')!;
    if (session.attempts >= maxAttempts) {
      throw new UnauthorizedException('Too many attempts, request a new OTP');
    }

    const matches = await bcrypt.compare(dto.otp, session.otpHash);
    if (!matches) {
      session.attempts += 1;
      await this.otpSessions.save(session);
      throw new UnauthorizedException('Incorrect OTP');
    }

    session.consumedAt = new Date();
    await this.otpSessions.save(session);

    let user = await this.users.findOne({
      where: { phone: dto.phone, panchayatId: panchayat.id },
      relations: ['userRoles', 'userRoles.role'],
    });

    if (!user) {
      user = await this.users.save(
        this.users.create({ phone: dto.phone, panchayatId: panchayat.id, language: 'ta' }),
      );
      const citizenRole = await this.roles.findOne({ where: { code: RoleCode.CITIZEN } });
      if (citizenRole) {
        await this.userRoles.save(
          this.userRoles.create({
            userId: user.id,
            roleId: citizenRole.id,
            panchayatId: panchayat.id,
          }),
        );
      }
      user.userRoles = [];
    }

    user.lastLoginAt = new Date();
    await this.users.save(user);

    const roleAssignments = await this.userRoles.find({
      where: { userId: user.id },
      relations: ['role'],
    });
    const roleCodes = roleAssignments.map((assignment) => assignment.role.code);

    await this.auditService.record({
      panchayatId: panchayat.id,
      actorId: user.id,
      action: 'AUTH_LOGIN',
      entityType: 'User',
      entityId: user.id,
    });

    const accessTokenTtl = this.config.get<string>('auth.accessTokenTtl')!;
    const accessToken = await this.jwtService.signAsync(
      { sub: user.id, panchayatId: panchayat.id, phone: user.phone, roles: roleCodes },
      { expiresIn: accessTokenTtl },
    );

    return { accessToken, tokenType: 'Bearer', expiresIn: accessTokenTtl };
  }
}
