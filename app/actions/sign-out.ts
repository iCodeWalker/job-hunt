"use server";

import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase-server";
import { captureServerEvent } from "@/lib/posthog-server";
import { logServerEvent } from "@/lib/posthog-logger";

export async function signOut(page: "/profile" | "/dashboard" | "header") {
  const client = await createSupabaseServer();
  const { data } = await client.auth.getUser();
  const { error } = await client.auth.signOut({ scope: "local" });
  const fallback = page === "/profile" ? "/profile" : "/dashboard";
  if (data.user) {
    await captureServerEvent({
      distinctId: data.user.id,
      event: error ? "sign_out_failed" : "user_signed_out",
      properties: page === "header" ? { placement: "header" } : { page: fallback },
    });
  }
  if (error) {
    logServerEvent("error", "Sign-out failed", { page: fallback });
  } else {
    logServerEvent("info", "Sign-out completed", { page: fallback });
  }
  redirect(error ? fallback + "?error=logout" : "/login");
}
