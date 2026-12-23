# Progress Tracker

Update this file after every completed feature. Any AI agent reading this should immediately know what is done, what is in progress, and what is next.

---

## Current Status

**Phase:** 2 — Profile Page

**Last completed:** 06 Profile Save Logic. Profile data loads from Supabase. Partial saves, Cover Letter Tone, live completion, the first-completion event and independent private PDF uploads are implemented.

**Next:** 07 AI Profile Extraction from Resume. Verify upload, replacement and viewing with a disposable signed-in account before using real resumes. Live PostHog ingestion remains unverified.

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
- [ ] 07 AI Profile Extraction from Resume
- [ ] 08 Resume PDF Generation from Profile

### Phase 3 — Find Jobs Page

- [ ] 09 Find Jobs Page — Full UI
- [ ] 10 Adzuna Job Discovery
- [ ] 11 Filter + Sort + Pagination

### Phase 4 — Job Details Page

- [ ] 12 Job Details Page — Full UI
- [ ] 13 Company Research Agent

### Phase 5 — Dashboard

- [ ] 14 Dashboard Page — Full UI
- [ ] 15 Stats Bar — Real Data
- [ ] 16 Recent Activity — Real Data
- [ ] 17 Analytics Charts — PostHog Data

---

## Decisions Made During Build

2026-12-23 — Feature 06 saves only on Save Profile. PDFs upload immediately and replace the owner's active file. Cover Letter Tone defaults to Formal. LinkedIn connection and resume generation remain previews. Migration 20261223121408 added the first-completion timestamp and 5 MB bucket limit. Supabase rollback tests passed for access isolation and completion history. The application checks used simulated SDK responses for successful saves and PDF transfers.

2026-12-23 — Google and GitHub OAuth are complete. Migration 20261223112643 backfilled two profiles. Search results share jobs by owner and provider ID, with append-only scores in agent_run_jobs. Recalculate stale scores on demand or rediscovery. Account deletion requires separate Storage cleanup.

2026-12-22 — Preserved the approved landing-page.png wording, including references to features outside the roadmap. Used all five public PNG assets and CSS for the decorative backgrounds.

---

## Notes

The login page uses a rounded split card with a pastel introduction and matching outlined provider buttons. Verified both buttons and no horizontal overflow at 320, 390, 1280 and 1686 px.

The root layout renders one shared Navbar across all pages. Visitors see Get Started linking to /login. Signed-in users see Open dashboard linking to /dashboard. Session checks run after await io() inside Suspense. The temporary dashboard supports sign-out until feature 14. Successful sign-ins and signed-in visits to /login go to /profile. Profile uses the reference design. Sign out from Dashboard. Find Jobs remains a future page. Footer legal links use /privacy-policy and /terms.
