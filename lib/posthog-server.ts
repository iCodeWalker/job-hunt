import { PostHog } from "posthog-node";

type ServerEvent = {
  distinctId: string;
  event: "company_researched" | "job_found" | "job_search_started" | "user_signed_in" | "user_signed_out" | "sign_out_failed" | "profile_completed";
  properties?: Record<string, unknown>;
};

let client: PostHog | null | undefined;

function getClient(): PostHog | null {
  if (client !== undefined) return client;
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
  if (!token) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured",
      );
    }
    client = null;
    return client;
  }
  client = new PostHog(token, {
    host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    flushAt: 1,
    flushInterval: 0,
    requestTimeout: 2000,
    fetchRetryCount: 0,
    enableExceptionAutocapture: true,
  });
  return client;
}

// Server handlers are torn down per invocation, so await a bounded flush and never let analytics fail the request.
export async function captureServerEvent({ distinctId, event, properties }: ServerEvent): Promise<void> {
  try {
    const posthog = getClient();
    if (!posthog) return;
    posthog.capture({ distinctId, event, properties: { ...properties, userId: distinctId } });
    await posthog.flush().catch(() => {});
  } catch {
    // Analytics must never break the app's own work.
  }
}
