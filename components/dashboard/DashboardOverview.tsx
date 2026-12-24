import { ChartCard, type ChartContext } from "./ChartCard";
import { TimezoneSync } from "./TimezoneSync";
import { DashboardStats } from "./StatsCard";
import { RecentActivity } from "./RecentActivity";
import type { JobStats } from "@/lib/dashboard-stats";
import type { ActivityFeed } from "@/lib/dashboard-activity";

type Props = { stats: JobStats | null; activity: ActivityFeed; charts: ChartContext };

export function DashboardOverview({ stats, activity, charts }: Props): React.JSX.Element {
  return (
    <div className="space-y-6">
      <TimezoneSync zone={charts.zone} />
      <DashboardStats stats={stats} />
      <div className="grid gap-6 lg:grid-cols-2">
        <RecentActivity feed={activity} now={charts.now} />
        <ChartCard {...charts} kind="research" />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <ChartCard {...charts} kind="jobs" />
        <ChartCard {...charts} kind="scores" />
      </div>
    </div>
  );
}
