import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import api from '../../api/axios';
import Toast from '../../components/Toast';
import PageHeader from '../../components/PageHeader';
import Modal from '../../components/Modal';
import PatientList from './PatientList';
import { todayISO } from '../../utils/format';

const EMPTY_FORM = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  gender: '',
  guardianName: '',
  guardianEmail: '',
  phone: '',
  address: '',
};

const PatientForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isEdit) return undefined;
    let active = true;
    api
      .get(`/patients/${id}`)
      .then((res) => {
        if (!active) return;
        const patient = res.data;
        setForm({
          firstName: patient.firstName ?? '',
          lastName: patient.lastName ?? '',
          dateOfBirth: patient.dateOfBirth?.slice(0, 10) ?? '',
          gender: patient.gender ?? '',
          guardianName: patient.guardianName ?? '',
          guardianEmail: patient.guardianEmail ?? '',
          phone: patient.phone ?? '',
          address: patient.address ?? '',
        });
      })
      .catch(() => active && setToast({ message: 'Failed to load patient', type: 'error' }))
      .finally(() => active && setFetching(false));
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      if (isEdit) {
        await api.put(`/patients/${id}`, form);
        setToast({ message: 'Patient updated', type: 'success' });
      } else {
        const res = await api.post('/patients', form);
        setToast({ message: `Patient registered: ${res.data.patientNumber}`, type: 'success' });
      }
      setTimeout(() => navigate('/patients'), 1200);
    } catch (err) {
      const message =
        err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Could not save patient';
      setToast({ message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const bind = (field) => ({
    id: field,
    value: form[field],
    onChange: (event) => setForm((prev) => ({ ...prev, [field]: event.target.value })),
  });

  if (fetching) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-line border-b-pine" role="status" aria-label="Loading" />
      </div>
    );
  }

  const fields = (
    <>
      <div>
        <p className="group-label">Patient</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label className="label" htmlFor="firstName">First name<span className="label-req">*</span></label>
            <input className="input" autoComplete="given-name" required {...bind('firstName')} />
          </div>
          <div className="field">
            <label className="label" htmlFor="lastName">Last name<span className="label-req">*</span></label>
            <input className="input" autoComplete="family-name" required {...bind('lastName')} />
          </div>
          <div className="field">
            <label className="label" htmlFor="dateOfBirth">Date of birth<span className="label-req">*</span></label>
            <input className="input" type="date" max={todayISO()} required {...bind('dateOfBirth')} />
          </div>
          <div className="field">
            <label className="label" htmlFor="gender">Gender<span className="label-req">*</span></label>
            <select className="input" required {...bind('gender')}>
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-6 border-t border-line-soft pt-6">
        <p className="group-label">Contact</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label className="label" htmlFor="guardianName">Parent or guardian name</label>
            <input className="input" placeholder="For patients under 18" {...bind('guardianName')} />
          </div>
          <div className="field">
            <label className="label" htmlFor="guardianEmail">Parent or guardian email</label>
            <input className="input" type="email" placeholder="guardian@example.com" {...bind('guardianEmail')} />
            <p className="mt-1 text-xs text-muted">Receives an email after each vaccine is recorded and a reminder when the next appointment is within one month.</p>
          </div>
          <div className="field">
            <label className="label" htmlFor="phone">Phone number</label>
            <input className="input" type="tel" placeholder="+250 788 000 000" {...bind('phone')} />
          </div>
          <div className="field sm:col-span-2">
            <label className="label" htmlFor="address">Address</label>
            <textarea className="input" rows={2} placeholder="Village, sector, district" {...bind('address')} />
          </div>
        </div>
      </div>
    </>
  );

  if (!isEdit) {
    return (
      <>
        <PatientList />
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        <Modal
          open
          placement="right"
          title="Register patient"
          description="Add a patient and parent or guardian contact details."
          onClose={() => navigate('/patients')}
          footer={
            <>
              <button type="button" className="btn-ghost" onClick={() => navigate('/patients')} disabled={loading}>Cancel</button>
              <button type="submit" form="patient-form" className="btn-primary" disabled={loading}>
                <Check className="h-4 w-4" aria-hidden="true" />
                {loading ? 'Saving…' : 'Register patient'}
              </button>
            </>
          }
        >
          <form id="patient-form" onSubmit={handleSubmit} className="space-y-4">
            {fields}
          </form>
        </Modal>
      </>
    );
  }

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <PageHeader title="Edit patient" backTo="/patients" backLabel="Patients" />
      <form onSubmit={handleSubmit} className="panel mt-4 max-w-3xl p-6">
        {fields}
        <div className="mt-6 flex gap-2.5 border-t border-line-soft pt-5">
          <button type="submit" className="btn-primary" disabled={loading}>
            <Check className="h-4 w-4" aria-hidden="true" />
            {loading ? 'Saving…' : 'Update patient'}
          </button>
          <button type="button" className="btn-ghost" onClick={() => navigate('/patients')}>Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default PatientForm;
