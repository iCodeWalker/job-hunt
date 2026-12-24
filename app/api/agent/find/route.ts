import { z } from "zod";
import { revalidateTag } from "next/cache";
import { discover } from "@/agent/adzuna";
import { createSupabaseServer } from "@/lib/supabase-server";

const pending = new Set<string>();
const input = z.object({
  jobTitle: z.string().trim().min(1).max(120),
  location: z.string().trim().max(120).default(""),
});

function failure(error: string, status: number): Response {
  return Response.json({ success: false, error }, { status });
}

export async function POST(request: Request): Promise<Response> {
  try {
    const db = await createSupabaseServer();
    const { data: { user }, error } = await db.auth.getUser();
    if (error || !user || request.headers.get("X-Profile-Owner") !== user.id)
      return failure("Your session changed. Sign in again.", 401);
    const search = input.safeParse(await request.json().catch(() => null));
    if (!search.success) return failure("Enter a job title and use up to 120 characters per field.", 400);
    if (pending.has(user.id)) return failure("A search is already running.", 409);
    pending.add(user.id);
    try {
      const { data: profile, error } = await db.from("profiles")
        .select("current_title,experience_level,years_experience,skills,industries,work_experience,education,job_titles_seeking,remote_preference,preferred_locations,salary_expectation")
        .eq("id", user.id).single();
      if (error) return failure("Could not load your profile. Please try again.", 502);
      if (!profile.skills.length && !profile.current_title && !profile.job_titles_seeking.length)
        return failure("Save skills or a job title in your profile before searching.", 422);
      const result = await discover(db, user.id, search.data.jobTitle, search.data.location, profile);
      if (result.saved) revalidateTag("analytics:" + user.id, { expire: 0 });
      return Response.json(result, { status: result.success ? 200 : 502 });
    } finally {
      pending.delete(user.id);
    }
  } catch {
    console.error("[agent/find] Search request failed");
    return failure("Could not complete your search. Please try again.", 500);
  }
}
