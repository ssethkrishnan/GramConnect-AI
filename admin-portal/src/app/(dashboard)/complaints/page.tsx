import Link from 'next/link';
import { StatusBadge } from '@/components/StatusBadge';
import { apiFetch } from '@/lib/api';
import { Complaint, ComplaintStatus, PaginatedResult } from '@/lib/types';

export const dynamic = 'force-dynamic';

const STATUS_FILTERS: ComplaintStatus[] = [
  'submitted',
  'acknowledged',
  'assigned',
  'in_progress',
  'pending_verification',
  'closed',
  'reopened',
];

export default async function ComplaintsPage({
  searchParams,
}: {
  searchParams: { status?: string; page?: string };
}) {
  const page = Number(searchParams.page ?? '1');
  const statusParam = searchParams.status ? `&status=${searchParams.status}` : '';
  const result = await apiFetch<PaginatedResult<Complaint>>(
    `/admin/complaints?page=${page}&pageSize=20${statusParam}`,
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-gray-900">Complaints</h1>
        <span className="text-sm text-gray-500">{result.total} total</span>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          href="/complaints"
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            !searchParams.status ? 'bg-brand-600 text-white' : 'bg-white text-gray-600 border border-gray-200'
          }`}
        >
          All
        </Link>
        {STATUS_FILTERS.map((status) => (
          <Link
            key={status}
            href={`/complaints?status=${status}`}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              searchParams.status === status
                ? 'bg-brand-600 text-white'
                : 'bg-white text-gray-600 border border-gray-200'
            }`}
          >
            {status.replace(/_/g, ' ')}
          </Link>
        ))}
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50 text-left text-xs font-medium uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Submitted</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {result.items.map((complaint) => (
              <tr key={complaint.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <Link href={`/complaints/${complaint.id}`} className="font-medium text-brand-700 hover:underline">
                    {complaint.title}
                  </Link>
                </td>
                <td className="px-4 py-3 text-gray-600">{complaint.category}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={complaint.lifecycleStatus} />
                </td>
                <td className="px-4 py-3 text-gray-500">
                  {new Date(complaint.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
            {result.items.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                  No complaints found for this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>
          Page {result.page} of {Math.max(1, Math.ceil(result.total / result.pageSize))}
        </span>
        <div className="flex gap-2">
          {page > 1 && (
            <Link
              href={`/complaints?page=${page - 1}${searchParams.status ? `&status=${searchParams.status}` : ''}`}
              className="rounded-md border border-gray-200 bg-white px-3 py-1 hover:bg-gray-50"
            >
              Previous
            </Link>
          )}
          {page * result.pageSize < result.total && (
            <Link
              href={`/complaints?page=${page + 1}${searchParams.status ? `&status=${searchParams.status}` : ''}`}
              className="rounded-md border border-gray-200 bg-white px-3 py-1 hover:bg-gray-50"
            >
              Next
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
