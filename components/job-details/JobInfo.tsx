import Link from "next/link";
import { JobsIcon } from "@/components/find-jobs/JobsIcon";
import { dateFound, postingUrl, type JobDetails } from "@/lib/job-details";
import { JobMatch } from "./JobMatch";
import { CompanyResearch } from "./CompanyResearch";
import { savedResearch } from "@/lib/company-research";

function Facts({ job, now }: { job: JobDetails; now: number }): React.JSX.Element {
  const kind = job.job_type === "fulltime" ? "Full-time" : job.job_type === "parttime" ? "Part-time" : job.job_type;
  const facts = [
    ["Salary Est.", job.salary, "dollar", "bg-success-lightest text-success-alt"],
    ["Location", job.location, "pin", "bg-info-lightest text-info-medium"],
    ["Job Type", kind, "briefcase", "bg-accent-muted text-accent"],
    ["Date Found", dateFound(job.found_at, now), "calendar", "bg-surface-secondary text-text-secondary"],
  ] as const;
  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {facts.map(([label, value, icon, color]) => (
        <div key={label} className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 gap-y-0.5 rounded-xl border border-border bg-surface p-2.5 sm:gap-x-3 sm:p-4">
          <dt className="contents">
            <span className={"row-span-2 grid size-8 place-items-center rounded-lg sm:size-10 " + color}>
              <JobsIcon name={icon} className="size-[18px]" />
            </span>
            <span className="col-start-2 row-start-2 text-[10px] font-medium tracking-wide text-text-muted uppercase sm:text-xs">{label}</span>
          </dt>
          <dd title={value || undefined} className="col-start-2 row-start-1 truncate font-semibold first-letter:uppercase">{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

export function JobInfo({ job, owner, back, now }: { job: JobDetails; owner: string; back: string; now: number }): React.JSX.Element {
  const post = postingUrl(job.source_url);
  const apply = postingUrl(job.external_apply_url) ?? post;
  const strong = (job.match_score ?? 0) >= 70;
  return (
    <main className="mx-auto grid w-full max-w-[844px] gap-6 px-4 pt-8 pb-12 text-sm font-medium wrap-anywhere text-text-primary sm:px-6">
      <Link href={back} className="flex w-fit items-center gap-1.5 py-0.5 text-text-secondary hover:text-accent">
        <JobsIcon name="back" className="size-3.5" />Back to Jobs
      </Link>
      <header className="flex flex-col items-start gap-4 rounded-xl border border-border bg-surface p-4 shadow-sm sm:flex-row sm:p-6">
        <div className="flex min-w-0 items-start gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-xl border border-border bg-surface-secondary">
            <JobsIcon name="company" className="size-6 text-text-muted" />
          </span>
          <div>
            <h1 className="text-2xl leading-[30px] font-bold">{job.title}</h1>
            <p className="mt-1.5 flex flex-wrap items-center gap-2 text-text-secondary">
              {job.company}<span aria-hidden className="text-text-muted">•</span>
              <span className={"rounded-full px-2.5 py-0.5 text-xs " + (strong ? "bg-success-lightest text-success-dark" : "bg-surface-secondary text-text-secondary")}>
                {job.match_score === null ? "Unscored" : job.match_score + "% Match Score"}
              </span>
            </p>
          </div>
        </div>
        <a href={post} aria-disabled={!post} target="_blank" rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border px-4 py-2 hover:bg-surface-secondary aria-disabled:opacity-50 sm:ml-auto">
          <JobsIcon name="external" className="size-3.5" />View Job Post
        </a>
      </header>
      <Facts job={job} now={now} />
      <JobMatch job={job} />
      <section className="rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-6">
        <h2 className="flex items-center gap-2.5 text-base font-semibold">
          <span className="grid size-7 place-items-center rounded-lg bg-surface-secondary">
            <JobsIcon name="document" className="size-3.5 text-text-secondary" />
          </span>
          Job Description
        </h2>
        <p className="mt-5 leading-relaxed whitespace-pre-line">{job.about_role || "No description provided."}</p>
      </section>
      <CompanyResearch key={owner + job.id} company={job.company} owner={owner} jobId={job.id} initial={savedResearch(job.company_research)} />
      <a href={apply} aria-disabled={!apply} target="_blank" rel="noopener noreferrer"
        className="rounded-lg bg-accent px-4 py-3 text-center text-accent-foreground hover:bg-accent-dark aria-disabled:opacity-50">
        {apply ? "Apply Now at " + job.company : "Application link unavailable"}
      </a>
    </main>
  );
}
