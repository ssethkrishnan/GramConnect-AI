import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { RoleCode } from '../../common/enums/role.enum';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-request.interface';
import { AssetsService } from './assets.service';
import { CreateAssetDto, MapBoundsQueryDto, UpdateAssetDto } from './dto';

@ApiTags('assets')
@ApiBearerAuth()
@Controller('assets')
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Get()
  @ApiOperation({ summary: 'List pilot assets' })
  list(@CurrentUser() user: AuthenticatedUser, @Query() query: PaginationQueryDto) {
    return this.assetsService.list(user.panchayatId, query);
  }

  @Get('map')
  @ApiOperation({ summary: 'Assets within a map viewport' })
  map(@CurrentUser() user: AuthenticatedUser, @Query() bounds: MapBoundsQueryDto) {
    return this.assetsService.mapView(user.panchayatId, bounds);
  }

  @Get(':id/maintenance')
  @ApiOperation({ summary: 'Maintenance and linked work-order history for an asset' })
  maintenanceHistory(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.assetsService.maintenanceHistory(user.panchayatId, id);
  }

  @Post()
  @Roles(RoleCode.PANCHAYAT_OFFICIAL, RoleCode.FIELD_WORKER, RoleCode.SUPERVISOR)
  @ApiOperation({ summary: 'Register a new asset with GPS location' })
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateAssetDto) {
    return this.assetsService.create(user.panchayatId, user.id, dto);
  }

  @Patch(':id')
  @Roles(RoleCode.PANCHAYAT_OFFICIAL, RoleCode.SUPERVISOR)
  @ApiOperation({ summary: 'Update asset condition, ownership or naming' })
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAssetDto,
  ) {
    return this.assetsService.update(user.panchayatId, id, user.id, dto);
  }
}
