import { useState } from 'react';
import { Check } from 'lucide-react';
import api from '../../api/axios';
import Modal from '../../components/Modal';
import { todayISO } from '../../utils/format';

const RecordVaccineDrawer = ({ patient, dose, nextDose, onClose, onSaved }) => {
  const [form, setForm] = useState({
    vaccinationDate: todayISO(),
    batchNumber: '',
    nextDoseDate: nextDose?.scheduledDate || '',
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const bind = (field) => ({
    value: form[field],
    onChange: (event) => setForm((previous) => ({ ...previous, [field]: event.target.value })),
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.post('/vaccination-records', {
        patientId: patient.id,
        vaccineId: dose.vaccineId,
        doseNumber: Number(dose.doseNumber),
        vaccinationDate: form.vaccinationDate,
        batchNumber: form.batchNumber.trim() || null,
        nextDoseDate: nextDose ? form.nextDoseDate || null : null,
        notes: form.notes.trim() || null,
      });
      onSaved();
    } catch (err) {
      setError(err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Could not record vaccination.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      placement="right"
      title="Record vaccination"
      description={`${patient.firstName} ${patient.lastName} · ${patient.patientNumber}`}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" form="patient-dose-form" className="btn-primary" disabled={saving}>
            <Check className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Saving…' : 'Record vaccine'}
          </button>
        </>
      }
    >
      <form id="patient-dose-form" onSubmit={handleSubmit} className="space-y-4">
        {error && <p role="alert" className="rounded-md border border-[#EFC7C0] bg-alert-tint px-3 py-2 text-[12.5px] text-alert">{error}</p>}

        <div className="field">
          <label className="label" htmlFor="scheduled-vaccine">Vaccine<span className="label-req">*</span></label>
          <input id="scheduled-vaccine" className="input" value={dose.vaccineName} readOnly />
        </div>

        <div className="field">
          <label className="label" htmlFor="scheduled-dose">Dose number<span className="label-req">*</span></label>
          <input id="scheduled-dose" className="input" value={`Dose ${dose.doseNumber}`} readOnly />
        </div>

        <div className="field">
          <label className="label" htmlFor="vaccinationDate">Vaccination date<span className="label-req">*</span></label>
          <input id="vaccinationDate" className="input" type="date" max={todayISO()} required {...bind('vaccinationDate')} />
        </div>

        {nextDose && (
          <div className="field">
            <label className="label" htmlFor="nextDoseDate">Next dose date</label>
            <input id="nextDoseDate" className="input" type="date" {...bind('nextDoseDate')} />
            <p className="mt-1 text-xs text-muted">Prefilled from the target date for Dose {nextDose.doseNumber}.</p>
          </div>
        )}

        <div className="field">
          <label className="label" htmlFor="batchNumber">Batch number</label>
          <input id="batchNumber" className="input" placeholder="BN-2026-001" {...bind('batchNumber')} />
        </div>

        <div className="field">
          <label className="label" htmlFor="notes">Notes</label>
          <textarea id="notes" className="input" rows={3} placeholder="Observations following administration" {...bind('notes')} />
        </div>
      </form>
    </Modal>
  );
};

export default RecordVaccineDrawer;
