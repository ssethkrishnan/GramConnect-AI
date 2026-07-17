'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function ApproveImportButton({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleApprove() {
    setBusy(true);
    try {
      const res = await fetch(`/api/backend/budget-imports/${id}/approve`, { method: 'POST' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message ?? 'Failed to approve');
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      onClick={handleApprove}
      disabled={busy}
      className="rounded-md border border-green-600 px-2.5 py-1 text-xs font-medium text-green-700 hover:bg-green-50 disabled:opacity-50"
    >
      {busy ? 'Approving…' : 'Approve & publish'}
    </button>
  );
}
