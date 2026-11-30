import { useState } from 'react';
import { Check } from 'lucide-react';
import api from '../../api/axios';
import Modal from '../../components/Modal';

const EMPTY = {
  name: '',
  diseasePrevented: '',
  description: '',
  numberOfDoses: 1,
  doseIntervalDays: '',
  recommendedAge: '',
  isActive: true,
};

const VaccineForm = ({ vaccine, onClose, onSaved }) => {
  const [form, setForm] = useState(() => (vaccine ? { ...EMPTY, ...vaccine } : EMPTY));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (vaccine) await api.put(`/vaccines/${vaccine.id}`, form);
      else await api.post('/vaccines', form);
      onSaved();
    } catch (err) {
      setError(err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Could not save vaccine');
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
      title={vaccine ? 'Edit vaccine' : 'Add vaccine'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" form="vaccine-form" className="btn-primary" disabled={saving}>
            <Check className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Saving…' : 'Save vaccine'}
          </button>
        </>
      }
    >
      <form id="vaccine-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p role="alert" className="rounded-md border border-[#EFC7C0] bg-alert-tint px-3 py-2 text-[12.5px] text-alert">
            {error}
          </p>
        )}

        <div className="field">
          <label className="label" htmlFor="name">
            Vaccine name<span className="label-req">*</span>
          </label>
          <input className="input" required {...bind('name')} />
        </div>

        <div className="field">
          <label className="label" htmlFor="diseasePrevented">
            Disease prevented<span className="label-req">*</span>
          </label>
          <input className="input" required {...bind('diseasePrevented')} />
        </div>

        <div className="field">
          <label className="label" htmlFor="description">
            Description
          </label>
          <textarea className="input" rows={2} {...bind('description')} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label className="label" htmlFor="numberOfDoses">
              Number of doses<span className="label-req">*</span>
            </label>
            <input className="input" type="number" min={1} required {...bind('numberOfDoses')} />
          </div>
          <div className="field">
            <label className="label" htmlFor="doseIntervalDays">
              Dose interval (days)
            </label>
            <input className="input" type="number" min={0} {...bind('doseIntervalDays')} />
            <p className="mt-1 text-xs text-muted">Used to calculate the date of each dose after Dose 1.</p>
          </div>
        </div>

        <div className="field">
          <label className="label" htmlFor="recommendedAge">
            Recommended age
          </label>
          <input className="input" placeholder="e.g. At birth or 5 weeks" {...bind('recommendedAge')} />
          <p className="mt-1 text-xs text-muted">The first appointment date is calculated from the patient’s birth date and this age.</p>
        </div>

        <label className="flex items-center gap-2 text-[12.5px] font-medium text-ink-soft" htmlFor="isActive">
          <input
            id="isActive"
            type="checkbox"
            className="h-4 w-4 accent-[#0E5C4A]"
            checked={Boolean(form.isActive)}
            onChange={(event) => setForm((prev) => ({ ...prev, isActive: event.target.checked }))}
          />
          Active — available when recording vaccinations
        </label>
      </form>
    </Modal>
  );
};

export default VaccineForm;
