import { cache, Suspense } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { dashboardZone } from "@/lib/timezone";
import { redirect } from "next/navigation";
import { createSupabaseServer, getCurrentUser } from "@/lib/supabase-server";
import { signOut } from "@/app/actions/sign-out";
import { DashboardOverview } from "@/components/dashboard/DashboardOverview";
import { loadDashboardStats } from "@/lib/dashboard-stats";
import { loadDashboardActivity } from "@/lib/dashboard-activity";

const requestTime = cache(() => Date.now());

async function Account({ searchParams }: PageProps<"/dashboard">): Promise<React.JSX.Element> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const db = await createSupabaseServer(true);
  const now = requestTime();
  const zone = dashboardZone((await cookies()).get("dashboard-zone")?.value);
  const [{ data, error }, stats, activity] = await Promise.all([
    db.from("profiles").select("is_complete").eq("id", user.id).maybeSingle(),
    loadDashboardStats(db, user.id, now),
    loadDashboardActivity(db, user.id),
  ]);

  return (
    <>
      {(await searchParams).error === "logout" && (
        <p role="alert" className="mb-6 text-sm text-error">Could not sign out. Please try again.</p>
      )}
      {!error && !data?.is_complete && (
        <aside className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-6 text-sm shadow-sm">
          <p>Complete your profile to get more accurate job matches.</p>
          <Link href="/profile" className="font-medium text-accent-dark hover:underline">Complete profile</Link>
        </aside>
      )}
      <DashboardOverview stats={stats} activity={activity} charts={{ owner: user.id, zone, now }} />
      <form action={signOut.bind(null, "/dashboard")} className="mt-6 text-right">
        <button className="cursor-pointer py-1 text-sm font-medium text-text-secondary hover:text-accent-dark">Sign out</button>
      </form>
    </>
  );
}

export default function Dashboard(props: PageProps<"/dashboard">): React.JSX.Element {
  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-8 xl:px-[52px]">
      <h1 className="sr-only">Dashboard</h1>
      <Suspense fallback={<p>Loading dashboard...</p>}>
        <Account {...props} />
      </Suspense>
    </main>
  );
}
