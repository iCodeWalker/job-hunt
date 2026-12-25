# Progress Tracker

Update this file after every completed feature. Any AI agent reading this should immediately know what is done, what is in progress, and what is next.

---

## Current Status

The shared header highlights the active section with purple text and a rounded underline. Job details keep Find Jobs active.

**Phase:** Dashboard

**Completed through Feature 07.** The project owner confirmed 06 Profile Save Logic and 07 AI Profile Extraction from Resume are complete on 2026-12-24.

**Current:** Feature 17 implemented. Dashboard stats, activity and charts read from Supabase. Features 07 and 08 remain paused.

**Next:** Verify signed-in dashboard data and cache invalidation. Verify discovery, research, persistence, rediscovery and PostHog ingestion after OpenAI credits are available.

---

## Progress

### Phase 1 — Foundation

- [x] 01 Homepage
- [x] 02 Auth
- [x] 03 PostHog Initialization
- [x] 04 Database Schema

### Phase 2 — Profile Page

- [x] 05 Profile Page — Full UI
- [x] 06 Profile Save Logic
- [x] 07 AI Profile Extraction from Resume
- [ ] 08 Resume PDF Generation from Profile (implemented, live verification pending)

### Phase 3 — Find Jobs Page

- [x] 09 Find Jobs Page — Full UI
- [ ] 10 Adzuna Job Discovery (implemented, live scoring and signed-in verification pending)
- [x] 11 Filter + Sort + Pagination

### Phase 4 — Job Details Page

- [x] 12 Job Details Page — Full UI
- [x] 13 Company Research Agent - live verification pending

### Phase 5 — Dashboard

- [x] 14 Dashboard Page — Full UI
- [x] 15 Stats Bar — Real Data
- [x] 16 Recent Activity — Real Data
- [x] 17 Analytics Charts — Supabase Data

---

## Decisions Made During Build

2026-12-24 — Removed the Connected Accounts card from Profile. Resume follows profile progress directly. The LinkedIn URL field remains editable.

2026-12-24 - Feature 08 generates from saved professional fields only. Save & Generate handles unsaved edits. Review the actual PDF before saving, downloading or regenerating. Only an approved save replaces the generated document. Original uploads and extraction stay independent. Migration 20261223190752 deployed. Rollback tests verified owner access, foreign access denial and path constraints. The approval signature expires after 30 minutes. RESUME_PREVIEW_SECRET is optional. Without it, signing uses a key derived from the server's OpenAI credential.

Real renderer tests covered selectable text, one and two pages, unsupported characters and overflow. Mocked route tests covered private previews, tamper rejection and exact-byte approval. An isolated Edge fixture checked the dialogs at 320, 390, 768 and 1470 px with simulated requests. For the live synthetic test, set RUN_LIVE_GENERATION=1 and run node --env-file=.env.local --test --test-name-pattern="live synthetic generation" tests/resume-generation.test.mjs.

2026-12-23 — Feature 07 reads the owner's private PDF on explicit request and sends extracted text to GPT-4o. The server accepts OPENAI_API_KEY or OPEN_AI_KEY. Extraction requires readable text (at least 50 non-whitespace characters, up to 40,000 total characters and 20 pages). Review updates the local draft only. Preserve account email, work authorization and job preferences, combine tags and keep the three most recent roles. Undo restores the full previous draft. Save Profile persists changes.

The synthetic live request returned HTTP 429 (exhausted API credits). This result describes the December 23 test run. Automated tests use simulated storage, authentication and model responses by default. Isolated Edge checks covered 320, 390, 768 and 1470 px, Undo and simulated saving.

2026-12-23 — Adopted the JobHunt Flight logo, matching favicon and JobHunt name across the application. The public PNG filenames and original dimensions are unchanged.

2026-12-23 — Feature 06 saves only on Save Profile. PDFs upload immediately and replace the owner's active file. Cover Letter Tone defaults to Formal. LinkedIn connection and resume generation remain previews. Migration 20261223121408 added the first-completion timestamp and 5 MB bucket limit. Supabase rollback tests passed for access isolation and completion history. The application checks used simulated SDK responses for successful saves and PDF transfers.

2026-12-23 — Google and GitHub OAuth are complete. Migration 20261223112643 backfilled two profiles. Search results share jobs by owner and provider ID, with append-only scores in agent_run_jobs. Recalculate stale scores on demand or rediscovery. Account deletion requires separate Storage cleanup.

2026-12-22 — Preserved the approved landing-page.png wording, including references to features outside the roadmap. Used all five public PNG assets and CSS for the decorative backgrounds.

---

## Notes

Live PostHog ingestion remains unverified.

The login page uses a rounded split card with a pastel introduction and matching outlined provider buttons. Verified both buttons and no horizontal overflow at 320, 390, 1280 and 1686 px.

The root layout renders one shared Navbar across all pages. Visitors see Get Started linking to /login. Signed-in users see Open dashboard linking to /dashboard. Session checks run after await io() inside Suspense. The temporary dashboard supports sign-out until feature 14. Successful sign-ins and signed-in visits to /login go to /profile. Profile uses the reference design. Sign out from Dashboard. Find Jobs uses the shared Navbar and six mock results from the reference image. Footer legal links use /privacy-policy and /terms.

