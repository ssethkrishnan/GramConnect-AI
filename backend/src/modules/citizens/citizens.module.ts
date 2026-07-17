import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CitizensController } from './citizens.controller';
import { CitizensService } from './citizens.service';
import { Address, CitizenProfile, Household } from './entities';

@Module({
  imports: [TypeOrmModule.forFeature([CitizenProfile, Household, Address])],
  controllers: [CitizensController],
  providers: [CitizensService],
  exports: [TypeOrmModule],
})
export class CitizensModule {}
