import {
  OtpSession,
  Panchayat,
  Role,
  TenantSetting,
  User,
  UserRole,
  Ward,
} from '../modules/identity/entities';
import { Address, CitizenProfile, Household } from '../modules/citizens/entities';
import {
  Complaint,
  ComplaintAssignment,
  ComplaintEvent,
  ComplaintFeedback,
  ComplaintMedia,
} from '../modules/complaints/entities';
import { WorkOrder, WorkOrderUpdate, WorkerCheckin } from '../modules/work-orders/entities';
import {
  Notice,
  NoticeTarget,
  NoticeTranslation,
  NotificationDelivery,
} from '../modules/notices/entities';
import { Asset, AssetLocation, AssetMaintenance, AssetMedia } from '../modules/assets/entities';
import {
  BudgetEntry,
  BudgetImport,
  BudgetImportError,
  BudgetPeriod,
} from '../modules/budget/entities';
import { ApprovalRequest, AuditEvent, DataExport } from '../modules/audit/entities';

/**
 * Single source of truth for every TypeORM entity, consumed by both the
 * runtime TypeOrmModule config (src/config/typeorm.config.ts) and the CLI
 * data source used for migrations (this folder's data-source.ts) so the two
 * never drift apart.
 */
export const allEntities = [
  // Identity
  Panchayat,
  Ward,
  TenantSetting,
  Role,
  User,
  UserRole,
  OtpSession,
  // Citizens
  Household,
  Address,
  CitizenProfile,
  // Complaints
  Complaint,
  ComplaintEvent,
  ComplaintMedia,
  ComplaintAssignment,
  ComplaintFeedback,
  // Work orders
  WorkOrder,
  WorkOrderUpdate,
  WorkerCheckin,
  // Notices
  Notice,
  NoticeTranslation,
  NoticeTarget,
  NotificationDelivery,
  // Assets
  Asset,
  AssetLocation,
  AssetMedia,
  AssetMaintenance,
  // Budget
  BudgetPeriod,
  BudgetEntry,
  BudgetImport,
  BudgetImportError,
  // Audit
  AuditEvent,
  DataExport,
  ApprovalRequest,
];
