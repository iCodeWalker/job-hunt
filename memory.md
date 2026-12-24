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
