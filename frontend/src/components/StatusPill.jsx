const STYLES = {
  scheduled: 'badge-pine',
  completed: 'badge-green',
  missed: 'badge-red',
  overdue: 'badge-red',
  'due today': 'badge-red',
  planned: 'badge-neutral',
  'date not configured': 'badge-neutral',
  cancelled: 'badge-neutral',
};

const STATUS_LABELS = {
  scheduled: 'Scheduled',
  completed: 'Completed',
  missed: 'Missed',
  overdue: 'Overdue',
  'due today': 'Due today',
  planned: 'Planned',
  'date not configured': 'Date not configured',
  cancelled: 'Cancelled',
};

const StatusPill = ({ status }) => (
  <span className={STYLES[status] ?? 'badge-neutral'}>{STATUS_LABELS[status] ?? status}</span>
);

export default StatusPill;
