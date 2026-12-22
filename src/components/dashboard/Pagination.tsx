import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

type Props = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
};

export default function Pagination({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null;

  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const end = Math.min(totalPages, start + 4);
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);

  return (
    <nav
      className="join rounded-2xl border border-base-300/80 bg-base-100 p-1 shadow-xs"
      aria-label="Pagination"
    >
      <button
        type="button"
        className="join-item btn btn-sm gap-1 rounded-xl border-0 bg-transparent whitespace-nowrap hover:bg-base-200 disabled:bg-transparent"
        disabled={page <= 1}
        aria-label="Previous page"
        onClick={() => onChange(page - 1)}
      >
        <FiChevronLeft className="h-4 w-4" />
        <span className="hidden sm:inline">Prev</span>
      </button>

      {pages.map((p) => (
        <button
          key={p}
          type="button"
          className={`join-item btn btn-sm min-w-9 rounded-xl border-0 ${
            p === page
              ? "btn-primary shadow-xs"
              : "bg-transparent text-base-content/80 hover:bg-base-200"
          }`}
          aria-label={`Page ${p}`}
          aria-current={p === page ? "page" : undefined}
          onClick={() => onChange(p)}
        >
          {p}
        </button>
      ))}

      <button
        type="button"
        className="join-item btn btn-sm gap-1 rounded-xl border-0 bg-transparent whitespace-nowrap hover:bg-base-200 disabled:bg-transparent"
        disabled={page >= totalPages}
        aria-label="Next page"
        onClick={() => onChange(page + 1)}
      >
        <span className="hidden sm:inline">Next</span>
        <FiChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
