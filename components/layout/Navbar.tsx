import Image from "next/image";
import Link from "next/link";

type NavbarProps = {
  href?: "/dashboard" | "/login";
  currentPage?: "profile";
};

export function Navbar({ href, currentPage }: NavbarProps): React.JSX.Element {
  return (
    <header className="border-b border-border-light">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-y-4 py-4 sm:py-[19px]">
        <Link href="/">
          <Image src="/logo.png" width={124} height={42} alt="JobPilot" />
        </Link>
        <nav aria-label="Main" className="order-last flex w-full justify-center gap-6 sm:order-none sm:w-auto sm:gap-8">
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/find-jobs">Find Jobs</Link>
          <Link
            href="/profile"
            aria-current={currentPage === "profile" ? "page" : undefined}
            className="aria-[current=page]:font-medium aria-[current=page]:text-accent-dark"
          >
            Profile
          </Link>
        </nav>
        {href ? (
          <Link href={href} className="rounded-[6px] bg-text-slate px-3 py-2.5 text-sm font-medium text-surface hover:bg-text-black sm:px-5">
            {href === "/dashboard" ? "Open dashboard" : "Start for free"}
          </Link>
        ) : (
          <span aria-hidden="true" className="h-10 w-32 rounded-[6px] bg-surface-tertiary" />
        )}
      </div>
    </header>
  );
}
