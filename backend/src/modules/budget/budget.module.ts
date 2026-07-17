import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BudgetEntry, BudgetImport, BudgetImportError, BudgetPeriod } from './entities';
import { BudgetController } from './budget.controller';
import { BudgetService } from './budget.service';

@Module({
  imports: [TypeOrmModule.forFeature([BudgetPeriod, BudgetEntry, BudgetImport, BudgetImportError])],
  controllers: [BudgetController],
  providers: [BudgetService],
  exports: [TypeOrmModule],
})
export class BudgetModule {}
