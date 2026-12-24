"use client";

import { useEffect, useRef, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { readView, resultsUrl, type View } from "@/lib/job-results";
import { JobsIcon } from "./JobsIcon";

const controls = [
  { name: "match", label: "Match filter", options: [["all", "All Matches"], ["high", "High Match"], ["low", "Low Match"]] },
  { name: "sort", label: "Sort by", options: [["score", "Match Score"], ["newest", "Newest"], ["oldest", "Oldest"]] },
] as const;

export function JobFilters({ view }: { view: View }): React.JSX.Element {
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [pending, startTransition] = useTransition();
  useEffect(() => () => clearTimeout(timer.current), []);

  function apply(form: HTMLFormElement): void {
    clearTimeout(timer.current);
    const fields = new FormData(form);
    const next = readView({ q: String(fields.get("q")), match: String(fields.get("match")), sort: String(fields.get("sort")) });
    startTransition(() => router.replace(resultsUrl(next), { scroll: false }));
  }

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    apply(event.currentTarget);
  }

  return (
    <form key={view.page} onSubmit={submit} aria-busy={pending} aria-label="Filter and sort jobs" className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-surface px-4 py-[9px] shadow-sm">
      <label className="flex h-[34px] basis-full items-center gap-2 pl-1 md:mr-2 md:flex-1 md:border-r md:border-border md:pr-4">
        <JobsIcon name="Find Jobs" className="size-4 text-text-muted" />
        <input type="search" name="q" maxLength={120} defaultValue={view.q}
          onChange={event => {
            const form = event.currentTarget.form!;
            clearTimeout(timer.current);
            timer.current = setTimeout(() => apply(form), 300);
          }} aria-label="Filter by company or role" className="min-w-0 flex-1 placeholder:text-text-primary/50 focus:outline-accent" placeholder="Filter by company or role..." />
      </label>
      {controls.map(({ name, label, options }) => (
        <label key={name} className="relative flex-1 last:font-medium last:text-text-dark/90 md:flex-none">
          <select name={name} defaultValue={view[name]} aria-label={label} onChange={event => apply(event.currentTarget.form!)}
            className="h-[34px] w-full appearance-none rounded-md border border-border pr-8 pl-3 shadow-sm">
            {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
          </select>
          <JobsIcon name="down" className="pointer-events-none absolute top-[9px] right-3 size-4 text-text-secondary" />
        </label>
      ))}
      <span role="status" className="sr-only">{pending ? "Updating results..." : ""}</span>
    </form>
  );
}
