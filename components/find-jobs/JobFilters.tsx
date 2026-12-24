import { JobsIcon } from "./JobsIcon";

export function JobFilters() {
  return (
    <section aria-label="Filter and sort jobs" className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-surface px-4 py-[9px] shadow-sm">
      <label className="flex h-[34px] basis-full items-center gap-2 pl-1 md:mr-2 md:flex-1 md:border-r md:border-border md:pr-4">
        <JobsIcon name="Find Jobs" className="size-4 text-text-muted" />
        <input aria-label="Filter by company or role" className="min-w-0 flex-1 placeholder:text-text-primary/50 focus:outline-accent" placeholder="Filter by company or role..." />
      </label>
      {["All Matches", "Match Score"].map((value) => (
        <label key={value} className="relative flex-1 last:font-medium last:text-text-dark/90 md:flex-none">
          <select aria-label={value === "All Matches" ? "Match filter" : "Sort by"}
            className="h-[34px] w-full appearance-none rounded-md border border-border pr-8 pl-3 shadow-sm">
            <option>{value}</option>
          </select>
          <JobsIcon name="down" className="pointer-events-none absolute top-[9px] right-3 size-4 text-text-secondary" />
        </label>
      ))}
    </section>
  );
}
