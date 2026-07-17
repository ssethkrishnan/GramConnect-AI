import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';

@Entity('households')
export class Household extends BaseEntity {
  @Column({ name: 'household_code', type: 'varchar', length: 64 })
  householdCode: string;

  @Column({ name: 'ward_id', type: 'uuid' })
  wardId: string;

  @OneToMany(() => CitizenProfile, (profile) => profile.household)
  members: CitizenProfile[];
}

@Entity('addresses')
export class Address extends BaseEntity {
  @Column({ name: 'line1', type: 'varchar', length: 255 })
  line1: string;

  @Column({ name: 'line2', type: 'varchar', length: 255, nullable: true })
  line2: string | null;

  @Column({ name: 'ward_id', type: 'uuid' })
  wardId: string;

  @Column({ name: 'pincode', type: 'varchar', length: 10 })
  pincode: string;

  @Column({ type: 'decimal', precision: 9, scale: 6, nullable: true })
  latitude: number | null;

  @Column({ type: 'decimal', precision: 9, scale: 6, nullable: true })
  longitude: number | null;
}

@Entity('citizen_profiles')
export class CitizenProfile extends BaseEntity {
  @Column({ name: 'user_id', type: 'uuid', unique: true })
  userId: string;

  @Column({ name: 'household_id', type: 'uuid', nullable: true })
  householdId: string | null;

  @Column({ name: 'address_id', type: 'uuid', nullable: true })
  addressId: string | null;

  @Column({ name: 'date_of_birth', type: 'date', nullable: true })
  dateOfBirth: string | null;

  @Column({ type: 'varchar', length: 16, nullable: true })
  gender: string | null;

  @Column({ name: 'is_household_head', type: 'boolean', default: false })
  isHouseholdHead: boolean;

  // Reuses the household_id column above rather than letting TypeORM
  // create its own shadow join column (see modules/identity/entities.ts
  // for the bug this avoids).
  @ManyToOne(() => Household, (household) => household.members)
  @JoinColumn({ name: 'household_id' })
  household: Household;
}
