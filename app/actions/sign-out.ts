"use server";

import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase-server";

export async function signOut(page: "/profile" | "/dashboard") {
  const client = await createSupabaseServer();
  const { error } = await client.auth.signOut({ scope: "local" });
  const fallback = page === "/profile" ? "/profile" : "/dashboard";
  redirect(error ? fallback + "?error=logout" : "/login");
}
