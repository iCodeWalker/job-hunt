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


# Memory — Feature 11 Filter, Sort and Pagination

Last updated: 2026-12-24

## What was built

Connected app/find-jobs/page.tsx, JobFilters, JobsTable and JobsPagination to owner-scoped saved jobs using lib/job-results.ts. Added tests/job-results.test.mjs and updated the tracker and UI registry. No migration required.

## Decisions made

URL parameters q, match, sort and page preserve the view. Search company or title case-insensitively after 300 ms or on Enter. Filter changes reset to page one. High Match includes 70, Low Match is below 70. Default to descending score, with Newest and Oldest based on found_at. Fetch 20 rows and an exact filtered count.

## Problems solved

Escape literal search punctuation for PostgREST and use stable ordering for tied scores. Out-of-range pages return to page one.

## Current state

Feature 11 is implemented. Production build, TypeScript and targeted lint passed. 24 tests passed and two were skipped. Query tests used mocked Supabase transport. Edge fixtures at 390 and 1340 pixels showed correct counts and links without page overflow.

## Next session starts with

This supersedes earlier next steps. Filters and pagination are now active. After required project reading, Feature 12 Job Details Page is next. Keep Features 07 and 08 paused until the owner resumes them.

## Open questions

Verify signed-in filtering and pagination with more than 20 saved jobs. Feature 10 live scoring remains blocked by exhausted OpenAI credits. Authenticated persistence, rediscovery and PostHog ingestion still need verification.


# Memory — Feature 12, active header and review

Last updated: 2026-12-24

## What was built

Feature 12 is implemented in app/find-jobs/[id]/page.tsx, components/job-details/ and lib/job-details.ts with tests/job-details.test.mjs. Saved job titles open owner-scoped details. Back to Jobs preserves the list view. The header now highlights the current section in purple with a rounded underline, including Find Jobs on detail pages.

## Decisions made

Keep the shared navbar and follow job-details.png for purple gap badges. Company Research is an empty state with a disabled button until Feature 13. Preserve the user's preference to append session notes without overwriting earlier memory.

## Problems solved

The dynamic route exposed a prerender failure. Navbar now isolates useSelectedLayoutSegment in Suspense with the same navigation links as fallback.

## Current state

Feature 12 passed the production build and targeted lint before the header styling change. 27 tests passed and two were skipped. Isolated Edge fixtures matched reference card dimensions at 1418px and showed no page overflow at 390px. Seven focused tests passed during review. Signed-in details and the active indicator still need browser verification.

## Next session starts with

This supersedes the earlier next steps. The review reported six findings and made no fixes. Await owner direction on those findings. Feature 13 Company Research Agent is next in the plan. Keep Features 07 and 08 paused until the owner resumes them.

## Open questions

- Important: context/ui-rules.md still prohibits the approved underline. Mobile salary and location can truncate with only a hover tooltip. Research copy invites clicking a disabled button. lib/adzuna.ts defaults unknown employment types to full-time.
- Minor: JobsIcon and savedJobs lack explicit return types.
- Earlier signed-in discovery, rediscovery, pagination with more than 20 jobs and PostHog ingestion checks remain pending. The last live GPT-4o test exhausted available credits.

# Memory — Feature 13 Company Research Agent

Last updated: 2026-12-24 15:00 +05:30

## What was built

Enabled CompanyResearch on Job Details. Added app/api/agent/research/route.ts, agent/research.ts, agent/research-synthesis.ts, the browser and domain helpers, dossier validation and two test suites. Updated PostHog tracking, dependencies, environment example and context docs. No migration needed.

## Decisions made

The owner chose synchronous requests, inline loading and manual refresh. Use one Browserbase session for the homepage and up to three internal pages. A verified homepage plus one useful internal page qualifies as full research. Otherwise label it limited. Preserve the saved dossier on failure and require confirmation before replacing full research with limited research. Keep appending memory entries.

## Problems solved

Check employer identity to avoid researching recruitment platforms. Signed previews allow approval without repeating a paid run. Check the saved timestamp before writing to prevent stale updates.

## Current state

Production build, TypeScript and targeted lint passed. 32 tests passed and two live resume tests were skipped. Isolated Edge fixtures fit at 390px and 1340px. Synthetic GPT-4o synthesis returned HTTP 429 credit_balance_exhausted. Live research remains unverified.

## Next session starts with

This supersedes earlier next steps. After required project reading, if credits are available, verify signed-in Browserbase research, GPT-4o synthesis, save, reload, refresh and company_researched delivery. Feature 14 Dashboard Page is next. Keep Features 07 and 08 paused until the owner resumes them.

## Open questions

Check deployment request limits for synchronous research. Duplicate request protection is per server process. Earlier discovery and pagination checks and unrelated Feature 12 findings remain open. The disabled research button finding was resolved.
