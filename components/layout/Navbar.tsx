"use client";

import { Suspense } from "react";
import Image from "next/image";
import logo from "@/public/logo.png";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { TrackedLink } from "@/components/analytics/TrackedLink";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/find-jobs", label: "Find Jobs" },
  { href: "/profile", label: "Profile" },
] as const;

function NavLinks({ segment }: { segment: string | null }): React.JSX.Element {
  return (
    <>
      {links.map(({ href, label }) => (
        <TrackedLink
          key={href}
          event="navigation_clicked"
          placement="header"
          href={href}
          aria-current={segment === href.slice(1) ? "page" : undefined}
          className="py-2 whitespace-nowrap"
        >
          {label}
        </TrackedLink>
      ))}
    </>
  );
}

function ActiveLinks(): React.JSX.Element {
  return <NavLinks segment={useSelectedLayoutSegment()} />;
}

export function Navbar(): React.JSX.Element {
  return (
    <header className="landing border-b border-border-light bg-surface text-text-black">
      <div className="grid justify-items-center gap-y-2 py-3 sm:h-[79px] sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:py-0">
        <Link href="/" className="sm:justify-self-start">
          <Image src={logo} width={124} height={42} alt="JobHunt" />
        </Link>
        <nav aria-label="Main" className="flex gap-6 text-sm font-medium sm:gap-9 sm:text-base">
          <Suspense fallback={<NavLinks segment={null} />}><ActiveLinks /></Suspense>
        </nav>
      </div>
    </header>
  );
}
