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

### ProfileCard

File: app/profile/page.tsx
Last updated: 2026-12-23

| Property | Class |
| --- | --- |
| Background | bg-surface |
| Border | border border-border |
| Shadow | shadow-sm |
| Border radius | rounded-xl |
| Heading | text-lg font-semibold tracking-tight |
| Body | mt-2 text-sm leading-6 text-text-dark |
| Spacing | p-6, mt-6 (form) |
| Sign out | rounded-md border border-border-muted px-4 py-2.5 text-sm font-medium |
| Hover state | hover:bg-surface-secondary |
| Focus state | focus-visible:outline-accent |

**Pattern notes**

Temporary profile card until feature 05. Use the shared Navbar with Profile active.

### Dashboard account panel

File: app/dashboard/page.tsx
Last updated: 2026-12-23

| Property | Class |
| --- | --- |
| Background | bg-surface |
| Border | border border-border |
| Shadow | shadow-sm |
| Border radius | rounded-2xl |
| Heading | text-2xl font-semibold |
| Body | mt-3 break-words text-sm |
| Spacing | p-8 text-center |
| Sign out | mt-6 rounded-lg bg-text-slate px-5 py-3 text-sm font-medium text-surface |
| Hover state | none |
| Accent usage | landing-glow on page |

**Pattern notes**

Temporary account view until feature 14. Its filled sign-out button differs from the outlined Profile action.

### Homepage

Homepage components inherit `bg-surface text-text-slate` from `app/page.tsx`. Navigation hover and link focus use the accent tokens in `app/globals.css`. The dashboard shadow is part of the image.

### Navbar

File: components/layout/Navbar.tsx
Last updated: 2026-12-23

Show Start for free for visitors and Open dashboard for signed-in users. Use a neutral placeholder while checking the session. The current Profile link uses aria-current="page" and text-accent-dark.

| Property | Class |
| --- | --- |
| Background | bg-surface |
| Border | border-b border-border-light |
| Border radius | rounded-[6px] |
| Text | text-text-slate, text-sm font-medium text-surface |
| Spacing | gap-y-4 py-4, gap-6 (links), px-3 py-2.5 (action) |
| Active link | aria-[current=page]:font-medium aria-[current=page]:text-accent-dark |
| Loading | rounded-[6px] bg-surface-tertiary |
| Hover state | hover:bg-text-black |
| Accent usage | bg-text-slate |
| Shadow | none |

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

Hero and the closing invitation share this component. Show Get Started for visitors and Open dashboard for signed-in users. Match the Navbar placeholder while the session loads.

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
