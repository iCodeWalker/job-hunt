import Image from "next/image";
import Link from "next/link";

export function Navbar(): React.JSX.Element {
  return (
    <header className="border-b border-border-light">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-y-4 py-4 sm:py-[19px]">
        <Link href="/">
          <Image src="/logo.png" width={124} height={42} alt="JobPilot" />
        </Link>
        <nav aria-label="Main" className="order-last flex w-full justify-center gap-6 sm:order-none sm:w-auto sm:gap-8">
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/find-jobs">Find Jobs</Link>
          <Link href="/profile">Profile</Link>
        </nav>
        <Link href="/login" className="rounded-[6px] bg-text-slate px-5 py-2.5 text-sm font-medium text-surface hover:bg-text-black">
          Start for free
        </Link>
      </div>
    </header>
  );
}
