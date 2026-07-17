import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TenantScopedService } from '../../common/services/tenant-scoped.service';
import { UpdateCitizenProfileDto } from './dto';
import { CitizenProfile } from './entities';

@Injectable()
export class CitizensService extends TenantScopedService<CitizenProfile> {
  constructor(@InjectRepository(CitizenProfile) repository: Repository<CitizenProfile>) {
    super(repository);
  }

  async getOrCreateForUser(panchayatId: string, userId: string): Promise<CitizenProfile> {
    let profile = await this.repository.findOne({ where: { userId, panchayatId } });
    if (!profile) {
      profile = await this.createForTenant(panchayatId, userId, { userId });
    }
    return profile;
  }

  async updateForUser(
    panchayatId: string,
    userId: string,
    dto: UpdateCitizenProfileDto,
  ): Promise<CitizenProfile> {
    const profile = await this.repository.findOne({ where: { userId, panchayatId } });
    if (!profile) {
      throw new NotFoundException('Citizen profile not found');
    }
    return this.updateForTenant(panchayatId, profile.id, userId, dto);
  }
}
