import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { research } from "@/agent/research";
import { dossier, requiresConfirmation, savedResearch, type Dossier } from "@/lib/company-research";
import { loadJob } from "@/lib/job-details";
import { captureServerEvent } from "@/lib/posthog-server";
import { signPreview, validPreview } from "@/lib/resume-preview";
import { createSupabaseServer } from "@/lib/supabase-server";

const pending = new Set<string>();
const input = z.object({
  jobId: z.uuid(),
  refresh: z.boolean().default(false),
  approval: z.object({ data: dossier, token: z.string() }).optional(),
});

function fail(error: string, status: number): Response {
  return Response.json({ success: false, error }, { status });
}

export async function POST(request: Request): Promise<Response> {
  try {
    const db = await createSupabaseServer();
    const { data: { user }, error } = await db.auth.getUser();
    if (error || !user || request.headers.get("X-Profile-Owner") !== user.id)
      return fail("Your session changed. Sign in again.", 401);
    const body = input.safeParse(await request.json().catch(() => null));
    if (!body.success) return fail("Invalid research request.", 400);
    const { jobId, refresh, approval } = body.data;
    if (pending.has(user.id)) return fail("Research is already running. Try again shortly.", 409);
    pending.add(user.id);
    try {
      const { data: job, error } = await loadJob(db, user.id, jobId);
      if (error) return fail("Could not load your job.", 502);
      if (!job) return fail("Job not found.", 404);
      const current = savedResearch(job.company_research);
      const scope = ["research", user.id, jobId, current?.researchedAt].join("/");
      let data: Dossier;
      if (approval) {
        data = approval.data;
        if (!requiresConfirmation(current, data) ||
            !validPreview(scope, Buffer.from(JSON.stringify(data)), approval.token))
          return fail("This preview expired or the saved research changed. Refresh the page.", 409);
      } else {
        if (current && !refresh) return Response.json({ success: true, data: current });
        const profile = await db.from("profiles")
          .select("current_title,experience_level,years_experience,skills,work_experience")
          .eq("id", user.id).single();
        if (profile.error) return fail("Could not load your profile. Please try again.", 502);
        data = await research(job, profile.data, async message => {
          const log = await db.from("agent_logs").insert({ user_id: user.id, job_id: jobId, level: "warning", message });
          if (log.error) console.warn("[research] Logging failed");
        });
        if (requiresConfirmation(current, data)) {
          const token = signPreview(scope, Buffer.from(JSON.stringify(data)));
          return Response.json({ success: true, data, token });
        }
      }
      const write = db.from("jobs").update({ company_research: data })
        .eq("id", jobId).eq("user_id", user.id);
      const version = "company_research->>researchedAt";
      const result = await (current ? write.eq(version, current.researchedAt) : write.is(version, null))
        .select("id").maybeSingle();
      if (result.error) return fail("Could not save research. Try again.", 502);
      if (!result.data) return fail("Research changed in another tab. Reload the page.", 409);
      revalidatePath("/find-jobs/" + jobId);
      revalidateTag("analytics:" + user.id, { expire: 0 });
      await captureServerEvent({
        event: "company_researched", distinctId: user.id, properties: { jobId, company: job.company },
      });
      return Response.json({ success: true, data });
    } finally {
      pending.delete(user.id);
    }
  } catch {
    return fail("Research could not be completed. Please try again.", 502);
  }
}
