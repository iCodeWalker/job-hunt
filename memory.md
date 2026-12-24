# Memory — JobHunt profile

Last updated: 2026-12-24

## Current state

Features 01–07 are complete. The project owner confirmed Feature 06 Profile Save Logic and Feature 07 AI Profile Extraction from Resume on December 24.

- The signed-in profile loads saved data. Save Profile persists edits. Cover Letter Tone defaults to Formal.
- Private PDF uploads and replacements happen immediately. Extraction runs on request and updates the draft for review. Undo restores the previous draft. Save Profile commits the changes.
- Resume follows profile progress directly. The LinkedIn URL field remains editable. Feature 08 is implemented with separate original and approved generated PDFs. The temporary dashboard supports sign-out.

## Next session starts with

After the required project reading, verify Feature 08 live generation and authenticated save and download. The December 24 synthetic GPT-4o request returned HTTP 429. Migration 20261223190752 is already deployed. See context/progress-tracker.md for test details. Next feature is 09 Find Jobs Page.

## Verification and open questions

The December 23 live extraction test hit an API credit limit. See context/progress-tracker.md for the test history. Live PostHog ingestion and final legal link destinations remain unconfirmed.


# Memory — Feature 09 Find Jobs

Last updated: 2026-12-24 13:12 +05:30

## What was built

Feature 09 is complete as a mock UI. Added app/find-jobs/page.tsx and SearchControls, JobFilters, JobsTable, JobsPagination and JobsIcon in components/find-jobs/. Updated context/progress-tracker.md and context/ui-registry.md.

## Decisions made

Keep the existing shared header consistent across pages, even when a reference image shows different branding. Follow context/designs/find-jobs.png for the five table columns and six example rows. The image omits the Source column listed in the build plan.

## Problems solved

Removed the route-specific header and verified that components/layout/Navbar.tsx matches HEAD.

## Current state

TypeScript and targeted lint passed. Search, filtering, sorting, saved matches and pagination are illustrative only. Features 07 and 08 were untouched. The profile notes above remain available for later verification.

## Next session starts with

This updates the earlier next steps. Leave Features 07 and 08 paused until the owner resumes them. For Find Jobs, check the signed-in /find-jobs layout on desktop and mobile against the reference, keeping the shared header. Feature 10 Adzuna Job Discovery is next in the build plan.

## Open questions

The isolated browser check was inconclusive. Visual fidelity and responsive behavior still need confirmation.


# Memory — Feature 10 Adzuna Job Discovery

Last updated: 2026-12-24

## What was built

Feature 10 replaces Feature 09's mock listings with saved jobs. The authenticated app/api/agent/find/route.ts calls agent/adzuna.ts, lib/adzuna.ts and agent/job-scoring.ts. Updated the Find Jobs page, search controls, table, filters, PostHog helper, environment example and context docs. Added tests/discovery.test.mjs. No migration was needed.

## Decisions made

Search up to 10 IT jobs per request. Explicit country names override city detection across US, UK, Canada, Australia and India. Default to US. Batch score against the saved profile with GPT-4o and retry missing or invalid scores individually. Save every successfully scored job. Scores of 70 or higher are strong matches. Preserve original discovery dates, research and per-run scores. Keep successful writes on partial failure and report issues inline. Duplicate submission protection is per server process.

## Problems solved

Live Mumbai results included undisclosed employers and inconsistent ID types. Normalize safe integer IDs to strings and retain unnamed employers. The final Mumbai check accepted all 10 listings.

## Current state

Live Adzuna searches worked in all five markets. Production build, TypeScript and targeted lint passed. 20 automated tests passed and two were skipped. Isolated Edge fixtures at 390 and 1340 pixels showed no page overflow. Synthetic GPT-4o scoring returned HTTP 429 credit_balance_exhausted. Feature 10 is implemented with live verification pending.

## Next session starts with

This supersedes the earlier next steps. Keep Features 07 and 08 paused until the owner resumes them. After required project reading, if OpenAI credits are available, verify authenticated search, scoring, save, reload and rediscovery without duplicate rows. Check original scores and preserved fields. Feature 11 Filter + Sort + Pagination is next. Filters are disabled and mock pagination is hidden.

## Open questions

Signed-in desktop and mobile checks against the design, live PostHog ingestion for job_search_started and job_found, and final legal link destinations remain unconfirmed.
