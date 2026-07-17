'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';

const SAMPLE_ROWS = JSON.stringify(
  [
    { type: 'income', category: 'Property tax', allocatedAmount: 500000, utilizedAmount: 0 },
    { type: 'expense', category: 'Road maintenance', allocatedAmount: 200000, utilizedAmount: 50000 },
  ],
  null,
  2,
);

/**
 * Backend accepts pre-parsed JSON rows (see backend/README.md - CSV/XLSX
 * parsing is a follow-up). This form is the interim "controlled import
 * template" until a client-side parser is wired in.
 */
export function BudgetImportForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(new Date().getFullYear());
  const [fileName, setFileName] = useState('budget.json');
  const [rowsText, setRowsText] = useState(SAMPLE_ROWS);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const rows = JSON.parse(rowsText);
      const res = await fetch('/api/backend/budget-imports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ year, fileName, rows }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data.errorCount ? `${data.message} (${data.errorCount} row errors)` : data.message ?? 'Import failed',
        );
      }
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed - check the JSON is valid');
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="rounded-md bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700"
      >
        New import
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Fiscal year</label>
          <input
            required
            type="number"
            value={year}
            onChange={(event) => setYear(Number(event.target.value))}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Source file name</label>
          <input
            required
            value={fileName}
            onChange={(event) => setFileName(event.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Rows (JSON)</label>
        <textarea
          required
          value={rowsText}
          onChange={(event) => setRowsText(event.target.value)}
          rows={8}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 font-mono text-xs focus:border-brand-500 focus:outline-none"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {submitting ? 'Validating…' : 'Submit import'}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-md border border-gray-200 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
