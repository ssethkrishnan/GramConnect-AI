import { ApproveImportButton } from '@/components/ApproveImportButton';
import { BudgetImportForm } from '@/components/BudgetImportForm';
import { StatusBadge } from '@/components/StatusBadge';
import { apiFetch } from '@/lib/api';
import { BudgetImport, CurrentUser } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function BudgetPage() {
  const user = await apiFetch<CurrentUser>('/me');
  const [imports, dashboard] = await Promise.all([
    apiFetch<BudgetImport[]>('/budget-imports'),
    apiFetch<{ year: number | null; entries: unknown[] }>(
      `/budget-dashboard?panchayatId=${user.panchayatId}`,
    ),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-gray-900">Budget transparency</h1>
        <BudgetImportForm />
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-1 text-sm font-semibold text-gray-700">Currently published</h2>
        <p className="text-sm text-gray-500">
          {dashboard.year
            ? `FY ${dashboard.year} - ${dashboard.entries.length} line items visible on the public dashboard`
            : 'Nothing published yet for this panchayat.'}
        </p>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50 text-left text-xs font-medium uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">File</th>
              <th className="px-4 py-3">Rows</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Submitted</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {imports.map((budgetImport) => (
              <tr key={budgetImport.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800">{budgetImport.fileName}</td>
                <td className="px-4 py-3 text-gray-600">{budgetImport.rowCount ?? '—'}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={budgetImport.status} />
                </td>
                <td className="px-4 py-3 text-gray-500">
                  {new Date(budgetImport.createdAt).toLocaleDateString()}
                </td>
                <td className="px-4 py-3 text-right">
                  {budgetImport.status === 'validated' && <ApproveImportButton id={budgetImport.id} />}
                </td>
              </tr>
            ))}
            {imports.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                  No budget imports submitted yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
