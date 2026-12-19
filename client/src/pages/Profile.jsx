import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCircle, Mail, Calendar, LogOut, Save, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authService } from '../services/authService';
import { applicationService } from '../services/applicationService';
import { extractErrorMessage } from '../services/api';

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState({ total: 0, interview: 0, selected: 0 });

  useEffect(() => {
    setName(user?.name || '');
  }, [user?.name]);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await applicationService.getStats();
        setSummary({
          total: res.stats.total,
          interview: res.stats.interview,
          selected: res.stats.selected,
        });
      } catch {
        // Non-blocking summary on profile page
      }
    };
    loadStats();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const res = await authService.updateMe({ name: name.trim() });
      updateUser(res.user);
      showToast('Profile updated successfully.');
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast('Signed out successfully.', 'info');
    navigate('/login');
  };

  const joined = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Recently';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="card p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
              <UserCircle className="h-9 w-9" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{user?.name}</h2>
              <p className="flex items-center gap-1.5 text-sm text-slate-500">
                <Mail className="h-3.5 w-3.5" />
                {user?.email}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                <Calendar className="h-3.5 w-3.5" />
                Member since {joined}
              </p>
            </div>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            JWT Authenticated
          </span>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-slate-100 pt-6 text-center">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="tabular-nums text-2xl font-bold text-slate-900">{summary.total}</p>
            <p className="text-xs font-medium text-slate-500">Applications</p>
          </div>
          <div className="rounded-xl bg-amber-50 p-3">
            <p className="tabular-nums text-2xl font-bold text-amber-700">{summary.interview}</p>
            <p className="text-xs font-medium text-amber-700/80">Interviews</p>
          </div>
          <div className="rounded-xl bg-emerald-50 p-3">
            <p className="tabular-nums text-2xl font-bold text-emerald-700">{summary.selected}</p>
            <p className="text-xs font-medium text-emerald-700/80">Selected</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="card space-y-5 p-6">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Account Settings</h3>
          <p className="text-xs text-slate-500">Update your display name across InternTrack.</p>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className="label-text">
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="profile-email" className="label-text">
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              value={user?.email || ''}
              disabled
              className="input-field"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Changes
          </button>
        </div>
      </form>

      <div className="card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Sign Out</h3>
          <p className="text-xs text-slate-500">
            End your current session on this browser securely.
          </p>
        </div>
        <button type="button" onClick={handleLogout} className="btn-danger shrink-0">
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
