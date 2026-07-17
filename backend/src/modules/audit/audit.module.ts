import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditController } from './audit.controller';
import { AuditService } from './audit.service';
import { ApprovalRequest, AuditEvent, DataExport } from './entities';

/**
 * Global: AuditLogInterceptor (applied app-wide in AppModule) depends on
 * AuditService, so every module that mutates data can be audited without
 * each of them importing AuditModule directly.
 */
@Global()
@Module({
  imports: [TypeOrmModule.forFeature([AuditEvent, DataExport, ApprovalRequest])],
  controllers: [AuditController],
  providers: [AuditService],
  exports: [AuditService],
})
export class AuditModule {}
