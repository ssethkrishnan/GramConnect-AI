import { NotFoundException } from '@nestjs/common';
import { DeepPartial, FindOptionsWhere, Repository } from 'typeorm';
import { PaginatedResult, PaginationQueryDto } from '../dto/pagination-query.dto';
import { BaseEntity } from '../entities/base.entity';

/**
 * Every read/write in this scaffold funnels through here so that
 * panchayat_id filtering (plan section 5: "All database queries must
 * enforce panchayat_id filtering at the repository/service layer") is
 * applied in one place instead of being re-implemented per module, where
 * it is easy to forget on a single query and leak cross-tenant data.
 */
export abstract class TenantScopedService<T extends BaseEntity> {
  protected constructor(protected readonly repository: Repository<T>) {}

  async paginate(
    panchayatId: string,
    query: PaginationQueryDto,
    where: FindOptionsWhere<T> = {} as FindOptionsWhere<T>,
  ): Promise<PaginatedResult<T>> {
    const { page, pageSize } = query;
    const [items, total] = await this.repository.findAndCount({
      where: { ...where, panchayatId } as FindOptionsWhere<T>,
      take: pageSize,
      skip: (page - 1) * pageSize,
      order: { createdAt: 'DESC' } as never,
    });
    return { items, total, page, pageSize };
  }

  async findOneOrFail(panchayatId: string, id: string): Promise<T> {
    const entity = await this.repository.findOne({
      where: { id, panchayatId } as FindOptionsWhere<T>,
    });
    if (!entity) {
      throw new NotFoundException(`${this.repository.metadata.name} ${id} not found`);
    }
    return entity;
  }

  async createForTenant(panchayatId: string, createdBy: string, data: DeepPartial<T>): Promise<T> {
    const entity = this.repository.create({
      ...data,
      panchayatId,
      createdBy,
      updatedBy: createdBy,
    } as DeepPartial<T>);
    return this.repository.save(entity);
  }

  async updateForTenant(
    panchayatId: string,
    id: string,
    updatedBy: string,
    data: DeepPartial<T>,
  ): Promise<T> {
    const entity = await this.findOneOrFail(panchayatId, id);
    Object.assign(entity, data, { updatedBy });
    return this.repository.save(entity);
  }
}
