import { JobsPagination } from "./JobsPagination";
import type { View } from "@/lib/job-results";
import { JobsIcon } from "./JobsIcon";
import type { Database } from "@/lib/database.types";

type Row = Pick<Database["public"]["Tables"]["jobs"]["Row"],
  "id" | "company" | "title" | "match_score" | "salary" | "found_at" | "source_url">;

function MatchScore({ score }: { score: number }) {
  const color = score >= 90 ? "bg-success-alt" : score >= 80 ? "bg-info-medium" : "bg-warning";
  return (
    <div className="flex items-center gap-2 font-semibold text-text-dark">
      <div className="h-1.5 w-[42%] rounded-full bg-border-light">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${score}%` }} />
      </div>
      {score}%
    </div>
  );
}

export function JobsTable({ jobs, view, total }: { jobs: Row[]; view: View; total: number }): React.JSX.Element {
  return (
    <section aria-label="Job results" className="min-w-0 overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] table-fixed wrap-anywhere text-left">
          <thead className="bg-surface-secondary text-xs tracking-[0.075em] text-text-secondary uppercase">
            <tr className="h-12 border-b border-border [&>th]:font-semibold">
              <th className="w-[24%] pl-[3.5%]">Company</th>
              <th className="w-[27%] pl-1">Role</th>
              <th className="w-[18%] pl-[1.5%]">Match Score</th>
              <th className="w-[17.5%]">Salary Est.</th>
              <th>Date Found</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map(({ id, company, title, match_score, salary, found_at, source_url }) => (
              <tr key={id} className="h-[65px] border-b border-border">
                <th scope="row" className="pl-[3.3%] font-semibold">
                  <div className="flex items-center gap-3">
                    <span className="grid size-8 place-items-center rounded-md border border-border-light bg-surface-tertiary">
                      <JobsIcon name="company" className="size-3.5 text-text-secondary" />
                    </span>
                    {company}
                  </div>
                </th>
                <td className="font-medium text-text-dark">{/^https:\/\/www\.adzuna\.(com|in|ca|co\.uk|com\.au)\//.test(source_url)
                  ? <a href={source_url} target="_blank" rel="noopener noreferrer" className="hover:underline">{title}</a> : title}</td>
                <td>{match_score === null ? "Unscored" : <MatchScore score={match_score} />}</td>
                <td className="text-text-dark/90">{salary ?? "Not listed"}</td>
                <td className="text-text-secondary">{new Date(found_at).toLocaleDateString("en-GB", { dateStyle: "medium", timeZone: "UTC" })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!jobs.length && <p className="p-6 text-center text-text-secondary">{view.q || view.match !== "all" ? "No jobs match these filters. Try another company, role or match level." : "Search for a job title to see your matches here."}</p>}
      <p className="p-4 text-right text-xs text-text-secondary">Jobs by Adzuna</p>
      <JobsPagination view={view} total={total} />
    </section>
  );
}
