import { generateCopy } from "@/agent/resume-generator";
import { renderResume } from "@/components/pdf/ResumeDocument";
import { profileDraft, profileSchema } from "@/lib/profile";
import { resumeMissing } from "@/lib/resume-validation";
import { signPreview } from "@/lib/resume-preview";
import { createSupabaseServer } from "@/lib/supabase-server";

const pending = new Set<string>();
const headers = { "Cache-Control": "private, no-store" };

export async function POST(request: Request): Promise<Response> {
  let active: string | undefined;
  try {
    const db = await createSupabaseServer();
    const { data: { user }, error: authError } = await db.auth.getUser();
    if (authError || !user || request.headers.get("X-Profile-Owner") !== user.id)
      return new Response("Sign in again to generate your resume.", { status: 401, headers });
    if (pending.has(user.id)) return new Response("Generation is already in progress.", { status: 409, headers });
    active = user.id;
    pending.add(active);
    const { data, error } = await db.from("profiles").select("*").eq("id", user.id).single();
    if (error) throw error;
    const profile = profileSchema.parse(profileDraft(data));
    const email = user.email ?? "";
    const missing = resumeMissing(profile, email);
    if (missing.length) return new Response("Please add " + missing.join(", ") + ".", { status: 422, headers });
    const copy = await generateCopy(profile);
    const pdf = await renderResume(profile, email, copy);
    if (!pdf) return new Response("Your resume exceeds two pages. Shorten your profile or regenerate.", {
      status: 422, headers,
    });
    return new Response(new Uint8Array(pdf), { headers: {
      ...headers, "Content-Type": "application/pdf", "X-Resume-Preview": signPreview(user.id, pdf),
    } });
  } catch (error) {
    if (error instanceof RangeError && error.message === "Unsupported character")
      return new Response("The PDF font cannot display part of this resume. Check for unsupported characters or emoji.", { status: 422, headers });
    if (error instanceof Error && error.message === "AI unavailable")
      return new Response("Resume generation is temporarily unavailable. Please try later.", { status: 503, headers });
    return new Response("Could not generate your resume. Please try again.", { status: 502, headers });
  } finally {
    if (active) pending.delete(active);
  }
}
