"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { JobsIcon } from "./JobsIcon";

const input = "h-[42px] w-full rounded-lg border border-border px-4 shadow-sm placeholder:text-text-primary/50 focus:outline-accent";

export function SearchControls({ owner }: { owner: string }): React.JSX.Element {
  const router = useRouter();
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState({ message: "", warning: false });

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (lock.current) return;
    const fields = new FormData(event.currentTarget);
    lock.current = true;
    setBusy(true);
    try {
      const response = await fetch("/api/agent/find", {
        method: "POST", headers: { "Content-Type": "application/json", "X-Profile-Owner": owner },
        body: JSON.stringify(Object.fromEntries(fields)),
      });
      const result = await response.json();
      setStatus({ message: result.message ?? result.error ?? "Search failed. Please try again.",
        warning: !response.ok || result.warning });
      if (result.saved) router.refresh();
    } catch {
      setStatus({ message: "Could not reach the search service. Please try again.", warning: true });
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} aria-label="Job search" className="rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-6">
      <div className="grid items-end gap-4 md:grid-cols-[1fr_1fr_auto]">
        <label className="grid gap-1.5">
          <span className="text-xs font-semibold tracking-wide text-text-dark/90 uppercase">Job title</span>
          <span className="relative">
            <JobsIcon name="Find Jobs" className="absolute top-3 left-3 size-4 text-text-muted" />
            <input name="jobTitle" required maxLength={120} disabled={busy} className={`${input} pl-9`} placeholder="Frontend Engineer" />
          </span>
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-semibold tracking-wide text-text-dark/90 uppercase">Location</span>
          <input name="location" maxLength={120} disabled={busy} className={input} placeholder="Remote, New York..." />
        </label>
        <button type="submit" disabled={busy} className="flex h-10 items-center justify-center gap-2 rounded-lg bg-accent px-6 font-medium text-accent-foreground shadow-sm">
          {busy ? <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : <JobsIcon name="Find Jobs" className="size-4" />} Find Jobs
        </button>
      </div>
      <div role="status" aria-live="polite">
        {(busy || status.message) && (
          <p className={"mt-4 flex items-center gap-2 rounded-md border p-3 font-medium " +
            (busy || status.warning ? "border-border bg-surface-secondary text-text-dark" : "border-success-light bg-success-lightest text-success-dark")}>
            {!busy && !status.warning && <JobsIcon name="sparkle" className="size-4 shrink-0 text-success-alt" />}
            {busy ? "Finding and scoring jobs against your profile..." : status.message}
          </p>
        )}
      </div>
    </form>
  );
}
