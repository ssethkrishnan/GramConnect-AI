import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ComplaintsController } from './complaints.controller';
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
  controllers: [ComplaintsController],
  providers: [ComplaintsService],
  exports: [TypeOrmModule, ComplaintsService],
})
export class ComplaintsModule {}
