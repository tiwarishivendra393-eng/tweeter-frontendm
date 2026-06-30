export default function Pagination({ page, pages, onPageChange }) {
  if (pages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-2 mt-4">
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="px-3 py-1.5 text-sm rounded-lg border border-linkedin-border disabled:opacity-40 hover:bg-cream-highlight"
      >
        Previous
      </button>
      <span className="text-sm text-linkedin-muted">
        Page {page} of {pages}
      </span>
      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= pages}
        className="px-3 py-1.5 text-sm rounded-lg border border-linkedin-border disabled:opacity-40 hover:bg-cream-highlight"
      >
        Next
      </button>
    </div>
  );
}
