import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany, Unique } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { RoleCode } from '../../common/enums/role.enum';

@Entity('panchayats')
export class Panchayat {
  @Column('uuid', { primary: true, default: () => 'gen_random_uuid()' })
  id: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 64, unique: true })
  code: string;

  @Column({ type: 'varchar', length: 128 })
  district: string;

  @Column({ type: 'varchar', length: 128 })
  state: string;

  @Column({ type: 'varchar', length: 32, default: 'active' })
  status: string;

  @Column({ name: 'created_at', type: 'timestamptz', default: () => 'now()' })
  createdAt: Date;

  @OneToMany(() => Ward, (ward) => ward.panchayat)
  wards: Ward[];
}

@Entity('wards')
export class Ward extends BaseEntity {
  @Column({ type: 'varchar', length: 128 })
  name: string;

  @Column({ name: 'ward_number', type: 'int' })
  wardNumber: number;

  // Reuses BaseEntity's panchayat_id (tenant column) rather than letting
  // TypeORM create its own shadow join column.
  @ManyToOne(() => Panchayat, (panchayat) => panchayat.wards)
  @JoinColumn({ name: 'panchayat_id' })
  panchayat: Panchayat;
}

@Entity('tenant_settings')
@Unique(['panchayatId', 'key'])
export class TenantSetting extends BaseEntity {
  @Column({ type: 'varchar', length: 128 })
  key: string;

  @Column({ type: 'jsonb' })
  value: Record<string, unknown>;
}

@Entity('roles')
export class Role {
  @Column('uuid', { primary: true, default: () => 'gen_random_uuid()' })
  id: string;

  @Column({ type: 'enum', enum: RoleCode, unique: true })
  code: RoleCode;

  @Column({ type: 'varchar', length: 128 })
  label: string;
}

@Entity('users')
@Index(['panchayatId', 'phone'], { unique: true })
export class User extends BaseEntity {
  @Column({ type: 'varchar', length: 20 })
  phone: string;

  @Column({ type: 'varchar', length: 128, nullable: true })
  name: string | null;

  @Column({ type: 'varchar', length: 8, default: 'ta' })
  language: string;

  @Column({ name: 'last_login_at', type: 'timestamptz', nullable: true })
  lastLoginAt: Date | null;

  @OneToMany(() => UserRole, (userRole) => userRole.user)
  userRoles: UserRole[];
}

@Entity('user_roles')
@Unique(['userId', 'roleId'])
export class UserRole {
  @Column('uuid', { primary: true, default: () => 'gen_random_uuid()' })
  id: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ name: 'role_id', type: 'uuid' })
  roleId: string;

  @Column({ name: 'panchayat_id', type: 'uuid' })
  panchayatId: string;

  // Both relations reuse the scalar user_id/role_id columns above rather
  // than letting TypeORM create its own shadow "userId"/"roleId" join
  // columns - without this, `.find({ relations: ['role'] })` silently
  // returns role: null because the shadow column is never populated.
  @ManyToOne(() => User, (user) => user.userRoles)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Role)
  @JoinColumn({ name: 'role_id' })
  role: Role;
}

@Entity('otp_sessions')
export class OtpSession {
  @Column('uuid', { primary: true, default: () => 'gen_random_uuid()' })
  id: string;

  @Column({ type: 'varchar', length: 20 })
  phone: string;

  @Column({ name: 'otp_hash', type: 'varchar', length: 255 })
  otpHash: string;

  @Column({ type: 'int', default: 0 })
  attempts: number;

  @Column({ name: 'expires_at', type: 'timestamptz' })
  expiresAt: Date;

  @Column({ name: 'consumed_at', type: 'timestamptz', nullable: true })
  consumedAt: Date | null;

  @Column({ name: 'created_at', type: 'timestamptz', default: () => 'now()' })
  createdAt: Date;
}
