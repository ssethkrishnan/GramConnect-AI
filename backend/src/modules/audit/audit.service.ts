import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaginatedResult, PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { AuditEvent } from './entities';

interface RecordAuditEventInput {
  panchayatId: string;
  actorId: string;
  action: string;
  entityType: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
}

@Injectable()
export class AuditService {
  constructor(@InjectRepository(AuditEvent) private readonly auditEvents: Repository<AuditEvent>) {}

  async record(input: RecordAuditEventInput): Promise<void> {
    await this.auditEvents.save(this.auditEvents.create(input));
  }

  async search(
    panchayatId: string,
    query: PaginationQueryDto,
  ): Promise<PaginatedResult<AuditEvent>> {
    const { page, pageSize } = query;
    const [items, total] = await this.auditEvents.findAndCount({
      where: { panchayatId },
      order: { createdAt: 'DESC' },
      take: pageSize,
      skip: (page - 1) * pageSize,
    });
    return { items, total, page, pageSize };
  }
}
