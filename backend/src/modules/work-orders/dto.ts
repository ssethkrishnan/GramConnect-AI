import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsIn, IsNumber, IsOptional, IsString, IsUUID } from 'class-validator';
import { WorkOrderStatus } from './entities';

export class UpdateWorkOrderStatusDto {
  @ApiProperty({ enum: WorkOrderStatus })
  @IsIn(Object.values(WorkOrderStatus))
  status: WorkOrderStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  note?: string;

  @ApiProperty({ description: 'When the action actually happened on-device' })
  @IsDateString()
  occurredAt: string;

  @ApiPropertyOptional({ description: 'Client-generated id for offline retry-safety' })
  @IsOptional()
  @IsUUID()
  clientRef?: string;
}

export class SubmitEvidenceDto {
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
  photoStorageKey?: string;

  @ApiProperty()
  @IsDateString()
  occurredAt: string;

  @ApiPropertyOptional({ description: 'Client-generated id for offline retry-safety' })
  @IsOptional()
  @IsUUID()
  clientRef?: string;
}
