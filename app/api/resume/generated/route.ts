import { revalidatePath } from "next/cache";
import { isResumePdf, MAX_RESUME_BYTES } from "@/lib/resume";
import { validPreview } from "@/lib/resume-preview";
import { createSupabaseServer } from "@/lib/supabase-server";

const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" };

export async function POST(request: Request): Promise<Response> {
  try {
    const db = await createSupabaseServer();
    const { data: { user }, error: authError } = await db.auth.getUser();
    if (authError || !user || user.id !== request.headers.get("X-Profile-Owner"))
      return new Response("Sign in again to save your resume.", { status: 401, headers });
    const size = Number(request.headers.get("Content-Length"));
    if (request.headers.get("Content-Type") !== "application/pdf" ||
      !Number.isInteger(size) || size < 1 || size > MAX_RESUME_BYTES)
      return new Response("Invalid PDF preview.", { status: 400, headers });
    const bytes = new Uint8Array(await request.arrayBuffer());
    if (!isResumePdf(bytes) || !validPreview(user.id, bytes, request.headers.get("X-Resume-Preview") ?? ""))
      return new Response("Preview expired or invalid. Regenerate before saving.", { status: 403, headers });
    const path = user.id + "/generated-resume.pdf";
    const { error: uploadError } = await db.storage.from("resumes").upload(path, bytes, {
      contentType: "application/pdf", upsert: true, cacheControl: "0",
    });
    if (uploadError) throw uploadError;
    const { error } = await db.from("profiles").update({ generated_resume_pdf_path: path })
      .eq("id", user.id).select("id").single();
    if (error) return new Response("PDF uploaded. Retry saving to link it to your profile.", { status: 502, headers });
    revalidatePath("/profile");
    return Response.json({ success: true }, { headers });
  } catch {
    return new Response("Could not confirm your save. Please retry.", { status: 502, headers });
  }
}

export async function GET(request: Request): Promise<Response> {
  try {
    const db = await createSupabaseServer();
    const { data: { user }, error: authError } = await db.auth.getUser();
    if (authError || !user) return new Response("Sign in again.", { status: 401, headers });
    const download = new URL(request.url).searchParams.has("download");
    const { data, error } = await db.storage.from("resumes")
      .createSignedUrl(user.id + "/generated-resume.pdf", 60, { download });
    if (error) throw error;
    return new Response(null, { status: 303, headers: { ...headers, Location: data.signedUrl } });
  } catch {
    return new Response("Could not open your generated resume. Try again.", { status: 502, headers });
  }
}
