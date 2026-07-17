import Link from 'next/link';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/complaints', label: 'Complaints' },
  { href: '/notices', label: 'Notices' },
  { href: '/assets', label: 'Assets' },
  { href: '/budget', label: 'Budget' },
  { href: '/audit', label: 'Audit log' },
];

export function Sidebar() {
  return (
    <nav className="flex w-56 shrink-0 flex-col border-r border-gray-200 bg-white px-4 py-6">
      <span className="mb-8 px-2 text-lg font-semibold text-brand-700">GramConnect</span>
      <ul className="space-y-1">
        {NAV_ITEMS.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="block rounded-md px-3 py-2 text-sm font-medium text-gray-600 hover:bg-brand-50 hover:text-brand-700"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
