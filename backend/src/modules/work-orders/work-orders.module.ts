import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkOrder, WorkOrderUpdate, WorkerCheckin } from './entities';
import { WorkOrdersController } from './work-orders.controller';
import { WorkOrdersService } from './work-orders.service';

@Module({
  imports: [TypeOrmModule.forFeature([WorkOrder, WorkOrderUpdate, WorkerCheckin])],
  controllers: [WorkOrdersController],
  providers: [WorkOrdersService],
  exports: [TypeOrmModule],
})
export class WorkOrdersModule {}
