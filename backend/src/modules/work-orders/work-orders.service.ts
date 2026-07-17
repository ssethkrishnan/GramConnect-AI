import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { TenantScopedService } from '../../common/services/tenant-scoped.service';
import { SubmitEvidenceDto, UpdateWorkOrderStatusDto } from './dto';
import { WorkOrder, WorkOrderUpdate, WorkerCheckin } from './entities';

@Injectable()
export class WorkOrdersService extends TenantScopedService<WorkOrder> {
  constructor(
    @InjectRepository(WorkOrder) repository: Repository<WorkOrder>,
    @InjectRepository(WorkOrderUpdate) private readonly updates: Repository<WorkOrderUpdate>,
    @InjectRepository(WorkerCheckin) private readonly checkins: Repository<WorkerCheckin>,
  ) {
    super(repository);
  }

  myWorkOrders(panchayatId: string, assigneeId: string, query: PaginationQueryDto) {
    return this.paginate(panchayatId, query, { assigneeId } as FindOptionsWhere<WorkOrder>);
  }

  /**
   * Idempotent on (panchayatId, clientRef): a work order created offline
   * and retried on flaky connectivity never produces duplicate updates -
   * plan section 7's "retry-safe synchronization" requirement.
   */
  async applyStatusUpdate(
    panchayatId: string,
    workOrderId: string,
    actorId: string,
    dto: UpdateWorkOrderStatusDto,
  ): Promise<WorkOrder> {
    if (dto.clientRef) {
      const existing = await this.updates.findOne({
        where: { panchayatId, clientRef: dto.clientRef },
      });
      if (existing) {
        return this.findOneOrFail(panchayatId, workOrderId);
      }
    }

    const workOrder = await this.updateForTenant(panchayatId, workOrderId, actorId, {
      status: dto.status,
    } as Partial<WorkOrder>);

    await this.updates.save(
      this.updates.create({
        panchayatId,
        workOrderId,
        status: dto.status,
        note: dto.note ?? null,
        occurredAt: new Date(dto.occurredAt),
        clientRef: dto.clientRef ?? null,
        syncedAt: new Date(),
        createdBy: actorId,
        updatedBy: actorId,
      }),
    );

    return workOrder;
  }

  async addEvidence(
    panchayatId: string,
    workOrderId: string,
    workerId: string,
    dto: SubmitEvidenceDto,
  ): Promise<WorkerCheckin> {
    if (dto.clientRef) {
      const existing = await this.checkins.findOne({
        where: { panchayatId, clientRef: dto.clientRef },
      });
      if (existing) {
        return existing;
      }
    }

    await this.findOneOrFail(panchayatId, workOrderId);
    const checkin = this.checkins.create({
      panchayatId,
      workOrderId,
      workerId,
      latitude: dto.latitude,
      longitude: dto.longitude,
      photoStorageKey: dto.photoStorageKey ?? null,
      occurredAt: new Date(dto.occurredAt),
      clientRef: dto.clientRef ?? null,
      createdBy: workerId,
      updatedBy: workerId,
    });
    return this.checkins.save(checkin);
  }
}
