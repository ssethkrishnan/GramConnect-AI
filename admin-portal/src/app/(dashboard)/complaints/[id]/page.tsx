import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ComplaintActions } from '@/components/ComplaintActions';
import { StatusBadge } from '@/components/StatusBadge';
import { ApiError, apiFetch } from '@/lib/api';
import { Complaint, ComplaintEvent } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function ComplaintDetailPage({ params }: { params: { id: string } }) {
  let complaint: Complaint;
  let timeline: ComplaintEvent[];
  try {
    [complaint, timeline] = await Promise.all([
      apiFetch<Complaint>(`/admin/complaints/${params.id}`),
      apiFetch<ComplaintEvent[]>(`/admin/complaints/${params.id}/timeline`),
    ]);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
    throw error;
  }

  return (
    <div className="space-y-6">
      <Link href="/complaints" className="text-sm text-brand-700 hover:underline">
        ← Back to complaints
      </Link>

      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">{complaint.title}</h1>
            <p className="mt-1 text-sm text-gray-500">{complaint.category}</p>
          </div>
          <StatusBadge status={complaint.lifecycleStatus} />
        </div>
        <p className="mt-4 whitespace-pre-wrap text-sm text-gray-700">{complaint.description}</p>
        {complaint.latitude && complaint.longitude && (
          <p className="mt-4 text-xs text-gray-400">
            Location: {complaint.latitude}, {complaint.longitude}
          </p>
        )}
        {complaint.slaDueAt && (
          <p className="mt-1 text-xs text-gray-400">
            SLA due: {new Date(complaint.slaDueAt).toLocaleString()}
          </p>
        )}
      </div>

      <ComplaintActions id={complaint.id} status={complaint.lifecycleStatus} />

      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-gray-700">Timeline</h2>
        <ol className="space-y-4 border-l border-gray-200 pl-4">
          {timeline.map((event) => (
            <li key={event.id} className="relative">
              <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-brand-500" />
              <div className="flex items-center gap-2 text-sm">
                <StatusBadge status={event.toStatus} />
                <span className="text-xs text-gray-400">
                  {new Date(event.createdAt).toLocaleString()}
                </span>
              </div>
              {event.note && <p className="mt-1 text-sm text-gray-600">{event.note}</p>}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
