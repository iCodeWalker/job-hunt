import type { JobStats } from "@/lib/dashboard-stats";

type Stat = { label: string; value: string | number; caption: string; trend?: number | null; unit?: string };

export function DashboardStats({ stats }: { stats: JobStats | null }): React.JSX.Element {
  if (!stats) return (
    <p role="alert" className="rounded-2xl border border-border bg-surface p-6 text-sm shadow-sm">
      Could not load your job statistics. <a href="/dashboard" className="text-accent-dark underline">Try again</a>
    </p>
  );
  const cards: Stat[] = [
    { label: "Total Jobs Found", value: stats.total, trend: stats.growth, unit: "%",
      caption: stats.growth === null ? "All saved jobs" : "vs last week" },
    { label: "Avg. Match Rate", value: stats.average === null ? "—" : stats.average + "%",
      trend: stats.matchChange, unit: " pp", caption: stats.average === null ? "No scored jobs" :
        stats.matchChange === null ? "All scored jobs" : "vs last week" },
    { label: "Companies Researched", value: stats.researched, caption: "Total researched" },
    { label: "Jobs This Week", value: stats.thisWeek, caption: "New this week" },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4 lg:items-start">
      {cards.map(({ label, value, trend, unit, caption }) => (
        <div key={label} className="rounded-2xl border border-border bg-surface p-3 shadow-sm sm:p-6">
          <dt className="min-h-10 text-sm font-medium text-text-secondary sm:min-h-0">{label}</dt>
          <dd className="mt-1 text-3xl font-semibold">{value}</dd>
          <dd className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-text-muted">
            {trend != null && (
              <span className={"rounded-sm px-2 py-0.5 font-medium " + (trend > 0
                ? "bg-success-lightest text-success-darker" : "bg-surface-muted text-text-secondary")}>
                {trend > 0 ? "+" : ""}{trend}{unit}
              </span>
            )}
            {caption}
          </dd>
        </div>
      ))}
    </dl>
  );
}
