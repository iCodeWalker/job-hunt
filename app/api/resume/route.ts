import { createSupabaseServer } from "@/lib/supabase-server";
import { isResumePdf, MAX_RESUME_BYTES } from "@/lib/resume";

const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" };

function failure(error: string, status: number): Response {
  return Response.json({ success: false, error }, { status, headers });
}

export async function POST(request: Request): Promise<Response> {
  try {
    const db = await createSupabaseServer();
    const {
      data: { user },
      error: authError,
    } = await db.auth.getUser();
    if (authError || !user || request.headers.get("X-Profile-Owner") !== user.id)
      return failure("Your session changed. Sign in again before uploading.", 401);
    if (request.headers.get("Content-Type") !== "application/pdf")
      return failure("Select a PDF file.", 415);
    const size = Number(request.headers.get("Content-Length"));
    if (!Number.isInteger(size) || size < 1 || size > MAX_RESUME_BYTES)
      return failure("Choose a non-empty PDF up to 5 MB.", 413);
    const bytes = new Uint8Array(await request.arrayBuffer());
    if (!isResumePdf(bytes))
      return failure("This file doesn’t look like a complete PDF. Choose another file.", 400);
    const path = user.id + "/resume.pdf";
    const { error: uploadError } = await db.storage.from("resumes").upload(path, bytes, {
      contentType: "application/pdf",
      upsert: true,
      cacheControl: "0",
    });
    if (uploadError) return failure("Couldn’t upload your resume. Please try again.", 502);
    const { error } = await db
      .from("profiles")
      .update({ resume_pdf_path: path })
      .eq("id", user.id)
      .select("id")
      .single();
    if (error)
      return failure(
        "Your PDF uploaded, but linking it to your profile failed. Please retry the upload.",
        502,
      );
    return Response.json({ success: true }, { headers });
  } catch {
    return failure("Couldn’t finish the upload. Please try again.", 500);
  }
}

export async function GET(): Promise<Response> {
  try {
    const db = await createSupabaseServer();
    const {
      data: { user },
      error: authError,
    } = await db.auth.getUser();
    if (authError || !user)
      return new Response("Sign in to view your resume.", { status: 401, headers });
    const { data, error } = await db.storage
      .from("resumes")
      .createSignedUrl(user.id + "/resume.pdf", 60);
    if (error) throw error;
    return new Response(null, { status: 303, headers: { ...headers, Location: data.signedUrl } });
  } catch {
    return new Response("Couldn’t open your resume. Please try again from your profile.", {
      status: 502,
      headers,
    });
  }
}
