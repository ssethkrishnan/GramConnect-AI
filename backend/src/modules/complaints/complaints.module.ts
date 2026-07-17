import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminComplaintsController, ComplaintsController } from './complaints.controller';
import { ComplaintsService } from './complaints.service';
import {
  Complaint,
  ComplaintAssignment,
  ComplaintEvent,
  ComplaintFeedback,
  ComplaintMedia,
} from './entities';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Complaint,
      ComplaintEvent,
      ComplaintMedia,
      ComplaintAssignment,
      ComplaintFeedback,
    ]),
  ],
  controllers: [ComplaintsController, AdminComplaintsController],
  providers: [ComplaintsService],
  exports: [TypeOrmModule, ComplaintsService],
})
export class ComplaintsModule {}
