"use client";

import { useEffect, useState } from "react";
import type { ProfileDraft } from "@/lib/profile";
import { resumeMissing } from "@/lib/resume-validation";
import { ResumeDialog } from "./ResumeDialog";

type Props = {
  owner: string;
  draft: ProfileDraft;
  email: string;
  initial: boolean;
  dirty: boolean;
  disabled: boolean;
  persist: () => Promise<boolean>;
};
type Preview = { blob: Blob; url: string; token: string };

const primary = "cursor-pointer rounded-lg bg-accent px-5 py-2.5 font-bold text-accent-foreground shadow-sm hover:bg-accent-dark disabled:cursor-default disabled:opacity-60";
const secondary = "cursor-pointer rounded-lg border border-border px-4 py-2.5 font-semibold text-text-dark hover:bg-surface-muted disabled:opacity-60";
const link = "font-semibold text-accent-dark hover:underline";

async function failure(response: Response): Promise<string> {
  return response.headers.get("Content-Type")?.startsWith("text/plain")
    ? response.text() : "Something went wrong. Please try again.";
}

export function GeneratedResume({ owner, draft, email, initial, dirty, disabled, persist }: Props): React.JSX.Element {
  const [saved, setSaved] = useState(initial);
  const [confirm, setConfirm] = useState(false);
  const [preview, setPreview] = useState<Preview>();
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview.url);
  }, [preview]);

  function close(): void {
    setConfirm(false);
    setPreview(undefined);
    setError("");
  }

  async function generate(): Promise<void> {
    if (busy || disabled) return;
    setError("");
    setNotice("");
    const missing = resumeMissing(draft, email);
    if (missing.length) {
      setError("Complete these fields first: " + missing.join(", ") + ".");
      return;
    }
    if (dirty && !confirm) {
      setConfirm(true);
      return;
    }
    try {
      if (dirty) {
        setBusy("Saving profile…");
        if (!await persist()) {
          setConfirm(false);
          setError("Profile not saved. Check the message below your profile form.");
          return;
        }
      }
      setConfirm(false);
      setBusy("Generating resume…");
      const response = await fetch("/api/resume/generate", {
        method: "POST", headers: { "X-Profile-Owner": owner },
      });
      const token = response.headers.get("X-Resume-Preview");
      if (!response.ok || !token) {
        setError(await failure(response));
        return;
      }
      const blob = await response.blob();
      setPreview({ blob, token, url: URL.createObjectURL(blob) });
    } catch {
      setError("Could not generate your resume. Check your connection and try again.");
    } finally {
      setBusy("");
    }
  }

  async function save(): Promise<void> {
    if (!preview || busy) return;
    setBusy("Saving resume…");
    setError("");
    try {
      const response = await fetch("/api/resume/generated", {
        method: "POST",
        headers: { "X-Profile-Owner": owner, "X-Resume-Preview": preview.token, "Content-Type": "application/pdf" },
        body: preview.blob,
      });
      if (!response.ok || !response.headers.get("Content-Type")?.includes("application/json")) {
        setError(await failure(response));
        return;
      }
      setSaved(true);
      setNotice("Generated resume saved privately.");
      close();
    } catch {
      setError("Could not confirm your save. Retry or download this preview.");
    } finally {
      setBusy("");
    }
  }

  const generating = !!busy && !preview && !confirm;
  const status = error ? <p role="alert" className="text-error">{error}</p>
    : <p role="status" className="text-text-dark empty:hidden">{busy || notice}</p>;
  return (
    <div className="mt-6 grid grid-cols-1 gap-3 border-t border-border pt-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid gap-1">
          <h3 className="text-base font-semibold">AI-generated resume</h3>
          <p className="max-w-md text-text-secondary">
            OpenAI uses your saved professional details to draft a PDF. Your original stays separate.
          </p>
          {saved && <div className="mt-2 flex flex-wrap gap-4">
            <a className={link} href="/api/resume/generated" target="_blank" rel="noopener noreferrer">View generated resume</a>
            <a className={link} href="/api/resume/generated?download">Download PDF</a>
          </div>}
        </div>
        <button type="button" className={primary} disabled={disabled || !!busy} onClick={generate}>
          Generate Resume from Profile
        </button>
      </div>
      {preview || confirm || generating ? (
        <ResumeDialog wide={!!preview} busy={!!busy} close={close}
          title={preview ? "Resume preview" : generating ? "Creating your PDF" : "Save your changes first"}>
          <div className="grid grid-cols-1 gap-4">
            {preview ? <>
              <iframe className="h-[55dvh] w-full rounded-lg border border-border bg-surface-muted"
                title="Generated resume PDF" src={preview.url} />
              <p className="text-text-secondary">
                Check the details before saving. <a className={link} href={preview.url} target="_blank" rel="noreferrer">Open PDF in a new tab</a>
                {saved && " Saving replaces your previous generated resume."}
              </p>
            </> : !generating && <p>Save your profile to generate a resume using your latest information.</p>}
            {status}
            {!generating && <div className="flex flex-wrap justify-end gap-2">
              <button type="button" className={secondary} disabled={!!busy} onClick={close}>Cancel</button>
              {preview ? <>
                <button type="button" className={secondary} disabled={!!busy} onClick={generate}>Regenerate</button>
                <a className={secondary} href={preview.url} download="generated-resume.pdf">Download PDF</a>
                <button type="button" className={primary} disabled={!!busy} onClick={save}>Save Resume</button>
              </> : <button type="button" className={primary} disabled={!!busy} onClick={generate}>Save &amp; Generate</button>}
            </div>}
          </div>
        </ResumeDialog>
      ) : status}
    </div>
  );
}
