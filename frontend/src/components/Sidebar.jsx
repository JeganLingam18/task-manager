import { NavLink } from 'react-router-dom';
import { Home, CheckCircle2, List, Users, Info, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ open, onClose }) {
  const { isAdmin } = useAuth();

  // Admin and member see different menu items
  const links = [
    { to: '/', label: 'Dashboard', icon: Home, end: true },
    isAdmin
      ? { to: '/tasks', label: 'All Tasks', icon: List }
      : { to: '/tasks', label: 'My Tasks', icon: CheckCircle2 },
    ...(isAdmin ? [{ to: '/team', label: 'Team Members', icon: Users }] : []),
  ];

  return (
    <>
      {/* Dark background on mobile when the menu is open */}
      {open && (
        <div className="fixed inset-0 z-30 bg-black/30 md:hidden" onClick={onClose} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white p-5 transition-transform md:static md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-8 flex items-center justify-between">
          <div className="leading-tight">
            <p className="text-sm font-extrabold tracking-wide text-slate-900">ELEPHANT IN THE BOARDROOM</p>
            <p className="text-xs text-slate-500">Task Management</p>
          </div>
          <button className="md:hidden" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="flex flex-col gap-1">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                  isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto rounded-xl border border-slate-200 p-4">
          <div className="mb-2 flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-white">
            <Info size={16} />
          </div>
          <p className="text-sm font-semibold">Need help?</p>
          <p className="text-xs text-slate-500">Contact your administrator for support.</p>
        </div>
      </aside>
    </>
  );
}