# UI Registry

Feature 04 added database types and private storage. No UI components changed.

Living document. Updated after every component is built. Read this before building any new component — match existing patterns exactly before inventing new ones.

---

## How to Use

Before building any component:

1. Check if a similar component already exists here
2. If yes — match its exact classes
3. If no — build it following ui-rules.md and ui-tokens.md, then add it here

After building any component — update this file with the component name, file path, and exact classes used.

---

## Components

### Login page

Google and GitHub sign-in both lead to /profile. Signed-in visitors to /login go directly to /profile.

File: app/(auth)/login/page.tsx
Last updated: 2026-12-23

| Property | Class |
| --- | --- |
| Background | bg-surface |
| Border | border border-border |
| Shadow | shadow-sm |
| Border radius | rounded-[24px] |
| Headline | text-balance text-[clamp(2rem,5.2vw,4.25rem)] leading-[1.02] font-semibold tracking-[-0.055em] text-text-black |
| Body | text-sm leading-relaxed text-text-dark |
| Spacing | px-6 py-8 (intro), px-6 py-10 (form) |
| Badge | gap-2 rounded-full border border-border bg-surface/80 px-3 py-1 text-xs font-medium |
| Hover state | hover:text-accent-dark |
| Accent usage | landing-glow opacity-50, text-accent-dark |

**Pattern notes**

Keep the glow behind the introduction. Use the linked JobPilot logo in the sign-in panel.

### LoginButtons

File: components/auth/LoginButtons.tsx
Last updated: 2026-12-23

| Property | Class |
| --- | --- |
| Background | bg-surface |
| Border | border border-border-muted |
| Border radius | rounded-md |
| Text | text-sm font-medium |
| Alert | text-sm text-text-dark |
| Spacing | mt-8 gap-3, px-3 gap-3 |
| Hover state | hover:border-accent hover:bg-accent-muted |
| Focus state | focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent |
| Disabled | disabled:cursor-wait disabled:opacity-60 |
| Shadow | none |

**Pattern notes**

Give both providers equal emphasis. Disable both during sign-in and show one alert below them.

### ProfileForm

Features 06 and 07 are complete. Save Profile persists the draft. Resume extraction updates the draft for review and supports Undo. Generation uses saved data after explicit approval of unsaved edits.

File: components/profile/ProfileForm.tsx
Last updated: 2026-12-23

| Property | Class |
| --- | --- |
| Card | bg-surface border border-border rounded-xl p-5 shadow-sm |
| Title | text-xl font-bold |
| Section heading | text-base font-semibold |
| Description | mt-1 text-sm text-text-secondary |
| Sections | gap-5 border-b border-border py-8 |
| Save | mt-8 rounded-lg bg-accent py-3.5 font-bold text-accent-foreground shadow-sm hover:bg-accent-dark |
| Extraction review | rounded-xl border border-accent bg-accent-muted p-5 gap-3 |
| Undo extraction | font-semibold text-accent-dark hover:underline |

**Pattern notes**

Place the Resume card directly below ProfileProgress. Save Profile disables the form while pending. Show text-success-dark for confirmation and text-error for errors. Keep failed edits on screen. Cover Letter Tone belongs in Job Preferences and defaults to Formal.

### ProfileProgress

File: components/profile/ProfileProgress.tsx
Last updated: 2026-12-25

| Property | Class |
| --- | --- |
| Card | bg-surface rounded-xl border p-5 gap-5 shadow-sm |
| Progress | border-current/20 with text-error below 25%, text-warning from 25%, text-info-medium from 50%, text-success from 75%, text-success-dark at 100% |
| Heading | text-xl font-bold text-text-primary |
| Description | mt-2 leading-relaxed text-text-dark |
| Badge | rounded-sm bg-current/10 with text-text-primary label, px-2 py-1 text-xs font-semibold tracking-wider uppercase |
| Percentage | text-xl font-extrabold text-text-primary |

**Pattern notes**

Use the status color for the ring and icon. Hide the missing-field badges at full completion. Show progress from the loaded profile, then preview changes as the user edits.

### ResumeUpload

