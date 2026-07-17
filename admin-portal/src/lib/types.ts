export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export type RoleCode =
  | 'citizen'
  | 'household_delegate'
  | 'field_worker'
  | 'supervisor'
  | 'panchayat_official'
  | 'district_administrator'
  | 'auditor';

export interface CurrentUser {
  id: string;
  phone: string;
  name: string | null;
  language: string;
  panchayatId: string;
  roles: RoleCode[];
}

export type ComplaintStatus =
  | 'submitted'
  | 'acknowledged'
  | 'assigned'
  | 'in_progress'
  | 'pending_verification'
  | 'closed'
  | 'reopened';

export interface Complaint {
  id: string;
  panchayatId: string;
  category: string;
  title: string;
  description: string;
  wardId: string | null;
  latitude: number | null;
  longitude: number | null;
  lifecycleStatus: ComplaintStatus;
  citizenId: string;
  slaDueAt: string | null;
  createdAt: string;
  status: string;
}

export type ComplaintStatusSummary = Record<ComplaintStatus, number>;

export interface ComplaintEvent {
  id: string;
  complaintId: string;
  fromStatus: ComplaintStatus | null;
  toStatus: ComplaintStatus;
  note: string | null;
  actorId: string;
  createdAt: string;
}

export type NoticeStatus = 'draft' | 'scheduled' | 'published';

export interface Notice {
  id: string;
  panchayatId: string;
  category: string;
  status: NoticeStatus;
  isEmergency: boolean;
  scheduledAt: string | null;
  publishedAt: string | null;
  createdByOfficialId: string;
  createdAt: string;
}

export interface Asset {
  id: string;
  panchayatId: string;
  name: string;
  category: string;
  wardId: string | null;
  condition: string;
  ownership: string | null;
  createdAt: string;
}

export interface BudgetImport {
  id: string;
  panchayatId: string;
  budgetPeriodId: string;
  fileName: string;
  status: 'pending' | 'validated' | 'failed' | 'approved';
  rowCount: number | null;
  approvedBy: string | null;
  createdAt: string;
}

export interface BudgetEntry {
  id: string;
  budgetPeriodId: string;
  type: 'income' | 'expense' | 'grant' | 'project';
  category: string;
  allocatedAmount: string;
  utilizedAmount: string;
}

export interface AuditEvent {
  id: string;
  panchayatId: string;
  actorId: string;
  action: string;
  entityType: string;
  entityId: string | null;
  createdAt: string;
}
