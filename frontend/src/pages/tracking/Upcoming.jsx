import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Syringe } from 'lucide-react';
import api from '../../api/axios';
import Toast from '../../components/Toast';
import Pagination from '../../components/Pagination';
import { daysUntil, formatDate } from '../../utils/format';

const LIMIT = 15;

const Upcoming = () => {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const load = () => {
      setLoading(true);
      api
        .get('/doses/upcoming', { params: { page, limit: LIMIT } })
        .then((res) => {
          if (!active) return;
          setItems(res.data.items ?? []);
          setTotal(res.data.total ?? 0);
        })
        .catch(() => active && setToast({ message: 'Failed to load upcoming doses', type: 'error' }))
        .finally(() => active && setLoading(false));
    };
    load();
    window.addEventListener('focus', load);
    return () => {
      active = false;
      window.removeEventListener('focus', load);
    };
  }, [page]);

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="panel overflow-hidden">
        <div className="panel-head">
          <h2 className="panel-title">Upcoming doses</h2>
          <span className="text-[11.5px] text-muted">{total} scheduled</span>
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
                <th>Days left</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="h-32 text-center text-faint">
                    Loading doses…
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={8} className="h-32 text-center">
                    <p className="text-[13px] font-medium text-ink">Nothing due in the next 7 days</p>
                    <p className="mt-1 text-xs text-muted">Scheduled doses for this window appear here.</p>
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const left = daysUntil(item.scheduledDate) ?? 0;
                  return (
                    <tr key={item.id}>
                      <td className="cell-strong">
                        {item.patient?.firstName} {item.patient?.lastName}
                      </td>
                      <td className="font-mono text-xs">{item.patient?.patientNumber || '—'}</td>
                      <td className="font-mono text-xs">{item.patient?.phone || '—'}</td>
                      <td>{item.vaccine?.name || '—'}</td>
                      <td>
                        <span className="badge-pine">Dose {item.doseNumber}</span>
                      </td>
                      <td>{formatDate(item.scheduledDate)}</td>
                      <td className={left <= 2 ? 'font-semibold text-alert' : ''}>
                        {left === 0 ? 'Today' : `${left} day${left === 1 ? '' : 's'}`}
                      </td>
                      <td>
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            className="icon-btn"
                            title="View patient"
                            aria-label="View patient"
                            onClick={() => navigate(`/patients/${item.patientId}`)}
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="icon-btn"
                            title="Record vaccination"
                            aria-label="Record vaccination"
                            onClick={() => navigate(`/records/new?patientId=${item.patientId}`)}
                          >
                            <Syringe className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          page={page}
          totalPages={Math.max(1, Math.ceil(total / LIMIT))}
          total={total}
          shown={items.length}
          entity="doses"
          onPageChange={setPage}
        />
      </div>
    </div>
  );
};

export default Upcoming;
