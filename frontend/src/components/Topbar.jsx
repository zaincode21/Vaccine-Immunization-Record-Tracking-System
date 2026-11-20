import { Menu, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const today = () =>
  new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

const roleLabel = (role) => (role === 'admin' ? 'Admin' : 'Healthcare worker');

const Topbar = ({ crumbs = [], onMenuClick }) => {
  const { user } = useAuth();
  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase() || '—';

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-4 border-b border-line bg-paper px-4 lg:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="icon-btn lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-[12.5px] text-muted">
          <span className="hidden sm:inline">Kimironko Health Centre</span>
          <ChevronRight className="hidden h-3.5 w-3.5 flex-none text-faint sm:inline" aria-hidden="true" />
          {crumbs.map((crumb, index) => (
            <span key={crumb} className="flex min-w-0 items-center gap-2">
              <span
                className={
                  index === crumbs.length - 1
                    ? 'truncate text-[13px] font-semibold text-ink'
                    : 'truncate'
                }
                aria-current={index === crumbs.length - 1 ? 'page' : undefined}
              >
                {crumb}
              </span>
              {index < crumbs.length - 1 && (
                <ChevronRight className="h-3.5 w-3.5 flex-none text-faint" aria-hidden="true" />
              )}
            </span>
          ))}
        </nav>
      </div>

      <div className="flex flex-none items-center gap-3.5">
        <time className="hidden text-xs text-muted md:inline" dateTime={new Date().toISOString()}>
          {today()}
        </time>
        <div className="flex items-center gap-2 border-l border-line pl-3.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-pine-tint text-[11px] font-bold text-pine">
            {initials}
          </div>
          <div className="hidden sm:block">
            <p className="text-[12.5px] font-semibold leading-tight text-ink">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="mt-px text-[11px] text-muted">{roleLabel(user?.role)}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
