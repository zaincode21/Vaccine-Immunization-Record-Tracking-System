import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatNumber } from '../utils/format';

const Pagination = ({ page, totalPages, total, shown, entity = 'records', onPageChange }) => (
  <div className="table-foot">
    <span>
      Showing {formatNumber(shown)} of {formatNumber(total)} {entity}
    </span>
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className="inline-flex h-7 w-7 items-center justify-center rounded border border-line bg-surface text-ink-soft transition-colors hover:border-[#D6D0C2] disabled:opacity-40 disabled:hover:border-line"
      >
        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <span className="text-xs font-medium text-ink-soft">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
        className="inline-flex h-7 w-7 items-center justify-center rounded border border-line bg-surface text-ink-soft transition-colors hover:border-[#D6D0C2] disabled:opacity-40 disabled:hover:border-line"
      >
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  </div>
);

export default Pagination;
