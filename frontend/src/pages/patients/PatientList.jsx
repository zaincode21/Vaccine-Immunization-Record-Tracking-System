import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Eye, Pencil, Trash } from 'lucide-react';
import api from '../../api/axios';
import ConfirmDialog from '../../components/ConfirmDialog';
import Toast from '../../components/Toast';
import PageHeader from '../../components/PageHeader';
import SearchField from '../../components/SearchField';
import Pagination from '../../components/Pagination';
import { useAuth } from '../../context/AuthContext';
import { formatDate, pluralize } from '../../utils/format';

const LIMIT = 15;

const PatientList = () => {
  const [patients, setPatients] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  const [reloadKey, setReloadKey] = useState(0);
  const reload = () => setReloadKey((key) => key + 1);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/patients', { params: { search, page, limit: LIMIT } })
      .then((res) => {
        if (!active) return;
        setPatients(res.data.patients ?? []);
        setTotal(res.data.total ?? 0);
      })
      .catch(() => active && setToast({ message: 'Failed to load patients', type: 'error' }))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [search, page, reloadKey]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/patients/${deleteId}`);
      setDeleteId(null);
      setToast({ message: 'Patient deleted', type: 'success' });
      reload();
    } catch {
      setToast({ message: 'Failed to delete patient', type: 'error' });
    } finally {
      setDeleting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete patient"
        message="This permanently deletes the patient and their vaccination records. This cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleting}
      />

      <PageHeader
        title="Patients"
        actions={
          <button type="button" className="btn-primary" onClick={() => navigate('/patients/new')}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Register patient
          </button>
        }
      />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <SearchField
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search by name or patient number"
          label="Search patients"
        />
        <p className="text-xs text-muted">{pluralize(total, 'patient')} registered</p>
      </div>

      <div className="panel mt-4 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Patient no.</th>
                <th>Name</th>
                <th>Date of birth</th>
                <th>Gender</th>
                <th>Guardian</th>
                <th>Phone</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="h-32 text-center text-faint">
                    Loading patients…
                  </td>
                </tr>
              ) : patients.length === 0 ? (
                <tr>
                  <td colSpan={7} className="h-32 text-center">
                    <p className="text-[13px] font-medium text-ink">No patients found</p>
                    <p className="mt-1 text-xs text-muted">
                      {search ? 'Try a different name or patient number.' : 'Registered patients appear here.'}
                    </p>
                  </td>
                </tr>
              ) : (
                patients.map((patient) => (
                  <tr key={patient.id}>
                    <td className="font-mono text-xs text-ink-soft">{patient.patientNumber}</td>
                    <td className="cell-strong">
                      {patient.firstName} {patient.lastName}
                    </td>
                    <td>{formatDate(patient.dateOfBirth)}</td>
                    <td className="capitalize">{patient.gender}</td>
                    <td>{patient.guardianName || '—'}</td>
                    <td className="font-mono text-xs">{patient.phone || '—'}</td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          className="icon-btn"
                          title="View patient"
                          aria-label={`View ${patient.firstName} ${patient.lastName}`}
                          onClick={() => navigate(`/patients/${patient.id}`)}
                        >
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Edit patient"
                          aria-label={`Edit ${patient.firstName} ${patient.lastName}`}
                          onClick={() => navigate(`/patients/${patient.id}/edit`)}
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            className="icon-btn-danger"
                            title="Delete patient"
                            aria-label={`Delete ${patient.firstName} ${patient.lastName}`}
                            onClick={() => setDeleteId(patient.id)}
                          >
                            <Trash className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          shown={patients.length}
          entity="patients"
          onPageChange={setPage}
        />
      </div>
    </div>
  );
};

export default PatientList;
