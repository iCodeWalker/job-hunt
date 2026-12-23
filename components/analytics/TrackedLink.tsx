"use client";

import Link from "next/link";
import posthog from "posthog-js";
import type { ComponentProps } from "react";

type Props = Pick<ComponentProps<typeof Link>, "children" | "className" | "aria-current"> & {
  href: "/login" | "/dashboard" | "/profile" | "/find-jobs" | "/privacy-policy" | "/terms";
  event: "cta_clicked" | "navigation_clicked";
  placement: "header" | "hero" | "closing" | "footer";
};

export function TrackedLink({ href, event, placement, ...props }: Props): React.JSX.Element {
  function capture(): void {
    if (!process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()) return;
    try {
      posthog.capture(event, { placement, destination: href, page: window.location.pathname });
    } catch {
      // Next.js runs the click handler before navigation, even when analytics fails.
      if (process.env.NODE_ENV === "development") console.warn("[TrackedLink] Capture failed", event);
    }
  }

  return <Link {...props} href={href} onClick={capture} />;
}
