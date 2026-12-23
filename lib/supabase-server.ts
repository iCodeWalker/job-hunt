import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { cache } from "react";
import type { Database } from "./database.types";

export async function createSupabaseServer(readOnly = false) {
  const store = await cookies();
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => store.getAll(),
        setAll(values) {
          if (readOnly) return; // Proxy persists refreshes for Server Components.
          for (const { name, value, options } of values) store.set(name, value, options);
        },
      },
    },
  );
}

export const getCurrentUser = cache(async () => {
  // Supabase checks session expiry against the clock, including during route prefetch.
  await io();
  const client = await createSupabaseServer(true);
  const { data, error } = await client.auth.getUser();
  return error ? null : data.user;
});
