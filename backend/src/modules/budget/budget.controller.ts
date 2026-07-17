import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsInt, IsOptional } from 'class-validator';
import { ApiBearerAuth, ApiOperation, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RoleCode } from '../../common/enums/role.enum';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-request.interface';
import { BudgetService } from './budget.service';
import { CreateBudgetImportDto } from './dto';

class BudgetDashboardQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  year?: number;
}

@ApiTags('budget')
@Controller()
export class BudgetController {
  constructor(private readonly budgetService: BudgetService) {}

  @Post('budget-imports')
  @ApiBearerAuth()
  @Roles(RoleCode.PANCHAYAT_OFFICIAL, RoleCode.DISTRICT_ADMINISTRATOR)
  @ApiOperation({ summary: 'Submit a validated budget import for a fiscal year' })
  submitImport(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateBudgetImportDto) {
    return this.budgetService.submitImport(user.panchayatId, user.id, dto);
  }

  @Post('budget-imports/:id/approve')
  @ApiBearerAuth()
  @Roles(RoleCode.PANCHAYAT_OFFICIAL, RoleCode.DISTRICT_ADMINISTRATOR)
  @ApiOperation({ summary: 'Approve a validated import and publish it to the public dashboard' })
  approve(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.budgetService.approveImport(user.panchayatId, id, user.id);
  }

  @Get('budget-imports/:id/errors')
  @ApiBearerAuth()
  @Roles(RoleCode.PANCHAYAT_OFFICIAL, RoleCode.DISTRICT_ADMINISTRATOR)
  @ApiOperation({ summary: 'Reconciliation report for a failed import' })
  errors(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.budgetService.importErrorReport(user.panchayatId, id);
  }

  @Get('budget-imports')
  @ApiBearerAuth()
  @Roles(RoleCode.PANCHAYAT_OFFICIAL, RoleCode.DISTRICT_ADMINISTRATOR)
  @ApiOperation({ summary: 'Import history for the caller panchayat' })
  listImports(@CurrentUser() user: AuthenticatedUser) {
    return this.budgetService.listImports(user.panchayatId);
  }

  @Get('budget-dashboard')
  @Public()
  @ApiOperation({ summary: 'Public read-only budget dashboard for a panchayat' })
  dashboard(
    @Query('panchayatId', ParseUUIDPipe) panchayatId: string,
    @Query() query: BudgetDashboardQueryDto,
  ) {
    return this.budgetService.publicDashboard(panchayatId, query.year);
  }
}
