import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';
import Sidebar from './Sidebar';

const PAGE_TITLES = [
  { match: '/dashboard', title: 'Dashboard', subtitle: 'Overview of your internship & job search' },
  { match: '/applications/new', title: 'Add Application', subtitle: 'Track a new opportunity' },
  { match: '/applications/', title: 'Application Details', subtitle: 'View or update your record' },
  { match: '/applications', title: 'Applications', subtitle: 'Manage, search, and filter all applications' },
  { match: '/interviews', title: 'Interview Tracker', subtitle: 'Stay prepared for upcoming rounds' },
  { match: '/profile', title: 'Profile', subtitle: 'Manage your InternTrack account' },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();

  const meta =
    PAGE_TITLES.find((item) =>
      item.match.endsWith('/') ? pathname.startsWith(item.match) : pathname === item.match
    ) || PAGE_TITLES[0];

  const isEditPage = pathname.endsWith('/edit');
  const displayTitle = isEditPage ? 'Edit Application' : meta.title;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                {displayTitle}
              </h1>
              <p className="hidden truncate text-xs text-slate-500 sm:block">{meta.subtitle}</p>
            </div>
          </div>

          {pathname !== '/applications/new' && (
            <Link to="/applications/new" className="btn-primary shrink-0 px-3.5 py-2 text-xs sm:text-sm">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add Application</span>
              <span className="sm:hidden">Add</span>
            </Link>
          )}
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
