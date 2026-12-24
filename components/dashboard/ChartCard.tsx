import { Suspense } from "react";
import { unstable_cache } from "next/cache";
import { createSupabaseServer } from "@/lib/supabase-server";
import { queryChart, type ChartKind, type ChartPoint } from "@/lib/dashboard-analytics";
import { dayFormatter } from "@/lib/timezone";
import { AnalyticsChart } from "./AnalyticsCharts";
import { ChartSkeleton } from "./ChartSkeleton";
import { ChartError } from "./ChartState";

const titles = { jobs: "Jobs Found Over Time", scores: "Match Score Distribution", research: "Company Research Activity" };
const empty = {
  jobs: "Start searching for jobs to see your discovery trends.",
  scores: "No matches scored 50% or higher in the last 30 days.",
  research: "Research a company to start tracking your activity.",
};

export type ChartContext = { owner: string; zone: string; now: number };
type Props = ChartContext & { kind: ChartKind };

async function ChartData({ owner, zone, now, kind }: Props): Promise<React.JSX.Element> {
  const db = await createSupabaseServer(true);
  const today = dayFormatter(zone).format(now);
  // Keep the request's cookie-backed client outside the cache key. Only persist aggregates.
  const load = unstable_cache(
    () => queryChart(db, owner, kind, zone, now),
    ["dashboard-v1", owner, zone, today, kind, String(Math.floor(now / 300000))],
    { revalidate: 300, tags: ["analytics:" + owner] },
  );
  let points: ChartPoint[];
  try {
    points = await load();
  } catch {
    return <ChartError />;
  }
  return points.some(point => point.count)
    ? <AnalyticsChart kind={kind} points={points} />
    : <p className="text-center text-sm text-text-secondary">{empty[kind]}</p>;
}

export function ChartCard(props: Props): React.JSX.Element {
  return (
    <section className={"min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6 " +
      (props.kind === "jobs" ? "lg:col-span-2" : "")}>
      <h2 className="text-base font-semibold">{titles[props.kind]}</h2>
      <div className={"grid h-[278px] min-w-0 grid-cols-1 items-center " +
        (props.kind === "research" ? "mt-6 lg:mt-[58px]" : "mt-[26px]")}>
        <Suspense fallback={<ChartSkeleton />}>
          <ChartData {...props} />
        </Suspense>
      </div>
    </section>
  );
}
