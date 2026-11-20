import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Syringe, CalendarDays, CalendarClock, ChartColumn, CircleAlert, RotateCw } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api from '../api/axios';
import MetricRegister from '../components/MetricRegister';
import PageHeader from '../components/PageHeader';
import { formatDate, timeOfDay, relativeDays, pluralize } from '../utils/format';

const panelShell = 'panel flex flex-col overflow-hidden';

const PanelHead = ({ title, action }) => (
  <div className="panel-head">
    <h2 className="panel-title">{title}</h2>
    {action}
  </div>
);

const EmptyRow = ({ children }) => (
  <p className="px-4 py-8 text-center text-xs text-faint">{children}</p>
);

const VaccinationRow = ({ record }) => (
  <div className="row-line">
    <div className="min-w-0">
      <p className="truncate text-[13px] font-semibold leading-tight text-ink">
        {record.patient?.firstName} {record.patient?.lastName}
      </p>
      <p className="mt-0.5 truncate text-[11.5px] text-muted">
        {record.vaccine?.name} · Dose {record.doseNumber}
        {record.administeredBy?.lastName ? ` · ${record.administeredBy.firstName?.[0]}. ${record.administeredBy.lastName}` : ''}
      </p>
    </div>
    <div className="flex-none text-right">
      <p className="text-xs font-medium text-ink-soft">{formatDate(record.vaccinationDate)}</p>
      <p className="mt-0.5 text-[11px] text-faint">{timeOfDay(record.vaccinationDate)}</p>
    </div>
  </div>
);

const AppointmentRow = ({ appointment }) => (
  <div className="row-line">
    <div className="min-w-0">
      <p className="truncate text-[13px] font-semibold leading-tight text-ink">
        {appointment.patient?.firstName} {appointment.patient?.lastName}
      </p>
      <p className="mt-0.5 truncate text-[11.5px] text-muted">
        {appointment.vaccine?.name} · Dose {appointment.doseNumber} · {appointment.patient?.patientNumber}
      </p>
    </div>
    <div className="flex-none text-right">
      <p className="text-xs font-medium text-ink-soft">{formatDate(appointment.scheduledDate)}</p>
      <p className="mt-0.5 text-[11px] text-faint">{relativeDays(appointment.scheduledDate)}</p>
    </div>
  </div>
);

