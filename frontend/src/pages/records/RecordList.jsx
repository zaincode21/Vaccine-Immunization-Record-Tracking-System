import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Eye, Trash } from 'lucide-react';
import api from '../../api/axios';
import Toast from '../../components/Toast';
import PageHeader from '../../components/PageHeader';
import Pagination from '../../components/Pagination';
import ConfirmDialog from '../../components/ConfirmDialog';
import SearchField from '../../components/SearchField';
import { formatDate } from '../../utils/format';

const LIMIT = 15;

const RecordList = () => {
  const [records, setRecords] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [deleteRecord, setDeleteRecord] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const patientId = searchParams.get('patientId');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [patientId, debouncedSearch]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/vaccination-records', {
        params: { page, limit: LIMIT, ...(patientId ? { patientId } : {}), ...(debouncedSearch ? { search: debouncedSearch } : {}) },
      })
      .then((res) => {
        if (!active) return;
        setRecords(res.data.records ?? []);
        setTotal(res.data.total ?? 0);
      })
      .catch(() => active && setToast({ message: 'Failed to load vaccination records', type: 'error' }))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [page, patientId, debouncedSearch, reloadKey]);

  const handleDelete = async () => {
    if (!deleteRecord) return;
    setDeleting(true);
    try {
      await api.delete(`/vaccination-records/${deleteRecord.id}`);
      setDeleteRecord(null);
      setToast({ message: 'Vaccination record deleted', type: 'success' });
      setReloadKey((key) => key + 1);
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Failed to delete vaccination record', type: 'error' });
    } finally {
      setDeleting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <ConfirmDialog
        open={Boolean(deleteRecord)}
        title="Delete vaccination record"
        message="This removes the vaccination from the patient’s history. If it was entered by mistake, the matching appointment may be reopened for follow-up. This cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteRecord(null)}
        loading={deleting}
      />

      <PageHeader
        title="Vaccination records"
        description={patientId ? 'Filtered to a single patient' : undefined}
        actions={
          <>
            {patientId && (
              <button type="button" className="btn-ghost" onClick={() => navigate('/records')}>
                Clear filter
              </button>
            )}
            <button type="button" className="btn-primary" onClick={() => navigate('/records/new')}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Record vaccination
            </button>
          </>
        }
      />

      <div className="panel mt-4 overflow-hidden">
        <div className="border-b border-line-soft p-3">
          <SearchField
            value={search}
            onChange={setSearch}
            placeholder="Search patient, vaccine, batch…"
            label="Search vaccination records"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Patient no.</th>
                <th>Vaccine</th>
                <th>Dose</th>
                <th>Date</th>
                <th>Batch no.</th>
                <th>Next dose</th>
                <th>Administered by</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="h-32 text-center text-faint">
                    Loading records…
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={9} className="h-32 text-center">
                    <p className="text-[13px] font-medium text-ink">{debouncedSearch ? 'No matching records' : 'No vaccination records'}</p>
                    <p className="mt-1 text-xs text-muted">
                      {debouncedSearch ? 'Try a different patient, vaccine, or batch number.' : 'Records appear here once doses are administered.'}
                    </p>
                  </td>
                </tr>
              ) : (
                records.map((record) => (
                  <tr key={record.id}>
                    <td className="cell-strong">
                      {record.patient?.firstName} {record.patient?.lastName}
                    </td>
                    <td className="font-mono text-xs">{record.patient?.patientNumber || '—'}</td>
                    <td>{record.vaccine?.name || '—'}</td>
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
                    <td>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          className="icon-btn"
                          title="View patient"
                          aria-label="View patient"
                          onClick={() => navigate(`/patients/${record.patientId}`)}
                        >
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="icon-btn-danger"
                          title="Delete mistaken vaccination record"
                          aria-label="Delete vaccination record"
                          onClick={() => setDeleteRecord(record)}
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

        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          shown={records.length}
          entity="records"
          onPageChange={setPage}
        />
      </div>
    </div>
  );
};

export default RecordList;
