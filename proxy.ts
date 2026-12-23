import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const client = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(values, headers) {
          for (const { name, value } of values) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of values) response.cookies.set(name, value, options);
          for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
        },
      },
    },
  );

  const { data, error } = await client.auth.getClaims();
  const path = request.nextUrl.pathname;
  if ((error || !data?.claims.sub) && path !== "/" && path !== "/login") {
    const redirect = NextResponse.redirect(new URL("/login", request.url), 303);
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    for (const name of ["Cache-Control", "Pragma", "Expires"]) {
      const value = response.headers.get(name);
      if (value) redirect.headers.set(name, value);
    }
    redirect.headers.set("Cache-Control", "private, no-store");
    return redirect;
  }
  return response;
}

export const config = {
  matcher: ["/", "/login", "/dashboard/:path*", "/profile/:path*", "/find-jobs/:path*"],
};
