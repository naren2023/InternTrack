import { useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { APPLICATION_STATUSES, JOB_TYPES } from '../services/applicationService';

const formatDateInput = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
};

const formatDateTimeLocal = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}`;
};

export default function ApplicationForm({
  initialData = null,
  onSubmit,
  onCancel,
  submitLabel = 'Save Application',
  submitting = false,
  serverError = '',
}) {
  const [form, setForm] = useState({
    companyName: initialData?.companyName || '',
    jobRole: initialData?.jobRole || '',
    jobType: initialData?.jobType || 'Internship',
    location: initialData?.location || '',
    applicationDate:
      formatDateInput(initialData?.applicationDate) || new Date().toISOString().split('T')[0],
    status: initialData?.status || 'Applied',
    description: initialData?.description || '',
    notes: initialData?.notes || '',
    interviewDate: formatDateTimeLocal(initialData?.interviewDate),
    interviewDetails: initialData?.interviewDetails || '',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.companyName.trim()) nextErrors.companyName = 'Company name is required';
    if (!form.jobRole.trim()) nextErrors.jobRole = 'Job role is required';
    if (!form.location.trim()) nextErrors.location = 'Location is required';
    if (!form.applicationDate) nextErrors.applicationDate = 'Application date is required';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      companyName: form.companyName.trim(),
      jobRole: form.jobRole.trim(),
      jobType: form.jobType,
      location: form.location.trim(),
      applicationDate: new Date(`${form.applicationDate}T12:00:00`).toISOString(),
      status: form.status,
      description: form.description.trim(),
      notes: form.notes.trim(),
      interviewDate: form.interviewDate ? new Date(form.interviewDate).toISOString() : null,
      interviewDetails: form.interviewDetails.trim(),
    };

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {serverError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {serverError}
        </div>
      )}

      <div className="card p-6">
        <h2 className="text-base font-semibold text-slate-900">Role & Company Details</h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Core information about the position you applied to.
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="companyName" className="label-text">
              Company Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="companyName"
              name="companyName"
              type="text"
              value={form.companyName}
              onChange={handleChange}
              placeholder="e.g. Frigga Cloud"
              className={`input-field ${errors.companyName ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : ''}`}
            />
            {errors.companyName && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.companyName}</p>
            )}
          </div>

          <div>
            <label htmlFor="jobRole" className="label-text">
              Job Role <span className="text-rose-500">*</span>
            </label>
            <input
              id="jobRole"
              name="jobRole"
              type="text"
              value={form.jobRole}
              onChange={handleChange}
              placeholder="e.g. Software Developer Intern"
              className={`input-field ${errors.jobRole ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : ''}`}
            />
            {errors.jobRole && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.jobRole}</p>
            )}
          </div>

          <div>
            <label htmlFor="jobType" className="label-text">
              Job Type
            </label>
            <select
              id="jobType"
              name="jobType"
              value={form.jobType}
              onChange={handleChange}
              className="input-field"
            >
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="location" className="label-text">
              Location <span className="text-rose-500">*</span>
            </label>
            <input
              id="location"
              name="location"
              type="text"
              value={form.location}
              onChange={handleChange}
              placeholder="e.g. Bengaluru / Remote"
              className={`input-field ${errors.location ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : ''}`}
            />
            {errors.location && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.location}</p>
            )}
          </div>

          <div>
            <label htmlFor="applicationDate" className="label-text">
              Application Date <span className="text-rose-500">*</span>
            </label>
            <input
              id="applicationDate"
              name="applicationDate"
              type="date"
              value={form.applicationDate}
              onChange={handleChange}
              className={`input-field ${errors.applicationDate ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : ''}`}
            />
            {errors.applicationDate && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.applicationDate}</p>
            )}
          </div>

          <div>
            <label htmlFor="status" className="label-text">
              Application Status
            </label>
            <select
              id="status"
              name="status"
              value={form.status}
              onChange={handleChange}
              className="input-field"
            >
              {APPLICATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-base font-semibold text-slate-900">Interview Schedule</h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Optional details if an interview has been scheduled.
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="interviewDate" className="label-text">
              Interview Date & Time
            </label>
            <input
              id="interviewDate"
              name="interviewDate"
              type="datetime-local"
              value={form.interviewDate}
              onChange={handleChange}
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="interviewDetails" className="label-text">
              Interview Details / Meeting Link
            </label>
            <input
              id="interviewDetails"
              name="interviewDetails"
              type="text"
              value={form.interviewDetails}
              onChange={handleChange}
              placeholder="e.g. Round 1 Technical on Google Meet"
              className="input-field"
            />
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-base font-semibold text-slate-900">Description & Notes</h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Keep the job description, referral contact, or preparation notes handy.
        </p>

        <div className="mt-5 space-y-5">
          <div>
            <label htmlFor="description" className="label-text">
              Job Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              value={form.description}
              onChange={handleChange}
              placeholder="Paste key responsibilities, tech stack, or requirements..."
              className="input-field resize-y"
            />
          </div>

          <div>
            <label htmlFor="notes" className="label-text">
              Personal Notes
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={3}
              value={form.notes}
              onChange={handleChange}
              placeholder="Follow-up reminders, salary range, recruiter name..."
              className="input-field resize-y"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} disabled={submitting} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
