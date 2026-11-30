import { useState } from 'react';
import { CalendarClock, CircleAlert } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import Upcoming from './Upcoming';
import Overdue from './Overdue';

const TABS = [
  {
    id: 'upcoming',
    label: 'Upcoming doses',
    icon: CalendarClock,
    description: 'Upcoming doses calculated from each patient’s birth date, dose history, and vaccine schedule',
  },
  {
    id: 'overdue',
    label: 'Overdue doses',
    icon: CircleAlert,
    description: 'Doses whose schedule-based appointment dates have passed',
  },
];

const DoseTracking = () => {
  const [tab, setTab] = useState('upcoming');
  const active = TABS.find((item) => item.id === tab);

  return (
    <div>
      <PageHeader title="Dose tracking" description={active.description} />

      <div
        className="mt-4 inline-flex items-center gap-1 rounded-md border border-line bg-surface p-1"
        role="tablist"
        aria-label="Dose tracking views"
      >
        {TABS.map(({ id, label, icon: Icon }) => {
          const isActive = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`dose-panel-${id}`}
              onClick={() => setTab(id)}
              className={`inline-flex h-8 items-center gap-1.5 rounded px-3 text-[12.5px] font-semibold transition-colors ${
                isActive
                  ? id === 'overdue'
                    ? 'bg-alert-tint text-alert'
                    : 'bg-pine text-white'
                  : 'text-ink-soft hover:bg-line-soft'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>

      <div className="mt-4" id={`dose-panel-${tab}`} role="tabpanel">
        {tab === 'upcoming' ? <Upcoming /> : <Overdue />}
      </div>
    </div>
  );
};

export default DoseTracking;
