import { TrackedLink } from "@/components/analytics/TrackedLink";
import Image from "next/image";
import logo from "@/public/logo.png";
import Link from "next/link";

export function Footer(): React.JSX.Element {
  return (
    <footer className="flex flex-col items-center justify-between gap-6 border-t border-border-light px-4 py-12 md:flex-row md:px-10">
      <Link href="/">
        <Image src={logo} width={124} height={42} alt="JobHunt" />
      </Link>
      <nav aria-label="Footer" className="flex flex-wrap justify-center gap-4 text-sm sm:gap-8 sm:px-4 sm:text-base">
        <TrackedLink event="navigation_clicked" placement="footer" href="/dashboard">Dashboard</TrackedLink>
        <TrackedLink event="navigation_clicked" placement="footer" href="/privacy-policy">Privacy Policy</TrackedLink>
        <TrackedLink event="navigation_clicked" placement="footer" href="/terms">Terms &amp; Condition</TrackedLink>
      </nav>
    </footer>
  );
}
