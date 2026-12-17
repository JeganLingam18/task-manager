import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, CheckSquare, Clock, PlayCircle, CheckCircle2, AlertCircle } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import FilterBar from '../components/FilterBar';
import TaskCard from '../components/TaskCard';
import Spinner from '../components/Spinner';
import { ErrorState, EmptyState } from '../components/States';
import { buildTaskParams } from '../utils/format';

const COLUMNS = [
  { status: 'PENDING', title: 'Pending', dot: 'bg-orange-400', header: 'bg-orange-50' },
  { status: 'IN_PROGRESS', title: 'In Progress', dot: 'bg-blue-500', header: 'bg-blue-50' },
  { status: 'COMPLETED', title: 'Completed', dot: 'bg-green-500', header: 'bg-green-50' },
];

export default function DashboardPage() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  // ----- Stats (always from the backend API) -----
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState('');

  const loadStats = useCallback(async () => {
    setStatsError('');
    try {
      const res = await api.get('/dashboard/stats');
      setStats(res.data.data);
    } catch (err) {
      setStatsError(getErrorMessage(err));
    }
  }, []);

  // ----- Board -----
  const [filters, setFilters] = useState({ search: '', status: '', priority: '', sort: 'dueDate:asc' });
  const [columns, setColumns] = useState(null); // { PENDING: { tasks, total }, ... }
  const [boardLoading, setBoardLoading] = useState(true);
  const [boardError, setBoardError] = useState('');

  // One API call per column (or one column if a status filter is selected).
  // The count in each column header comes from the backend (meta.total).
  const loadBoard = useCallback(async () => {
    setBoardLoading(true);
    setBoardError('');
    try {
      const statuses = filters.status ? [filters.status] : COLUMNS.map((c) => c.status);
      const results = await Promise.all(
        statuses.map((status) => api.get('/tasks', { params: buildTaskParams(filters, { status, limit: 50 }) }))
      );
      const next = {};
      statuses.forEach((status, i) => {
        next[status] = { tasks: results[i].data.data, total: results[i].data.meta.total };
      });
      setColumns(next);
    } catch (err) {
      setBoardError(getErrorMessage(err));
    } finally {
      setBoardLoading(false);
    }
  }, [filters]);

  useEffect(() => { loadStats(); }, [loadStats]);
  useEffect(() => { loadBoard(); }, [loadBoard]);

  const refreshAll = () => {
    loadStats();
    loadBoard();
  };

  const handleStatusChange = async (task, status) => {
    try {
      await api.patch(`/tasks/${task.id}/status`, { status });
      refreshAll();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  // Confirmation before deleting (UI requirement)
  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/tasks/${task.id}`);
      refreshAll();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const visibleColumns = COLUMNS.filter((c) => !filters.status || c.status === filters.status);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Task Management</h1>
          <p className="text-slate-500">Track, manage and collaborate on tasks efficiently</p>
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

      {/* Stat cards */}
      {statsError ? (
        <ErrorState message={statsError} onRetry={loadStats} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <StatCard label="Total Tasks" value={stats?.total} icon={CheckSquare} color="bg-blue-100 text-blue-600" />
          <StatCard label="Pending" value={stats?.pending} icon={Clock} color="bg-orange-100 text-orange-500" />
          <StatCard label="In Progress" value={stats?.inProgress} icon={PlayCircle} color="bg-indigo-100 text-indigo-600" />
          <StatCard label="Completed" value={stats?.completed} icon={CheckCircle2} color="bg-green-100 text-green-600" />
          <StatCard label="High Priority" value={stats?.highPriority} icon={AlertCircle} color="bg-red-100 text-red-500" />
        </div>
      )}

      {/* Filters */}
      <FilterBar
        filters={filters}
        onChange={(changes) => setFilters((prev) => ({ ...prev, ...changes }))}
        onRefresh={refreshAll}
      />

      {/* Board */}
      {boardError ? (
        <ErrorState message={boardError} onRetry={loadBoard} />
      ) : !columns ? (
        <Spinner label="Loading tasks..." />
      ) : (
        <div
          className={`grid gap-5 ${visibleColumns.length > 1 ? 'md:grid-cols-3' : ''} ${boardLoading ? 'opacity-60' : ''}`}
        >
          {visibleColumns.map((col) => {
            const data = columns[col.status] || { tasks: [], total: 0 };
            return (
              <div key={col.status} className="rounded-xl border border-slate-200 bg-slate-50">
                <div className={`flex items-center justify-between rounded-t-xl px-4 py-3 ${col.header}`}>
                  <div className="flex items-center gap-2 font-semibold">
                    <span className={`h-3 w-3 rounded-full ${col.dot}`} />
                    {col.title}
                  </div>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-sm font-medium">{data.total}</span>
                </div>
                <div className="space-y-3 p-3">
                  {data.tasks.length === 0 ? (
                    <EmptyState title="No tasks here" message="Nothing matches in this column." />
                  ) : (
                    data.tasks.map((task) => (
                      <TaskCard key={task.id} task={task} onStatusChange={handleStatusChange} onDelete={handleDelete} />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}