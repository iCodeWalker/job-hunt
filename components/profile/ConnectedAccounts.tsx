import { useState } from "react";

export function ConnectedAccounts(): React.JSX.Element {
  const [previewConnected, setPreviewConnected] = useState(false);

  return (
    <section className="rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-8">
      <h2 className="text-lg font-semibold">Connected Accounts</h2>
      <p className="mt-1 text-text-dark">
        Connect your LinkedIn to let the agent handle manual apply with LinkedIn workflows.
      </p>
      <div className="mt-5 flex flex-col gap-4 rounded-[20px] border border-border-light p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-linkedin-light">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6">
              <rect width="24" height="24" rx="4" className="fill-linkedin" />
              <g className="fill-linkedin-foreground">
                <circle cx="6.5" cy="6.5" r="1.7" />
                <path d="M5 10h3v9H5zm5 0h3v1.2a3.4 3.4 0 0 1 3-1.5c2.6 0 3.5 1.6 3.5 4.3v5h-3v-4.7c0-1.4-.4-2.1-1.6-2.1S13 13 13 14.5V19h-3z" />
              </g>
            </svg>
          </span>
          <div>
            <h3 className="text-base font-medium">LinkedIn</h3>
            <p role="status" className="text-text-secondary">
              {previewConnected ? "Connected (preview only)" : "Not connected"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setPreviewConnected((connected) => !connected)}
          className="cursor-pointer rounded-xl bg-linkedin px-5 py-3 text-base font-medium text-linkedin-foreground hover:bg-linkedin/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-linkedin"
        >
          {previewConnected ? "Disconnect LinkedIn" : "Connect LinkedIn"}
        </button>
      </div>
    </section>
  );
}
