import type { createSupabaseServer } from "./supabase-server";
import { dayFormatter } from "@/lib/timezone";

type Db = Awaited<ReturnType<typeof createSupabaseServer>>;
export type ChartKind = "jobs" | "research" | "scores";
export type ChartPoint = { label: string; detail: string; count: number };
const day = 86_400_000;
const buckets = ["50-60%", "60-70%", "70-80%", "80-90%", "90-100%"];

export async function queryChart(db: Db, owner: string, kind: ChartKind, zone: string, now: number): Promise<ChartPoint[]> {
  const research = kind === "research";
  const days = research ? 7 : 30;
  const local = dayFormatter(zone);
  // Enumerate calendar dates independently of 23- and 25-hour daylight saving days.
  const today = Date.parse(local.format(now) + "T00:00:00Z");
  const first = today - (days - 1) * day;
  const short = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC", ...(research ? { weekday: "short" } : { month: "short", day: "numeric" }),
  });
  const full = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", dateStyle: "full" });
  const points: ChartPoint[] = kind === "scores"
    ? buckets.map(label => ({ label, detail: label, count: 0 }))
    : Array.from({ length: days }, (_, index) => {
      const date = first + index * day;
      return { label: short.format(date), detail: full.format(date), count: 0 };
    });

  // Read a buffer for UTC offsets, then enforce the exact local calendar boundary below.
  const since = new Date(first - day).toISOString();
  const field = research ? "company_research->>researchedAt" : "found_at";
  let offset = 0;
  for (;;) {
    const query = research
      ? db.from("jobs").select("stamp:company_research->>researchedAt", { count: "exact" })
      : db.from("jobs").select("stamp:found_at,match_score", { count: "exact" });
    const { data, count, error } = await query.eq("user_id", owner).gte(field, since)
      .order("id").range(offset, offset + 999);
    if (error || count === null || (!data.length && count > offset)) throw new Error("Chart data unavailable");
    for (const row of data) {
      const stamp = typeof row.stamp === "string" ? Date.parse(row.stamp) : NaN;
      if (!Number.isFinite(stamp) || stamp > now) continue;
      const index = (Date.parse(local.format(stamp) + "T00:00:00Z") - first) / day;
      if (index < 0 || index >= days) continue;
      if (kind !== "scores") {
        points[index].count++;
      } else if ("match_score" in row) {
        const score = row.match_score;
        if (typeof score === "number" && score >= 50 && score <= 100)
          points[Math.min(4, Math.floor((score - 50) / 10))].count++;
      }
    }
    offset += data.length;
    if (offset >= count) return points;
  }
}
