import { apiFetch } from '@/lib/api';
import { AuditEvent, PaginatedResult } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AuditPage({
  searchParams,
}: {
  searchParams: { page?: string };
}) {
  const page = Number(searchParams.page ?? '1');
  const result = await apiFetch<PaginatedResult<AuditEvent>>(
    `/admin/audit?page=${page}&pageSize=50`,
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-gray-900">Audit log</h1>
        <span className="text-sm text-gray-500">{result.total} events</span>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50 text-left text-xs font-medium uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Entity</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">When</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {result.items.map((event) => (
              <tr key={event.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-xs text-gray-800">{event.action}</td>
                <td className="px-4 py-3 text-gray-600">
                  {event.entityType}
                  {event.entityId && <span className="text-gray-400"> #{event.entityId.slice(0, 8)}</span>}
                </td>
                <td className="px-4 py-3 font-mono text-xs text-gray-500">{event.actorId.slice(0, 8)}</td>
                <td className="px-4 py-3 text-gray-500">{new Date(event.createdAt).toLocaleString()}</td>
              </tr>
            ))}
            {result.items.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                  No audit events recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
