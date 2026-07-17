const COLORS: Record<string, string> = {
  submitted: 'bg-gray-100 text-gray-700',
  acknowledged: 'bg-blue-100 text-blue-700',
  assigned: 'bg-indigo-100 text-indigo-700',
  in_progress: 'bg-amber-100 text-amber-700',
  pending_verification: 'bg-purple-100 text-purple-700',
  closed: 'bg-green-100 text-green-700',
  reopened: 'bg-red-100 text-red-700',
  draft: 'bg-gray-100 text-gray-700',
  scheduled: 'bg-amber-100 text-amber-700',
  published: 'bg-green-100 text-green-700',
  pending: 'bg-gray-100 text-gray-700',
  validated: 'bg-blue-100 text-blue-700',
  failed: 'bg-red-100 text-red-700',
  approved: 'bg-green-100 text-green-700',
};

export function StatusBadge({ status }: { status: string }) {
  const classes = COLORS[status] ?? 'bg-gray-100 text-gray-700';
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${classes}`}>
      {status.replace(/_/g, ' ')}
    </span>
  );
}
