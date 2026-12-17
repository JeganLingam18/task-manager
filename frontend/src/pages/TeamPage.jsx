import { useCallback, useEffect, useState } from 'react';
import { Mail } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import Spinner from '../components/Spinner';
import Avatar from '../components/Avatar';
import { ErrorState, EmptyState } from '../components/States';

export default function TeamPage() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMembers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/users');
      setMembers(res.data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadMembers(); }, [loadMembers]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Team Members</h1>
        <p className="text-slate-500">People you can assign tasks to</p>
      </div>

      {loading ? (
        <Spinner label="Loading team..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadMembers} />
      ) : members.length === 0 ? (
        <EmptyState title="No team members yet" message="Team members will appear here." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {members.map((m) => (
            <div key={m.id} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5">
              <Avatar name={m.name} id={m.id} size="h-12 w-12 text-sm" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{m.name}</p>
                <p className="flex items-center gap-1 truncate text-sm text-slate-500">
                  <Mail size={14} /> {m.email}
                </p>
              </div>
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                {m._count.tasks} tasks
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}