import {
  LayoutDashboard,
  CalendarClock,
  CalendarDays,
  Users,
  ClipboardList,
  Syringe,
  ChartColumn,
  UserCog,
} from 'lucide-react';

export const NAV_GROUPS = [
  {
    label: 'Follow-up',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/tracking', label: 'Dose tracking', icon: CalendarClock },
      { to: '/appointments', label: 'Appointments', icon: CalendarDays },
    ],
  },
  {
    label: 'Records',
    items: [
      { to: '/patients', label: 'Patients', icon: Users },
      { to: '/records', label: 'Vaccination records', icon: ClipboardList },
      { to: '/vaccines', label: 'Vaccines', icon: Syringe },
      { to: '/reports', label: 'Reports', icon: ChartColumn },
    ],
  },
  {
    label: 'Admin',
    adminOnly: true,
    items: [{ to: '/users', label: 'User management', icon: UserCog }],
  },
];

const EXACT_CRUMBS = {
  '/dashboard': ['Dashboard'],
  '/patients': ['Patients'],
  '/patients/new': ['Patients', 'Register patient'],
  '/vaccines': ['Vaccines'],
  '/records': ['Vaccination records'],
  '/records/new': ['Vaccination records', 'Record vaccination'],
  '/tracking': ['Dose tracking'],
  '/appointments': ['Appointments'],
  '/reports': ['Reports'],
  '/users': ['User management'],
  '/settings': ['Settings'],
  '/settings/buttons': ['Settings', 'Button colors'],
};

/**
 * Breadcrumb trail for a route. Detail routes are matched by pattern so a
 * record's own name never leaks into chrome that also renders the record.
 */
export const crumbsFor = (pathname) => {
  if (EXACT_CRUMBS[pathname]) return EXACT_CRUMBS[pathname];
  if (/^\/patients\/[^/]+\/edit$/.test(pathname)) return ['Patients', 'Edit patient'];
  if (/^\/patients\/[^/]+$/.test(pathname)) return ['Patients', 'Patient record'];
  return ['Dashboard'];
};
