import { JobsIcon } from "./JobsIcon";
import { JobsPagination } from "./JobsPagination";

const jobs = [
  ["Vercel", "Senior Frontend Engineer", 94, "$160k - $200k", "2 hours ago"],
  ["Stripe", "Staff UI Engineer", 88, "$180k - $240k", "Yesterday"],
  ["Linear", "Product Engineer", 96, "$150k - $190k", "Yesterday"],
  ["Notion", "Frontend Developer", 72, "$130k - $170k", "2 days ago"],
  ["OpenAI", "Design Engineer", 91, "$200k - $280k", "3 days ago"],
  ["Figma", "Software Engineer, Editor", 85, "$170k - $220k", "4 days ago"],
] as const;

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

export function JobsTable() {
  return (
    <section aria-label="Job results" className="min-w-0 overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] table-fixed text-left">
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
            {jobs.map(([company, role, score, salary, found]) => (
              <tr key={company} className="h-[65px] border-b border-border">
                <th scope="row" className="pl-[3.3%] font-semibold">
                  <div className="flex items-center gap-3">
                    <span className="grid size-8 place-items-center rounded-md border border-border-light bg-surface-tertiary">
                      <JobsIcon name="company" className="size-3.5 text-text-secondary" />
                    </span>
                    {company}
                  </div>
                </th>
                <td className="font-medium text-text-dark">{role}</td>
                <td><MatchScore score={score} /></td>
                <td className="text-text-dark/90">{salary}</td>
                <td className="text-text-secondary">{found}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <JobsPagination />
    </section>
  );
}
