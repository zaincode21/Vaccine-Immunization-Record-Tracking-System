import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { crumbsFor } from '../config/navigation';
import { useAuth } from '../context/AuthContext';
import { pageKeyForPath, readButtonColors } from '../utils/buttonColors';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const { user } = useAuth();
  const [savedColors, setSavedColors] = useState(() => readButtonColors(user?.id));
  const pageColors = savedColors[pageKeyForPath(pathname)] || {};

  useEffect(() => {
    const refreshColors = () => setSavedColors(readButtonColors(user?.id));
    window.addEventListener('vcn-button-colors-updated', refreshColors);
    window.addEventListener('storage', refreshColors);
    return () => {
      window.removeEventListener('vcn-button-colors-updated', refreshColors);
      window.removeEventListener('storage', refreshColors);
    };
  }, [user?.id]);

  return (
    <div className="min-h-screen bg-paper">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-h-screen min-w-0 flex-col lg:pl-[208px]">
        <Topbar crumbs={crumbsFor(pathname)} onMenuClick={() => setSidebarOpen(true)} />
        <main
          className="flex-1 p-4 lg:p-6"
          data-button-primary={pageColors.primary ? '' : undefined}
          data-button-secondary={pageColors.secondary ? '' : undefined}
          data-button-danger={pageColors.danger ? '' : undefined}
          style={{
            '--custom-button-primary': pageColors.primary,
            '--custom-button-secondary': pageColors.secondary,
            '--custom-button-danger': pageColors.danger,
          }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
