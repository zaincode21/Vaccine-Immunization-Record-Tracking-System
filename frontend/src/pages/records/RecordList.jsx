import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Eye } from 'lucide-react';
import api from '../../api/axios';
import Toast from '../../components/Toast';
import PageHeader from '../../components/PageHeader';
import Pagination from '../../components/Pagination';
import { formatDate } from '../../utils/format';

const LIMIT = 15;

const RecordList = () => {
  const [records, setRecords] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const patientId = searchParams.get('patientId');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/vaccination-records', { params: { page, limit: LIMIT, ...(patientId ? { patientId } : {}) } })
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
  }, [page, patientId]);

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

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
                    <p className="text-[13px] font-medium text-ink">No vaccination records</p>
                    <p className="mt-1 text-xs text-muted">Records appear here once doses are administered.</p>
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
