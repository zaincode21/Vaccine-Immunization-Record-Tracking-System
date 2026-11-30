import { useEffect, useState } from 'react';
import { ClipboardList, Users, ShieldCheck, FileText, CircleAlert, Download } from 'lucide-react';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import api from '../../api/axios';
import Toast from '../../components/Toast';
import PageHeader from '../../components/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatDateTime, pluralize } from '../../utils/format';

const TABS = [
  { id: 'vaccinations', label: 'Vaccinations', icon: ClipboardList, singular: 'record', entity: 'records' },
  { id: 'patients', label: 'Patients', icon: Users, singular: 'patient', entity: 'patients' },
  { id: 'audit', label: 'Audit log', icon: ShieldCheck, singular: 'log entry', entity: 'log entries', adminOnly: true },
];

const Reports = () => {
  const [tab, setTab] = useState('vaccinations');
  const [data, setData] = useState([]);
  const [vaccines, setVaccines] = useState([]);
  const [filters, setFilters] = useState({ startDate: '', endDate: '', vaccineId: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const { isAdmin } = useAuth();

  const activeTab = TABS.find((item) => item.id === tab) ?? TABS[0];

  useEffect(() => {
    api
      .get('/vaccines')
      .then((res) => setVaccines(res.data ?? []))
      .catch(() => setVaccines([]));
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    const request =
      tab === 'vaccinations'
        ? api.get('/reports/vaccinations', { params: filters })
        : tab === 'patients'
          ? api.get('/reports/patients')
          : api.get('/reports/audit-logs');

    request
      .then((res) => active && setData(res.data ?? []))
      .catch(() => active && setError('This report could not be loaded.'))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [tab, filters]);

  const getExportContent = () => {
    if (tab === 'patients') {
      return {
        title: 'Registered patients',
        headers: ['Patient no.', 'Name', 'Date of birth', 'Gender', 'Guardian', 'Phone', 'Address', 'Registered'],
        rows: data.map((patient) => [
          patient.patientNumber,
          `${patient.firstName} ${patient.lastName}`,
          formatDate(patient.dateOfBirth),
          patient.gender,
          patient.guardianName || '',
          patient.phone || '',
          patient.address || '',
          formatDate(patient.createdAt),
        ]),
      };
    }
    if (tab === 'audit') {
      return {
        title: 'Audit log',
        headers: ['User', 'Action', 'Entity', 'Entity ID', 'Timestamp'],
        rows: data.map((entry) => [
          entry.user ? `${entry.user.firstName} ${entry.user.lastName}` : 'System',
          entry.action,
          entry.entity || '',
          entry.entityId || '',
          formatDateTime(entry.createdAt),
        ]),
      };
    }
    return {
      title: 'Vaccinations by date',
      headers: ['Patient', 'Patient no.', 'Vaccine', 'Disease prevented', 'Dose', 'Date', 'Batch no.', 'Administered by'],
      rows: data.map((record) => [
        `${record.patient?.firstName || ''} ${record.patient?.lastName || ''}`.trim(),
        record.patient?.patientNumber || '',
        record.vaccine?.name || '',
        record.vaccine?.diseasePrevented || '',
        `Dose ${record.doseNumber}`,
        formatDate(record.vaccinationDate),
        record.batchNumber || '',
        record.administeredBy ? `${record.administeredBy.firstName} ${record.administeredBy.lastName}` : '',
      ]),
    };
  };

  const exportExcel = () => {
    const { title, headers, rows } = getExportContent();
    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    worksheet['!cols'] = headers.map((header, index) => ({
      wch: Math.min(32, Math.max(header.length + 2, ...rows.map((row) => String(row[index] ?? '').length + 2))),
    }));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, title.slice(0, 31));
    XLSX.writeFile(workbook, `${tab}-report-${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const exportPdf = () => {
    const { title, headers, rows } = getExportContent();
    const document = new jsPDF({ orientation: 'landscape' });
    document.setFontSize(14);
    document.text(title, 14, 14);
    document.setFontSize(9);
    document.text(`${rows.length} ${rows.length === 1 ? 'row' : 'rows'}`, 14, 20);
    autoTable(document, { head: [headers], body: rows, startY: 25, styles: { fontSize: 7, cellPadding: 2 } });
    document.save(`${tab}-report-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  const renderBody = () => {
    if (loading) {
      return (
        <tr>
          <td colSpan={8} className="h-32 text-center text-faint">
            Loading report…
          </td>
        </tr>
      );
    }

    if (error) {
      return (
        <tr>
          <td colSpan={8} className="h-32 text-center">
            <CircleAlert className="mx-auto mb-2 h-4 w-4 text-alert" aria-hidden="true" />
            <p className="text-[13px] font-medium text-ink">{error}</p>
          </td>
        </tr>
      );
    }

    if (data.length === 0) {
      return (
        <tr>
          <td colSpan={8} className="h-32 text-center">
            <p className="text-[13px] font-medium text-ink">No {activeTab.entity} for this selection</p>
            <p className="mt-1 text-xs text-muted">
              {tab === 'vaccinations' ? 'Adjust the dates or vaccine filter.' : 'Nothing has been recorded yet.'}
            </p>
          </td>
        </tr>
      );
    }

    if (tab === 'patients') {
      return data.map((patient) => (
        <tr key={patient.id}>
          <td className="font-mono text-xs">{patient.patientNumber}</td>
          <td className="cell-strong">
            {patient.firstName} {patient.lastName}
          </td>
          <td>{formatDate(patient.dateOfBirth)}</td>
          <td className="capitalize">{patient.gender}</td>
          <td>{patient.guardianName || '—'}</td>
          <td className="font-mono text-xs">{patient.phone || '—'}</td>
          <td>{patient.address || '—'}</td>
          <td>{formatDate(patient.createdAt)}</td>
        </tr>
      ));
    }

    if (tab === 'audit') {
      return data.map((entry) => (
        <tr key={entry.id}>
          <td className="cell-strong">
            {entry.user ? `${entry.user.firstName} ${entry.user.lastName}` : 'System'}
          </td>
          <td>
            <span className="badge-neutral">{entry.action}</span>
          </td>
          <td>{entry.entity}</td>
          <td className="font-mono text-xs text-faint">{entry.entityId ?? '—'}</td>
          <td colSpan={4}>{formatDateTime(entry.createdAt)}</td>
        </tr>
      ));
    }

    return data.map((record) => (
      <tr key={record.id}>
        <td className="cell-strong">
          {record.patient?.firstName} {record.patient?.lastName}
        </td>
        <td className="font-mono text-xs">{record.patient?.patientNumber || '—'}</td>
        <td>{record.vaccine?.name || '—'}</td>
        <td>{record.vaccine?.diseasePrevented || '—'}</td>
        <td>
          <span className="badge-pine">Dose {record.doseNumber}</span>
        </td>
        <td>{formatDate(record.vaccinationDate)}</td>
        <td className="font-mono text-xs">{record.batchNumber || '—'}</td>
        <td>
          {record.administeredBy
            ? `${record.administeredBy.firstName} ${record.administeredBy.lastName}`
            : '—'}
        </td>
      </tr>
    ));
  };

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <PageHeader title="Reports" />

      <div
        className="mt-4 inline-flex items-center gap-1 rounded-md border border-line bg-surface p-1"
        role="tablist"
        aria-label="Report type"
      >
        {TABS.filter((item) => !item.adminOnly || isAdmin).map(({ id, label, icon: Icon }) => {
          const isActive = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setTab(id)}
              className={`inline-flex h-8 items-center gap-1.5 rounded px-3 text-[12.5px] font-semibold transition-colors ${
                isActive ? 'bg-pine text-white' : 'text-ink-soft hover:bg-line-soft'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>

      {tab === 'vaccinations' && (
        <div className="panel mt-4 flex flex-wrap items-end gap-3 p-4">
          <div className="field">
            <label className="label" htmlFor="startDate">
              From
            </label>
            <input
              id="startDate"
              type="date"
              className="input h-9 text-xs"
              value={filters.startDate}
              onChange={(event) => setFilters((prev) => ({ ...prev, startDate: event.target.value }))}
            />
          </div>
          <div className="field">
            <label className="label" htmlFor="endDate">
              To
            </label>
            <input
              id="endDate"
              type="date"
              className="input h-9 text-xs"
              value={filters.endDate}
              onChange={(event) => setFilters((prev) => ({ ...prev, endDate: event.target.value }))}
            />
          </div>
          <div className="field">
            <label className="label" htmlFor="vaccineId">
              Vaccine
            </label>
            <select
              id="vaccineId"
              className="input h-9 min-w-40 text-xs"
              value={filters.vaccineId}
              onChange={(event) => setFilters((prev) => ({ ...prev, vaccineId: event.target.value }))}
            >
              <option value="">All vaccines</option>
              {vaccines.map((vaccine) => (
                <option key={vaccine.id} value={vaccine.id}>
                  {vaccine.name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            className="btn-ghost h-9"
            onClick={() => setFilters({ startDate: '', endDate: '', vaccineId: '' })}
          >
            Clear
          </button>
        </div>
      )}

      <div className="panel mt-4 overflow-hidden">
        <div className="panel-head">
          <h2 className="panel-title">
            {tab === 'vaccinations' ? 'Vaccinations by date' : tab === 'patients' ? 'Registered patients' : 'Audit log'}
          </h2>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11.5px] text-muted">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              {pluralize(data.length, activeTab.singular, activeTab.entity)}
            </span>
            <button type="button" className="btn-ghost h-8" onClick={exportExcel} disabled={loading || data.length === 0}>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export Excel
            </button>
            <button type="button" className="btn-ghost h-8" onClick={exportPdf} disabled={loading || data.length === 0}>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export PDF
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              {tab === 'vaccinations' && (
                <tr>
                  <th>Patient</th>
                  <th>Patient no.</th>
                  <th>Vaccine</th>
                  <th>Disease prevented</th>
                  <th>Dose</th>
                  <th>Date</th>
                  <th>Batch no.</th>
                  <th>Administered by</th>
                </tr>
              )}
              {tab === 'patients' && (
                <tr>
                  <th>Patient no.</th>
                  <th>Name</th>
                  <th>Date of birth</th>
                  <th>Gender</th>
                  <th>Guardian</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Registered</th>
                </tr>
              )}
              {tab === 'audit' && (
                <tr>
                  <th>User</th>
                  <th>Action</th>
                  <th>Entity</th>
                  <th>Entity ID</th>
                  <th colSpan={4}>Timestamp</th>
                </tr>
              )}
            </thead>
            <tbody>{renderBody()}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
