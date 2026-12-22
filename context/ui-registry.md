# UI Registry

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

Homepage components inherit `bg-surface text-text-slate` from `app/page.tsx`. Navigation hover and link focus use the accent tokens in `app/globals.css`. The dashboard shadow is part of the image.

### Navbar

File: components/layout/Navbar.tsx
Last updated: 2026-12-22

| Property | Class |
| --- | --- |
| Background | bg-surface |
| Border | border-b border-border-light |
| Border radius | rounded-[6px] |
| Text | text-text-slate, text-sm font-medium text-surface |
| Spacing | gap-6 py-4 |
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
Last updated: 2026-12-22

| Property | Class |
| --- | --- |
| Background | bg-linear-to-b from-text-darker to-text-slate, bg-surface-secondary/70 |
| Border | border border-border-muted |
| Border radius | rounded-[6px] |
| Text | text-base font-medium text-surface, text-text-black |
| Spacing | gap-4 px-6 py-2.5 |
| Hover state | hover:brightness-125, hover:bg-surface |
| Accent usage | Dark primary for marketing only |
| Shadow | none |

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
