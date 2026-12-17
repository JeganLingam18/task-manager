import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api, { getErrorMessage, getFieldErrors } from '../api/client';
import Spinner from '../components/Spinner';
import { ErrorState } from '../components/States';
import { toInputDate, todayInputDate } from '../utils/format';

const inputClass = (hasError) =>
  `w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 ${
    hasError ? 'border-red-400' : 'border-slate-300'
  }`;

// Small wrapper: label + input + error message
function Field({ label, error, children }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export default function TaskFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id); // same page for "create" and "edit"
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    assignedTo: '',
    priority: 'MEDIUM',
    status: 'PENDING',
    dueDate: '',
  });
  const [originalDueDate, setOriginalDueDate] = useState('');
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  // Load the team members list (+ the task itself when editing)
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const [usersRes, taskRes] = await Promise.all([
          api.get('/users'),
          isEdit ? api.get(`/tasks/${id}`) : Promise.resolve(null),
        ]);
        setMembers(usersRes.data.data);

        if (taskRes) {
          const t = taskRes.data.data;
          const due = toInputDate(t.dueDate);
          setForm({
            title: t.title,
            description: t.description || '',
            assignedTo: String(t.assignedTo),
            priority: t.priority,
            status: t.status,
            dueDate: due,
          });
          setOriginalDueDate(due);
        }
      } catch (err) {
        setLoadError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEdit, reloadKey]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Frontend validation (the backend checks everything again)
  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    else if (form.title.trim().length > 200) e.title = 'Title must be 200 characters or less';
    if (form.description.length > 2000) e.description = 'Description must be 2000 characters or less';
    if (!form.assignedTo) e.assignedTo = 'Please choose a team member';
    if (!form.dueDate) e.dueDate = 'Due date is required';
    else if (form.dueDate < todayInputDate() && (!isEdit || form.dueDate !== originalDueDate)) {
      e.dueDate = 'Due date cannot be in the past';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');
    if (!validate()) return;

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      assignedTo: Number(form.assignedTo),
      priority: form.priority,
      status: form.status,
      dueDate: form.dueDate,
    };

    setSaving(true);
    try {
      const res = isEdit
        ? await api.put(`/tasks/${id}`, payload)
        : await api.post('/tasks', payload);
      navigate(`/tasks/${res.data.data.id}`);
    } catch (err) {
      // Show backend errors (e.g. "Assigned user does not exist") on the form
      setServerError(getErrorMessage(err));
      setErrors(getFieldErrors(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner label="Loading form..." />;
  if (loadError) return <ErrorState message={loadError} onRetry={() => setReloadKey((k) => k + 1)} />;

  return (
    <div className="max-w-2xl space-y-6">
      <Link to={isEdit ? `/tasks/${id}` : '/tasks'} className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600">
        <ArrowLeft size={16} /> Back
      </Link>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="mb-6 text-2xl font-bold">{isEdit ? 'Edit Task' : 'Create New Task'}</h1>

        {serverError && (
          <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{serverError}</div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Field label="Title *" error={errors.title}>
            <input name="title" value={form.title} onChange={handleChange} className={inputClass(errors.title)} placeholder="e.g. Implement login API" />
          </Field>

          <Field label="Description" error={errors.description}>
            <textarea name="description" rows={4} value={form.description} onChange={handleChange} className={inputClass(errors.description)} placeholder="What needs to be done?" />
          </Field>

          <Field label="Assign to *" error={errors.assignedTo}>
            <select name="assignedTo" value={form.assignedTo} onChange={handleChange} className={inputClass(errors.assignedTo)}>
              <option value="">Select a team member</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.name} ({m.email})</option>
              ))}
            </select>
            {members.length === 0 && <p className="mt-1 text-xs text-amber-600">No team members found.</p>}
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Priority" error={errors.priority}>
              <select name="priority" value={form.priority} onChange={handleChange} className={inputClass(errors.priority)}>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </Field>

            <Field label="Status" error={errors.status}>
              <select name="status" value={form.status} onChange={handleChange} className={inputClass(errors.status)}>
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </Field>

            <Field label="Due date *" error={errors.dueDate}>
              <input
                type="date"
                name="dueDate"
                value={form.dueDate}
                min={isEdit ? undefined : todayInputDate()}
                onChange={handleChange}
                className={inputClass(errors.dueDate)}
              />
            </Field>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => navigate(-1)} className="rounded-lg border border-slate-200 px-5 py-2.5 font-medium hover:bg-slate-50">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}