import { PRIORITY_LABELS, STATUS_LABELS } from '../utils/format';

const priorityStyles = {
  HIGH: 'bg-red-50 text-red-600',
  MEDIUM: 'bg-amber-50 text-amber-700',
  LOW: 'bg-green-50 text-green-700',
};

const statusStyles = {
  PENDING: 'bg-orange-50 text-orange-700',
  IN_PROGRESS: 'bg-blue-50 text-blue-700',
  COMPLETED: 'bg-green-50 text-green-700',
};

// Clear visual indicators for priority and status (UI requirement)
export function PriorityBadge({ priority }) {
  return (
    <span className={`rounded-full px-3 py-0.5 text-xs font-medium ${priorityStyles[priority]}`}>
      {PRIORITY_LABELS[priority]}
    </span>
  );
}

export function StatusBadge({ status }) {
  return (
    <span className={`rounded-full px-3 py-0.5 text-xs font-medium ${statusStyles[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}