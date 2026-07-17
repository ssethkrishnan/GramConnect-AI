import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';

@Entity('budget_periods')
@Index(['panchayatId', 'year'], { unique: true })
export class BudgetPeriod extends BaseEntity {
  @Column({ type: 'int' })
  year: number;

  @Column({ name: 'is_published', type: 'boolean', default: false })
  isPublished: boolean;
}

export enum BudgetEntryType {
  INCOME = 'income',
  EXPENSE = 'expense',
  GRANT = 'grant',
  PROJECT = 'project',
}

@Entity('budget_entries')
@Index(['panchayatId', 'budgetPeriodId', 'category'])
export class BudgetEntry extends BaseEntity {
  @Column({ name: 'budget_period_id', type: 'uuid' })
  budgetPeriodId: string;

  @Column({ type: 'enum', enum: BudgetEntryType })
  type: BudgetEntryType;

  @Column({ type: 'varchar', length: 128 })
  category: string;

  @Column({ name: 'allocated_amount', type: 'decimal', precision: 14, scale: 2 })
  allocatedAmount: number;

  @Column({ name: 'utilized_amount', type: 'decimal', precision: 14, scale: 2, default: 0 })
  utilizedAmount: number;

  @Column({ name: 'import_id', type: 'uuid', nullable: true })
  importId: string | null;
}

@Entity('budget_imports')
export class BudgetImport extends BaseEntity {
  @Column({ name: 'budget_period_id', type: 'uuid' })
  budgetPeriodId: string;

  @Column({ name: 'file_name', type: 'varchar', length: 255 })
  fileName: string;

  @Column({ name: 'storage_key', type: 'varchar', length: 512 })
  storageKey: string;

  @Column({ type: 'varchar', length: 32, default: 'pending' })
  status: 'pending' | 'validated' | 'failed' | 'approved' | string;

  @Column({ name: 'row_count', type: 'int', nullable: true })
  rowCount: number | null;

  @Column({ name: 'approved_by', type: 'uuid', nullable: true })
  approvedBy: string | null;
}

@Entity('budget_import_errors')
export class BudgetImportError extends BaseEntity {
  @Column({ name: 'budget_import_id', type: 'uuid' })
  budgetImportId: string;

  @Column({ name: 'row_number', type: 'int' })
  rowNumber: number;

  @Column({ type: 'text' })
  message: string;
}
