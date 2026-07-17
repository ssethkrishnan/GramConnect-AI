import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID } from 'class-validator';
import { AssetCategory } from './entities';

export class CreateAssetDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ enum: AssetCategory })
  @IsIn(Object.values(AssetCategory))
  category: AssetCategory;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  wardId?: string;

  @ApiProperty()
  @Type(() => Number)
  @IsNumber()
  latitude: number;

  @ApiProperty()
  @Type(() => Number)
  @IsNumber()
  longitude: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ownership?: string;
}

export class UpdateAssetDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsIn(['good', 'fair', 'poor', 'damaged'])
  condition?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ownership?: string;
}

export class MapBoundsQueryDto {
  @ApiProperty()
  @Type(() => Number)
  @IsNumber()
  minLat: number;

  @ApiProperty()
  @Type(() => Number)
  @IsNumber()
  maxLat: number;

  @ApiProperty()
  @Type(() => Number)
  @IsNumber()
  minLng: number;

  @ApiProperty()
  @Type(() => Number)
  @IsNumber()
  maxLng: number;
}
