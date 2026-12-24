import { JobsIcon } from "@/components/find-jobs/JobsIcon";

export function CompanyResearch({ company }: { company: string }): React.JSX.Element {
  return (
    <section className="rounded-xl border border-border bg-surface shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4 sm:px-6">
        <h2 className="flex items-center gap-2.5 text-base font-semibold">
          <span className="grid size-7 place-items-center rounded-lg bg-accent-muted">
            <JobsIcon name="company" className="size-3.5 text-accent" />
          </span>
          Company Research
        </h2>
        <button type="button" disabled title="Company research is not available yet"
          className="flex cursor-not-allowed items-center gap-2 rounded-lg bg-accent px-4 py-2 text-accent-foreground">
          <JobsIcon name="Find Jobs" className="size-3.5" />Research Company
        </button>
      </div>
      <div className="flex flex-col items-center px-4 py-12 text-center">
        <span className="mb-3 grid size-12 place-items-center rounded-xl bg-surface-secondary">
          <JobsIcon name="company" className="size-[22px] text-text-muted" />
        </span>
        <p>No research yet</p>
        <p className="mt-1 max-w-xs font-normal text-text-muted">
          Click “Research Company” to let the AI browse {company}&apos;s public pages and build a dossier.
        </p>
      </div>
    </section>
  );
}
