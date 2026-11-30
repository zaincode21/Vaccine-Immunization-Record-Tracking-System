import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, UserRound, Lock, SwatchBook } from 'lucide-react';
import api from '../api/axios';
import Toast from '../components/Toast';
import PageHeader from '../components/PageHeader';
import { useAuth } from '../context/AuthContext';

const Settings = () => {
  const { user } = useAuth();
  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName ?? '',
    lastName: user?.lastName ?? '',
  });
  const [passwordForm, setPasswordForm] = useState({ newPassword: '', confirmPassword: '' });
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    setProfileLoading(true);
    try {
      await api.put(`/users/${user.id}`, { ...profileForm, role: user.role, isActive: true });
      setToast({ message: 'Profile updated', type: 'success' });
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Could not update profile', type: 'error' });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setToast({ message: 'Passwords do not match', type: 'error' });
      return;
    }
    setPasswordLoading(true);
    try {
      await api.put(`/users/${user.id}`, {
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        isActive: true,
        password: passwordForm.newPassword,
      });
      setPasswordForm({ newPassword: '', confirmPassword: '' });
      setToast({ message: 'Password updated', type: 'success' });
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Could not update password', type: 'error' });
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <PageHeader
        title="Settings"
        description="Your account details, password, and page appearance"
        actions={(
          <Link to="/settings/buttons" className="btn-ghost">
            <SwatchBook className="h-4 w-4" aria-hidden="true" />
            Customize button colors
          </Link>
        )}
      />

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <form onSubmit={handleProfileSubmit} className="panel p-5">
          <h2 className="flex items-center gap-2 text-[13px] font-semibold text-ink">
            <UserRound className="h-4 w-4 text-pine" aria-hidden="true" />
            Profile
          </h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="field">
              <label className="label" htmlFor="firstName">
                First name<span className="label-req">*</span>
              </label>
              <input
                id="firstName"
                className="input"
                required
                value={profileForm.firstName}
                onChange={(event) => setProfileForm((prev) => ({ ...prev, firstName: event.target.value }))}
              />
            </div>
            <div className="field">
              <label className="label" htmlFor="lastName">
                Last name<span className="label-req">*</span>
              </label>
              <input
                id="lastName"
                className="input"
                required
                value={profileForm.lastName}
                onChange={(event) => setProfileForm((prev) => ({ ...prev, lastName: event.target.value }))}
              />
            </div>
            <div className="field sm:col-span-2">
              <label className="label" htmlFor="email">
                Email
              </label>
              <input id="email" className="input" value={user?.email ?? ''} disabled />
            </div>
            <div className="field sm:col-span-2">
              <label className="label" htmlFor="role">
                Role
              </label>
              <input
                id="role"
                className="input"
                value={user?.role === 'admin' ? 'Admin' : 'Healthcare worker'}
                disabled
              />
            </div>
          </div>

          <div className="mt-5 border-t border-line-soft pt-4">
            <button type="submit" className="btn-primary" disabled={profileLoading}>
              <Check className="h-4 w-4" aria-hidden="true" />
              {profileLoading ? 'Saving…' : 'Update profile'}
            </button>
          </div>
        </form>

        <form onSubmit={handlePasswordSubmit} className="panel h-fit p-5">
          <h2 className="flex items-center gap-2 text-[13px] font-semibold text-ink">
            <Lock className="h-4 w-4 text-pine" aria-hidden="true" />
            Change password
          </h2>

          <div className="mt-4 grid gap-4">
            <div className="field">
              <label className="label" htmlFor="newPassword">
                New password<span className="label-req">*</span>
              </label>
              <input
                id="newPassword"
                type="password"
                className="input"
                minLength={6}
                autoComplete="new-password"
                required
                value={passwordForm.newPassword}
                onChange={(event) => setPasswordForm((prev) => ({ ...prev, newPassword: event.target.value }))}
              />
            </div>
            <div className="field">
              <label className="label" htmlFor="confirmPassword">
                Confirm new password<span className="label-req">*</span>
              </label>
              <input
                id="confirmPassword"
                type="password"
                className="input"
                minLength={6}
                autoComplete="new-password"
                required
                value={passwordForm.confirmPassword}
                onChange={(event) => setPasswordForm((prev) => ({ ...prev, confirmPassword: event.target.value }))}
              />
            </div>
          </div>

          <div className="mt-5 border-t border-line-soft pt-4">
            <button type="submit" className="btn-primary" disabled={passwordLoading}>
              <Check className="h-4 w-4" aria-hidden="true" />
              {passwordLoading ? 'Updating…' : 'Update password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Settings;
