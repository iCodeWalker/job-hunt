import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase-server";
import { signOut } from "@/app/actions/sign-out";

async function Account({ searchParams }: PageProps<"/dashboard">) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <section className="w-full max-w-[432px] rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
      <h1 className="text-2xl font-semibold">JobPilot dashboard</h1>
      <p className="mt-3 break-words text-sm">Signed in as {user.email ?? user.id}</p>
      {(await searchParams).error === "logout" && (
        <p role="alert" className="mt-3">Could not sign out. Please try again.</p>
      )}
      <form action={signOut.bind(null, "/dashboard")}>
        <button className="mt-6 cursor-pointer rounded-lg bg-text-slate px-5 py-3 text-sm font-medium text-surface">Sign out</button>
      </form>
    </section>
  );
}

export default function Dashboard(props: PageProps<"/dashboard">) {
  return (
    <main className="landing-glow grid min-h-dvh place-items-center px-4">
      <Suspense fallback={<p>Checking your account…</p>}>
        <Account {...props} />
      </Suspense>
    </main>
  );
}
