import { AlertTriangle, Inbox } from 'lucide-react';

// Shown when an API call fails (edge case: "API request fails while loading")
export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-8 text-center">
      <AlertTriangle className="text-red-500" />
      <p className="text-sm text-red-700">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="rounded-lg bg-red-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-red-700">
          Retry
        </button>
      )}
    </div>
  );
}

// Shown when there's no data (edge case: "search returns no records")
export function EmptyState({ title = 'No tasks found', message = 'Try changing your search or filters.' }) {
  return (
    <div className="flex flex-col items-center gap-2 p-8 text-center text-slate-500">
      <Inbox />
      <p className="text-sm font-medium">{title}</p>
      <p className="text-xs">{message}</p>
    </div>
  );
}
