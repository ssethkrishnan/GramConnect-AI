import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notice, NoticeTarget, NoticeTranslation, NotificationDelivery } from './entities';
import { AdminNoticesController, NoticesController } from './notices.controller';
import { NoticesService } from './notices.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Notice, NoticeTranslation, NoticeTarget, NotificationDelivery]),
  ],
  controllers: [NoticesController, AdminNoticesController],
  providers: [NoticesService],
  exports: [TypeOrmModule],
})
export class NoticesModule {}
