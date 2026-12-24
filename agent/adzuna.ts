import type { createSupabaseServer } from "@/lib/supabase-server";
import { searchJobs } from "@/lib/adzuna";
import { captureServerEvent } from "@/lib/posthog-server";
import { scoreJobs, type Score } from "./job-scoring";

type Db = Awaited<ReturnType<typeof createSupabaseServer>>;
type Outcome = { success: boolean; message: string; found: number; saved: number; strong: number; warning: boolean };

export async function discover(db: Db, userId: string, jobTitle: string, location: string, profile: object): Promise<Outcome> {
  const { data: run, error } = await db.from("agent_runs").insert({
    user_id: userId, job_title_searched: jobTitle, location_searched: location || null,
  }).select("id").single();
  if (error || !run) throw new Error("Run creation failed");
  const identity = { user_id: userId, run_id: run.id };
  const outcome = { success: false, message: "", found: 0, saved: 0, strong: 0, warning: false };
  let failure = "Search is unavailable. Please try again.";
  let historyFailures = 0;
  const events: Promise<void>[] = [];
  try {
    events.push(captureServerEvent({ distinctId: userId, event: "job_search_started" }));
    const { jobs, found } = await searchJobs(jobTitle, location);
    outcome.found = found;
    if (found && !jobs.length) throw new Error("Invalid listings");
    failure = "AI scoring is unavailable. Please try again later.";
    const scoredAt = new Date().toISOString();
    const scores = jobs.length ? await scoreJobs(profile, jobs) : new Map<string, Score>();
    failure = "Could not save your matches. Please try again.";
    const writes = await Promise.allSettled(jobs.map(async job => {
      const score = scores.get(job.external_job_id);
      if (!score) return;
      const { data, error } = await db.from("jobs").upsert({
        ...job, provider: "adzuna", source: "search", user_id: userId, scored_at: scoredAt,
        match_score: score.match_score, match_reason: score.match_reason,
        matched_skills: score.matched_skills, missing_skills: score.missing_skills,
      }, { onConflict: "user_id,provider,external_job_id" }).select("id").single();
      if (error || !data) throw new Error("Job write failed");
      outcome.saved++;
      if (score.match_score >= 70) outcome.strong++;
      events.push(captureServerEvent({ distinctId: userId, event: "job_found", properties: { job_id: data.id } }));
      historyFailures++;
      const history = await db.from("agent_run_jobs").insert({
        ...identity, job_id: data.id, match_score_at_discovery: score.match_score,
      });
      if (!history.error) historyFailures--;
    }));
    const problems: string[] = [];
    if (found > jobs.length) problems.push((found - jobs.length) + " invalid listings.");
    if (jobs.length > scores.size) problems.push((jobs.length - scores.size) + " could not be scored.");
    if (writes.some(w => w.status === "rejected") && scores.size > outcome.saved)
      problems.push((scores.size - outcome.saved) + " could not be saved.");
    if (historyFailures) problems.push("Search history is incomplete.");
    outcome.warning = problems.length > 0;
    outcome.success = !found || outcome.saved > 0;
    outcome.message = !found ? "No jobs found. Try a different title or location."
      : outcome.warning ? "Saved " + outcome.saved + " of " + found + " jobs. " + problems.join(" ")
      : "Found " + found + (found === 1 ? " job" : " jobs") + ", including " + outcome.strong
        + (outcome.strong === 1 ? " strong match." : " strong matches.");
  } catch {
    outcome.message = failure;
  }
  const completed = await db.from("agent_runs").update({
    status: outcome.success ? "completed" : "failed", jobs_found: outcome.found,
    completed_at: new Date().toISOString(),
  }).eq("id", run.id).eq("user_id", userId);
  if (completed.error) {
    outcome.warning = true;
    outcome.message += " Could not finalize search history.";
  }
  if (outcome.warning || !outcome.success) {
    const log = await db.from("agent_logs").insert({
      ...identity, level: outcome.success ? "warning" : "error", message: outcome.message,
    });
    if (log.error) console.error("[agent/find] Failed to record run issue");
  }
  await Promise.allSettled(events);
  return outcome;
}
