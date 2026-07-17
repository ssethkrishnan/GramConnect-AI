import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { RoleCode } from '../../common/enums/role.enum';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-request.interface';
import { CreateNoticeDto } from './dto';
import { NoticesService } from './notices.service';

@ApiTags('notices')
@Controller('notices')
export class NoticesController {
  constructor(private readonly noticesService: NoticesService) {}

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Published notice feed for the caller panchayat' })
  feed(@CurrentUser() user: AuthenticatedUser, @Query() query: PaginationQueryDto) {
    return this.noticesService.feed(user.panchayatId, query);
  }

  @Get(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Notice detail with translations and targeting' })
  detail(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.noticesService.getWithContent(user.panchayatId, id);
  }

  @Post()
  @ApiBearerAuth()
  @Roles(RoleCode.PANCHAYAT_OFFICIAL, RoleCode.DISTRICT_ADMINISTRATOR)
  @ApiOperation({ summary: 'Create a notice (draft, scheduled, or emergency-published)' })
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateNoticeDto) {
    return this.noticesService.create(user.panchayatId, user.id, dto);
  }

  @Post(':id/publish')
  @ApiBearerAuth()
  @Roles(RoleCode.PANCHAYAT_OFFICIAL, RoleCode.DISTRICT_ADMINISTRATOR)
  @ApiOperation({ summary: 'Publish a reviewed draft or scheduled notice' })
  publish(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.noticesService.publish(user.panchayatId, id, user.id);
  }
}

/** Draft/scheduled/published notices for the review queue - plan section 4. */
@ApiTags('notices-admin')
@ApiBearerAuth()
@Roles(RoleCode.PANCHAYAT_OFFICIAL, RoleCode.DISTRICT_ADMINISTRATOR)
@Controller('admin/notices')
export class AdminNoticesController {
  constructor(private readonly noticesService: NoticesService) {}

  @Get()
  @ApiOperation({ summary: 'All notices for the caller panchayat regardless of status' })
  list(@CurrentUser() user: AuthenticatedUser, @Query() query: PaginationQueryDto) {
    return this.noticesService.listForAdmin(user.panchayatId, query);
  }
}
