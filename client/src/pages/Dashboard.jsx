import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Send,
  Star,
  CalendarClock,
  XCircle,
  Trophy,
  ArrowRight,
  MapPin,
  Plus,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { applicationService } from '../services/applicationService';
import { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatDateTime = (dateStr) => {
  if (!dateStr) return 'TBD';
  return new Date(dateStr).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await applicationService.getStats();
      setStats(res.stats);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard statistics.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading your analytics..." />;
  }

  if (error) {
    return (
      <div className="card p-8 text-center">
        <p className="text-sm font-medium text-rose-600">{error}</p>
        <button type="button" onClick={fetchStats} className="btn-secondary mt-4">
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    );
  }

  const nonZeroDistribution = (stats?.statusDistribution || []).filter((item) => item.value > 0);
  const firstName = user?.name?.split(' ')[0] || 'Student';

  return (
    <div className="space-y-6">
      <div className="card flex flex-col justify-between gap-4 bg-gradient-to-r from-brand-600 via-brand-700 to-slate-900 p-6 text-white sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
            Good to see you, {firstName}
          </h2>
          <p className="mt-1 text-sm text-indigo-100">
            {stats?.total
              ? `You are tracking ${stats.total} application${
                  stats.total === 1 ? '' : 's'
                } with a ${stats.responseRate}% response rate.`
              : 'Start by adding your first internship or job application to unlock live analytics.'}
          </p>
        </div>
        <Link
          to="/applications/new"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-brand-700 shadow-sm transition hover:bg-indigo-50"
        >
          <Plus className="h-4 w-4" />
          Track New Role
        </Link>
      </div>

      {/* 6 KPI Stat Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total" value={stats?.total ?? 0} icon={Briefcase} accent="indigo" />
        <StatCard label="Applied" value={stats?.applied ?? 0} icon={Send} accent="blue" />
        <StatCard label="Shortlisted" value={stats?.shortlisted ?? 0} icon={Star} accent="violet" />
        <StatCard label="Interview" value={stats?.interview ?? 0} icon={CalendarClock} accent="amber" />
        <StatCard label="Rejected" value={stats?.rejected ?? 0} icon={XCircle} accent="rose" />
        <StatCard label="Selected" value={stats?.selected ?? 0} icon={Trophy} accent="emerald" />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Application Status Distribution</h3>
              <p className="text-xs text-slate-500">Breakdown across all stages</p>
            </div>
          </div>

          {nonZeroDistribution.length === 0 ? (
            <EmptyState
              title="No data yet"
              description="Add applications to visualize your status breakdown."
            />
          ) : (
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <div className="h-64 w-full sm:w-3/5">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={nonZeroDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={58}
                      outerRadius={88}
                      paddingAngle={3}
                      dataKey="value"
                      nameKey="name"
                    >
                      {nonZeroDistribution.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid #e2e8f0',
                        fontSize: '13px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-full space-y-2.5 sm:w-2/5">
                {(stats?.statusDistribution || []).map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-slate-600">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name}
                    </span>
                    <span className="tabular-nums font-semibold text-slate-900">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="card p-6">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-slate-900">Monthly Activity</h3>
            <p className="text-xs text-slate-500">Applications submitted over the last 6 months</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats?.monthlyTrend || []}
                margin={{ top: 10, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    fontSize: '13px',
                  }}
                />
                <Bar dataKey="count" name="Applications" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Applications & Upcoming Interviews */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Recent Applications</h3>
              <p className="text-xs text-slate-500">Your latest 5 tracked roles</p>
            </div>
            <Link
              to="/applications"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {!stats?.recentApplications?.length ? (
            <EmptyState
              icon={Briefcase}
              title="No applications yet"
              description="Add your first internship or job application to see it here."
              action={
                <Link to="/applications/new" className="btn-primary">
                  <Plus className="h-4 w-4" />
                  Add Application
                </Link>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Company / Role</th>
                    <th className="hidden px-4 py-3 sm:table-cell">Applied</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentApplications.map((app) => (
                    <tr key={app._id} className="transition-colors hover:bg-slate-50/60">
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-slate-900">{app.companyName}</p>
                        <p className="text-xs text-slate-500">{app.jobRole}</p>
                      </td>
                      <td className="hidden whitespace-nowrap px-4 py-3.5 text-slate-500 sm:table-cell">
                        {formatDate(app.applicationDate)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <Link
                          to={`/applications/${app._id}`}
                          className="text-sm font-medium text-brand-600 hover:text-brand-700"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Upcoming Interviews</h3>
              <p className="text-xs text-slate-500">Next scheduled rounds</p>
            </div>
            <Link
              to="/interviews"
              className="text-sm font-medium text-brand-600 hover:text-brand-700"
            >
              Tracker
            </Link>
          </div>

          {!stats?.upcomingInterviews?.length ? (
            <EmptyState
              icon={CalendarClock}
              title="No upcoming interviews"
              description="Schedule an interview date on any application to stay ahead."
            />
          ) : (
            <div className="divide-y divide-slate-100 p-2">
              {stats.upcomingInterviews.map((app) => (
                <Link
                  key={app._id}
                  to={`/applications/${app._id}`}
                  className="block rounded-xl p-4 transition-colors hover:bg-slate-50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">{app.companyName}</p>
                      <p className="truncate text-xs text-slate-500">{app.jobRole}</p>
                    </div>
                    <span className="shrink-0 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                      {formatDateTime(app.interviewDate)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      {app.location}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
