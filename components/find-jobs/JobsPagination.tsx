export function JobsPagination() {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 bg-surface-secondary/60 p-4 text-text-secondary sm:px-6">
      <p className="[&>strong]:font-semibold [&>strong]:text-text-primary">
        Showing <strong>1</strong> to <strong>6</strong> of <strong>24</strong> results
      </p>
      <nav aria-label="Results pages" className="flex flex-wrap items-center gap-1 font-medium sm:gap-2">
        {["Previous", "1", "2", "3", "…", "8", "Next"].map((page) =>
          page === "…" ? (
            <span key={page} className="px-1 text-text-muted sm:px-2">...</span>
          ) : (
            <button key={page} type="button" disabled aria-current={page === "1" ? "page" : undefined}
              className="h-[34px] min-w-7 rounded-md border border-border bg-surface px-1 text-text-dark/90 shadow-sm first:text-text-muted aria-[current=page]:border-accent-light aria-[current=page]:bg-accent-muted aria-[current=page]:text-accent sm:min-w-8 sm:px-3">
              {page}
            </button>
          )
        )}
      </nav>
    </footer>
  );
}
