import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { ComplaintStatus } from './complaint-status.enum';

@Entity('complaints')
@Index(['panchayatId', 'status'])
export class Complaint extends BaseEntity {
  @Column({ type: 'varchar', length: 64 })
  category: string;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ name: 'ward_id', type: 'uuid', nullable: true })
  wardId: string | null;

  @Column({ type: 'decimal', precision: 9, scale: 6, nullable: true })
  latitude: number | null;

  @Column({ type: 'decimal', precision: 9, scale: 6, nullable: true })
  longitude: number | null;

  @Column({
    type: 'enum',
    enum: ComplaintStatus,
    default: ComplaintStatus.SUBMITTED,
  })
  lifecycleStatus: ComplaintStatus;

  @Column({ name: 'citizen_id', type: 'uuid' })
  citizenId: string;

  @Column({ name: 'sla_due_at', type: 'timestamptz', nullable: true })
  slaDueAt: Date | null;

  @Column({ name: 'duplicate_of_id', type: 'uuid', nullable: true })
  duplicateOfId: string | null;
}

@Entity('complaint_events')
export class ComplaintEvent extends BaseEntity {
  @Column({ name: 'complaint_id', type: 'uuid' })
  complaintId: string;

  @Column({ name: 'from_status', type: 'enum', enum: ComplaintStatus, nullable: true })
  fromStatus: ComplaintStatus | null;

  @Column({ name: 'to_status', type: 'enum', enum: ComplaintStatus })
  toStatus: ComplaintStatus;

  @Column({ type: 'text', nullable: true })
  note: string | null;

  @Column({ name: 'actor_id', type: 'uuid' })
  actorId: string;
}

@Entity('complaint_media')
export class ComplaintMedia extends BaseEntity {
  @Column({ name: 'complaint_id', type: 'uuid' })
  complaintId: string;

  @Column({ name: 'storage_key', type: 'varchar', length: 512 })
  storageKey: string;

  @Column({ name: 'media_type', type: 'varchar', length: 32 })
  mediaType: string;
}

@Entity('complaint_assignments')
export class ComplaintAssignment extends BaseEntity {
  @Column({ name: 'complaint_id', type: 'uuid' })
  complaintId: string;

  @Column({ name: 'assignee_id', type: 'uuid' })
  assigneeId: string;

  @Column({ name: 'assigned_by', type: 'uuid' })
  assignedBy: string;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;
}

@Entity('complaint_feedback')
export class ComplaintFeedback extends BaseEntity {
  @Column({ name: 'complaint_id', type: 'uuid', unique: true })
  complaintId: string;

  @Column({ type: 'int' })
  rating: number;

  @Column({ type: 'text', nullable: true })
  comment: string | null;
}