File: components/profile/ResumeUpload.tsx
Last updated: 2026-12-23

| Property | Class |
| --- | --- |
| Card | bg-surface border border-border rounded-xl p-5 shadow-sm |
| Heading | text-lg font-semibold |
| Description | mt-1 text-text-secondary |
| Drop area | mt-6 rounded-xl border-2 border-dashed border-border bg-surface-secondary px-3 py-8 |
| Hover and focus | hover:border-accent focus-visible:outline-accent |
| Dragging | border-accent bg-accent-muted |
| Icon | rounded-full border border-border bg-surface text-accent shadow-sm |
| Select | rounded-lg border border-border bg-surface px-5 py-2.5 font-semibold text-text-dark shadow-sm |
| Generate | rounded-lg bg-accent px-5 py-2.5 font-bold text-accent-foreground shadow-sm hover:bg-accent-dark |

**Pattern notes**

Keep selection neutral and generation accented. The whole drop area opens the file picker. Upload immediately, announce progress and switch to Replace Resume after success. Show View Original Resume in font-semibold text-accent-dark hover:underline. The generated document has independent controls.

Show Extract from Resume only after upload. Use rounded-lg bg-accent px-5 py-2.5 font-bold text-accent-foreground shadow-sm hover:bg-accent-dark disabled:opacity-60. Put the OpenAI disclosure above it in text-text-secondary. Lock extraction and replacement during review until Save or Undo.

### GeneratedResume

File: components/profile/GeneratedResume.tsx
Last updated: 2026-12-24

| Property | Class |
| --- | --- |
| Container | grid grid-cols-1 gap-3 border-t border-border pt-5 mt-6 |
| Title | text-base font-semibold |
| Explanation | text-text-secondary |
| Primary action | rounded-lg bg-accent px-5 py-2.5 font-bold text-accent-foreground shadow-sm hover:bg-accent-dark disabled:opacity-60 |
| Links | font-semibold text-accent-dark hover:underline |

Keep inside ResumeUpload. Stack on narrow screens and align horizontally from sm. Reveal view and download links after saving. Announce errors with role=alert.

### ResumeDialog

File: components/profile/ResumeDialog.tsx
Last updated: 2026-12-24

| Property | Class |
| --- | --- |
| Container | m-auto max-h-[94dvh] w-[94vw] rounded-xl border border-border bg-surface p-4 sm:p-6 shadow-lg |
| Heading | text-lg font-semibold |
| Backdrop | backdrop:bg-text-primary/50 |
| Secondary action | rounded-lg border border-border px-4 py-2.5 font-semibold text-text-dark hover:bg-surface-muted |

Use native showModal with max-w-md for save confirmation and max-w-3xl for PDF review. Wrap actions, keep a separate open link and preserve the preview on retryable failures.

### ResumeDocument

File: components/pdf/ResumeDocument.tsx
Last updated: 2026-12-24

Server-only A4 document. Local Inter in regular and bold, navy headings, slate body, 44pt side margins, 10.5pt body, 24pt name. Prefer one page, count pages during rendering and reject overflow above two.

### ProfileField

File: components/profile/ProfileField.tsx
Last updated: 2026-12-23

| Property | Class |
| --- | --- |
| Label | gap-1.5 text-xs font-bold uppercase text-text-dark/90 |
| Control | rounded-md border border-border px-4 py-2.5 text-sm font-normal normal-case outline-accent |
| Standard | bg-surface shadow-sm text-text-primary |
| Muted | bg-surface-secondary |
| Read-only | text-text-secondary |
| Placeholder | placeholder:text-text-primary/50 |

**Pattern notes**

Muted fields may still be editable. Use readOnly for the account email.

Mark extracted values beside the label with an Updated badge using rounded bg-accent-muted px-1.5 text-accent-dark normal-case.

### TagInput

File: components/profile/TagInput.tsx
Last updated: 2026-12-23

