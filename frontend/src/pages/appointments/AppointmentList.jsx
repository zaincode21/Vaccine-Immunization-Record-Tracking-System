import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Eye, Pencil, Trash, Check } from 'lucide-react';
import api from '../../api/axios';
import ConfirmDialog from '../../components/ConfirmDialog';
import Toast from '../../components/Toast';
import Modal from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import StatusPill from '../../components/StatusPill';
import PatientPicker from '../../components/PatientPicker';
import SearchField from '../../components/SearchField';
import Pagination from '../../components/Pagination';
import { formatDate } from '../../utils/format';

const PAGE_SIZE = 15;

const EMPTY_FORM = {
  patientId: '',
  vaccineId: '',
  doseNumber: 1,
  scheduledDate: '',
  status: 'scheduled',
  notes: '',
};

const AppointmentForm = ({ appointment, onClose, onSaved }) => {
  const [form, setForm] = useState(() =>
    appointment
      ? {
          patientId: appointment.patientId ?? '',
          vaccineId: appointment.vaccineId ?? '',
          doseNumber: appointment.doseNumber ?? 1,
          scheduledDate: appointment.scheduledDate?.slice(0, 10) ?? '',
          status: appointment.status ?? 'scheduled',
          notes: appointment.notes ?? '',
        }
      : EMPTY_FORM,
  );
  const [selectedPatient, setSelectedPatient] = useState(appointment?.patient ?? null);
  const [vaccines, setVaccines] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [doseMessage, setDoseMessage] = useState('');
  const [alreadyScheduled, setAlreadyScheduled] = useState(false);

  useEffect(() => {
    api
      .get('/vaccines')
      .then((res) => setVaccines((res.data ?? []).filter((vaccine) => vaccine.isActive)))
      .catch(() => setError('Vaccines could not be loaded.'));
  }, []);

  const selectedVaccine = useMemo(
    () => vaccines.find((vaccine) => String(vaccine.id) === String(form.vaccineId)),
    [vaccines, form.vaccineId],
  );

  const doseOptions = useMemo(
    () => Array.from({ length: selectedVaccine?.numberOfDoses || 4 }, (_, index) => index + 1),
    [selectedVaccine],
  );

  useEffect(() => {
    if (appointment || !form.patientId || !form.vaccineId) {
      setDoseMessage('');
      setAlreadyScheduled(false);
      return undefined;
    }
    let active = true;
    api.get('/appointments/next-dose', { params: { patientId: form.patientId, vaccineId: form.vaccineId } })
      .then(({ data }) => {
        if (!active) return;
        if (!data.doseNumber) {
          setAlreadyScheduled(false);
          setDoseMessage('This patient has completed all doses for this vaccine.');
          return;
        }
        setAlreadyScheduled(Boolean(data.existingAppointment));
        setForm((prev) => ({
          ...prev,
          doseNumber: data.doseNumber,
          scheduledDate: data.existingAppointment?.scheduledDate || data.recommendedDate || prev.scheduledDate,
        }));
        setDoseMessage(data.existingAppointment
          ? `Next dose: Dose ${data.doseNumber}. Already scheduled for ${data.existingAppointment.scheduledDate}.`
          : data.recommendedDate
            ? `Next dose: Dose ${data.doseNumber}. Suggested date: ${data.recommendedDate}, calculated from the birth date or previous dose using this vaccine's schedule.`
            : `Next dose: Dose ${data.doseNumber}. Choose a date; this vaccine has no configured timing interval.`);
      })
      .catch(() => active && setDoseMessage('Could not determine the next dose.'));
    return () => { active = false; };
  }, [appointment, form.patientId, form.vaccineId]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (alreadyScheduled) {
      setError('An appointment already exists for this next dose. Edit the existing appointment instead.');
      return;
    }
    if (!form.patientId) {
      setError('Select a patient for this appointment.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (appointment) await api.put(`/appointments/${appointment.id}`, form);
      else await api.post('/appointments', form);
      onSaved();
    } catch (err) {
      setError(err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Could not save appointment');
    } finally {
      setSaving(false);
    }
  };

  const bind = (field) => ({
    id: field,
    value: form[field],
    onChange: (event) => setForm((prev) => ({ ...prev, [field]: event.target.value })),
  });

  return (
    <Modal
      open
      title={appointment ? 'Edit appointment' : 'Schedule appointment'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" form="appointment-form" className="btn-primary" disabled={saving}>
            <Check className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Saving…' : 'Save appointment'}
          </button>
        </>
      }
    >
      <form id="appointment-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p role="alert" className="rounded-md border border-[#EFC7C0] bg-alert-tint px-3 py-2 text-[12.5px] text-alert">
            {error}
          </p>
        )}

        <PatientPicker
          selected={selectedPatient}
          onSelect={(patient) => {
            setSelectedPatient(patient);
            setForm((prev) => ({ ...prev, patientId: patient?.id ?? '' }));
          }}
        />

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
            {doseMessage && <p className="mt-1 text-xs text-muted">{doseMessage}</p>}
          </div>

          <div className="field">
            <label className="label" htmlFor="scheduledDate">
              Scheduled date<span className="label-req">*</span>
            </label>
            <input className="input" type="date" required {...bind('scheduledDate')} />
          </div>

          <div className="field">
            <label className="label" htmlFor="status">
              Status
            </label>
            <select className="input" {...bind('status')}>
              <option value="scheduled">Scheduled</option>
              <option value="completed">Completed</option>
              <option value="missed">Missed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="field">
          <label className="label" htmlFor="notes">
            Notes
          </label>
          <textarea className="input" rows={2} {...bind('notes')} />
        </div>
      </form>
    </Modal>
  );
};

const AppointmentList = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toast, setToast] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/appointments')
      .then((res) => active && setAppointments(res.data ?? []))
      .catch(() => active && setToast({ message: 'Failed to load appointments', type: 'error' }))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const filteredAppointments = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return appointments;
    return appointments.filter((appointment) => {
      const patient = appointment.patient ?? {};
      const vaccine = appointment.vaccine ?? {};
      const searchable = [
        patient.firstName, patient.lastName, patient.patientNumber, patient.phone,
        vaccine.name, appointment.doseNumber, appointment.scheduledDate, appointment.status,
      ].join(' ').toLocaleLowerCase();
      return searchable.includes(query);
    });
  }, [appointments, search]);

  const totalPages = Math.max(1, Math.ceil(filteredAppointments.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visibleAppointments = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredAppointments.slice(start, start + PAGE_SIZE);
  }, [filteredAppointments, currentPage]);

  useEffect(() => {
    const refresh = () => setReloadKey((key) => key + 1);
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, []);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/appointments/${deleteId}`);
      setDeleteId(null);
      setToast({ message: 'Appointment deleted', type: 'success' });
      setReloadKey((key) => key + 1);
    } catch {
      setToast({ message: 'Failed to delete appointment', type: 'error' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete appointment"
        message="This permanently removes the appointment. This cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleting}
      />

      {formOpen && (
        <AppointmentForm
          appointment={editing}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
          onSaved={() => {
            setFormOpen(false);
            setToast({ message: editing ? 'Appointment updated' : 'Appointment scheduled', type: 'success' });
            setEditing(null);
            setReloadKey((key) => key + 1);
          }}
        />
      )}

      <PageHeader
        title="Appointments"
        actions={
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Schedule appointment
          </button>
        }
      />

      <div className="panel mt-4 overflow-hidden">
        <div className="border-b border-line-soft p-3">
          <SearchField
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder="Search patient, vaccine, phone…"
            label="Search appointments"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Patient no.</th>
                <th>Phone</th>
                <th>Vaccine</th>
                <th>Dose</th>
                <th>Scheduled date</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="h-32 text-center text-faint">
                    Loading appointments…
                  </td>
                </tr>
              ) : filteredAppointments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="h-32 text-center">
                    <p className="text-[13px] font-medium text-ink">{search ? 'No matching appointments' : 'No appointments scheduled'}</p>
                    <p className="mt-1 text-xs text-muted">{search ? 'Try a different patient, vaccine, or status.' : 'Scheduled visits appear here.'}</p>
                  </td>
                </tr>
              ) : (
                visibleAppointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td className="cell-strong">
                      {appointment.patient?.firstName} {appointment.patient?.lastName}
                    </td>
                    <td className="font-mono text-xs">{appointment.patient?.patientNumber || '—'}</td>
                    <td className="font-mono text-xs">{appointment.patient?.phone || '—'}</td>
                    <td>{appointment.vaccine?.name || '—'}</td>
                    <td>
                      <span className="badge-pine">Dose {appointment.doseNumber}</span>
                    </td>
                    <td>{formatDate(appointment.scheduledDate)}</td>
                    <td>
                      <StatusPill status={appointment.status} />
                    </td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          className="icon-btn"
                          title="View patient"
                          aria-label="View patient"
                          onClick={() => navigate(`/patients/${appointment.patientId}`)}
                        >
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Edit appointment"
                          aria-label="Edit appointment"
                          onClick={() => {
                            setEditing(appointment);
                            setFormOpen(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="icon-btn-danger"
                          title="Delete appointment"
                          aria-label="Delete appointment"
                          onClick={() => setDeleteId(appointment.id)}
                        >
                          <Trash className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {!loading && (
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            total={filteredAppointments.length}
            shown={visibleAppointments.length}
            entity="appointments"
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  );
};

export default AppointmentList;
