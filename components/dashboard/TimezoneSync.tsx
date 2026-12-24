"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { dashboardZone } from "@/lib/timezone";

export function TimezoneSync({ zone }: { zone: string }): null {
  const router = useRouter();
  useEffect(() => {
    const local = dashboardZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
    if (local === zone) return;
    const pair = "dashboard-zone=" + encodeURIComponent(local);
    if (document.cookie.split("; ").includes(pair)) return;
    document.cookie = pair + "; Path=/dashboard; Max-Age=31536000; SameSite=Lax";
    if (document.cookie.split("; ").includes(pair)) router.refresh();
  }, [router, zone]);
  return null;
}