| Property | Class |
| --- | --- |
| Label | mb-1.5 text-xs font-bold text-text-dark/90 uppercase |
| Input | rounded-md border border-border px-4 py-2.5 shadow-sm outline-accent placeholder:text-text-primary/50 |
| Add | rounded-md bg-surface-tertiary px-4 font-semibold text-text-dark hover:bg-border |
| Tags | mt-3.5 gap-2 |
| Chip | gap-1 rounded-md border border-border bg-background px-3 py-1.5 font-semibold wrap-anywhere |
| Remove | text-text-primary/50 hover:text-error |

**Pattern notes**

Use for skills and industries. Add, Enter and comma commit tags.

Use border-accent bg-accent-muted and an accessible Added label for newly extracted tags during review.

### WorkExperience

File: components/profile/WorkExperience.tsx
Last updated: 2026-12-23

| Property | Class |
| --- | --- |
| Section | space-y-6 border-b border-border py-8 |
| Heading | text-base font-semibold |
| Role | gap-4 rounded-lg border border-border bg-surface-secondary p-4 |
| Control | rounded-md border border-border bg-surface px-4 py-2 text-sm shadow-sm outline-accent |
| Disabled | disabled:bg-background disabled:text-text-muted disabled:shadow-none |
| Add | font-bold text-accent hover:text-accent-dark |
| Remove | font-semibold text-error |

**Pattern notes**

Use ProfileField label styling. Disable the end month for current roles. Hide Add role at three entries. Allow removal of the final role and show an empty state for first-time job seekers.

Use border-accent on extracted role cards and text-xs font-bold text-accent-dark for the Updated role label.

---

### Dashboard overview

Files: app/dashboard/page.tsx and components/dashboard/{DashboardOverview,StatsCard,RecentActivity,AnalyticsCharts}.tsx
Last updated: 2026-12-24

| Property | Class |
| --- | --- |
| Background | bg-surface |
| Border | border border-border |
| Shadow | shadow-sm |
| Border radius | rounded-2xl |
| Heading | text-base font-semibold |
| Stat label | text-sm font-medium text-text-secondary |
| Stat value | text-3xl font-semibold |
| Trend | rounded-sm bg-success-lightest px-2 py-0.5 text-xs font-medium text-success-darker |
| Captions and axes | text-xs text-text-muted |
| Activity entries | border-l-2 border-border pl-6 text-sm font-medium |
| Section spacing | space-y-6 gap-6 |
| Plot grid | border-t border-dashed border-border |
| Sign out | text-sm font-medium text-text-secondary hover:text-accent-dark |

**Pattern notes**

Follow dashboard.png for the four metrics, five activity entries and three charts. Use bg-info for research, bg-success for scores and a 3px text-accent curve fading from 20% opacity for jobs. Keep the shared Navbar. Show the profile reminder only for incomplete profiles. Keep sign-out below the charts.

Feature 15 uses live counts and averages. Show an em dash for an unavailable average. Hide comparisons without a baseline. Show job growth as a percentage and match changes in percentage points. Positive badges use the success style above. Flat or negative badges use bg-surface-muted text-text-secondary. Replace failed statistics with an inline alert and retry link.

Feature 16 shows up to five Recent Activity entries, newest first. Use bg-info ring-info-light for completed searches and bg-success-alt ring-success-light for company research. Wrap long labels with wrap-anywhere. Show relative timestamps in text-xs text-text-muted. Keep available rows visible alongside an inline retry link when a query fails. Show the empty state only after both queries succeed.

Feature 17 uses ChartCard for the shared rounded-2xl border border-border bg-surface p-4 shadow-sm shell. Use text-base font-semibold for titles. ChartSkeleton uses rounded-lg bg-surface-muted motion-safe:animate-pulse. Empty and error copy use text-center text-sm text-text-secondary. Retry uses font-medium text-accent-dark hover:underline. AnalyticsCharts renders a responsive Recharts plot with dashed grid lines, 12px muted ticks and a surface tooltip with the full date or score range.

### Homepage

Homepage components inherit `bg-surface text-text-slate` from `app/page.tsx`. Navigation hover and link focus use the accent tokens in `app/globals.css`. The dashboard shadow is part of the image.

### JobHunt branding

Use the transparent Flight wordmark from `public/logo.png` in the navbar, footer and sign-in card. Set the alternative text to JobHunt. The browser icon in `app/favicon.ico` uses the bird alone. Import the logo and branded screenshots statically so their asset URLs change with their content.

