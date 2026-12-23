import posthog from "posthog-js";
import { createSupabaseBrowser } from "@/lib/supabase-client";

// Leave missing tokens unset and leave the client uninitialized rather than passing an empty or placeholder key.
const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();

if (token) {
  posthog.init(token, {
    api_host: "/ingest",
    ui_host: process.env.NEXT_PUBLIC_POSTHOG_HOST?.includes("eu.")
      ? "https://eu.posthog.com"
      : "https://us.posthog.com",
    defaults: "2026-08-30",
    capture_exceptions: true,
    debug: process.env.NODE_ENV === "development",
  });

  // Identify with the Supabase user id (stable, not PII) once the session is known; email/name are person properties.
  // INITIAL_SESSION covers returning from the OAuth callback and page loads while signed in.
  try {
    createSupabaseBrowser().auth.onAuthStateChange((event, session) => {
      const user = session?.user;
      if (user?.id) {
        if (posthog.get_distinct_id() !== user.id) {
          const meta = user.user_metadata ?? {};
          const name = meta.full_name ?? meta.name;
          posthog.identify(user.id, {
            ...(user.email ? { email: user.email } : {}),
            ...(name ? { name } : {}),
            ...(user.app_metadata?.provider ? { auth_provider: user.app_metadata.provider } : {}),
          });
        }
      } else if (
        (event === "SIGNED_OUT" || event === "INITIAL_SESSION") &&
        posthog.get_property("$user_state") === "identified"
      ) {
        // Only reset on the transition out of an identified session, never for an anonymous visitor.
        posthog.reset();
      }
    });
  } catch {
    // Identification must never break the app (e.g. Supabase env missing).
  }
} else if (process.env.NODE_ENV === "development") {
  console.error(
    "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured",
  );
}
