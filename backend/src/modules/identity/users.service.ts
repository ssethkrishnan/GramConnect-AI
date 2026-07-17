import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from './entities';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(UserRole) private readonly userRoles: Repository<UserRole>,
  ) {}

  async getProfile(panchayatId: string, userId: string) {
    const user = await this.users.findOne({ where: { id: userId, panchayatId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const roleAssignments = await this.userRoles.find({
      where: { userId },
      relations: ['role'],
    });
    return {
      id: user.id,
      phone: user.phone,
      name: user.name,
      language: user.language,
      panchayatId: user.panchayatId,
      roles: roleAssignments.map((assignment) => assignment.role.code),
    };
  }
}
