import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { RoleCode } from '../../common/enums/role.enum';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-request.interface';
import { AuditService } from './audit.service';

@ApiTags('audit')
@ApiBearerAuth()
@Controller('admin/audit')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @Roles(RoleCode.PANCHAYAT_OFFICIAL, RoleCode.DISTRICT_ADMINISTRATOR, RoleCode.AUDITOR)
  @ApiOperation({ summary: 'Search the audit trail for the caller panchayat' })
  search(@CurrentUser() user: AuthenticatedUser, @Query() query: PaginationQueryDto) {
    return this.auditService.search(user.panchayatId, query);
  }
}
