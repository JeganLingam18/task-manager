import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { useAuth } from '../context/AuthContext';

// Page title for the breadcrumb, based on the URL
const getTitle = (pathname, isAdmin) => {
  if (pathname === '/') return 'Dashboard';
  if (pathname === '/tasks') return isAdmin ? 'All Tasks' : 'My Tasks';
  if (pathname === '/tasks/new') return 'New Task';
  if (pathname.endsWith('/edit')) return 'Edit Task';
  if (pathname.startsWith('/tasks/')) return 'Task Details';
  if (pathname === '/team') return 'Team Members';
  return 'Task Management';
};

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const { isAdmin } = useAuth();

  return (
    <div className="flex min-h-screen">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title={getTitle(pathname, isAdmin)} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}