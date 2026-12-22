export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg
        viewBox="0 0 24 24"
        className="h-7 w-7 shrink-0 text-primary"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12 2s-7 8-7 13a7 7 0 0 0 14 0c0-5-7-13-7-13z" />
      </svg>
      <span
        className={`font-display text-2xl font-bold tracking-tight ${
          light ? "text-white" : "text-base-content"
        }`}
      >
        DonorNest
      </span>
    </span>
  );
}
