# Memory — JobHunt profile

Last updated: 2026-12-24

## Current state

Features 01–07 are complete. The project owner confirmed Feature 06 Profile Save Logic and Feature 07 AI Profile Extraction from Resume on December 24.

- The signed-in profile loads saved data. Save Profile persists edits. Cover Letter Tone defaults to Formal.
- Private PDF uploads and replacements happen immediately. Extraction runs on request and updates the draft for review. Undo restores the previous draft. Save Profile commits the changes.
- LinkedIn connection and PDF generation remain previews. The temporary dashboard supports sign-out.

## Next session starts with

After the required project reading, begin Feature 08 Resume PDF Generation from Profile in context/build-plan.md. Start with POST /api/resume/generate using the signed-in user's saved profile.

## Verification and open questions

The December 23 live extraction test hit an API credit limit. See context/progress-tracker.md for the test history. Live PostHog ingestion and final legal link destinations remain unconfirmed.
