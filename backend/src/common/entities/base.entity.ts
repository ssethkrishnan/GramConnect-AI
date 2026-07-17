import { Column, CreateDateColumn, Index, UpdateDateColumn } from 'typeorm';

/**
 * Every business table in the plan carries: id, panchayat_id, created_at,
 * created_by, updated_at, updated_by, status. Tenant filtering on
 * panchayat_id must happen at the repository/service layer -
 * see TenantScopedService.
 */
export abstract class BaseEntity {
  // gen_random_uuid() is built into Postgres 13+ core - unlike
  // uuid_generate_v4() (TypeORM's default for PrimaryGeneratedColumn('uuid')),
  // it needs no extension and no elevated DB privileges to enable.
  @Column('uuid', { primary: true, default: () => 'gen_random_uuid()' })
  id: string;

  @Index()
  @Column({ name: 'panchayat_id', type: 'uuid' })
  panchayatId: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy: string | null;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @Column({ name: 'updated_by', type: 'uuid', nullable: true })
  updatedBy: string | null;

  @Column({ type: 'varchar', length: 32, default: 'active' })
  status: string;
}
