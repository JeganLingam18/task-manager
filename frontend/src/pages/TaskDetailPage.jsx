import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Calendar } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import Avatar from '../components/Avatar';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import { ErrorState } from '../components/States';
import { formatDate, formatTaskId, STATUS_LABELS } from '../utils/format';

const formatDateTime = (value) =>
  new Date(value).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

export default function TaskDetailPage() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);

  // The backend decides if this user may see this task (403 / 404 if not)
  const loadTask = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/tasks/${id}`);
      setTask(res.data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { loadTask(); }, [loadTask]);

  const changeStatus = async (status) => {
    setUpdating(true);
    try {
      const res = await api.patch(`/tasks/${id}/status`, { status });
      setTask(res.data.data);
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/tasks/${id}`);
      navigate('/tasks');
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const backLink = (
    <Link to="/tasks" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600">
      <ArrowLeft size={16} /> Back to tasks
    </Link>
  );

  if (loading) return <Spinner label="Loading task..." />;

  if (error) {
    return (
      <div className="space-y-4">
        {backLink}
        <ErrorState message={error} onRetry={loadTask} />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      {backLink}

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm text-slate-500">{formatTaskId(task.id)}</p>
            <h1 className="text-2xl font-bold text-slate-900">{task.title}</h1>
            <div className="mt-3 flex gap-2">
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
            </div>
          </div>

          {isAdmin && (
            <div className="flex gap-2">
              <button
                onClick={() => navigate(`/tasks/${task.id}/edit`)}
                className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium hover:bg-slate-50"
              >
                <Pencil size={16} /> Edit
              </button>
              <button
                onClick={handleDelete}
                className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <Trash2 size={16} /> Delete
              </button>
            </div>
          )}
        </div>

        <div className="mt-6">
          <h2 className="mb-1 text-sm font-semibold text-slate-700">Description</h2>
          <p className="whitespace-pre-wrap text-slate-600">{task.description || 'No description provided.'}</p>
        </div>

        <div className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
          <div>
            <p className="text-xs uppercase text-slate-500">Assigned to</p>
            <div className="mt-1 flex items-center gap-2">
              <Avatar name={task.assignee?.name} id={task.assignee?.id} />
              <div>
                <p className="text-sm font-medium">{task.assignee?.name}</p>
                <p className="text-xs text-slate-500">{task.assignee?.email}</p>
              </div>
            </div>
          </div>
          <div>
            <p className="text-xs uppercase text-slate-500">Due date</p>
            <p className="mt-1 flex items-center gap-2 text-sm font-medium">
              <Calendar size={16} /> {formatDate(task.dueDate)}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase text-slate-500">Created</p>
            <p className="mt-1 text-sm">{formatDateTime(task.createdAt)}</p>
          </div>
          <div>
            <p className="text-xs uppercase text-slate-500">Last updated</p>
            <p className="mt-1 text-sm">{formatDateTime(task.updatedAt)}</p>
          </div>
        </div>
      </div>

      {/* Status update - available to admin AND the assigned member */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-semibold">Update status</h2>
        {!isAdmin && (
          <p className="mt-1 text-xs text-slate-500">As a team member, you can change the status of tasks assigned to you.</p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <button
              key={value}
              disabled={updating || task.status === value}
              onClick={() => changeStatus(value)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed ${
                task.status === value
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}