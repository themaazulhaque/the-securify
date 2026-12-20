# Implementation Plan (Completed)

## Pages (exactly 2)
1. `index.html` — Home
   - Fixed dark header/nav + skip link
   - Hero: “Trust is built into every dependency.” / positioning / CTAs / inline SVG dependency map
   - Challenge section with engineering photo and honest caption
   - Services overview linking to full services
   - Process, deliverables, founder, proof, FAQ preview, contact
2. `services.html` — Services
   - Header/nav + skip link
   - Services hero/intro
   - Open Source License Compliance full service detail
   - SBOM Management full service detail
   - Engagement model/who it serves, deliverables, about, full FAQ, contact

## Shared Assets
- `assets/css/styles.css` — tokens, reset, layout, components, responsive, reduced-motion, print styles.
- `assets/js/main.js` — mobile nav, FAQ accordion, reveal-on-scroll, contact validation with honest `mailto:` fallback.
- `assets/favicon.svg` and `assets/images/logo.svg` — supplied brand assets copied and used across both pages.
- `assets/fonts/*` — self-hosted Sora, Manrope, IBM Plex Mono WOFF2.
- `assets/images/*` — original SVGs, OG cover, founder placeholder, consultation visual, and three local Pexels photos with embedded provenance.

## Official Contact Integration
- Founder: **Nida Hasnain — Founder, The Securify**
- Phone: **+91 92126 29992** → `tel:+919212629992`
- Email: **thesecurify@gmail.com** → `mailto:thesecurify@gmail.com`
- LinkedIn: https://www.linkedin.com/in/nida-hasnain-015615a8/ — new tab with `rel="noopener noreferrer"`
- Organization/Person JSON-LD verified against official details.
- Contact form is honest: validates required fields and opens the user’s email client; no data is stored.

## Content Rules Preserved
- Service meanings and outcomes preserved exactly for Open Source License Compliance and SBOM Management.
- No fabricated stats, certifications, client logos, partnerships, testimonials, founder credentials, reviews, or address.
- Founder photograph and client reviews remain documented honest gaps.
- Sample diagrams and artifact metadata are labeled illustrative.

## SEO / Technical
- Unique title/meta description per page.
- Canonical/OG/Twitter meta present; absolute canonical/OG domain remains a documented production gap.
- Semantic landmarks, one H1/page, logical heading order.
- Favicon, skip link, accessible names, keyboard focus, reduced motion, print styles.
- Local self-hosted fonts and images; no remote fonts/images/scripts.
- Lazy-loaded content images with explicit dimensions.

## QA Completed
- Structural HTML/asset validation passed.
- Browser QA passed at 1440x900 and 390x844 for overflow, images, reveals, FAQ, mobile menu, form errors, and console/page errors.
- Accessibility audit: zero axe-core violations on both pages.
- Detector warnings reduced to zero; advisory ledger/grid items documented as intentional.
- Core Web Vitals captured in `docs/QA_REPORT.md`.
- Final screenshots stored under `.impeccable/review/final-home/` and `.impeccable/review/final-services/`.