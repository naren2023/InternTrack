import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ApplicationForm from '../components/ApplicationForm';
import LoadingSpinner from '../components/LoadingSpinner';
import { applicationService } from '../services/applicationService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function EditApplication() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const res = await applicationService.getById(id);
        setApplication(res.application);
      } catch (err) {
        setLoadError(extractErrorMessage(err, 'Unable to load application.'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setServerError('');
    try {
      await applicationService.update(id, payload);
      showToast('Application updated successfully!');
      navigate(`/applications/${id}`);
    } catch (err) {
      setServerError(extractErrorMessage(err, 'Failed to update application.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading application details..." />;
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="card p-8 text-center">
          <p className="text-sm font-medium text-rose-600">{loadError}</p>
          <Link to="/applications" className="btn-secondary mt-4">
            Back to Applications
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        to={`/applications/${id}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Details
      </Link>

      <ApplicationForm
        initialData={application}
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/applications/${id}`)}
        submitLabel="Save Changes"
        submitting={submitting}
        serverError={serverError}
      />
    </div>
  );
}
