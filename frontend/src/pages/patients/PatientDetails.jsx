import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Pencil, Syringe, CircleAlert } from 'lucide-react';
import api from '../../api/axios';
import PageHeader from '../../components/PageHeader';
import StatusPill from '../../components/StatusPill';
import Toast from '../../components/Toast';
import RecordVaccineDrawer from './RecordVaccineDrawer';
import { ageInYears, formatDate, formatLongDate, pluralize, todayISO } from '../../utils/format';

const Detail = ({ label, value }) => (
  <div>
    <p className="text-[10.5px] font-semibold uppercase tracking-[0.05em] text-faint">{label}</p>
    <p className="mt-1.5 text-[13px] font-medium text-ink">{value || '—'}</p>
  </div>
);

const PatientDetails = () => {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [recordingDose, setRecordingDose] = useState(null);
  const [toast, setToast] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    api
      .get(`/patients/${id}`)
      .then((res) => active && setPatient(res.data))
      .catch(() => active && setError('This patient record could not be loaded.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-line border-b-pine" role="status" aria-label="Loading patient" />
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div>
        <PageHeader title="Patient record" backTo="/patients" backLabel="Patients" />
        <div className="panel mt-4 flex items-start gap-3 p-4">
          <CircleAlert className="mt-0.5 h-4 w-4 flex-none text-alert" aria-hidden="true" />
          <p className="text-[13px] text-ink-soft">{error || 'Patient not found.'}</p>
        </div>
      </div>
    );
  }

  const age = ageInYears(patient.dateOfBirth);
  const records = patient.records ?? [];
  const schedule = patient.schedule ?? [];
  const nextDoseFor = (dose) => schedule.find(
    (item) => item.vaccineId === dose.vaccineId && item.doseNumber === dose.doseNumber + 1,
  );

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      {recordingDose && (
        <RecordVaccineDrawer
          patient={patient}
          dose={recordingDose}
          nextDose={nextDoseFor(recordingDose)}
          onClose={() => setRecordingDose(null)}
          onSaved={() => {
            setRecordingDose(null);
            setToast({ message: 'Vaccination recorded', type: 'success' });
            setReloadKey((key) => key + 1);
          }}
        />
      )}
      <PageHeader
        title="Patient record"
        backTo="/patients"
        backLabel="Patients"
        actions={
          <>
            <button type="button" className="btn-ghost" onClick={() => navigate(`/patients/${id}/edit`)}>
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Edit patient
            </button>
            <button type="button" className="btn-primary" onClick={() => navigate(`/records/new?patientId=${id}`)}>
              <Syringe className="h-4 w-4" aria-hidden="true" />
              Record vaccination
            </button>
          </>
        }
      />

      <section className="panel mt-4 p-5" aria-label="Patient identity">
        <h2 className="font-serif text-[32px] font-medium leading-none tracking-[-0.02em] text-ink">
          {patient.firstName} {patient.lastName}
        </h2>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <span className="badge-mono">{patient.patientNumber}</span>
          <span className="badge-neutral capitalize">{patient.gender}</span>
          {age !== null && <span className="badge-neutral">{age} years</span>}
        </div>

        <div className="mt-5 grid gap-4 border-t border-line-soft pt-4 sm:grid-cols-2 lg:grid-cols-5">
          <Detail label="Date of birth" value={formatLongDate(patient.dateOfBirth)} />
          <Detail label="Parent or guardian" value={patient.guardianName} />
          <Detail label="Guardian email" value={patient.guardianEmail} />
          <Detail label="Phone" value={patient.phone} />
          <Detail label="Address" value={patient.address} />
        </div>
      </section>

      <section className="panel mt-4 overflow-hidden">
        <div className="panel-head">
          <div>
            <h2 className="panel-title">Vaccine schedule</h2>
            <p className="mt-1 text-xs text-muted">Dose dates use the patient’s birth date and recorded dose history.</p>
          </div>
          <span className="text-[11.5px] text-muted">{pluralize(schedule.length, 'dose')}</span>
        </div>

        {schedule.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <p className="text-[13px] font-medium text-ink">No vaccine schedules configured</p>
            <p className="mt-1 text-xs text-muted">Add recommended age and dose interval details to vaccines to generate this schedule.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Vaccine</th>
                  <th>Dose</th>
                  <th>Target date</th>
                  <th>Status</th>
                  <th>Schedule type</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {schedule.map((item) => (
                  <tr key={item.id}>
                    <td className="cell-strong">{item.vaccineName}</td>
                    <td><span className="badge-pine">Dose {item.doseNumber}</span></td>
                    <td>{formatDate(item.scheduledDate)}</td>
                    <td><StatusPill status={item.status} /></td>
                    <td className="text-xs text-muted">
                      {item.isAppointment ? 'Appointment' : item.scheduledDate ? 'Projected from schedule' : 'Needs schedule details'}
                    </td>
                    <td>
                      {item.status !== 'completed' && item.scheduledDate && item.scheduledDate <= todayISO() && (
                        <div className="flex justify-end">
                          <button
                            type="button"
                            className="btn-ghost h-7 px-2 text-xs"
                            onClick={() => setRecordingDose(item)}
                            aria-label={`Record ${item.vaccineName} dose ${item.doseNumber}`}
                          >
                            <Syringe className="h-3.5 w-3.5" aria-hidden="true" />
                            Record vaccine
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel mt-4 overflow-hidden">
        <div className="panel-head">
          <h2 className="panel-title">Vaccination history</h2>
          <span className="text-[11.5px] text-muted">{pluralize(records.length, 'record')}</span>
        </div>

        {records.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <p className="text-[13px] font-medium text-ink">No vaccinations recorded</p>
            <p className="mt-1 text-xs text-muted">Doses given to this patient appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Vaccine</th>
                  <th>Disease prevented</th>
                  <th>Dose</th>
                  <th>Date</th>
                  <th>Batch no.</th>
                  <th>Next dose</th>
                  <th>Administered by</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.id}>
                    <td className="cell-strong">{record.vaccine?.name}</td>
                    <td>{record.vaccine?.diseasePrevented || '—'}</td>
                    <td>
                      <span className="badge-pine">Dose {record.doseNumber}</span>
                    </td>
                    <td>{formatDate(record.vaccinationDate)}</td>
                    <td className="font-mono text-xs">{record.batchNumber || '—'}</td>
                    <td>{formatDate(record.nextDoseDate)}</td>
                    <td>
                      {record.administeredBy
                        ? `${record.administeredBy.firstName} ${record.administeredBy.lastName}`
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default PatientDetails;
