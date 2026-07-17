import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';

export enum WorkOrderStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  BLOCKED = 'blocked',
  COMPLETED = 'completed',
}

@Entity('work_orders')
@Index(['panchayatId', 'assigneeId', 'status'])
export class WorkOrder extends BaseEntity {
  @Column({ name: 'complaint_id', type: 'uuid', nullable: true })
  complaintId: string | null;

  @Column({ name: 'asset_id', type: 'uuid', nullable: true })
  assetId: string | null;

  @Column({ name: 'assignee_id', type: 'uuid' })
  assigneeId: string;

  @Column({ type: 'text' })
  instructions: string;

  @Column({ type: 'enum', enum: WorkOrderStatus, default: WorkOrderStatus.PENDING })
  status: string;

  @Column({ name: 'due_at', type: 'timestamptz', nullable: true })
  dueAt: Date | null;

  /**
   * Mobile app assigns this UUID offline before the record exists on the
   * server; the sync endpoint upserts on (panchayat_id, client_ref) so a
   * retried request never creates a duplicate work order (plan section 7:
   * "retry-safe synchronization").
   */
  @Column({ name: 'client_ref', type: 'uuid', nullable: true })
  clientRef: string | null;
}

@Entity('work_order_updates')
export class WorkOrderUpdate extends BaseEntity {
  @Column({ name: 'work_order_id', type: 'uuid' })
  workOrderId: string;

  @Column({ type: 'varchar', length: 32 })
  status: string;

  @Column({ type: 'text', nullable: true })
  note: string | null;

  @Column({ name: 'occurred_at', type: 'timestamptz' })
  occurredAt: Date;

  @Column({ name: 'client_ref', type: 'uuid', nullable: true })
  clientRef: string | null;

  @Column({ name: 'synced_at', type: 'timestamptz', nullable: true })
  syncedAt: Date | null;
}

@Entity('worker_checkins')
export class WorkerCheckin extends BaseEntity {
  @Column({ name: 'work_order_id', type: 'uuid' })
  workOrderId: string;

  @Column({ name: 'worker_id', type: 'uuid' })
  workerId: string;

  @Column({ type: 'decimal', precision: 9, scale: 6 })
  latitude: number;

  @Column({ type: 'decimal', precision: 9, scale: 6 })
  longitude: number;

  @Column({ name: 'storage_key', type: 'varchar', length: 512, nullable: true })
  photoStorageKey: string | null;

  @Column({ name: 'occurred_at', type: 'timestamptz' })
  occurredAt: Date;

  @Column({ name: 'client_ref', type: 'uuid', nullable: true })
  clientRef: string | null;
}
