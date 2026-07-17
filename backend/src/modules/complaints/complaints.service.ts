import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { TenantScopedService } from '../../common/services/tenant-scoped.service';
import { ALLOWED_TRANSITIONS, ComplaintStatus } from './complaint-status.enum';
import {
  AdminComplaintsQueryDto,
  AssignComplaintDto,
  CreateComplaintDto,
  SubmitFeedbackDto,
} from './dto';
import { Complaint, ComplaintAssignment, ComplaintEvent, ComplaintFeedback } from './entities';

/**
 * Configurable per-category SLA; kept simple here (72h default) so the
 * scaffold demonstrates where escalation timers plug in (plan section 4).
 */
const DEFAULT_SLA_HOURS = 72;

@Injectable()
export class ComplaintsService extends TenantScopedService<Complaint> {
  constructor(
    @InjectRepository(Complaint) repository: Repository<Complaint>,
    @InjectRepository(ComplaintEvent)
    private readonly events: Repository<ComplaintEvent>,
    @InjectRepository(ComplaintAssignment)
    private readonly assignments: Repository<ComplaintAssignment>,
    @InjectRepository(ComplaintFeedback)
    private readonly feedback: Repository<ComplaintFeedback>,
  ) {
    super(repository);
  }

  async submit(
    panchayatId: string,
    citizenId: string,
    dto: CreateComplaintDto,
  ): Promise<Complaint> {
    const slaDueAt = new Date(Date.now() + DEFAULT_SLA_HOURS * 60 * 60 * 1000);
    const complaint = await this.createForTenant(panchayatId, citizenId, {
      ...dto,
      citizenId,
      slaDueAt,
      lifecycleStatus: ComplaintStatus.SUBMITTED,
    });
    await this.recordEvent(panchayatId, complaint.id, citizenId, null, ComplaintStatus.SUBMITTED);
    return complaint;
  }

  listForCitizen(panchayatId: string, citizenId: string, query: PaginationQueryDto) {
    return this.paginate(panchayatId, query, { citizenId } as FindOptionsWhere<Complaint>);
  }

  getById(panchayatId: string, complaintId: string): Promise<Complaint> {
    return this.findOneOrFail(panchayatId, complaintId);
  }

  /** Panchayat-wide view for officials/supervisors - plan section 4's complaint dashboard. */
  listForAdmin(panchayatId: string, query: AdminComplaintsQueryDto) {
    const where: FindOptionsWhere<Complaint> = {};
    if (query.status) {
      where.lifecycleStatus = query.status;
    }
    if (query.category) {
      where.category = query.category;
    }
    return this.paginate(panchayatId, query, where);
  }

  /** Counts by lifecycle status, backing GET /admin/reports/complaints (plan section 6). */
  async statusSummary(panchayatId: string): Promise<Record<ComplaintStatus, number>> {
    const rows = await this.repository
      .createQueryBuilder('complaint')
      .select('complaint.lifecycleStatus', 'status')
      .addSelect('COUNT(*)', 'count')
      .where('complaint.panchayatId = :panchayatId', { panchayatId })
      .groupBy('complaint.lifecycleStatus')
      .getRawMany<{ status: ComplaintStatus; count: string }>();

    const summary = Object.values(ComplaintStatus).reduce(
      (acc, status) => ({ ...acc, [status]: 0 }),
      {} as Record<ComplaintStatus, number>,
    );
    rows.forEach((row) => {
      summary[row.status] = parseInt(row.count, 10);
    });
    return summary;
  }

  async transition(
    panchayatId: string,
    complaintId: string,
    actorId: string,
    to: ComplaintStatus,
    note?: string,
  ): Promise<Complaint> {
    const complaint = await this.findOneOrFail(panchayatId, complaintId);
    const allowed = ALLOWED_TRANSITIONS[complaint.lifecycleStatus] ?? [];
    if (!allowed.includes(to)) {
      throw new BadRequestException(
        `Cannot move complaint from ${complaint.lifecycleStatus} to ${to}`,
      );
    }
    const from = complaint.lifecycleStatus;
    complaint.lifecycleStatus = to;
    complaint.updatedBy = actorId;
    await this.repository.save(complaint);
    await this.recordEvent(panchayatId, complaintId, actorId, from, to, note);
    return complaint;
  }

  async assign(
    panchayatId: string,
    complaintId: string,
    assignedBy: string,
    dto: AssignComplaintDto,
  ): Promise<ComplaintAssignment> {
    await this.findOneOrFail(panchayatId, complaintId);
    await this.assignments.update(
      { complaintId, panchayatId, isActive: true },
      { isActive: false, updatedBy: assignedBy },
    );
    const assignment = this.assignments.create({
      panchayatId,
      complaintId,
      assigneeId: dto.assigneeId,
      assignedBy,
      isActive: true,
      createdBy: assignedBy,
      updatedBy: assignedBy,
    });
    await this.assignments.save(assignment);
    await this.transition(panchayatId, complaintId, assignedBy, ComplaintStatus.ASSIGNED);
    return assignment;
  }

  async submitFeedback(
    panchayatId: string,
    complaintId: string,
    citizenId: string,
    dto: SubmitFeedbackDto,
  ): Promise<ComplaintFeedback> {
    const complaint = await this.findOneOrFail(panchayatId, complaintId);
    if (complaint.lifecycleStatus !== ComplaintStatus.CLOSED) {
      throw new BadRequestException('Feedback can only be submitted after closure');
    }
    const record = this.feedback.create({
      panchayatId,
      complaintId,
      rating: dto.rating,
      comment: dto.comment ?? null,
      createdBy: citizenId,
      updatedBy: citizenId,
    });
    return this.feedback.save(record);
  }

  async timeline(panchayatId: string, complaintId: string): Promise<ComplaintEvent[]> {
    await this.findOneOrFail(panchayatId, complaintId);
    return this.events.find({
      where: { complaintId, panchayatId },
      order: { createdAt: 'ASC' },
    });
  }

  private async recordEvent(
    panchayatId: string,
    complaintId: string,
    actorId: string,
    from: ComplaintStatus | null,
    to: ComplaintStatus,
    note?: string,
  ): Promise<void> {
    await this.events.save(
      this.events.create({
        panchayatId,
        complaintId,
        actorId,
        fromStatus: from,
        toStatus: to,
        note: note ?? null,
        createdBy: actorId,
        updatedBy: actorId,
      }),
    );
  }
}
