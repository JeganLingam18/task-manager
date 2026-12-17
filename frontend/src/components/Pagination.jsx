// Previous / Next buttons. Page numbers come from the backend (meta).
export default function Pagination({ page, totalPages, total, onPageChange }) {
  if (!totalPages) return null;

  const buttonClass =
    'rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50';

  return (
    <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="text-sm text-slate-500">Total: {total} tasks</p>
      <div className="flex items-center gap-3">
        <button className={buttonClass} disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          Previous
        </button>
        <span className="text-sm">
          Page <b>{page}</b> of <b>{totalPages}</b>
        </span>
        <button className={buttonClass} disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}