import { useEffect, useState } from 'react';
import { Search, RefreshCw } from 'lucide-react';

const selectClass =
  'rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500';

// Search + status + priority + sort + refresh (same as the design)
// onChange receives ONLY the changed values, e.g. { priority: 'HIGH' }
export default function FilterBar({ filters, onChange, onRefresh }) {
  const [searchText, setSearchText] = useState(filters.search);

  // Wait 400ms after the user stops typing before searching (fewer API calls)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchText.trim() !== filters.search) onChange({ search: searchText.trim() });
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  return (
    <div className="flex flex-col gap-3 lg:flex-row">
      <div className="relative flex-1">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Search tasks by title..."
          className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <select value={filters.status} onChange={(e) => onChange({ status: e.target.value })} className={selectClass}>
        <option value="">All Statuses</option>
        <option value="PENDING">Pending</option>
        <option value="IN_PROGRESS">In Progress</option>
        <option value="COMPLETED">Completed</option>
      </select>

      <select value={filters.priority} onChange={(e) => onChange({ priority: e.target.value })} className={selectClass}>
        <option value="">All Priorities</option>
        <option value="HIGH">High</option>
        <option value="MEDIUM">Medium</option>
        <option value="LOW">Low</option>
      </select>

      <select value={filters.sort} onChange={(e) => onChange({ sort: e.target.value })} className={selectClass}>
        <option value="dueDate:asc">Sort by: Due Date (soonest)</option>
        <option value="dueDate:desc">Sort by: Due Date (latest)</option>
        <option value="createdAt:desc">Sort by: Newest</option>
        <option value="createdAt:asc">Sort by: Oldest</option>
      </select>

      <button
        onClick={onRefresh}
        title="Refresh"
        className="flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2.5 hover:bg-slate-50"
      >
        <RefreshCw size={18} />
      </button>
    </div>
  );
}