import { redirect } from 'next/navigation';
import { LogoutButton } from '@/components/LogoutButton';
import { Sidebar } from '@/components/Sidebar';
import { ApiError, apiFetch } from '@/lib/api';
import { CurrentUser } from '@/lib/types';

async function getCurrentUser(): Promise<CurrentUser | null> {
  try {
    return await apiFetch<CurrentUser>('/me');
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw error;
  }
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-3">
          <div className="text-sm text-gray-500">
            Signed in as <span className="font-medium text-gray-800">{user.phone}</span>
            <span className="ml-2 text-xs text-gray-400">({user.roles.join(', ')})</span>
          </div>
          <LogoutButton />
        </header>
        <main className="flex-1 bg-gray-50 p-6">{children}</main>
      </div>
    </div>
  );
}
