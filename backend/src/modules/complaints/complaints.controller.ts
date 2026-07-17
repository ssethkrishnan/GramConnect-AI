import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { RoleCode } from '../../common/enums/role.enum';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-request.interface';
import { ComplaintStatus } from './complaint-status.enum';
import { ComplaintsService } from './complaints.service';
import {
  AssignComplaintDto,
  CreateComplaintDto,
  SubmitFeedbackDto,
  TransitionComplaintDto,
} from './dto';

@ApiTags('complaints')
@ApiBearerAuth()
@Controller('complaints')
export class ComplaintsController {
  constructor(private readonly complaintsService: ComplaintsService) {}

  @Post()
  @ApiOperation({ summary: 'Submit a complaint with category, location and media references' })
  submit(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateComplaintDto) {
    return this.complaintsService.submit(user.panchayatId, user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List complaints submitted by the caller' })
  list(@CurrentUser() user: AuthenticatedUser, @Query() query: PaginationQueryDto) {
    return this.complaintsService.listForCitizen(user.panchayatId, user.id, query);
  }

  @Get(':id/timeline')
  @ApiOperation({ summary: 'Full status timeline for a complaint' })
  timeline(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.complaintsService.timeline(user.panchayatId, id);
  }

  @Patch(':id/acknowledge')
  @Roles(RoleCode.PANCHAYAT_OFFICIAL, RoleCode.SUPERVISOR)
  @ApiOperation({ summary: 'Acknowledge a newly submitted complaint' })
  acknowledge(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: TransitionComplaintDto,
  ) {
    return this.complaintsService.transition(
      user.panchayatId,
      id,
      user.id,
      ComplaintStatus.ACKNOWLEDGED,
      dto.note,
    );
  }

  @Post(':id/assignments')
  @Roles(RoleCode.PANCHAYAT_OFFICIAL, RoleCode.SUPERVISOR)
  @ApiOperation({ summary: 'Assign or reassign a complaint to a field worker' })
  assign(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AssignComplaintDto,
  ) {
    return this.complaintsService.assign(user.panchayatId, id, user.id, dto);
  }

  @Patch(':id/start')
  @Roles(RoleCode.FIELD_WORKER, RoleCode.SUPERVISOR)
  @ApiOperation({ summary: 'Mark work as started on an assigned complaint' })
  start(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: TransitionComplaintDto,
  ) {
    return this.complaintsService.transition(
      user.panchayatId,
      id,
      user.id,
      ComplaintStatus.IN_PROGRESS,
      dto.note,
    );
  }

  @Patch(':id/submit-for-verification')
  @Roles(RoleCode.FIELD_WORKER, RoleCode.SUPERVISOR)
  @ApiOperation({ summary: 'Mark work complete and awaiting supervisor verification' })
  submitForVerification(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: TransitionComplaintDto,
  ) {
    return this.complaintsService.transition(
      user.panchayatId,
      id,
      user.id,
      ComplaintStatus.PENDING_VERIFICATION,
      dto.note,
    );
  }

  @Post(':id/close')
  @Roles(RoleCode.SUPERVISOR, RoleCode.PANCHAYAT_OFFICIAL)
  @ApiOperation({ summary: 'Verify and close a complaint' })
  close(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: TransitionComplaintDto,
  ) {
    return this.complaintsService.transition(
      user.panchayatId,
      id,
      user.id,
      ComplaintStatus.CLOSED,
      dto.note,
    );
  }

  @Patch(':id/reopen')
  @ApiOperation({ summary: 'Citizen disputes closure and reopens the complaint' })
  reopen(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: TransitionComplaintDto,
  ) {
    return this.complaintsService.transition(
      user.panchayatId,
      id,
      user.id,
      ComplaintStatus.REOPENED,
      dto.note,
    );
  }

  @Post(':id/feedback')
  @ApiOperation({ summary: 'Citizen rates a closed complaint' })
  feedback(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SubmitFeedbackDto,
  ) {
    return this.complaintsService.submitFeedback(user.panchayatId, id, user.id, dto);
  }
}
