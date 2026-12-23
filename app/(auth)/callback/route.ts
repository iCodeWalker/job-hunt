import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServer } from "@/lib/supabase-server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  let destination = "/login?error=oauth";
  if (code && !request.nextUrl.searchParams.has("error")) {
    const client = await createSupabaseServer();
    const { data, error } = await client.auth.exchangeCodeForSession(code);
    if (!error && data.session) destination = "/profile";
  }

  return NextResponse.redirect(new URL(destination, request.url), {
    status: 303,
    headers: { "Cache-Control": "private, no-store" },
  });
}