### Navbar

File: components/layout/Navbar.tsx
Last updated: 2026-12-23

| Property | Class |
| --- | --- |
| Background | landing bg-surface |
| Border | border-b border-border-light |
| Radius and shadow | none |
| Text | text-text-black text-sm font-medium |
| Spacing | gap-y-2 py-3 |
| Links | gap-6 py-2 whitespace-nowrap |
| Hover | text-accent-dark |
| Keyboard focus | outline-accent |

**Pattern notes**

Render once in app/layout.tsx. The current section uses aria-current="page", accent-dark text and a rounded 3px accent underline. Keep the account control aligned right. Below md, center the navigation on a second row.

### Hero

File: components/homepage/Hero.tsx
Last updated: 2026-12-22

| Property | Class |
| --- | --- |
| Background | landing-glow, bg-preview |
| Border | border-y border-border-light |
| Border radius | none |
| Text | font-bold tracking-[-0.05em] text-text-black, text-text-secondary |
| Spacing | gap-5 px-4 py-12 |
| Hover state | none |
| Accent usage | Shared glow with closing invitation |
| Shadow | none |

### CallToAction

File: components/homepage/CallToAction.tsx
Last updated: 2026-12-23

| Property | Class |
| --- | --- |
| Background | bg-linear-to-b from-text-darker to-text-slate, bg-surface-secondary/70 |
| Border | border border-border-muted |
| Border radius | rounded-[6px] |
| Text | text-base font-medium text-surface, text-text-black |
| Spacing | gap-4, px-6 py-2.5 (primary), px-6 py-[9px] (secondary) |
| Loading | rounded-[6px] bg-surface-tertiary |
| Hover state | hover:brightness-125, hover:bg-surface |
| Accent usage | Dark primary for marketing only |
| Shadow | none |

**Pattern notes**

Hero and the closing invitation share this component. Show Get Started for visitors and Open dashboard for signed-in users. Reserve the button space while the session loads.

### FeaturePanel

File: components/homepage/FeaturePanel.tsx
Last updated: 2026-12-22

| Property | Class |
| --- | --- |
| Background | bg-surface, bg-background |
| Border | border-y border-border-light |
| Border radius | none |
| Text | text-xl font-semibold tracking-tight, text-text-secondary |
| Spacing | gap-3 pl-[23px] pr-5 py-3 |
| Hover state | none |
| Accent usage | border-accent, border-success-dark |
| Shadow | none |

### Testimonial

File: components/homepage/Testimonial.tsx
Last updated: 2026-12-22

| Property | Class |
| --- | --- |
| Background | bg-surface |
| Border | border-b border-border-light |
| Border radius | none |
| Text | text-xl leading-[1.47] font-medium, text-sm text-text-secondary |
| Spacing | gap-5 px-5 py-14 |
| Hover state | none |
| Accent usage | text-accent-dark uppercase tracking-wider |
| Shadow | none |

### Footer

File: components/layout/Footer.tsx
Last updated: 2026-12-22

| Property | Class |
| --- | --- |
| Background | bg-surface |
| Border | border-t border-border-light |
| Border radius | none |
| Text | text-sm text-text-slate |
| Spacing | gap-6 px-4 py-12 |
| Hover state | Navigation links use the landing hover rule |
| Accent usage | text-accent-dark |
| Shadow | none |

### TrackedLink

File: components/analytics/TrackedLink.tsx
Last updated: 2026-12-23

Preserve the parent link classes, children and aria-current. Tracking adds no styling or wrapper elements. Used by Navbar, Footer and CallToAction.

## Feature 09 - Find Jobs

- /find-jobs uses the existing shared Navbar without route-specific styling.
- SearchControls and JobsTable use rounded-xl border border-border bg-surface shadow-sm in a centered 1332px grid with gap-6. JobFilters uses rounded-lg and wraps below md.
- Search confirmation uses bg-success-lightest border-success-light text-success-dark. JobsIcon supplies decorative inline SVGs.
- JobsTable keeps five columns from find-jobs.png with horizontal scrolling on narrow screens. MatchScore uses bg-success-alt at 90+, bg-info-medium at 80+ and bg-warning below 80.
- JobsPagination uses rounded-md controls with bg-accent-muted and text-accent for the current page. Connected in Feature 11.

