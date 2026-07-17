import { AssetForm } from '@/components/AssetForm';
import { apiFetch } from '@/lib/api';
import { Asset, PaginatedResult } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AssetsPage() {
  const result = await apiFetch<PaginatedResult<Asset>>('/assets?pageSize=50');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-gray-900">Assets</h1>
        <span className="text-sm text-gray-500">{result.total} registered</span>
      </div>

      <AssetForm />

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50 text-left text-xs font-medium uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Condition</th>
              <th className="px-4 py-3">Ownership</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {result.items.map((asset) => (
              <tr key={asset.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800">{asset.name}</td>
                <td className="px-4 py-3 text-gray-600">{asset.category.replace(/_/g, ' ')}</td>
                <td className="px-4 py-3 text-gray-600">{asset.condition}</td>
                <td className="px-4 py-3 text-gray-500">{asset.ownership ?? '—'}</td>
              </tr>
            ))}
            {result.items.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                  No assets registered yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
