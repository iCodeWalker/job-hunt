import { JobsIcon } from "./JobsIcon";

const input = "h-[42px] w-full rounded-lg border border-border px-4 shadow-sm placeholder:text-text-primary/50 focus:outline-accent";

export function SearchControls() {
  return (
    <section aria-label="Job search" className="rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-6">
      <div className="grid items-end gap-4 md:grid-cols-[1fr_1fr_auto]">
        <label className="grid gap-1.5">
          <span className="text-xs font-semibold tracking-wide text-text-dark/90 uppercase">Job title</span>
          <span className="relative">
            <JobsIcon name="Find Jobs" className="absolute top-3 left-3 size-4 text-text-muted" />
            <input className={`${input} pl-9`} placeholder="Frontend Engineer" />
          </span>
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-semibold tracking-wide text-text-dark/90 uppercase">Location</span>
          <input className={input} placeholder="Remote, New York..." />
        </label>
        <button type="button" disabled className="flex h-10 items-center justify-center gap-2 rounded-lg bg-accent px-6 font-medium text-accent-foreground shadow-sm">
          <JobsIcon name="Find Jobs" className="size-4" /> Find Jobs
        </button>
      </div>
      <p role="status" className="mt-4 flex items-center gap-2 rounded-md border border-success-light bg-success-lightest p-3 font-medium text-success-dark">
        <JobsIcon name="sparkle" className="size-4 shrink-0 text-success-alt" />
        Found 8 jobs and saved 4 strong matches.
      </p>
    </section>
  );
}
