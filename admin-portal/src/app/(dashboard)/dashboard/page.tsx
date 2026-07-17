import { StatCard } from '@/components/StatCard';
import { StatusBadge } from '@/components/StatusBadge';
import { apiFetch } from '@/lib/api';
import {
  Asset,
  ComplaintStatusSummary,
  CurrentUser,
  Notice,
  PaginatedResult,
} from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const user = await apiFetch<CurrentUser>('/me');

  const [summary, assets, notices, budget] = await Promise.all([
    apiFetch<ComplaintStatusSummary>('/admin/complaints/summary'),
    apiFetch<PaginatedResult<Asset>>('/assets?pageSize=1'),
    apiFetch<PaginatedResult<Notice>>('/notices?pageSize=1'),
    apiFetch<{ year: number | null; entries: unknown[] }>(
      `/budget-dashboard?panchayatId=${user.panchayatId}`,
    ),
  ]);

  const openComplaints =
    summary.submitted + summary.acknowledged + summary.assigned + summary.in_progress + summary.pending_verification;

  return (
    <div className="space-y-6">
      <h1 className="text-lg font-semibold text-gray-900">Panchayat overview</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Open complaints" value={openComplaints} hint="Not yet closed" />
        <StatCard label="Closed complaints" value={summary.closed} hint="All time" />
        <StatCard label="Registered assets" value={assets.total} />
        <StatCard label="Published notices" value={notices.total} />
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-gray-700">Complaints by status</h2>
        <div className="flex flex-wrap gap-3">
          {(Object.entries(summary) as [string, number][]).map(([status, count]) => (
            <div key={status} className="flex items-center gap-2 rounded-md border border-gray-100 px-3 py-2">
              <StatusBadge status={status} />
              <span className="text-sm font-medium text-gray-800">{count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-1 text-sm font-semibold text-gray-700">Budget transparency</h2>
        <p className="text-sm text-gray-500">
          {budget.year
            ? `Published for FY ${budget.year} - ${budget.entries.length} line items`
            : 'No published budget for this panchayat yet.'}
        </p>
      </div>
    </div>
  );
}
