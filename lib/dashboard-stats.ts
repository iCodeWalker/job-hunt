import type { createSupabaseServer } from "./supabase-server";

type Db = Awaited<ReturnType<typeof createSupabaseServer>>;

export type JobStats = {
  total: number;
  average: number | null;
  researched: number;
  thisWeek: number;
  growth: number | null;
  matchChange: number | null;
};

async function summarizeJobs(db: Db, owner: string, now: number): Promise<Omit<JobStats, "researched"> | null> {
  const cutoff = now - 7 * 24 * 60 * 60 * 1000;
  let total = 0;
  let previous = 0;
  let thisWeek = 0;
  let scored = 0;
  let sum = 0;
  let previousScored = 0;
  let previousSum = 0;

  // Fetch only the fields needed for averages, respecting the server's row limit.
  do {
    const { data, count, error } = await db.from("jobs")
      .select("match_score,found_at", { count: "exact" })
      .eq("user_id", owner).order("found_at").order("id").range(total, total + 999);
    if (error || count === null || (!data.length && count > total)) return null;
    for (const job of data) {
      const found = Date.parse(job.found_at);
      if (found < cutoff) previous++;
      else if (found <= now) thisWeek++;
      if (job.match_score === null) continue;
      sum += job.match_score;
      scored++;
      if (found < cutoff) {
        previousSum += job.match_score;
        previousScored++;
      }
    }
    total += data.length;
    if (total >= count) break;
  } while (true);

  const average = scored ? sum / scored : null;
  return {
    total, thisWeek,
    average: average === null ? null : Math.round(average),
    growth: previous ? Math.round(100 * thisWeek / previous) : null,
    matchChange: previousScored && average !== null ? Math.round(average - previousSum / previousScored) : null,
  };
}

export async function loadDashboardStats(db: Db, owner: string, now: number): Promise<JobStats | null> {
  const [jobs, research] = await Promise.all([
    summarizeJobs(db, owner, now),
    db.from("jobs").select("id", { head: true, count: "exact" })
      .eq("user_id", owner).not("company_research", "is", null),
  ]);
  if (!jobs || research.error || research.count === null) return null;
  return { ...jobs, researched: research.count };
}
