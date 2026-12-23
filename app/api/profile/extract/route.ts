import { extractResume, readResume } from "@/agent/resume-extractor";
import { createSupabaseServer } from "@/lib/supabase-server";

const headers = { "Cache-Control": "private, no-store" };
const pending = new Set<string>();
const unreadable = "Could not extract text from this PDF. Please try a different file.";

function failure(error: string, status: number): Response {
  return Response.json({ success: false, error }, { status, headers });
}

export async function POST(request: Request): Promise<Response> {
  try {
    const db = await createSupabaseServer();
    const { data: { user }, error } = await db.auth.getUser();
    if (error || !user || request.headers.get("X-Profile-Owner") !== user.id)
      return failure("Your session changed. Sign in again before extracting.", 401);
    if (pending.has(user.id)) return failure("Extraction is already in progress.", 409);
    pending.add(user.id);
    try {
      const { data: pdf, error: downloadError } = await db.storage
        .from("resumes").download(user.id + "/resume.pdf");
      if (downloadError || !pdf) return failure("Couldn’t load your resume. Try uploading it again.", 502);
      let text: string;
      try {
        text = await readResume(new Uint8Array(await pdf.arrayBuffer()));
      } catch (error) {
        if (error instanceof RangeError) return failure("Choose a resume with up to 20 pages.", 422);
        return failure(unreadable, 422);
      }
      if (text.replace(/\s/g, "").length < 50) return failure(unreadable, 422);
      if (text.length > 40000) return failure("Please upload a shorter resume.", 422);
      const data = await extractResume(text);
      return Response.json({ success: true, data }, { headers });
    } finally {
      pending.delete(user.id);
    }
  } catch (error) {
    if (error instanceof Error && "status" in error && error.status === 429)
      return failure("AI extraction is unavailable right now. You can still edit your profile manually.", 503);
    return failure("Couldn’t extract your profile. Please try again.", 502);
  }
}
