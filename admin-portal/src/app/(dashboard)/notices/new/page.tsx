'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';

export default function NewNoticePage() {
  const router = useRouter();
  const [category, setCategory] = useState('');
  const [titleTa, setTitleTa] = useState('');
  const [bodyTa, setBodyTa] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [bodyEn, setBodyEn] = useState('');
  const [targetType, setTargetType] = useState('panchayat');
  const [isEmergency, setIsEmergency] = useState(false);
  const [scheduledAt, setScheduledAt] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const translations = [
      { language: 'ta', title: titleTa, body: bodyTa },
      ...(titleEn && bodyEn ? [{ language: 'en', title: titleEn, body: bodyEn }] : []),
    ];

    try {
      const res = await fetch('/api/backend/notices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          translations,
          targets: [{ targetType }],
          isEmergency,
          scheduledAt: !isEmergency && scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message ?? 'Failed to create notice');
      }
      router.push('/notices');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create notice');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-lg font-semibold text-gray-900">New notice</h1>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <div>
          <label className="block text-sm font-medium text-gray-700">Category</label>
          <input
            required
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            placeholder="water-supply, general, emergency…"
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
        </div>

        <fieldset className="space-y-2 rounded-md border border-gray-100 p-3">
          <legend className="px-1 text-xs font-medium uppercase text-gray-500">Tamil (required)</legend>
          <input
            required
            value={titleTa}
            onChange={(event) => setTitleTa(event.target.value)}
            placeholder="தலைப்பு"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
          <textarea
            required
            value={bodyTa}
            onChange={(event) => setBodyTa(event.target.value)}
            rows={3}
            placeholder="விவரம்"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
        </fieldset>

        <fieldset className="space-y-2 rounded-md border border-gray-100 p-3">
          <legend className="px-1 text-xs font-medium uppercase text-gray-500">English (optional)</legend>
          <input
            value={titleEn}
            onChange={(event) => setTitleEn(event.target.value)}
            placeholder="Title"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
          <textarea
            value={bodyEn}
            onChange={(event) => setBodyEn(event.target.value)}
            rows={3}
            placeholder="Body"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
        </fieldset>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Target</label>
            <select
              value={targetType}
              onChange={(event) => setTargetType(event.target.value)}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            >
              <option value="panchayat">Entire panchayat</option>
              <option value="ward">Specific ward</option>
              <option value="user_group">User group</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Schedule for (optional)</label>
            <input
              type="datetime-local"
              value={scheduledAt}
              disabled={isEmergency}
              onChange={(event) => setScheduledAt(event.target.value)}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none disabled:bg-gray-100"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-red-700">
          <input
            type="checkbox"
            checked={isEmergency}
            onChange={(event) => setIsEmergency(event.target.checked)}
          />
          Emergency override - publishes immediately and is always audit-logged
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {submitting ? 'Saving…' : isEmergency ? 'Publish now' : 'Save notice'}
        </button>
      </form>
    </div>
  );
}
