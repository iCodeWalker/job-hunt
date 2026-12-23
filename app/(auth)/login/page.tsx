import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase-server";
import Image from "next/image";
import logo from "@/public/logo.png";
import Link from "next/link";
import { LoginButtons } from "@/components/auth/LoginButtons";

export const metadata = { title: "Sign in | JobHunt" };

async function LoginOptions({ searchParams }: PageProps<"/login">) {
  if (await getCurrentUser()) redirect("/profile");
  return <LoginButtons failed={(await searchParams).error === "oauth"} />;
}

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <main className="landing grid flex-1 place-items-center py-8 text-text-slate">
      <div className="grid w-full max-w-[1080px] overflow-hidden rounded-[24px] border border-border bg-surface shadow-sm md:grid-cols-[52%_48%]">
        <aside className="relative isolate flex flex-col items-start justify-center overflow-hidden border-b border-border px-6 py-8 sm:p-10 md:min-h-[560px] md:border-r md:border-b-0 lg:p-12">
          <div aria-hidden="true" className="landing-glow absolute inset-0 -z-10 opacity-50" />
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/80 px-3 py-1 text-xs font-medium">
            <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-accent-dark">
              <path d="M12 2 3.5 6v6c0 5 4.5 8.5 8.5 10 4-1.5 8.5-5 8.5-10V6Z" />
              <path d="m8 12 3 3 5-6" />
            </svg>
            Secure sign-in with Supabase
          </span>
          <h2 className="mt-6 text-balance text-[clamp(2rem,5.2vw,4.25rem)] leading-[1.02] font-semibold tracking-[-0.055em] text-text-black md:mt-10">
            Find your next role with JobHunt.
          </h2>
          <p className="mt-5 max-w-[420px] text-pretty text-sm leading-relaxed text-text-dark sm:text-lg">
            Match your skills to open roles, research companies, and keep your search in one place.
          </p>
          <Link href="/" className="mt-12 hidden items-center gap-2 text-sm font-medium hover:text-accent-dark md:inline-flex">
            <span aria-hidden="true">&larr;</span> Back to home
          </Link>
        </aside>
        <section className="grid place-items-center px-6 py-10 sm:p-10 lg:p-12">
          <div className="w-full max-w-[392px]">
            <h1 className="text-sm text-text-dark">
              Welcome to
              <Link href="/" className="mt-2 block w-fit">
                <Image src={logo} width={134} height={45} alt="JobHunt" />
              </Link>
            </h1>
            <p className="mt-4 text-sm leading-6 text-text-dark">Choose an account to continue.</p>
            <Suspense fallback={<p className="mt-8 min-h-28">Checking your account...</p>}>
              <LoginOptions {...props} />
            </Suspense>
          </div>
        </section>
      </div>
    </main>
  );
}
