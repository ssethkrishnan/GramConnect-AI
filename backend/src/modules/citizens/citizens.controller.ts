import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-request.interface';
import { CitizensService } from './citizens.service';
import { UpdateCitizenProfileDto } from './dto';

@ApiTags('citizens')
@ApiBearerAuth()
@Controller('citizens/me')
export class CitizensController {
  constructor(private readonly citizensService: CitizensService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Get the caller citizen profile, creating one on first access' })
  getProfile(@CurrentUser() user: AuthenticatedUser) {
    return this.citizensService.getOrCreateForUser(user.panchayatId, user.id);
  }

  @Patch('profile')
  @ApiOperation({ summary: 'Update household, address and demographic details' })
  updateProfile(@CurrentUser() user: AuthenticatedUser, @Body() dto: UpdateCitizenProfileDto) {
    return this.citizensService.updateForUser(user.panchayatId, user.id, dto);
  }
}
