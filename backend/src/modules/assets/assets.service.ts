import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, In, Repository } from 'typeorm';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { TenantScopedService } from '../../common/services/tenant-scoped.service';
import { CreateAssetDto, MapBoundsQueryDto, UpdateAssetDto } from './dto';
import { Asset, AssetLocation, AssetMaintenance } from './entities';

@Injectable()
export class AssetsService extends TenantScopedService<Asset> {
  constructor(
    @InjectRepository(Asset) repository: Repository<Asset>,
    @InjectRepository(AssetLocation) private readonly locations: Repository<AssetLocation>,
    @InjectRepository(AssetMaintenance)
    private readonly maintenance: Repository<AssetMaintenance>,
  ) {
    super(repository);
  }

  async create(panchayatId: string, officialId: string, dto: CreateAssetDto): Promise<Asset> {
    const asset = await this.createForTenant(panchayatId, officialId, {
      name: dto.name,
      category: dto.category,
      wardId: dto.wardId ?? null,
      ownership: dto.ownership ?? null,
    });

    await this.locations.save(
      this.locations.create({
        panchayatId,
        assetId: asset.id,
        latitude: dto.latitude,
        longitude: dto.longitude,
        createdBy: officialId,
        updatedBy: officialId,
      }),
    );

    return asset;
  }

  update(panchayatId: string, assetId: string, officialId: string, dto: UpdateAssetDto) {
    return this.updateForTenant(panchayatId, assetId, officialId, dto);
  }

  list(panchayatId: string, query: PaginationQueryDto) {
    return this.paginate(panchayatId, query);
  }

  async maintenanceHistory(panchayatId: string, assetId: string): Promise<AssetMaintenance[]> {
    await this.findOneOrFail(panchayatId, assetId);
    return this.maintenance.find({
      where: { assetId, panchayatId },
      order: { performedAt: 'DESC' },
    });
  }

  async mapView(panchayatId: string, bounds: MapBoundsQueryDto) {
    const locations = await this.locations.find({
      where: {
        panchayatId,
        latitude: Between(bounds.minLat, bounds.maxLat),
        longitude: Between(bounds.minLng, bounds.maxLng),
      },
    });
    const assetIds = locations.map((location) => location.assetId);
    if (assetIds.length === 0) {
      return [];
    }
    const assets = await this.repository.find({ where: { id: In(assetIds) } });
    const locationByAsset = new Map(locations.map((location) => [location.assetId, location]));
    return assets.map((asset) => ({ ...asset, location: locationByAsset.get(asset.id) }));
  }
}
