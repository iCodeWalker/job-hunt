# Memory — JobPilot foundation

Last updated: 2026-12-23

## What was built

Phase 1 features 01–03 are complete. The homepage, Supabase Google and GitHub OAuth, and PostHog tracking for navigation, CTAs and authentication are implemented.

## Decisions made

The user approved keeping the reference copy verbatim. Mentions of job-link imports and tailoring do not expand the product scope.

## Problems solved

Edge clipped narrow screenshots when using window size alone. Device emulation verified the actual viewport widths. Adjusted mobile headline wrapping.

## Current state

Lint and production build passed. Verified all images loaded and no horizontal overflow at 320, 390, 768 and 1448 px. These checks covered the homepage.

The project owner confirmed authentication is complete. Successful login leads to /profile. Signed-in homepage CTAs open /dashboard. Both pages are temporary and support sign-out. Live PostHog ingestion remains unverified.

## Next session starts with

Begin feature 04 Database Schema after the required project reading. Follow context/architecture.md and context/build-plan.md to create profiles, agent_runs, jobs and agent_logs, configure private resume storage and verify cross-user access is denied.

## Open questions

Confirm destinations for Privacy Policy and Terms & Condition before launch. Their current paths are placeholders.


---

# JobPilot session update - 2026-12-23

This entry supersedes the earlier next step. Features 04 and 05 are complete.

## What was built

- The progress tracker confirms Feature 04 deployed the five-table schema, signup trigger and private resumes bucket. Generated types are integrated and SQL isolation checks passed.
- Feature 05 replaced the temporary profile card with the authenticated mock form in app/profile/page.tsx and components/profile/. It includes live completion feedback, editable tags, up to three roles, PDF selection and all five form sections.
- Connected Accounts sits between progress and Resume. Its LinkedIn toggle is local preview state.
- app/layout.tsx renders components/layout/Navbar.tsx once for every page. The registry documents the shared navbar and seven profile components.

## Decisions and current state

- Keep the shared text-only navigation with centered links and no active underline. The homepage actions stay in the page content. Sign out from Dashboard.
- The approved scope was interactive mock UI only. Edits reset on reload. Save and Generate show notices. No PDF transfer, AI extraction, generation or real LinkedIn connection was implemented. Cover Letter Tone was omitted to match the reference.
- Mobile overflow was fixed with explicit single-column grids. Profile preview checks passed at 320, 390, 768 and 1470 px. The production build passed after the header change. Lint and TypeScript passed after adding Connected Accounts. That card has not been browser-tested.

## Next session starts with

After the required project reading, start Feature 06 Profile Save Logic. Load the signed-in user's seeded profile instead of the sample data. Wire saves through actions/profile.ts, derive completion from saved fields, and verify private PDF upload, replacement and signed downloads with authenticated accounts. Confirm cross-user access is denied. Leave extraction and generation to Features 07 and 08.

## Open questions

Confirm whether Cover Letter Tone belongs in the persisted form. Live PostHog ingestion and final legal link destinations remain unverified.
