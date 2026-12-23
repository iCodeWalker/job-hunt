"use client";

import { useEffect, useState } from "react";
import posthog from "posthog-js";
import { createSupabaseBrowser } from "@/lib/supabase-client";

type Provider = "Google" | "GitHub";

export function LoginButtons({ failed }: { failed: boolean }) {
  const [pending, setPending] = useState<Provider | null>(null);
  const retry = "Sign-in did not finish. Try again or choose another provider.";
  const [message, setMessage] = useState(failed ? retry : "");

  // Server-side sign-out redirects here without a client auth event, so end the identified session on arrival.
  useEffect(() => {
    if (posthog.get_property("$user_state") === "identified") posthog.reset();
  }, []);

  async function login(provider: Provider) {
    setPending(provider);
    setMessage("");
    const id = provider === "Google" ? "google" : "github";
    posthog.capture("login_started", { auth_provider: id });
    try {
      const settings = await fetch(process.env.NEXT_PUBLIC_SUPABASE_URL + "/auth/v1/settings", {
        headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY! },
        signal: AbortSignal.timeout(8000),
      });
      if (settings.ok && (await settings.json()).external?.[id] === false) {
        posthog.capture("login_failed", { auth_provider: id, reason: "provider_unavailable" });
        setMessage(provider + " sign-in is unavailable. Please try again later.");
        setPending(null);
        return;
      }
      const client = createSupabaseBrowser();
      const { error } = await client.auth.signInWithOAuth({
        provider: id,
        options: { redirectTo: window.location.origin + "/callback" },
      });
      if (error) throw error;
    } catch {
      posthog.capture("login_failed", { auth_provider: id, reason: "oauth_error" });
      setMessage(retry);
      setPending(null);
    }
  }

  return (
    <div className="mt-8 grid gap-3">
      {(["Google", "GitHub"] as const).map((provider) => (
        <button
          key={provider}
          type="button"
          disabled={pending !== null}
          onClick={() => login(provider)}
          className="flex min-h-12 cursor-pointer items-center justify-center gap-3 rounded-md border border-border-muted bg-surface px-3 text-sm font-medium transition-colors hover:border-accent hover:bg-accent-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent disabled:cursor-wait disabled:opacity-60"
        >
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            {provider === "Google" ? (
              <path d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h6c-.6 2.9-3 4.6-6 4.6a6.8 6.8 0 1 1 0-13.6c1.7 0 3.2.6 4.4 1.7l3.1-3.1A11.1 11.1 0 0 0 12 1a11 11 0 1 0 0 22c6.4 0 10.6-4.5 10.6-10.8Z" />
            ) : (
              <path d="M12 1a11 11 0 0 0-3.48 21.44c.55.1.75-.24.75-.53v-2.05c-3.06.67-3.71-1.3-3.71-1.3-.5-1.27-1.22-1.61-1.22-1.61-1-.68.08-.67.08-.67 1.1.08 1.68 1.13 1.68 1.13.99 1.68 2.58 1.2 3.21.92.1-.71.39-1.2.7-1.47-2.44-.28-5-1.22-5-5.44 0-1.2.43-2.18 1.13-2.96-.11-.28-.49-1.4.11-2.92 0 0 .93-.3 3.03 1.13a10.6 10.6 0 0 1 5.52 0c2.1-1.43 3.03-1.13 3.03-1.13.6 1.52.22 2.64.11 2.92.71.78 1.13 1.76 1.13 2.96 0 4.23-2.57 5.16-5.01 5.43.39.34.74 1.01.74 2.04v3.02c0 .29.2.64.76.53A11 11 0 0 0 12 1Z" />
            )}
          </svg>
          {pending === provider ? "Connecting..." : "Continue with " + provider}
        </button>
      ))}
      {message && (
        <p role="alert" className="text-sm text-text-dark">
          {message}
        </p>
      )}
    </div>
  );
}
