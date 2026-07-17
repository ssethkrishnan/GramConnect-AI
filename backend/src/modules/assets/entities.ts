import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';

export enum AssetCategory {
  ROAD = 'road',
  STREETLIGHT = 'streetlight',
  BUILDING = 'building',
  WATER_TANK = 'water_tank',
  VEHICLE = 'vehicle',
  PUBLIC_FACILITY = 'public_facility',
}

@Entity('assets')
@Index(['panchayatId', 'category'])
export class Asset extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'enum', enum: AssetCategory })
  category: AssetCategory;

  @Column({ name: 'ward_id', type: 'uuid', nullable: true })
  wardId: string | null;

  @Column({ type: 'varchar', length: 32, default: 'good' })
  condition: 'good' | 'fair' | 'poor' | 'damaged' | string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  ownership: string | null;
}

/**
 * Point location; stored as decimal lat/lng in this scaffold for
 * simplicity. Swap to a PostGIS `geography(Point,4326)` column with a
 * migration once precise spatial queries (radius search, boundary
 * containment) are needed - see plan section 3, PostGIS.
 */
@Entity('asset_locations')
export class AssetLocation extends BaseEntity {
  @Column({ name: 'asset_id', type: 'uuid', unique: true })
  assetId: string;

  @Column({ type: 'decimal', precision: 9, scale: 6 })
  latitude: number;

  @Column({ type: 'decimal', precision: 9, scale: 6 })
  longitude: number;

  @Column({ name: 'boundary_geojson', type: 'jsonb', nullable: true })
  boundaryGeoJson: Record<string, unknown> | null;
}

@Entity('asset_media')
export class AssetMedia extends BaseEntity {
  @Column({ name: 'asset_id', type: 'uuid' })
  assetId: string;

  @Column({ name: 'storage_key', type: 'varchar', length: 512 })
  storageKey: string;

  @Column({ name: 'caption', type: 'varchar', length: 255, nullable: true })
  caption: string | null;
}

@Entity('asset_maintenance')
export class AssetMaintenance extends BaseEntity {
  @Column({ name: 'asset_id', type: 'uuid' })
  assetId: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ name: 'work_order_id', type: 'uuid', nullable: true })
  workOrderId: string | null;

  @Column({ name: 'performed_at', type: 'timestamptz' })
  performedAt: Date;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  cost: number | null;
}
