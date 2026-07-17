import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';

export enum NoticeStatus {
  DRAFT = 'draft',
  SCHEDULED = 'scheduled',
  PUBLISHED = 'published',
}

@Entity('notices')
@Index(['panchayatId', 'status'])
export class Notice extends BaseEntity {
  @Column({ type: 'varchar', length: 64 })
  category: string;

  @Column({ type: 'enum', enum: NoticeStatus, default: NoticeStatus.DRAFT })
  status: string;

  @Column({ name: 'is_emergency', type: 'boolean', default: false })
  isEmergency: boolean;

  @Column({ name: 'scheduled_at', type: 'timestamptz', nullable: true })
  scheduledAt: Date | null;

  @Column({ name: 'published_at', type: 'timestamptz', nullable: true })
  publishedAt: Date | null;

  @Column({ name: 'created_by_official_id', type: 'uuid' })
  createdByOfficialId: string;
}

@Entity('notice_translations')
@Index(['noticeId', 'language'], { unique: true })
export class NoticeTranslation extends BaseEntity {
  @Column({ name: 'notice_id', type: 'uuid' })
  noticeId: string;

  @Column({ type: 'varchar', length: 8 })
  language: string;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text' })
  body: string;
}

@Entity('notice_targets')
export class NoticeTarget extends BaseEntity {
  @Column({ name: 'notice_id', type: 'uuid' })
  noticeId: string;

  @Column({ name: 'target_type', type: 'varchar', length: 32 })
  targetType: 'panchayat' | 'ward' | 'user_group' | string;

  @Column({ name: 'target_ref_id', type: 'uuid', nullable: true })
  targetRefId: string | null;
}

@Entity('notification_deliveries')
export class NotificationDelivery extends BaseEntity {
  @Column({ name: 'notice_id', type: 'uuid' })
  noticeId: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ type: 'varchar', length: 16 })
  channel: 'push' | 'sms' | string;

  @Column({ type: 'varchar', length: 16, default: 'pending' })
  deliveryStatus: 'pending' | 'sent' | 'failed' | 'read' | string;

  @Column({ name: 'delivered_at', type: 'timestamptz', nullable: true })
  deliveredAt: Date | null;

  @Column({ name: 'read_at', type: 'timestamptz', nullable: true })
  readAt: Date | null;
}
