'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function PublishButton({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handlePublish() {
    setBusy(true);
    try {
      const res = await fetch(`/api/backend/notices/${id}/publish`, { method: 'POST' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message ?? 'Failed to publish');
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      onClick={handlePublish}
      disabled={busy}
      className="rounded-md border border-brand-600 px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-50 disabled:opacity-50"
    >
      {busy ? 'Publishing…' : 'Publish'}
    </button>
  );
}
