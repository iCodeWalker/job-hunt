import { Suspense } from "react";
import { redirect } from "next/navigation";
import { signOut } from "@/app/actions/sign-out";
import { Navbar } from "@/components/layout/Navbar";
import { getCurrentUser } from "@/lib/supabase-server";

export const metadata = { title: "Profile | JobPilot" };

async function ProfileCard({ searchParams }: PageProps<"/profile">) {
  if (!(await getCurrentUser())) redirect("/login");

  return (
    <section className="mx-auto max-w-[464px] rounded-xl border border-border bg-surface p-6 shadow-sm">
      <h1 className="text-lg font-semibold tracking-tight">Profile</h1>
      <p className="mt-2 text-sm leading-6 text-text-dark">
        You’re signed in. Profile setup is coming soon.
      </p>
      {(await searchParams).error === "logout" && (
        <p role="alert" className="mt-3 text-sm">Could not sign out. Please try again.</p>
      )}
      <form action={signOut.bind(null, "/profile")} className="mt-6">
        <button className="cursor-pointer rounded-md border border-border-muted px-4 py-2.5 text-sm font-medium hover:bg-surface-secondary focus-visible:outline-accent">
          Sign out
        </button>
      </form>
    </section>
  );
}

export default function ProfilePage(props: PageProps<"/profile">) {
  return (
    <>
      <div className="landing bg-surface">
        <Navbar href="/dashboard" currentPage="profile" />
      </div>
      <main className="px-4 py-8 sm:px-8">
        <Suspense fallback={<p className="text-center text-sm">Loading profile…</p>}>
          <ProfileCard {...props} />
        </Suspense>
      </main>
    </>
  );
}