const DashboardSkeleton = () => (
  <div className="mt-4 animate-pulse space-y-4" aria-hidden="true">
    <div className="h-28 rounded-[10px] border border-line bg-surface" />
    <div className="grid gap-4 lg:grid-cols-[3fr_1fr]">
      <div className="h-56 rounded-[10px] border border-line bg-surface" />
      <div className="h-56 rounded-[10px] border border-line bg-surface" />
    </div>
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="h-64 rounded-[10px] border border-line bg-surface" />
      <div className="h-64 rounded-[10px] border border-line bg-surface" />
    </div>
  </div>
);

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    setError('');
    api
      .get('/reports/dashboard')
      .then((res) => setData(res.data))
      .catch(() => setError('Dashboard figures could not be loaded.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const { stats, monthlyTrend = [], recentActivity = [], upcomingAppointments = [] } = data ?? {};
  const thisMonth = monthlyTrend[monthlyTrend.length - 1];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        actions={
          <>
            <button type="button" className="btn-ghost" onClick={() => navigate('/patients/new')}>
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              Register patient
            </button>
            <button type="button" className="btn-primary" onClick={() => navigate('/records/new')}>
              <Syringe className="h-4 w-4" aria-hidden="true" />
              Record vaccination
            </button>
          </>
        }
      />

      {loading && <DashboardSkeleton />}

      {!loading && error && (
        <div className="mt-4 flex items-start gap-3 rounded-[10px] border border-line bg-surface p-4">
          <CircleAlert className="mt-0.5 h-4 w-4 flex-none text-alert" aria-hidden="true" />
          <div className="flex-1">
            <p className="text-[13px] font-semibold text-ink">{error}</p>
            <p className="mt-0.5 text-xs text-muted">No figures are shown rather than showing zero counts.</p>
          </div>
          <button type="button" className="btn-ghost btn-sm" onClick={load}>
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          <MetricRegister
            anchor={{ label: 'Total patients', value: stats?.totalPatients, note: 'Registered at this centre' }}
            items={[
              { label: 'Vaccinations given', value: stats?.totalRecords },
              { label: 'Active vaccines', value: stats?.totalVaccines },
              { label: 'Upcoming doses, next 7 days', value: stats?.upcomingDoses },
              { label: 'Overdue doses', value: stats?.overdueDoses, warn: true },
              { label: 'Healthcare workers', value: stats?.totalWorkers },
            ]}
          />

          <div className="mt-4 grid gap-4 lg:grid-cols-[3fr_1fr]">
            <section className={panelShell}>
              <PanelHead
                title="Monthly vaccination trend"
                action={<span className="text-[11.5px] text-muted">Doses administered</span>}
              />
              {monthlyTrend.length > 0 ? (
                <div className="px-4 pb-3 pt-4">
                  <ResponsiveContainer width="100%" height={210}>
                    <BarChart data={monthlyTrend} margin={{ top: 4, right: 4, bottom: 0, left: -12 }}>
                      <CartesianGrid stroke="var(--line-2)" vertical={false} />
                      <XAxis
                        dataKey="month"
                        tickLine={false}
                        axisLine={{ stroke: 'var(--line)' }}
                        tick={{ fontSize: 10.5, fill: 'var(--muted)' }}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 10.5, fill: 'var(--faint)' }}
                        allowDecimals={false}
                      />
                      <Tooltip
                        cursor={{ fill: 'var(--line-2)' }}
                        contentStyle={{
                          borderRadius: 8,
                          border: '1px solid var(--line)',
                          fontSize: 12,
                          fontFamily: 'Public Sans, sans-serif',
                        }}
                        labelStyle={{ color: 'var(--ink)', fontWeight: 600 }}
                      />
                      <Bar dataKey="count" name="Doses" fill="var(--pine)" radius={[2, 2, 0, 0]} maxBarSize={26} />
                    </BarChart>
                  </ResponsiveContainer>
                  {thisMonth && (
                    <p className="mt-1 text-[11px] text-faint">
                      {thisMonth.month} to date — {pluralize(thisMonth.count, 'dose')}
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex h-[250px] items-center justify-center px-4">
                  <p className="text-xs text-faint">No vaccination data</p>
                </div>
              )}
            </section>

            <section className={panelShell}>
              <PanelHead title="Actions" />
              <div className="flex flex-1 flex-col justify-center gap-2.5 p-4">
                {[
                  { label: 'New appointment', icon: CalendarDays, to: '/appointments' },
                  { label: 'Dose tracking', icon: CalendarClock, to: '/tracking' },
                  { label: 'View reports', icon: ChartColumn, to: '/reports' },
                ].map(({ label, icon: Icon, to }) => (
                  <button
                    key={to}
                    type="button"
                    onClick={() => navigate(to)}
                    className="flex h-10 items-center gap-2.5 rounded-md border border-line px-3 text-[12.5px] font-medium text-ink-soft transition-colors hover:border-[#D6D0C2] hover:text-ink"
                  >
                    <Icon className="h-4 w-4 text-pine" aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>
            </section>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <section className={panelShell}>
              <PanelHead
                title="Recent vaccinations"
                action={
                  <button type="button" className="panel-link" onClick={() => navigate('/records')}>
                    View all
                  </button>
                }
              />
              {recentActivity.length > 0 ? (
                <div>
                  {recentActivity.slice(0, 5).map((record) => (
                    <VaccinationRow key={record.id} record={record} />
                  ))}
                </div>
              ) : (
                <EmptyRow>No vaccinations recorded yet</EmptyRow>
              )}
            </section>

            <section className={panelShell}>
              <PanelHead
                title="Upcoming appointments"
                action={
                  <button type="button" className="panel-link" onClick={() => navigate('/appointments')}>
                    View all
                  </button>
                }
              />
              {upcomingAppointments.length > 0 ? (
                <div>
                  {upcomingAppointments.slice(0, 5).map((appointment) => (
                    <AppointmentRow key={appointment.id} appointment={appointment} />
                  ))}
                </div>
              ) : (
                <EmptyRow>No upcoming appointments</EmptyRow>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
