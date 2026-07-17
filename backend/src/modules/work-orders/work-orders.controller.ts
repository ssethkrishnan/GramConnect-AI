import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { RoleCode } from '../../common/enums/role.enum';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-request.interface';
import { SubmitEvidenceDto, UpdateWorkOrderStatusDto } from './dto';
import { WorkOrdersService } from './work-orders.service';

@ApiTags('work-orders')
@ApiBearerAuth()
@Roles(RoleCode.FIELD_WORKER, RoleCode.SUPERVISOR)
@Controller('work-orders')
export class WorkOrdersController {
  constructor(private readonly workOrdersService: WorkOrdersService) {}

  @Get('my')
  @ApiOperation({ summary: 'Work orders assigned to the caller' })
  myWorkOrders(@CurrentUser() user: AuthenticatedUser, @Query() query: PaginationQueryDto) {
    return this.workOrdersService.myWorkOrders(user.panchayatId, user.id, query);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Apply a status update, idempotent via clientRef for offline sync' })
  updateStatus(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateWorkOrderStatusDto,
  ) {
    return this.workOrdersService.applyStatusUpdate(user.panchayatId, id, user.id, dto);
  }

  @Post(':id/evidence')
  @ApiOperation({ summary: 'Attach GPS/photo evidence captured on-device' })
  addEvidence(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SubmitEvidenceDto,
  ) {
    return this.workOrdersService.addEvidence(user.panchayatId, id, user.id, dto);
  }
}
