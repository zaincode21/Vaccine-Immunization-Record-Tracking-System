const STYLES = {
  scheduled: 'badge-pine',
  completed: 'badge-green',
  missed: 'badge-red',
  cancelled: 'badge-neutral',
};

const STATUS_LABELS = {
  scheduled: 'Scheduled',
  completed: 'Completed',
  missed: 'Missed',
  cancelled: 'Cancelled',
};

const StatusPill = ({ status }) => (
  <span className={STYLES[status] ?? 'badge-neutral'}>{STATUS_LABELS[status] ?? status}</span>
);

export default StatusPill;
