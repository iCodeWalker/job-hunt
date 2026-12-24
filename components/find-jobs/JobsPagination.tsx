import Link from "next/link";
import { pageNumbers, pageSize, resultsUrl, type View } from "@/lib/job-results";

const style = "inline-flex h-[34px] min-w-7 items-center justify-center rounded-md border border-border bg-surface px-1 text-text-dark/90 shadow-sm aria-disabled:text-text-muted aria-[current=page]:border-accent-light aria-[current=page]:bg-accent-muted aria-[current=page]:text-accent sm:min-w-8 sm:px-3";

export function JobsPagination({ view, total }: { view: View; total: number }): React.JSX.Element {
  const last = Math.ceil(total / pageSize);
  const pages = pageNumbers(view.page, last);
  const start = (view.page - 1) * pageSize;

  function control(page: number, label: string): React.JSX.Element {
    if (page < 1 || page > last) return <span className={style} aria-disabled="true">{label}</span>;
    if (page === view.page) return <span className={style} aria-current="page">{label}</span>;
    return (
      <Link href={resultsUrl(view, page)} prefetch={false} className={style}
        aria-label={label === String(page) ? "Page " + label : label + " page"}>{label}</Link>
    );
  }

  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 bg-surface-secondary/60 p-4 text-text-secondary sm:px-6">
      <p aria-live="polite" className="[&>strong]:font-semibold [&>strong]:text-text-primary">
        Showing <strong>{total ? start + 1 : 0}</strong> to <strong>{Math.min(start + pageSize, total)}</strong> of <strong>{total}</strong> {total === 1 ? "result" : "results"}
      </p>
      {last > 1 && (
        <nav aria-label="Results pages" className="flex flex-wrap items-center gap-1 font-medium sm:gap-2">
          {control(view.page - 1, "Previous")}
          {pages.map((page, index) => (
            <span key={page} className="inline-flex items-center gap-1 sm:gap-2">
              {index > 0 && page > pages[index - 1] + 1 && <span className="text-text-muted">...</span>}
              {control(page, String(page))}
            </span>
          ))}
          {control(view.page + 1, "Next")}
        </nav>
      )}
    </footer>
  );
}
