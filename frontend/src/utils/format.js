export const PRIORITY_LABELS = { LOW: 'Low', MEDIUM: 'Medium', HIGH: 'High' };
export const STATUS_LABELS = { PENDING: 'Pending', IN_PROGRESS: 'In Progress', COMPLETED: 'Completed' };

// 7 -> "#T-007" (same style as the design)
export const formatTaskId = (id) => `#T-${String(id).padStart(3, '0')}`;

// "2026-12-25T00:00:00.000Z" -> "Dec 25, 2026"
export const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC', // dates are stored at UTC midnight, so show them in UTC
  });

// For <input type="date"> : "2026-12-25"
export const toInputDate = (value) => new Date(value).toISOString().slice(0, 10);

// Today's date in the user's local time, as "YYYY-MM-DD"
export const todayInputDate = () => {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
};

// Turns filter state into API query params (skips empty values)
export const buildTaskParams = (filters, extra = {}) => {
  const [sortBy, order] = filters.sort.split(':');
  const params = { sortBy, order, ...extra };
  if (filters.search) params.search = filters.search;
  if (filters.priority) params.priority = filters.priority;
  if (filters.status && !extra.status) params.status = filters.status;
  return params;
};