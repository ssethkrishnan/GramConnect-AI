import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsBoolean,
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';

export class NoticeTranslationInput {
  @ApiProperty({ example: 'ta' })
  @IsIn(['ta', 'en'])
  language: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  body: string;
}

export class NoticeTargetInput {
  @ApiProperty({ enum: ['panchayat', 'ward', 'user_group'] })
  @IsIn(['panchayat', 'ward', 'user_group'])
  targetType: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  targetRefId?: string;
}

export class CreateNoticeDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  category: string;

  @ApiProperty({ type: [NoticeTranslationInput] })
  @ValidateNested({ each: true })
  @Type(() => NoticeTranslationInput)
  @ArrayMinSize(1)
  translations: NoticeTranslationInput[];

  @ApiProperty({ type: [NoticeTargetInput] })
  @ValidateNested({ each: true })
  @Type(() => NoticeTargetInput)
  @ArrayMinSize(1)
  targets: NoticeTargetInput[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  scheduledAt?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isEmergency?: boolean;
}
