import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, Menu, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// "Krishna S" -> "KS"
const getInitials = (name = '') =>
  name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();

export default function Topbar({ title, onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:px-8">
      <div className="flex items-center gap-3">
        <button className="md:hidden" onClick={onMenuClick} aria-label="Open menu">
          <Menu size={22} />
        </button>
        <p className="text-sm text-slate-500">
          Home <span className="mx-1">›</span>
          <span className="font-semibold text-slate-800">{title}</span>
        </p>
      </div>

      <div className="relative flex items-center gap-4">
        <Bell size={20} className="text-slate-500" />

        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="flex items-center gap-2"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-sm font-semibold">
            {getInitials(user?.name)}
          </span>
          <ChevronDown size={16} />
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-12 z-20 w-56 rounded-lg border border-slate-200 bg-white p-3 shadow-lg">
            <p className="text-sm font-semibold">{user?.name}</p>
            <p className="text-xs text-slate-500">{user?.email}</p>
            <span className="mt-1 inline-block rounded bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
              {user?.role === 'ADMIN' ? 'Admin' : 'Team Member'}
            </span>
            <button
              onClick={handleLogout}
              className="mt-3 flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-red-600 hover:bg-red-50"
            >
              <LogOut size={16} /> Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}