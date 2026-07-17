import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Asset, AssetLocation, AssetMaintenance, AssetMedia } from './entities';
import { AssetsController } from './assets.controller';
import { AssetsService } from './assets.service';

@Module({
  imports: [TypeOrmModule.forFeature([Asset, AssetLocation, AssetMedia, AssetMaintenance])],
  controllers: [AssetsController],
  providers: [AssetsService],
  exports: [TypeOrmModule],
})
export class AssetsModule {}
