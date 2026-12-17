import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MoreVertical } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PriorityBadge } from './Badges';
import Avatar from './Avatar';
import { formatDate, formatTaskId, STATUS_LABELS } from '../utils/format';

export default function TaskCard({ task, onStatusChange, onDelete }) {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const otherStatuses = Object.keys(STATUS_LABELS).filter((s) => s !== task.status);

  // Run a menu action without also opening the card
  const menuAction = (e, action) => {
    e.stopPropagation();
    setMenuOpen(false);
    action();
  };

  return (
    <div
      onClick={() => navigate(`/tasks/${task.id}`)}
      className="relative cursor-pointer rounded-xl border border-slate-200 bg-white p-4 transition hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-slate-900">{task.title}</h3>
        <button
          onClick={(e) => { e.stopPropagation(); setMenuOpen((v) => !v); }}
          className="rounded p-1 text-slate-400 hover:bg-slate-100"
          aria-label="Task actions"
        >
          <MoreVertical size={18} />
        </button>
      </div>

      <p className="mt-1 line-clamp-1 text-sm text-slate-500">{task.description || 'No description'}</p>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500">
        <Avatar name={task.assignee?.name} id={task.assignee?.id} />
        <PriorityBadge priority={task.priority} />
        <span className="flex items-center gap-1">
          <Calendar size={14} /> {formatDate(task.dueDate)}
        </span>
        <span className="ml-auto">{formatTaskId(task.id)}</span>
      </div>

      {menuOpen && (
        <>
          {/* Invisible layer: clicking anywhere outside closes the menu */}
          <div className="fixed inset-0 z-10" onClick={(e) => { e.stopPropagation(); setMenuOpen(false); }} />
          <div className="absolute right-3 top-10 z-20 w-48 rounded-lg border border-slate-200 bg-white py-1 text-sm shadow-lg">
            <button className="block w-full px-4 py-2 text-left hover:bg-slate-50" onClick={(e) => menuAction(e, () => navigate(`/tasks/${task.id}`))}>
              View details
            </button>
            {isAdmin && (
              <button className="block w-full px-4 py-2 text-left hover:bg-slate-50" onClick={(e) => menuAction(e, () => navigate(`/tasks/${task.id}/edit`))}>
                Edit task
              </button>
            )}
            {otherStatuses.map((status) => (
              <button
                key={status}
                className="block w-full px-4 py-2 text-left hover:bg-slate-50"
                onClick={(e) => menuAction(e, () => onStatusChange(task, status))}
              >
                Move to {STATUS_LABELS[status]}
              </button>
            ))}
            {isAdmin && (
              <button className="block w-full px-4 py-2 text-left text-red-600 hover:bg-red-50" onClick={(e) => menuAction(e, () => onDelete(task))}>
                Delete task
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}