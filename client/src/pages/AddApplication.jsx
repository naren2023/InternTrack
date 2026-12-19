import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ApplicationForm from '../components/ApplicationForm';
import { applicationService } from '../services/applicationService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function AddApplication() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setServerError('');
    try {
      const res = await applicationService.create(payload);
      showToast('Application added successfully!');
      navigate(`/applications/${res.application._id}`);
    } catch (err) {
      setServerError(extractErrorMessage(err, 'Failed to create application.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        to="/applications"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Applications
      </Link>

      <ApplicationForm
        onSubmit={handleSubmit}
        onCancel={() => navigate('/applications')}
        submitLabel="Create Application"
        submitting={submitting}
        serverError={serverError}
      />
    </div>
  );
}