## Feature 10 - 2026-12-24

POST /api/agent/find runs profile matching against up to ten IT listings. Successful matches update jobs and record original scores in agent_run_jobs. Partial runs retain the discovery count and log warnings. No schema change. Submission guard is per server process.

Live Adzuna searches covered US, UK, Canada, Australia and India. Mumbai returned 10 accepted listings after ID and employer normalization. Synthetic GPT-4o scoring returned HTTP 429 credit_balance_exhausted. Mocked tests cover scoring, retries, ownership, quota, duplicate submissions and partial writes. Production build passed. Static Edge fixtures at 390 and 1340 pixels showed no page overflow. Signed-in writes, live scoring and analytics delivery remain unverified.

## Feature 11 - Filter, sort and pagination

Saved jobs use owner-scoped Supabase queries with an exact filtered count and 20 rows per page. Match score descending is the default, with original discovery date and ID tie breakers. URL parameters preserve filters across page links. Invalid or out-of-range pages return to page one.

Production build and query tests passed. Edge fixtures at 390 and 1340 pixels verified page counts, link state and no horizontal page overflow. Query tests use the Supabase client with a mocked transport. Signed-in testing with a populated database remains pending.

## Feature 12 - Job Details Page

Job titles open /find-jobs/[id]. Back to Jobs preserves list state. Read the signed-in owner's listing and match data, with a not-found response for missing or inaccessible jobs. External posting and application links open supported Adzuna URLs in new tabs. The research card is a disabled empty state until Feature 13. Shared navigation uses Suspense for dynamic routes.

Production build and targeted lint passed. 27 tests passed and two were skipped. Isolated Edge fixtures with Inter matched the reference card dimensions at 1418px and showed no page overflow with long content at 390px. Signed-in database verification remains pending.

## Feature 13 - Company Research Agent (2026-12-24)

Implemented synchronous, owner-scoped research, manual refresh, limited evidence fallback and signed downgrade confirmation. The existing jobs.company_research column stores the dossier and metadata. No migration required. Duplicate request protection is per server process. Confirm deployment runtime permits the full request.

Production build, targeted lint and 32 automated tests passed. Two live resume tests skipped. Isolated Edge fixtures at 390px and 1340px showed no horizontal overflow. Synthetic GPT-4o returned HTTP 429 credit_balance_exhausted. Verify live Browserbase extraction, authenticated generation, reload, refresh and PostHog delivery after credits are available.

## Feature 14 - Dashboard Page (2026-12-24)

Replaced the temporary account panel with four mock stats, five activity entries and three charts. Followed dashboard.png for Jobs This Week and Company Research Activity. Retained sign-out, the shared navbar and authenticated access. The profile reminder reads the signed-in user's is_complete flag.

Production build, targeted lint and 32 tests passed. Two live resume tests skipped. Isolated Edge checks showed no horizontal overflow at 320, 390, 1024 and 1440px. Signed-in banner and sign-out still need live verification.

## Feature 15 - Stats Bar (2026-12-24)

The authenticated dashboard loads owner-scoped job scores and discovery dates in pages and counts jobs with non-null research through a separate exact count. The average excludes missing scores. Jobs This Week includes the rolling seven days through the request time. Trends compare against older jobs using their latest saved scores, without historical score snapshots. No migration required.

36 tests passed and two live resume tests skipped. Dashboard tests use mocked Supabase transport. Live signed-in counts still need verification.

## Feature 16 - Recent Activity (2026-12-24)

The dashboard loads the five newest completed searches and five latest saved research timestamps for the signed-in owner, then displays the newest five across both sources. Use agent_runs.completed_at and jobs.company_research.researchedAt. A refresh replaces the prior research entry for that job. No migration needed.

Production build passed. 39 tests passed and two live resume tests skipped. Activity tests use mocked Supabase transport. Signed-in verification remains pending.

## Feature 17 - Analytics Charts (2026-12-24)

Recharts uses aggregated owner-scoped Supabase jobs without a PostHog personal key. Discovery and score distribution use 30 local calendar dates including today. Research uses each job's latest saved research timestamp over seven dates. Repeated searches do not create extra counts. Scores under 50 are excluded only from the distribution. Browser timezone sync defaults to UTC. Cache successful results by user, timezone, date, chart and five-minute window. Invalidate the owner's tag after saved discoveries or research.

Production build, targeted lint and 43 tests passed. Two live resume tests skipped. Edge rendered synthetic plots at 390px and 840px with no horizontal overflow. Query tests use mocked Supabase transport. Verify the complete dashboard with a signed-in account.

2026-12-25 - ProfileProgress changes heading and palette at 25%, 50%, 75% and 100%. The ring, icon, border and badge backgrounds share the status color.
2026-12-25 - Shared header shows Get Started for visitors and a photo or initial with Log out for authenticated users. Landing page content and the dashboard sign-out remain available.

2026-12-25 - The signed-out header reuses the hero Get Started link and arrow.
