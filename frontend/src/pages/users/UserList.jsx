import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash } from 'lucide-react';
import api from '../../api/axios';
import ConfirmDialog from '../../components/ConfirmDialog';
import Toast from '../../components/Toast';
import PageHeader from '../../components/PageHeader';
import UserForm from './UserForm';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/format';

const roleLabel = (role) => (role === 'admin' ? 'Admin' : 'Healthcare worker');

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const { user: currentUser } = useAuth();

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/users')
      .then((res) => active && setUsers(res.data ?? []))
      .catch(() => active && setToast({ message: 'Failed to load users', type: 'error' }))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/users/${deleteId}`);
      setDeleteId(null);
      setToast({ message: 'User deleted', type: 'success' });
      setReloadKey((key) => key + 1);
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Failed to delete user', type: 'error' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete user"
        message="This permanently removes the healthcare worker's account. This cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleting}
      />

      {formOpen && (
        <UserForm
          user={editing}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
          onSaved={() => {
            setFormOpen(false);
            setToast({ message: editing ? 'User updated' : 'User created', type: 'success' });
            setEditing(null);
            setReloadKey((key) => key + 1);
          }}
        />
      )}

      <PageHeader
        title="User accounts"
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
            Add user
          </button>
        }
      />

      <div className="panel mt-4 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Created</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="h-32 text-center text-faint">
                    Loading users…
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="h-32 text-center">
                    <p className="text-[13px] font-medium text-ink">No user accounts</p>
                    <p className="mt-1 text-xs text-muted">Healthcare workers added here can sign in.</p>
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id}>
                    <td className="cell-strong">
                      {user.firstName} {user.lastName}
                      {user.id === currentUser?.id && <span className="badge-pine ml-2">You</span>}
                    </td>
                    <td>{user.email}</td>
                    <td>{roleLabel(user.role)}</td>
                    <td>
                      <span className={user.isActive ? 'badge-green' : 'badge-neutral'}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>{formatDate(user.createdAt)}</td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          className="icon-btn"
                          title="Edit user"
                          aria-label={`Edit ${user.firstName} ${user.lastName}`}
                          onClick={() => {
                            setEditing(user);
                            setFormOpen(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        {user.id !== currentUser?.id && (
                          <button
                            type="button"
                            className="icon-btn-danger"
                            title="Delete user"
                            aria-label={`Delete ${user.firstName} ${user.lastName}`}
                            onClick={() => setDeleteId(user.id)}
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
      </div>
    </div>
  );
};

export default UserList;
