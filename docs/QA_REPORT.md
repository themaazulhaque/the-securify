# QA Report

## Scope
- Static 2-page site: `index.html`, `services.html`
- Shared assets: `assets/css/styles.css`, `assets/js/main.js`, `assets/fonts/*`, `assets/images/*`
- Date: 2026-12-17

## Environment / Constraints
- Workspace: `C:\Users\maazu\OneDrive\Documents\projects\TheSecurify_norm` (no git repo)
- Python unavailable (`python`/`py` not found); Python-based UI/UX Pro Max search could not run.
- Playwright CLI not installed. Browser QA used global `agent-browser@0.45.1`.
- Local static server used: `http://127.0.0.1:8123/`
- Lighthouse not run in this environment. Core Web Vitals were collected with `agent-browser vitals`.

## Static Validation
- `node --check assets/js/main.js` — passed.
- Custom structural validation script — `ALL_CHECKS_PASSED`.
  - `index.html`: 40 IDs, 14 local asset refs, balanced HTML tags.
  - `services.html`: 40 IDs, 13 local asset refs, balanced HTML tags.
  - CSS brace check: `335/335`.
  - JSON-LD parsed and official email/phone/founder fields matched.
  - All local asset references and fragment links resolved.
- Local HTTP smoke checks — all returned `200`:
  - HTML pages, CSS, JS, four WOFF2 fonts, three Pexels photos, five SVG assets.

## Rendered Browser QA
### Final desktop — 1440x900
- Home:
  - URL: `http://127.0.0.1:8123/index.html`
  - `scrollWidth`: `1440`; horizontal overflow: `false`
  - Reveal/load pass: 21/21 reveals visible; all images complete.
  - FAQ test: `#faq-home-q1` opened (`aria-expanded=true`, answer not hidden).
  - axe-core: `violations: 0`; `passes: 46`; one incomplete color-contrast item for dark hero backgrounds.
  - Console/page errors: none.
- Services:
  - URL: `http://127.0.0.1:8123/services.html`
  - `scrollWidth`: `1440`; horizontal overflow: `false`
  - Reveal/load pass: 13/13 reveals visible; all images complete.
  - FAQ test: `#faq-q2` opened (`aria-expanded=true`, answer not hidden).
  - axe-core: `violations: 0`; `passes: 45`; one incomplete color-contrast item for dark hero backgrounds.
  - Console/page errors: none.

### Final mobile — 390x844
- Home:
  - `scrollWidth`: `390`; horizontal overflow: `false`
  - Reveal/load pass: 21/21 reveals visible; all images complete.
  - Menu test: button label changes `Open menu` → `Close menu`; `#site-nav.is-open` true; body scroll lock true.
  - axe-core: `violations: 0`; `passes: 46`.
  - Console/page errors: none.
- Services:
  - `scrollWidth`: `390`; horizontal overflow: `false`
  - Reveal/load pass: 13/13 reveals visible; all images complete.
  - axe-core: `violations: 0`; `passes: 45`.
  - Console/page errors: none.

## Core Web Vitals
Command: `agent-browser --session securify-540bdd57ed95 vitals <url> --json`
- `http://127.0.0.1:8123/index.html`
  - TTFB: `3.6 ms`
  - FCP: `176 ms`
  - LCP: `176 ms` (local `logo.svg`)
  - CLS: `0`
  - INP: not reported by command
- `http://127.0.0.1:8123/services.html`
  - TTFB: `1.6 ms`
  - FCP: `116 ms`
  - LCP: `116 ms` (local `logo.svg`)
  - CLS: `0`
  - INP: not reported by command

## Design Quality Checks
Command: `impeccable detect --json index.html services.html assets/css/styles.css assets/js/main.js`
- Detector **warnings:** `0`
- Detector **advisories retained as intentional pinned exceptions:**
  - Tiny numbered ledger labels `01`–`04` on the process section — accepted as the agreed Ledger structure.
  - Two-axis hero grid background — accepted as the agreed control-room/evidence texture.
- Fonts and imagery:
  - No Google Fonts runtime request; all typography is self-hosted WOFF2.
  - Functional label/body text is at least `0.72rem` (`11.52px`).
  - Light-ground teal text uses `#006B60` after contrast fixes.
  - Raster provenance scan: `SCAN: 3 rasters, 0 missing`.

## Interaction / Accessibility Checks
- Home and services FAQ accordions open one item at a time and close the previously opened item.
- Contact form invalid submit shows `Review the highlighted fields, then send the inquiry again.`
  - Required fields flagged: name, email, interest, message; company remains optional.
- Contact destinations preserved:
  - `tel:+919212629992`
  - `mailto:thesecurify@gmail.com`
  - LinkedIn: https://www.linkedin.com/in/nida-hasnain-015615a8/
- Mobile navigation, focus styles, skip link, reduced-motion reveal behavior, and contact dock labels are present.

## Final Screenshots
### Final home
- `.impeccable/review/final-home/screenshot-1797530589162.png` — desktop 1440x900
- `.impeccable/review/final-home/screenshot-1797530729075.png` — mobile 390x844

### Final services
- `.impeccable/review/final-services/screenshot-1797530620516.png` — desktop 1440x900
- `.impeccable/review/final-services/screenshot-1797530670360.png` — mobile 390x844

## Known Limitations / Manual Follow-up
- Lighthouse and real-device QA were not run; run before launch for final external performance/accessibility audit.
- Founder photo, client reviews, canonical domain/absolute OG URL, legal pages, and form backend remain honest documented gaps.
- INP was not reported by the local vitals command; interact with the shipped form/nav in DevTools or Lighthouse if an INP baseline is required.