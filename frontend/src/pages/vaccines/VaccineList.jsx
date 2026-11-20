import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash } from 'lucide-react';
import api from '../../api/axios';
import ConfirmDialog from '../../components/ConfirmDialog';
import Toast from '../../components/Toast';
import PageHeader from '../../components/PageHeader';
import VaccineForm from './VaccineForm';
import { useAuth } from '../../context/AuthContext';

const VaccineList = () => {
  const [vaccines, setVaccines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const { isAdmin } = useAuth();

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/vaccines')
      .then((res) => active && setVaccines(res.data ?? []))
      .catch(() => active && setToast({ message: 'Failed to load vaccines', type: 'error' }))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const toggleStatus = async (vaccine) => {
    try {
      await api.put(`/vaccines/${vaccine.id}`, { ...vaccine, isActive: !vaccine.isActive });
      setToast({ message: `${vaccine.name} ${vaccine.isActive ? 'deactivated' : 'activated'}`, type: 'success' });
      setReloadKey((key) => key + 1);
    } catch {
      setToast({ message: 'Failed to update vaccine status', type: 'error' });
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/vaccines/${deleteId}`);
      setDeleteId(null);
      setToast({ message: 'Vaccine deleted', type: 'success' });
      setReloadKey((key) => key + 1);
    } catch {
      setToast({ message: 'Failed to delete vaccine', type: 'error' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete vaccine"
        message="This permanently removes the vaccine from the catalogue."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleting}
      />

      {formOpen && (
        <VaccineForm
          vaccine={editing}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
          onSaved={() => {
            setFormOpen(false);
            setToast({ message: editing ? 'Vaccine updated' : 'Vaccine added', type: 'success' });
            setEditing(null);
            setReloadKey((key) => key + 1);
          }}
        />
      )}

      <PageHeader
        title="Vaccines"
        actions={
          isAdmin && (
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add vaccine
            </button>
          )
        }
      />

      <div className="panel mt-4 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Vaccine</th>
                <th>Disease prevented</th>
                <th>Doses</th>
                <th>Interval (days)</th>
                <th>Recommended age</th>
                {isAdmin && <th>Status</th>}
                {isAdmin && <th className="text-right">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="h-32 text-center text-faint">
                    Loading vaccines…
                  </td>
                </tr>
              ) : vaccines.length === 0 ? (
                <tr>
                  <td colSpan={7} className="h-32 text-center">
                    <p className="text-[13px] font-medium text-ink">No vaccines in the catalogue</p>
                    <p className="mt-1 text-xs text-muted">Add a vaccine to start recording doses.</p>
                  </td>
                </tr>
              ) : (
                vaccines.map((vaccine) => (
                  <tr key={vaccine.id}>
                    <td className="cell-strong">{vaccine.name}</td>
                    <td>{vaccine.diseasePrevented || '—'}</td>
                    <td>{vaccine.numberOfDoses}</td>
                    <td>{vaccine.doseIntervalDays || '—'}</td>
                    <td>{vaccine.recommendedAge || '—'}</td>
                    {isAdmin && (
                      <td>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={vaccine.isActive}
                            aria-label={`${vaccine.isActive ? 'Deactivate' : 'Activate'} ${vaccine.name}`}
                            onClick={() => toggleStatus(vaccine)}
                            className={`relative h-5 w-9 rounded-full transition-colors ${
                              vaccine.isActive ? 'bg-pine' : 'bg-line'
                            }`}
                          >
                            <span
                              className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${
                                vaccine.isActive ? 'left-[18px]' : 'left-0.5'
                              }`}
                            />
                          </button>
                          <span className="text-xs text-ink-soft">
                            {vaccine.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </td>
                    )}
                    {isAdmin && (
                      <td>
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            className="icon-btn"
                            title="Edit vaccine"
                            aria-label={`Edit ${vaccine.name}`}
                            onClick={() => {
                              setEditing(vaccine);
                              setFormOpen(true);
                            }}
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="icon-btn-danger"
                            title="Delete vaccine"
                            aria-label={`Delete ${vaccine.name}`}
                            onClick={() => setDeleteId(vaccine.id)}
                          >
                            <Trash className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default VaccineList;
