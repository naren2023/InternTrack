import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  MapPin,
  Calendar,
  Briefcase,
  ArrowUpDown,
} from 'lucide-react';
import {
  applicationService,
  APPLICATION_STATUSES,
  JOB_TYPES,
} from '../services/applicationService';
import { extractErrorMessage } from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export default function Applications() {
  const { showToast } = useToast();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [sortBy, setSortBy] = useState('applicationDate');
  const [order, setOrder] = useState('desc');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await applicationService.getAll({
        search: debouncedSearch,
        status: statusFilter,
        jobType: typeFilter,
        sortBy,
        order,
      });
      setApplications(res.applications || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to fetch applications.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, typeFilter, sortBy, order]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await applicationService.remove(deleteTarget._id);
      setApplications((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      showToast(`Deleted application for ${deleteTarget.companyName}.`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to delete application.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const toggleOrder = () => setOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'));
  const hasFilters = debouncedSearch || statusFilter !== 'All' || typeFilter !== 'All';

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setTypeFilter('All');
    setSortBy('applicationDate');
    setOrder('desc');
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="card p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              maxLength={100}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company, role, location, or notes..."
              className="input-field pl-10"
              aria-label="Search applications"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field sm:w-40"
              aria-label="Filter by status"
            >
              <option value="All">All Statuses</option>
              {APPLICATION_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="input-field sm:w-36"
              aria-label="Filter by job type"
            >
              <option value="All">All Types</option>
              {JOB_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-field sm:w-44"
              aria-label="Sort by"
            >
              <option value="applicationDate">Sort: Applied Date</option>
              <option value="interviewDate">Sort: Interview Date</option>
              <option value="companyName">Sort: Company</option>
              <option value="status">Sort: Status</option>
            </select>

            <button
              type="button"
              onClick={toggleOrder}
              className="btn-secondary justify-center px-3 py-2.5"
              title={`Order: ${order === 'desc' ? 'Newest first' : 'Oldest first'}`}
              aria-label="Toggle sort order"
            >
              <ArrowUpDown className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase">{order}</span>
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span>
            Showing <strong className="text-slate-700">{applications.length}</strong> application
            {applications.length === 1 ? '' : 's'}
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-brand-600 hover:text-brand-700"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="card overflow-hidden">
        {loading ? (
          <LoadingSpinner label="Fetching applications..." />
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-rose-600">{error}</p>
            <button type="button" onClick={fetchApplications} className="btn-secondary mt-4">
              Retry
            </button>
          </div>
        ) : applications.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title={hasFilters ? 'No matching applications' : 'No applications tracked yet'}
            description={
              hasFilters
                ? 'Try adjusting your search keywords or clearing your active filters.'
                : 'Add your first internship or job application to begin tracking your progress.'
            }
            action={
              hasFilters ? (
                <button type="button" onClick={resetFilters} className="btn-secondary">
                  Reset filters
                </button>
              ) : (
                <Link to="/applications/new" className="btn-primary">
                  <Plus className="h-4 w-4" />
                  Add Application
                </Link>
              )
            }
          />
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-3.5">Company & Role</th>
                    <th className="px-4 py-3.5">Type</th>
                    <th className="px-4 py-3.5">Location</th>
                    <th className="px-4 py-3.5">Applied Date</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((app) => (
                    <tr key={app._id} className="transition-colors hover:bg-slate-50/60">
                      <td className="px-6 py-4">
                        <Link
                          to={`/applications/${app._id}`}
                          className="font-semibold text-slate-900 hover:text-brand-600"
                        >
                          {app.companyName}
                        </Link>
                        <p className="text-xs text-slate-500">{app.jobRole}</p>
                      </td>
                      <td className="px-4 py-4">
                        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                          {app.jobType}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-slate-600">{app.location}</td>
                      <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                        {formatDate(app.applicationDate)}
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            to={`/applications/${app._id}`}
                            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                            title="View details"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link
                            to={`/applications/${app._id}/edit`}
                            className="rounded-lg p-2 text-slate-500 hover:bg-brand-50 hover:text-brand-700"
                            title="Edit application"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(app)}
                            className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete application"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="divide-y divide-slate-100 md:hidden">
              {applications.map((app) => (
                <div key={app._id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        to={`/applications/${app._id}`}
                        className="font-semibold text-slate-900"
                      >
                        {app.companyName}
                      </Link>
                      <p className="text-xs text-slate-500">{app.jobRole}</p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {app.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(app.applicationDate)}
                    </span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-700">
                      {app.jobType}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <Link
                      to={`/applications/${app._id}`}
                      className="btn-secondary flex-1 py-1.5 text-xs"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Link>
                    <Link
                      to={`/applications/${app._id}/edit`}
                      className="btn-secondary flex-1 py-1.5 text-xs"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(app)}
                      className="inline-flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete application?"
        message={
          deleteTarget
            ? `This will permanently delete your ${deleteTarget.jobRole} application at ${deleteTarget.companyName}.`
            : ''
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  );
}
