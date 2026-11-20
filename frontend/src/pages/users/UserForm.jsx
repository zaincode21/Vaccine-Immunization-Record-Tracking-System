import { useState } from 'react';
import { Check } from 'lucide-react';
import api from '../../api/axios';
import Modal from '../../components/Modal';

const EMPTY = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  role: 'healthcare_worker',
  isActive: true,
};

const UserForm = ({ user, onClose, onSaved }) => {
  const title = user ? 'Edit user' : 'Add user';
  const [form, setForm] = useState(() =>
    user
      ? {
          firstName: user.firstName ?? '',
          lastName: user.lastName ?? '',
          email: user.email ?? '',
          password: '',
          role: user.role ?? 'healthcare_worker',
          isActive: user.isActive ?? true,
        }
      : EMPTY,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (user) await api.put(`/users/${user.id}`, form);
      else await api.post('/users', form);
      onSaved();
    } catch (err) {
      setError(err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Could not save user');
    } finally {
      setSaving(false);
    }
  };

  const bind = (field) => ({
    id: field,
    value: form[field] ?? '',
    onChange: (event) => setForm((prev) => ({ ...prev, [field]: event.target.value })),
  });

  return (
    <Modal
      open
      title={title}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" form="user-form" className="btn-primary" disabled={saving}>
            <Check className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Saving…' : 'Save user'}
          </button>
        </>
      }
    >
      <form id="user-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p role="alert" className="rounded-md border border-[#EFC7C0] bg-alert-tint px-3 py-2 text-[12.5px] text-alert">
            {error}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label className="label" htmlFor="firstName">
              First name<span className="label-req">*</span>
            </label>
            <input className="input" required {...bind('firstName')} />
          </div>
          <div className="field">
            <label className="label" htmlFor="lastName">
              Last name<span className="label-req">*</span>
            </label>
            <input className="input" required {...bind('lastName')} />
          </div>
        </div>

        <div className="field">
          <label className="label" htmlFor="email">
            Email<span className="label-req">*</span>
          </label>
          <input className="input" type="email" required disabled={Boolean(user)} {...bind('email')} />
        </div>

        <div className="field">
          <label className="label" htmlFor="password">
            {user ? 'New password' : 'Password'}
            {!user && <span className="label-req">*</span>}
          </label>
          <input
            className="input"
            type="password"
            minLength={6}
            required={!user}
            autoComplete="new-password"
            placeholder={user ? 'Leave blank to keep current password' : undefined}
            {...bind('password')}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label className="label" htmlFor="role">
              Role<span className="label-req">*</span>
            </label>
            <select className="input" required {...bind('role')}>
              <option value="healthcare_worker">Healthcare worker</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <label className="flex items-center gap-2 pt-6 text-[12.5px] font-medium text-ink-soft" htmlFor="isActive">
            <input
              id="isActive"
              type="checkbox"
              className="h-4 w-4 accent-[#0E5C4A]"
              checked={Boolean(form.isActive)}
              onChange={(event) => setForm((prev) => ({ ...prev, isActive: event.target.checked }))}
            />
            Active account
          </label>
        </div>
      </form>
    </Modal>
  );
};

export default UserForm;
