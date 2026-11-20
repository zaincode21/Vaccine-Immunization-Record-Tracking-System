import { NavLink, useNavigate } from 'react-router-dom';
import { Activity, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { NAV_GROUPS } from '../config/navigation';

const initials = (user) =>
  `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase() || '—';

const roleLabel = (role) => (role === 'admin' ? 'Admin' : 'Healthcare worker');

const Sidebar = ({ open, onClose }) => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }) =>
    [
      'flex h-10 items-center gap-2.5 rounded-md px-2.5 text-[13px] font-medium transition-colors',
      isActive
        ? 'bg-pine font-semibold text-white [&_svg]:text-white'
        : 'text-ink-soft hover:bg-[#EFEBE2] hover:text-ink [&_svg]:text-muted',
    ].join(' ');

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-20 bg-[rgba(20,33,28,0.4)] lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-[208px] flex-col border-r border-line bg-rail pb-3 transition-transform duration-200 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-2.5 px-4 pb-4 pt-[18px]">
          <div className="flex h-8 w-8 flex-none items-center justify-center rounded-[7px] bg-pine text-white">
            <Activity className="h-[17px] w-[17px]" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[13.5px] font-bold leading-tight tracking-[-0.01em] text-ink">Kimironko</p>
            <p className="mt-px text-[10.5px] text-muted">Health Centre</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5" aria-label="Main">
          {NAV_GROUPS.filter((group) => !group.adminOnly || isAdmin).map((group) => (
            <div key={group.label}>
              <p className="px-2.5 pb-1 pt-[18px] text-[10px] font-semibold uppercase tracking-[0.08em] text-faint">
                {group.label}
              </p>
              {group.items.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} className={linkClass} onClick={onClose}>
                  <Icon className="h-4 w-4 flex-none" aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="mx-2.5 mt-2.5 border-t border-line pt-3">
          <div className="flex items-center gap-2.5 px-0.5 pb-2.5">
            <div className="flex h-7 w-7 flex-none place-items-center items-center justify-center rounded-full bg-pine-tint text-[11px] font-bold text-pine">
              {initials(user)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-semibold leading-tight text-ink">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="mt-0.5 text-[11px] text-muted">{roleLabel(user?.role)}</p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <NavLink
              to="/settings"
              onClick={onClose}
              className="flex h-[30px] items-center gap-2 rounded px-2 text-xs font-medium text-ink-soft hover:bg-[#EFEBE2]"
            >
              <Settings className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
              Settings
            </NavLink>
            <button
              type="button"
              onClick={handleLogout}
              className="flex h-[30px] items-center gap-2 rounded px-2 text-xs font-medium text-alert hover:bg-alert-tint"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Log out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
