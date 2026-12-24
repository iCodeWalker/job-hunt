import { JobsIcon } from "@/components/find-jobs/JobsIcon";
import type { JobDetails } from "@/lib/job-details";

const label = "text-xs font-semibold tracking-wide text-text-secondary uppercase";

function Skills({ skills, gap = false }: { skills: string[] | null; gap?: boolean }): React.JSX.Element {
  const color = gap ? "bg-accent-muted text-accent" : "bg-success-lightest text-success-dark";
  return (
    <div className="text-xs">
      <h3 className="mb-2 text-text-muted">{gap ? "Gap skills" : "You have"}</h3>
      {skills?.length ? (
        <ul className="flex flex-wrap gap-2">
          {[...new Set(skills)].map(skill => (
            <li key={skill} className={"inline-flex min-w-0 items-center gap-1 rounded-full px-3 py-1 " + color}>
              <JobsIcon name={gap ? "cross" : "check"} className="size-2.5 shrink-0" />{skill}
            </li>
          ))}
        </ul>
      ) : <p className="text-text-secondary">None listed</p>}
    </div>
  );
}

export function JobMatch({ job }: { job: JobDetails }): React.JSX.Element {
  return (
    <div className="grid gap-4">
      <section className="rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-6">
        <h2 className={"flex items-center gap-2.5 " + label}>
          <span className="grid size-7 place-items-center rounded-lg bg-success-lightest">
            <JobsIcon name="sparkle" className="size-3.5 text-success-alt" />
          </span>
          AI Match Reasoning
        </h2>
        <p className="mt-3 leading-relaxed">{job.match_reason || "No match reasoning available."}</p>
      </section>
      <section className="rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-6">
        <h2 className={label}>Required Skills vs Your Profile</h2>
        <div className="mt-4 grid gap-3">
          <Skills skills={job.matched_skills} />
          <Skills skills={job.missing_skills} gap />
        </div>
      </section>
    </div>
  );
}
