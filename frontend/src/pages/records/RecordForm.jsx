import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import api from '../../api/axios';
import Toast from '../../components/Toast';
import PageHeader from '../../components/PageHeader';
import PatientPicker from '../../components/PatientPicker';
import { todayISO } from '../../utils/format';

const emptyForm = {
  patientId: '',
  vaccineId: '',
  doseNumber: 1,
  vaccinationDate: todayISO(),
  batchNumber: '',
  nextDoseDate: '',
  notes: '',
};

const RecordForm = () => {
  const [vaccines, setVaccines] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [searchParams] = useSearchParams();
  const prePatientId = searchParams.get('patientId');
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get('/vaccines')
      .then((res) => setVaccines((res.data ?? []).filter((vaccine) => vaccine.isActive)))
      .catch(() => setToast({ message: 'Failed to load vaccines', type: 'error' }));
  }, []);

  useEffect(() => {
    if (!prePatientId) return;
    let active = true;
    api
      .get(`/patients/${prePatientId}`)
      .then((res) => {
        if (!active) return;
        setSelectedPatient(res.data);
        setForm((prev) => ({ ...prev, patientId: res.data.id }));
      })
      .catch(() => active && setToast({ message: 'Failed to load patient', type: 'error' }));
    return () => {
      active = false;
    };
  }, [prePatientId]);

  const selectedVaccine = useMemo(
    () => vaccines.find((vaccine) => String(vaccine.id) === String(form.vaccineId)),
    [vaccines, form.vaccineId],
  );

  const doseOptions = useMemo(
    () => Array.from({ length: selectedVaccine?.numberOfDoses || 4 }, (_, index) => index + 1),
    [selectedVaccine],
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.patientId) {
      setToast({ message: 'Select a patient first', type: 'error' });
      return;
    }
    setLoading(true);
    try {
      await api.post('/vaccination-records', {
        ...form,
        doseNumber: Number(form.doseNumber),
        batchNumber: form.batchNumber.trim() || null,
        nextDoseDate: form.nextDoseDate || null,
        notes: form.notes.trim() || null,
      });
      setToast({ message: 'Vaccination recorded', type: 'success' });
      setTimeout(() => navigate('/records'), 1200);
    } catch (err) {
      setToast({
        message: err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Could not record vaccination',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const bind = (field) => ({
    id: field,
    value: form[field],
    onChange: (event) => setForm((prev) => ({ ...prev, [field]: event.target.value })),
  });

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <PageHeader title="Record vaccination" backTo="/records" backLabel="Vaccination records" />

      <form onSubmit={handleSubmit} className="panel mt-4 max-w-3xl p-6">
        <PatientPicker
          selected={selectedPatient}
          onSelect={(patient) => {
            setSelectedPatient(patient);
            setForm((prev) => ({ ...prev, patientId: patient?.id ?? '' }));
          }}
          hint="Type at least two characters to search."
        />

        <div className="mt-6 border-t border-line-soft pt-6">
          <p className="group-label">Dose</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="field">
              <label className="label" htmlFor="vaccineId">
                Vaccine<span className="label-req">*</span>
              </label>
              <select
                className="input"
                required
                {...bind('vaccineId')}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, vaccineId: event.target.value, doseNumber: 1 }))
                }
              >
                <option value="">Select vaccine</option>
                {vaccines.map((vaccine) => (
                  <option key={vaccine.id} value={vaccine.id}>
                    {vaccine.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label className="label" htmlFor="doseNumber">
                Dose number<span className="label-req">*</span>
              </label>
              <select className="input" required {...bind('doseNumber')}>
                {doseOptions.map((dose) => (
                  <option key={dose} value={dose}>
                    Dose {dose}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label className="label" htmlFor="vaccinationDate">
                Vaccination date<span className="label-req">*</span>
              </label>
              <input className="input" type="date" max={todayISO()} required {...bind('vaccinationDate')} />
            </div>

            <div className="field">
              <label className="label" htmlFor="batchNumber">
                Batch number
              </label>
              <input className="input" placeholder="BN-2026-001" {...bind('batchNumber')} />
            </div>

            <div className="field">
              <label className="label" htmlFor="nextDoseDate">
                Next dose date
              </label>
              <input className="input" type="date" min={todayISO()} {...bind('nextDoseDate')} />
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-line-soft pt-6">
          <div className="field">
            <label className="label" htmlFor="notes">
              Notes
            </label>
            <textarea className="input" rows={2} placeholder="Observations following administration" {...bind('notes')} />
          </div>
        </div>

        <div className="mt-6 flex gap-2.5 border-t border-line-soft pt-5">
          <button type="submit" className="btn-primary" disabled={loading}>
            <Check className="h-4 w-4" aria-hidden="true" />
            {loading ? 'Saving…' : 'Record vaccination'}
          </button>
          <button type="button" className="btn-ghost" onClick={() => navigate('/records')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default RecordForm;
