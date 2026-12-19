import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  MapPin,
  Briefcase,
  Calendar,
  CalendarClock,
  Pencil,
  Trash2,
  FileText,
  StickyNote,
  Video,
} from 'lucide-react';
import { applicationService } from '../services/applicationService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatDateTime = (dateStr) => {
  if (!dateStr) return 'Not scheduled';
  return new Date(dateStr).toLocaleString('en-US', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

export default function ApplicationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await applicationService.getById(id);
        setApplication(res.application);
      } catch (err) {
        setError(extractErrorMessage(err, 'Unable to load application details.'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await applicationService.remove(id);
      showToast('Application deleted.');
      navigate('/applications', { replace: true });
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to delete application.'), 'error');
      setDeleting(false);
      setConfirmOpen(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading application..." />;
  }

  if (error || !application) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="card p-8 text-center">
          <p className="text-sm font-medium text-rose-600">{error || 'Application not found.'}</p>
          <Link to="/applications" className="btn-secondary mt-4">
            <ArrowLeft className="h-4 w-4" />
            Back to Applications
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/applications"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Applications
        </Link>

        <div className="flex items-center gap-2">
          <Link to={`/applications/${id}/edit`} className="btn-secondary py-2">
            <Pencil className="h-4 w-4" />
            Edit
          </Link>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="btn-danger py-2"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>

      {/* Header Card */}
      <div className="card p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {application.companyName}
              </h2>
              <p className="mt-0.5 text-base font-medium text-slate-600">{application.jobRole}</p>
            </div>
          </div>
          <StatusBadge status={application.status} />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3">
          <div className="flex items-center gap-2.5 text-sm text-slate-600">
            <Briefcase className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{application.jobType}</span>
          </div>
          <div className="flex items-center gap-2.5 text-sm text-slate-600">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{application.location}</span>
          </div>
          <div className="flex items-center gap-2.5 text-sm text-slate-600">
            <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
            <span>Applied {formatDate(application.applicationDate)}</span>
          </div>
        </div>
      </div>

      {/* Interview Section */}
      <div className="card p-6">
        <div className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <CalendarClock className="h-5 w-5 text-amber-500" />
          <h3>Interview Schedule</h3>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Interview Date & Time
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {formatDateTime(application.interviewDate)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Video className="h-3.5 w-3.5" />
              Details / Meeting Link
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
              {application.interviewDetails || 'No interview details added yet.'}
            </p>
          </div>
        </div>
      </div>

      {/* Description & Notes */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <FileText className="h-5 w-5 text-brand-600" />
            <h3>Job Description</h3>
          </div>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
            {application.description || 'No job description recorded.'}
          </p>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <StickyNote className="h-5 w-5 text-emerald-600" />
            <h3>Personal Notes</h3>
          </div>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
            {application.notes || 'No personal notes added yet.'}
          </p>
        </div>
      </div>

      <p className="text-xs text-slate-400">
        Last updated on {formatDate(application.updatedAt || application.createdAt)}
      </p>

      <ConfirmModal
        isOpen={confirmOpen}
        title="Delete application?"
        message={`This will permanently remove your ${application.jobRole} application at ${application.companyName}.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => !deleting && setConfirmOpen(false)}
      />
    </div>
  );
}
