import type { Database } from "./database.types";
import type { createSupabaseServer } from "./supabase-server";

type Db = Awaited<ReturnType<typeof createSupabaseServer>>;
export type JobDetails = Pick<Database["public"]["Tables"]["jobs"]["Row"],
  "id" | "company_research" | "title" | "company" | "salary" | "location" | "job_type" | "found_at" | "match_score" |
  "match_reason" | "matched_skills" | "missing_skills" | "about_role" | "source_url" | "external_apply_url">;

export async function loadJob(db: Db, owner: string, id: string): Promise<{ data: JobDetails | null; error: boolean }> {
  if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id)) return { data: null, error: false };
  const { data, error } = await db.from("jobs")
    .select("id,company_research,title,company,salary,location,job_type,found_at,match_score,match_reason,matched_skills,missing_skills,about_role,source_url,external_apply_url")
    .eq("user_id", owner).eq("id", id).maybeSingle();
  return { data, error: Boolean(error) };
}

export function postingUrl(url: string | null): string | undefined {
  return url && /^https:\/\/www\.adzuna\.(com|in|ca|co\.uk|com\.au)\//.test(url) ? url : undefined;
}

export function dateFound(date: string, now: number): string {
  const seconds = Math.max(0, (now - Date.parse(date)) / 1000);
  const relative = new Intl.RelativeTimeFormat("en");
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return relative.format(-Math.floor(seconds / 60), "minute");
  if (seconds < 86400) return relative.format(-Math.floor(seconds / 3600), "hour");
  return relative.format(-Math.floor(seconds / 86400), "day");
}
