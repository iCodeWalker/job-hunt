"use client";

import { useRef, useState } from "react";

import { MAX_RESUME_BYTES } from "@/lib/resume";

type Props = {
  owner: string;
  initialResume: boolean;
  extracting: boolean;
  locked: boolean;
  onExtract: () => Promise<void>;
  onUpload: () => void;
  notice: string;
};

export function ResumeUpload({
  owner, initialResume, extracting, locked, onExtract, onUpload, notice,
}: Props): React.JSX.Element {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploaded, setUploaded] = useState(initialResume);
  const [busy, setBusy] = useState(false);
  const uploading = useRef(false);
  const [message, setMessage] = useState("");
  async function select(files: FileList): Promise<void> {
    const pdf = files[0];
    if (!pdf || uploading.current || extracting || locked) return;
    onUpload();
    if (
      files.length !== 1 ||
      !pdf.name.toLowerCase().endsWith(".pdf") ||
      (pdf.type && pdf.type !== "application/pdf") ||
      pdf.size > MAX_RESUME_BYTES ||
      !pdf.size
    ) {
      setMessage("Choose one non-empty PDF up to 5 MB.");
      return;
    }
    uploading.current = true;
    setBusy(true);
    setMessage("Uploading resume…");
    try {
      const response = await fetch("/api/resume", {
        method: "POST",
        headers: { "Content-Type": "application/pdf", "X-Profile-Owner": owner },
        body: pdf,
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        setMessage(result.error || "Couldn’t upload your resume. Please try again.");
        return;
      }
      setUploaded(true);
      setMessage("Your PDF was saved privately.");
    } catch {
      setMessage("Couldn’t confirm your upload. Please check your connection and try again.");
    } finally {
      uploading.current = false;
      setBusy(false);
    }
  }
  return (
    <section className="rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-8">
      <h2 className="text-lg font-semibold">Resume</h2>
      <p className="mt-1 text-text-secondary">
        Upload a PDF to save it privately. Replacing your resume won’t change your profile fields.
      </p>
      <input
        type="file"
        hidden
        ref={input}
        accept=".pdf,application/pdf"
        onChange={(e) => {
          if (e.target.files) void select(e.target.files);
          e.target.value = "";
        }}
      />
      <button
        type="button"
        disabled={busy || extracting || locked}
        aria-busy={busy}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void select(e.dataTransfer.files);
        }}
        className={`mt-6 flex w-full cursor-pointer flex-col items-center rounded-xl border-2 border-dashed px-3 py-8 hover:border-accent focus-visible:outline-accent [&>*]:pointer-events-none ${dragging ? "border-accent bg-accent-muted" : "border-border bg-surface-secondary"}`}
      >
        <span className="grid size-14 place-items-center rounded-full border border-border bg-surface text-accent shadow-sm">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 15a7 7 0 1 1 11.5-7A5 5 0 0 1 20 17M8 17l4-4 4 4m-4-4v8" />
          </svg>
        </span>
        <span className="mt-4 max-w-full text-base font-semibold wrap-anywhere">
          {busy ? "Uploading…" : uploaded ? "Resume uploaded" : "Click to upload or drag and drop"}
        </span>
        <span className="mt-1 text-text-secondary">PDF formatting only. Maximum file size 5MB.</span>
        <span className="mt-6 rounded-lg border border-border bg-surface px-5 py-2.5 font-semibold text-text-dark shadow-sm">
          {uploaded ? "Replace Resume" : "Select Resume"}
        </span>
      </button>
      {uploaded && !busy && (
        <a
          href="/api/resume"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block font-semibold text-accent-dark hover:underline"
        >
          View Resume
        </a>
      )}
      <p role="status" className="text-text-dark not-empty:mt-3">
        {message}
      </p>
      {uploaded && !busy && (
        <div className="mt-4">
          <p id="extraction-info" className="mb-3 text-text-secondary">
            Extraction sends your resume text to OpenAI. Review changes before saving your profile.
          </p>
          <button
            type="button"
            aria-describedby="extraction-info"
            aria-busy={extracting}
            disabled={extracting || locked}
            onClick={() => {
              setMessage("");
              void onExtract();
            }}
            className="cursor-pointer rounded-lg bg-accent px-5 py-2.5 font-bold text-accent-foreground shadow-sm hover:bg-accent-dark disabled:cursor-default disabled:opacity-60"
          >
            {extracting ? "Extracting profile information…" : "Extract from Resume"}
          </button>
          <p role="status" className="text-text-dark not-empty:mt-3">{notice}</p>
        </div>
      )}
      <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-border pt-4 sm:flex-row">
        <p className="text-text-secondary">Need a fresh document based on the fields below?</p>
        <button
          type="button"
          onClick={() => setMessage("Resume generation is unavailable in this preview.")}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-accent px-5 py-2.5 font-bold text-accent-foreground shadow-sm hover:bg-accent-dark"
        >
          <svg
            aria-hidden="true"
            className="size-4 shrink-0"
            viewBox="0 0 24 24"
            stroke="currentColor"
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 1h10l6 6v14q0 2-2 2H5q-2 0-2-2V3q0-2 2-2ZM14 2v6h6M8 9h2M8 13h9M8 17h9" />
          </svg>
          Generate Resume from Profile
        </button>
      </div>
    </section>
  );
}
