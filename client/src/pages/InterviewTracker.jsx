import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, MapPin, Video, Pencil, Plus } from 'lucide-react';
import { applicationService } from '../services/applicationService';
import { extractErrorMessage } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const formatDateTime = (dateStr) => {
  if (!dateStr) return 'Date TBD';
  return new Date(dateStr).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

export default function InterviewTracker() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await applicationService.getAll({
        hasInterview: 'true',
        sortBy: 'interviewDate',
        order: 'asc',
      });
      setApplications(res.applications || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load interviews.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const { upcoming, past, unscheduled } = useMemo(() => {
    const now = new Date();
    const groups = { upcoming: [], past: [], unscheduled: [] };
    for (const app of applications) {
      if (!app.interviewDate) {
        groups.unscheduled.push(app);
      } else if (new Date(app.interviewDate) >= now) {
        groups.upcoming.push(app);
      } else {
        groups.past.push(app);
      }
    }
    return groups;
  }, [applications]);

  if (loading) return <LoadingSpinner label="Loading interview schedule..." />;

  if (error) {
    return (
      <div className="card p-8 text-center">
        <p className="text-sm font-medium text-rose-600">{error}</p>
        <button type="button" onClick={load} className="btn-secondary mt-4">
          Retry
        </button>
      </div>
    );
  }

  const renderSection = (title, subtitle, items, badgeClass) => (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}>
          {items.length}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((app) => (
          <div key={app._id} className="card flex flex-col justify-between p-5">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Link
                    to={`/applications/${app._id}`}
                    className="text-base font-bold text-slate-900 hover:text-brand-600"
                  >
                    {app.companyName}
                  </Link>
                  <p className="text-sm text-slate-500">{app.jobRole}</p>
                </div>
                <StatusBadge status={app.status} />
              </div>

              <div className="mt-4 space-y-2 text-sm text-slate-600">
                <div className="flex items-center gap-2 font-medium text-slate-800">
                  <CalendarClock className="h-4 w-4 shrink-0 text-amber-500" />
                  <span>{formatDateTime(app.interviewDate)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                  <span>{app.location}</span>
                </div>
                {app.interviewDetails && (
                  <div className="flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                    <Video className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500" />
                    <span className="whitespace-pre-wrap">{app.interviewDetails}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
              <Link to={`/applications/${app._id}`} className="btn-secondary py-1.5 text-xs">
                View Details
              </Link>
              <Link to={`/applications/${app._id}/edit`} className="btn-secondary py-1.5 text-xs">
                <Pencil className="h-3.5 w-3.5" />
                Update
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  if (applications.length === 0) {
    return (
      <div className="card">
        <EmptyState
          icon={CalendarClock}
          title="No interviews scheduled yet"
          description="When you update an application status to Interview or add an interview date, it will automatically appear here."
          action={
            <Link to="/applications/new" className="btn-primary">
              <Plus className="h-4 w-4" />
              Add Application
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {upcoming.length > 0 &&
        renderSection(
          'Upcoming Interviews',
          'Scheduled rounds coming up next',
          upcoming,
          'bg-amber-50 text-amber-700'
        )}

      {unscheduled.length > 0 &&
        renderSection(
          'Pending Scheduling',
          'Marked as Interview without a confirmed date yet',
          unscheduled,
          'bg-brand-50 text-brand-700'
        )}

      {past.length > 0 &&
        renderSection(
          'Past Interviews',
          'Previously completed interview rounds',
          past,
          'bg-slate-100 text-slate-600'
        )}
    </div>
  );
}
