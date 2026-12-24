import type { createSupabaseServer } from "./supabase-server";

export const pageSize = 20;
export type Params = Record<string, string | string[] | undefined>;
export type View = {
  q: string;
  match: "all" | "high" | "low";
  sort: "score" | "newest" | "oldest";
  page: number;
};

export function readView({ q, match, sort, page }: Params): View {
  return {
    q: typeof q === "string" ? q.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, 120) : "",
    match: match === "high" || match === "low" ? match : "all",
    sort: sort === "newest" || sort === "oldest" ? sort : "score",
    page: typeof page === "string" && /^[1-9]\d{0,7}$/.test(page) ? Number(page) : 1,
  };
}

export function resultsUrl(view: View, page = 1, jobId?: string): string {
  const params = new URLSearchParams();
  if (view.q) params.set("q", view.q);
  if (view.match !== "all") params.set("match", view.match);
  if (view.sort !== "score") params.set("sort", view.sort);
  if (page > 1) params.set("page", String(page));
  return "/find-jobs" + (jobId ? "/" + encodeURIComponent(jobId) : "") + (params.size ? "?" + params : "");
}

export function pageNumbers(current: number, last: number): number[] {
  const start = Math.max(1, Math.min(current - 1, last - 2));
  return [...new Set([1, start, start + 1, start + 2, last])].filter(n => n <= last);
}

type Db = Awaited<ReturnType<typeof createSupabaseServer>>;

export function savedJobs(db: Db, userId: string, view: View) {
  let query = db.from("jobs")
    .select("id,title,company,match_score,salary,found_at", { count: "exact" })
    .eq("user_id", userId);
  if (view.match === "high") query = query.gte("match_score", 70);
  if (view.match === "low") query = query.lt("match_score", 70);
  if (view.q) {
    // Escape regex metacharacters, then quote the literal for PostgREST's OR grammar.
    const literal = JSON.stringify(view.q.replace(/[.*+?^\x24{}()|[\]\\]/g, "\\$&"));
    query = query.or("company.imatch." + literal + ",title.imatch." + literal);
  }
  if (view.sort === "score") query = query.order("match_score", { ascending: false, nullsFirst: false });
  const start = (view.page - 1) * pageSize;
  return query.order("found_at", { ascending: view.sort === "oldest" })
    .order("id", { ascending: true }).range(start, start + pageSize - 1);
}
