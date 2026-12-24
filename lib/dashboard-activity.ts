import type { createSupabaseServer } from "./supabase-server";

type Db = Awaited<ReturnType<typeof createSupabaseServer>>;
type Activity = { id: string; kind: "search" | "research"; label: string; timestamp: string };
export type ActivityFeed = { entries: Activity[]; incomplete: boolean };

const limit = 5;

export async function loadDashboardActivity(db: Db, owner: string): Promise<ActivityFeed> {
  const [runs, jobs] = await Promise.all([
    db.from("agent_runs").select("id,job_title_searched,jobs_found,completed_at")
      .eq("user_id", owner).eq("status", "completed").not("completed_at", "is", null)
      .order("completed_at", { ascending: false }).order("id").limit(limit),
    db.from("jobs").select("id,company,researched_at:company_research->>researchedAt")
      .eq("user_id", owner).not("company_research->>researchedAt", "is", null)
      .order("company_research->>researchedAt", { ascending: false }).order("id").limit(limit),
  ]);

  const entries: Activity[] = [];
  for (const run of runs.data ?? []) {
    if (!run.completed_at) continue;
    const noun = run.jobs_found === 1 ? "job" : "jobs";
    entries.push({
      id: "search-" + run.id, kind: "search", timestamp: run.completed_at,
      label: "Found " + run.jobs_found + " " + noun + " for " + run.job_title_searched,
    });
  }
  for (const job of jobs.data ?? []) {
    if (typeof job.researched_at !== "string" || !Number.isFinite(Date.parse(job.researched_at))) continue;
    entries.push({
      id: "research-" + job.id, kind: "research", timestamp: job.researched_at,
      label: "Researched " + job.company,
    });
  }
  entries.sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp) || a.id.localeCompare(b.id));
  return { entries: entries.slice(0, limit), incomplete: Boolean(runs.error || jobs.error) };
}
