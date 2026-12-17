import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Eye, Pencil, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import FilterBar from '../components/FilterBar';
import Pagination from '../components/Pagination';
import Spinner from '../components/Spinner';
import Avatar from '../components/Avatar';
import { PriorityBadge } from '../components/Badges';
import { ErrorState, EmptyState } from '../components/States';
import { buildTaskParams, formatDate, formatTaskId, STATUS_LABELS } from '../utils/format';

const PAGE_SIZE = 10;

const statusSelectStyles = {
  PENDING: 'bg-orange-50 text-orange-700 border-orange-200',
  IN_PROGRESS: 'bg-blue-50 text-blue-700 border-blue-200',
  COMPLETED: 'bg-green-50 text-green-700 border-green-200',
};

export default function TasksPage() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  const [filters, setFilters] = useState({ search: '', status: '', priority: '', sort: 'createdAt:desc' });
  const [page, setPage] = useState(1);
  const [tasks, setTasks] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search, filters, sorting and pagination all happen on the BACKEND
  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/tasks', { params: buildTaskParams(filters, { page, limit: PAGE_SIZE }) });
      setTasks(res.data.data);
      setMeta(res.data.meta);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  // When filters change, go back to page 1
  const handleFilterChange = (changes) => {
    setFilters((prev) => ({ ...prev, ...changes }));
    setPage(1);
  };

  const handleStatusChange = async (task, status) => {
    try {
      await api.patch(`/tasks/${task.id}/status`, { status });
      loadTasks();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/tasks/${task.id}`);
      // If that was the last task on this page, go back one page
      if (tasks.length === 1 && page > 1) setPage(page - 1);
      else loadTasks();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{isAdmin ? 'All Tasks' : 'My Tasks'}</h1>
          <p className="text-slate-500">
            {isAdmin ? 'Every task across the team' : 'Tasks assigned to you'}
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={() => navigate('/tasks/new')}
            className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700"
          >
            <Plus size={18} /> New Task
          </button>
        )}
      </div>

      <FilterBar filters={filters} onChange={handleFilterChange} onRefresh={loadTasks} />

      {error ? (
        <ErrorState message={error} onRetry={loadTasks} />
      ) : loading && !meta ? (
        <Spinner label="Loading tasks..." />
      ) : tasks.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white">
          <EmptyState />
        </div>
      ) : (
        <>
          <div className={`overflow-x-auto rounded-xl border border-slate-200 bg-white ${loading ? 'opacity-60' : ''}`}>
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Title</th>
                  {isAdmin && <th className="px-4 py-3">Assigned To</th>}
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Due Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-500">{formatTaskId(task.id)}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => navigate(`/tasks/${task.id}`)} className="font-medium text-slate-900 hover:text-indigo-600">
                        {task.title}
                      </button>
                    </td>
                    {isAdmin && (
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Avatar name={task.assignee?.name} id={task.assignee?.id} size="h-7 w-7 text-[10px]" />
                          {task.assignee?.name}
                        </div>
                      </td>
                    )}
                    <td className="px-4 py-3"><PriorityBadge priority={task.priority} /></td>
                    <td className="px-4 py-3">
                      <select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task, e.target.value)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium outline-none ${statusSelectStyles[task.status]}`}
                      >
                        {Object.entries(STATUS_LABELS).map(([value, label]) => (
                          <option key={value} value={value}>{label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(task.dueDate)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button title="View" onClick={() => navigate(`/tasks/${task.id}`)} className="rounded p-2 text-slate-500 hover:bg-slate-100">
                          <Eye size={16} />
                        </button>
                        {isAdmin && (
                          <>
                            <button title="Edit" onClick={() => navigate(`/tasks/${task.id}/edit`)} className="rounded p-2 text-slate-500 hover:bg-slate-100">
                              <Pencil size={16} />
                            </button>
                            <button title="Delete" onClick={() => handleDelete(task)} className="rounded p-2 text-red-500 hover:bg-red-50">
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination page={meta.page} totalPages={meta.totalPages} total={meta.total} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}