import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServer } from "@/lib/supabase-server";
import { captureServerEvent } from "@/lib/posthog-server";
import { logServerEvent } from "@/lib/posthog-logger";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  let destination = "/login?error=oauth";
  if (code && !request.nextUrl.searchParams.has("error")) {
    const client = await createSupabaseServer();
    const { data, error } = await client.auth.exchangeCodeForSession(code);
    if (!error && data.session) {
      destination = "/profile";
      logServerEvent("info", "OAuth sign-in completed", {
        auth_provider: data.session.user.app_metadata?.provider,
      });
      await captureServerEvent({
        distinctId: data.session.user.id,
        event: "user_signed_in",
        properties: { auth_provider: data.session.user.app_metadata?.provider },
      });
    }
  }

  if (destination !== "/profile") {
    logServerEvent("warn", "OAuth callback did not produce a session");
  }

  return NextResponse.redirect(new URL(destination, request.url), {
    status: 303,
    headers: { "Cache-Control": "private, no-store" },
  });
}