## Feature 10 - Live discovery

SearchControls submits a job title and optional location, locks inputs during discovery and shows an inline spinner with a polite status message. Warnings use neutral surface tokens. Results stay visible during searches. JobsTable displays saved jobs by latest score time, original discovery dates, regional salaries, external role links and Jobs by Adzuna attribution. Feature 11 supersedes the initial ordering and disabled controls.

## Feature 11 - Saved job controls

JobFilters uses the existing dropdowns for All Matches, High Match (70+), Low Match (under 70), Match Score, Newest and Oldest. Company or role search waits 300 ms or submits on Enter. Changes return to page one. JobsTable distinguishes empty searches from an empty library. JobsPagination shows the filtered range and total, with Previous, numbered links and Next when multiple pages exist. The active page uses aria-current.

## Feature 12 - Job details

- JobInfo keeps the shared Navbar. Use max-w-[844px] with sm:px-6 for a 796px content column, gap-6 between sections and gap-4 inside JobMatch.
- Major cards use rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-6. Facts use four equal columns at md and two below it, with rounded-lg icon tiles.
- Match labels use text-xs font-semibold tracking-wide text-text-secondary uppercase. Skills use rounded-full px-3 py-1 with bg-success-lightest text-success-dark or bg-accent-muted text-accent for gaps, following job-details.png.
- CompanyResearch follows the research card entry below. The full-width application link uses rounded-lg bg-accent py-3 text-accent-foreground.

## Feature 13 - Company research

### CompanyResearch

File: components/job-details/CompanyResearch.tsx
Last updated: 2026-12-24

| Property | Class |
| --- | --- |
| Card | rounded-xl border border-border bg-surface shadow-sm |
| Header | gap-3 border-b border-border p-4 |
| Title | gap-2.5 text-base font-semibold |
| Title icon | rounded-lg bg-accent-muted text-accent |
| Research date | mt-1 text-xs font-normal text-text-secondary |
| Primary action | gap-2 rounded-lg bg-accent px-4 py-2 text-accent-foreground |
| Action states | enabled:cursor-pointer enabled:hover:bg-accent-dark disabled:opacity-60 |
| Content | space-y-4 p-4 |
| Empty state | py-6 text-center |
| Empty state icon | mb-3 rounded-xl bg-surface-secondary text-text-muted |
| Loading message | text-center text-sm font-normal wrap-anywhere text-text-secondary |
| Error | text-sm text-error |
| Limited research notice | rounded-lg bg-surface-muted p-3 |
| Replacement preview | space-y-3 rounded-lg bg-surface-muted p-4 text-sm |
| Briefing | space-y-5 text-sm leading-6 font-normal wrap-anywhere text-text-dark |
| Section heading | mb-1 font-semibold text-text-primary |
| Bullet lists | list-disc space-y-1 pl-5 |
| Your Edge | rounded-lg bg-accent-muted p-4 |
| Technology tags | rounded-full bg-accent-muted px-3 py-1 text-xs text-accent-dark |
| Sources | border-t border-border pt-3 text-xs text-text-secondary |
| Source links | mt-1 text-accent-dark underline |

Keep the saved briefing visible during refresh. Use inline status, a motion-safe spinner and a retry action on failure. Show a collapsible preview before replacing full research with limited research. Wrap long links and avoid horizontal scrolling.

### HeaderAccount and AccountMenu

Files in components/layout, updated 2026-12-25.

| Property | Class |
| --- | --- |
| Get Started | Shared CallToAction primary link with hero gradient and arrow. Header omits the secondary link. |
| Avatar | size-10 rounded-full bg-accent-light text-accent-dark ring-1 ring-border-light |
| Dropdown | absolute right-0 top-full z-50 mt-2 w-36 rounded-xl border border-border-light bg-surface p-1 shadow-sm |

Use the provider photo with object-cover or an initial. The account disclosure contains Log out and closes on Escape or outside click.
