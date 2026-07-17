import Link from 'next/link';
import { PublishButton } from '@/components/PublishButton';
import { StatusBadge } from '@/components/StatusBadge';
import { apiFetch } from '@/lib/api';
import { Notice, PaginatedResult } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function NoticesPage() {
  const result = await apiFetch<PaginatedResult<Notice>>('/admin/notices?pageSize=50');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-gray-900">Notices</h1>
        <Link
          href="/notices/new"
          className="rounded-md bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700"
        >
          New notice
        </Link>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50 text-left text-xs font-medium uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Emergency</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {result.items.map((notice) => (
              <tr key={notice.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800">{notice.category}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={notice.status} />
                </td>
                <td className="px-4 py-3 text-gray-500">{notice.isEmergency ? 'Yes' : '—'}</td>
                <td className="px-4 py-3 text-gray-500">
                  {new Date(notice.createdAt).toLocaleDateString()}
                </td>
                <td className="px-4 py-3 text-right">
                  {notice.status !== 'published' && <PublishButton id={notice.id} />}
                </td>
              </tr>
            ))}
            {result.items.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                  No notices yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
