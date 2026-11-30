export const BUTTON_COLOR_PAGES = [
  { key: 'dashboard', path: '/dashboard', label: 'Dashboard', primary: 'Record vaccination', secondary: 'Register patient · Refresh', danger: '—' },
  { key: 'patients', path: '/patients', label: 'Patients', primary: 'Register patient · Record vaccine', secondary: 'Edit patient · Cancel', danger: 'Delete patient' },
  { key: 'records', path: '/records', label: 'Vaccination records', primary: 'Record vaccination · Save record', secondary: 'Filters · Cancel', danger: 'Delete record' },
  { key: 'appointments', path: '/appointments', label: 'Appointments', primary: 'New appointment · Save appointment', secondary: 'Edit · Cancel', danger: 'Cancel appointment' },
  { key: 'tracking', path: '/tracking', label: 'Dose tracking', primary: 'Open patient record', secondary: 'Upcoming · Overdue', danger: '—' },
  { key: 'vaccines', path: '/vaccines', label: 'Vaccines', primary: 'Add vaccine · Save vaccine', secondary: 'Edit · Cancel', danger: 'Delete vaccine' },
  { key: 'reports', path: '/reports', label: 'Reports', primary: 'Apply filters', secondary: 'Export Excel · Export PDF', danger: '—' },
  { key: 'users', path: '/users', label: 'User management', primary: 'Add user · Save user', secondary: 'Edit · Cancel', danger: 'Delete user' },
  { key: 'settings', path: '/settings', label: 'Settings', primary: 'Update profile · Update password', secondary: 'Customize buttons', danger: '—' },
];

export const DEFAULT_BUTTON_COLORS = {
  primary: '#0E5C4A',
  secondary: '#3F5148',
  danger: '#A8321E',
};

const storageKey = (userId) => `vcn-button-colors:${userId || 'guest'}`;

export const readButtonColors = (userId) => {
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey(userId)) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

export const writeButtonColors = (userId, colors) => {
  localStorage.setItem(storageKey(userId), JSON.stringify(colors));
  window.dispatchEvent(new Event('vcn-button-colors-updated'));
};

export const pageKeyForPath = (pathname) => {
  if (pathname.startsWith('/patients')) return 'patients';
  if (pathname.startsWith('/records')) return 'records';
  if (pathname.startsWith('/appointments')) return 'appointments';
  if (pathname.startsWith('/tracking')) return 'tracking';
  if (pathname.startsWith('/vaccines')) return 'vaccines';
  if (pathname.startsWith('/reports')) return 'reports';
  if (pathname.startsWith('/users')) return 'users';
  if (pathname.startsWith('/settings')) return 'settings';
  return 'dashboard';
};
