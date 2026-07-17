'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { ComplaintStatus } from '@/lib/types';

async function callBackend(path: string, body: Record<string, unknown>) {
  const res = await fetch(`/api/backend/${path}`, {
    method: path.includes('assignments') ? 'POST' : 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message ?? 'Action failed');
  }
  return data;
}

export function ComplaintActions({ id, status }: { id: string; status: ComplaintStatus }) {
  const router = useRouter();
  const [assigneeId, setAssigneeId] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<unknown>) {
    setError(null);
    setBusy(true);
    try {
      await action();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed');
    } finally {
      setBusy(false);
    }
  }

  async function handleAssign(event: FormEvent) {
    event.preventDefault();
    await run(() => callBackend(`complaints/${id}/assignments`, { assigneeId }));
  }

  return (
    <div className="space-y-3 rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold text-gray-700">Actions</h2>

      <textarea
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="Optional note"
        rows={2}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
      />

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex flex-wrap gap-2">
        {status === 'submitted' && (
          <button
            disabled={busy}
            onClick={() => run(() => callBackend(`complaints/${id}/acknowledge`, { note }))}
            className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Acknowledge
          </button>
        )}

        {status === 'pending_verification' && (
          <button
            disabled={busy}
            onClick={() => run(() => callBackend(`complaints/${id}/close`, { note }))}
            className="rounded-md bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
          >
            Verify &amp; close
          </button>
        )}
      </div>

      {status === 'acknowledged' && (
        <form onSubmit={handleAssign} className="flex items-end gap-2">
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-500">Assignee user ID</label>
            <input
              required
              value={assigneeId}
              onChange={(event) => setAssigneeId(event.target.value)}
              placeholder="field worker user id"
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Assign
          </button>
        </form>
      )}
    </div>
  );
}
