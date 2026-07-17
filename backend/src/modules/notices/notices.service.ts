import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { TenantScopedService } from '../../common/services/tenant-scoped.service';
import { AuditService } from '../audit/audit.service';
import { CreateNoticeDto } from './dto';
import { Notice, NoticeStatus, NoticeTarget, NoticeTranslation } from './entities';

@Injectable()
export class NoticesService extends TenantScopedService<Notice> {
  constructor(
    @InjectRepository(Notice) repository: Repository<Notice>,
    @InjectRepository(NoticeTranslation)
    private readonly translations: Repository<NoticeTranslation>,
    @InjectRepository(NoticeTarget) private readonly targets: Repository<NoticeTarget>,
    private readonly auditService: AuditService,
  ) {
    super(repository);
  }

  async create(panchayatId: string, officialId: string, dto: CreateNoticeDto): Promise<Notice> {
    const status = dto.isEmergency
      ? NoticeStatus.PUBLISHED
      : dto.scheduledAt
        ? NoticeStatus.SCHEDULED
        : NoticeStatus.DRAFT;

    const notice = await this.createForTenant(panchayatId, officialId, {
      category: dto.category,
      status,
      isEmergency: dto.isEmergency ?? false,
      scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : null,
      publishedAt: dto.isEmergency ? new Date() : null,
      createdByOfficialId: officialId,
    });

    await this.translations.save(
      dto.translations.map((translation) =>
        this.translations.create({
          panchayatId,
          noticeId: notice.id,
          language: translation.language,
          title: translation.title,
          body: translation.body,
          createdBy: officialId,
          updatedBy: officialId,
        }),
      ),
    );

    await this.targets.save(
      dto.targets.map((target) =>
        this.targets.create({
          panchayatId,
          noticeId: notice.id,
          targetType: target.targetType,
          targetRefId: target.targetRefId ?? null,
          createdBy: officialId,
          updatedBy: officialId,
        }),
      ),
    );

    if (dto.isEmergency) {
      // Emergency notices bypass the review/schedule workflow - plan
      // section 4 requires this always leaves an explicit audit record.
      await this.auditService.record({
        panchayatId,
        actorId: officialId,
        action: 'NOTICE_EMERGENCY_OVERRIDE',
        entityType: 'Notice',
        entityId: notice.id,
      });
    }

    return notice;
  }

  async publish(panchayatId: string, noticeId: string, officialId: string): Promise<Notice> {
    return this.updateForTenant(panchayatId, noticeId, officialId, {
      status: NoticeStatus.PUBLISHED,
      publishedAt: new Date(),
    });
  }

  feed(panchayatId: string, query: PaginationQueryDto) {
    return this.paginate(panchayatId, query, {
      status: NoticeStatus.PUBLISHED,
    } as FindOptionsWhere<Notice>);
  }

  /** All notices regardless of status - officials reviewing drafts/scheduled items before publish. */
  listForAdmin(panchayatId: string, query: PaginationQueryDto) {
    return this.paginate(panchayatId, query);
  }

  async getWithContent(panchayatId: string, noticeId: string) {
    const notice = await this.findOneOrFail(panchayatId, noticeId);
    const translations = await this.translations.find({ where: { noticeId, panchayatId } });
    const targets = await this.targets.find({ where: { noticeId, panchayatId } });
    return { ...notice, translations, targets };
  }
}
