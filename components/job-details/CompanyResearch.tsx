"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { JobsIcon } from "@/components/find-jobs/JobsIcon";
import { savedResearch, type Dossier } from "@/lib/company-research";

type Props = { owner: string; jobId: string; company: string; initial: Dossier | null };
type Preview = { data: Dossier; token: string };

function Briefing({ data }: { data: Dossier }): React.JSX.Element {
  const sections = [
    ["Company Overview", data.companyOverview],
    ["Tech Stack", data.techStack],
    ["Culture", data.culture],
    ["Why This Role", data.whyThisRole],
    ["Your Edge", data.yourEdge],
    ["Gaps to Address", data.gapsToAddress],
    ["Smart Questions", data.smartQuestions],
    ["Interview Prep", data.interviewPrep],
  ] as const;
  return (
    <div className="space-y-5 text-sm leading-6 font-normal wrap-anywhere text-text-dark">
      {data.researchQuality === "limited" && (
        <p className="rounded-lg bg-surface-muted p-3">
          <strong>Limited company information. </strong>
          {data.sources.length ? "Only the homepage provided verified information." :
            "We couldn’t verify the employer’s website. This briefing uses your profile and the job posting only."}
        </p>
      )}
      {sections.map(([title, value]) => (
        <section key={title} className={title === "Your Edge" ? "rounded-lg bg-accent-muted p-4" : undefined}>
          <h3 className="mb-1 font-semibold text-text-primary">{title}</h3>
          {typeof value === "string" ? <p>{value}</p> : !value.length ? <p>Not documented in the available sources.</p> :
            <ul className={title === "Tech Stack" ? "flex flex-wrap gap-2" : "list-disc space-y-1 pl-5"}>
              {value.map((line, i) => (
                <li key={i} className={title === "Tech Stack" ? "rounded-full bg-accent-muted px-3 py-1 text-xs text-accent-dark" : undefined}>{line}</li>
              ))}
            </ul>}
        </section>
      ))}
      <section className="border-t border-border pt-3 text-xs text-text-secondary">
        <h3 className="mb-2 font-semibold text-text-primary">Sources</h3>
        <p>Saved job posting and profile</p>
        {data.sources.map(url => <a key={url} className="mt-1 block text-accent-dark underline" href={url}
          target="_blank" rel="noopener noreferrer">{url}</a>)}
      </section>
    </div>
  );
}

export function CompanyResearch({ company, jobId, owner, initial }: Props): React.JSX.Element {
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState("");

  async function run(approval?: Preview): Promise<void> {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/agent/research", {
        method: "POST", headers: { "Content-Type": "application/json", "X-Profile-Owner": owner },
        body: JSON.stringify({ jobId, refresh: !!data, approval }),
        signal: AbortSignal.timeout(180000),
      });
      const result = await response.json();
      const next = savedResearch(result.data);
      if (!response.ok || !result.success || !next) {
        setError(typeof result.error === "string" ? result.error : "Unable to research this company. Try again.");
        return;
      }
      if (result.token) setPreview({ data: next, token: result.token });
      else {
        setData(next);
        setPreview(null);
        router.refresh();
      }
    } catch {
      setError("We lost contact with the server. Reload to check for saved research or try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="min-w-0 rounded-xl border border-border bg-surface shadow-sm" aria-busy={busy}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4 sm:px-6">
        <div>
          <h2 className="flex items-center gap-2.5 text-base font-semibold">
            <span className="grid size-7 place-items-center rounded-lg bg-accent-muted text-accent">
              <JobsIcon name="company" className="size-3.5" />
            </span>
            Company Research
          </h2>
          {data && <p className="mt-1 text-xs font-normal text-text-secondary">Last researched {new Date(data.researchedAt)
            .toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" })}</p>}
        </div>
        <button type="button" disabled={busy || !!preview} onClick={() => run()}
          className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-accent-foreground enabled:cursor-pointer enabled:hover:bg-accent-dark disabled:opacity-60">
          {busy ? <span className="size-4 rounded-full border-2 border-current border-t-transparent motion-safe:animate-spin" /> :
            <JobsIcon name="Find Jobs" className="size-3.5" />}
          {busy ? preview ? "Saving…" : data ? "Refreshing…" : "Researching…" :
            error && !preview ? "Try again" : data ? "Refresh Research" : "Research Company"}
        </button>
      </div>
      <div className="space-y-4 p-4 sm:p-6">
        {error && <p role="alert" className="text-sm text-error">{error}</p>}
        {preview && <div className="space-y-3 rounded-lg bg-surface-muted p-4 text-sm">
          <p role="status">The new briefing has fewer verified sources. Replace your full research with limited research?</p>
          <div className="flex flex-wrap gap-4">
            <button disabled={busy} onClick={() => { setPreview(null); setError(""); }}>Keep existing</button>
            <button disabled={busy} className="text-accent-dark" onClick={() => run(preview)}>Replace research</button>
          </div>
          <details><summary className="cursor-pointer">Preview limited research</summary><Briefing data={preview.data} /></details>
        </div>}
        {busy && !preview && <p role="status" className="text-center text-sm font-normal wrap-anywhere text-text-secondary">
          Researching {company} and preparing your briefing. Please keep this page open.
        </p>}
        {data ? <Briefing data={data} /> : !busy && !error && (
          <div className="flex flex-col items-center py-6 text-center">
            <span className="mb-3 grid size-12 place-items-center rounded-xl bg-surface-secondary text-text-muted">
              <JobsIcon name="company" className="size-[22px]" />
            </span>
            <p>No research yet</p>
            <p className="mt-1 max-w-xs font-normal wrap-anywhere text-text-secondary">
              Research {company} to see how your experience fits the role and what to prepare for the interview.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
