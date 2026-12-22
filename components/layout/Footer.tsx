import Image from "next/image";
import Link from "next/link";

export function Footer(): React.JSX.Element {
  return (
    <footer className="flex flex-col items-center justify-between gap-6 border-t border-border-light px-4 py-12 md:flex-row md:px-10">
      <Link href="/">
        <Image src="/logo.png" width={124} height={42} alt="JobPilot" />
      </Link>
      <nav aria-label="Footer" className="flex flex-wrap justify-center gap-4 text-sm sm:gap-8 sm:px-4 sm:text-base">
        <Link href="/dashboard">Dashboard</Link>
        <Link href="/privacy-policy">Privacy Policy</Link>
        <Link href="/terms">Terms &amp; Condition</Link>
      </nav>
    </footer>
  );
}
