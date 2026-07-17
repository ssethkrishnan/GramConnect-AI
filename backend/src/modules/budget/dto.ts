import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsIn,
  IsInt,
  IsNumber,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { BudgetEntryType } from './entities';

export class BudgetImportRowDto {
  @ApiProperty({ enum: BudgetEntryType })
  @IsIn(Object.values(BudgetEntryType))
  type: BudgetEntryType;

  @ApiProperty()
  @IsString()
  category: string;

  @ApiProperty()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  allocatedAmount: number;

  @ApiProperty({ default: 0 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  utilizedAmount: number;
}

/**
 * The plan calls for a "controlled CSV/XLSX import template" (section 4).
 * This scaffold accepts the already-parsed rows as JSON so the validation
 * and approval workflow can be exercised end-to-end; wire a CSV/XLSX
 * parser (e.g. `csv-parse` / `xlsx`) in front of this endpoint before
 * pilot launch so officials can upload the raw file.
 */
export class CreateBudgetImportDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  year: number;

  @ApiProperty()
  @IsString()
  fileName: string;

  @ApiProperty({ type: [BudgetImportRowDto] })
  @ValidateNested({ each: true })
  @Type(() => BudgetImportRowDto)
  @ArrayMinSize(1)
  rows: BudgetImportRowDto[];
}
