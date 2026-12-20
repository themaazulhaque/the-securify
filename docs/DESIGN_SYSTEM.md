# Design System (Engineering Summary)

## Direction
Evidence Infrastructure / Trust Ledger — calm control-room evidence styling for open-source license compliance and SBOM advisory work.

## Source of truth
- Machine-readable normative tokens/sections: `DESIGN.md`
- Sidecar extensions and panel snippets: `.impeccable/design.json`
- Implementation defines tokens used below: `assets/css/styles.css`

## Tokens

### Color
- `--navy`: `#08121F` — dark ground/primary surface.
- `--navy-raised`: `#0A1828` — raised dark form/card surface.
- `--blue`: `#142C42` — secondary dark surface.
- `--blue-raised`: `#1B3A55` — dark borders/controls.
- `--ice`: `#F2F5F7` — light section ground.
- `--white`: `#FFFFFF` — light section ground.
- `--ink`: `#101D2B` — body text.
- `--muted`: `#536575` — secondary body text.
- `--line`: `#D7E0E6` — hairline.
- `--teal`: `#00B5A0` — action/signal background.
- `--teal-ink`: `#006B60` — accessible text accent on white/ice.
- `--jade`: `#7FE0D2` — dark-ground accent and success text.
- `--on-dark-muted`: `#AFC2CE` — secondary text on navy.
- `--on-dark-soft`: `#8FA7B8` — tertiary text on navy.
- `--danger`: `#FF8A7A`, `--danger-bg`: `#2A1620` — validation error only.

### Typography
- Display: `'Sora', Arial, sans-serif`; `font-weight: 600`; h1 `clamp(2.55rem,6.2vw,6.2rem)`, h2 `clamp(2.15rem,4.2vw,4.15rem)`, h3 `clamp(1.25rem,1.8vw,1.8rem)`.
- Body: `'Manrope', system-ui, -apple-system, 'Segoe UI', sans-serif`; `clamp(1rem,.96rem + .22vw,1.125rem)`; line-height `1.7`.
- Mono/labels: `'IBM Plex Mono', Consolas, monospace`; functional labels `0.72rem`; tracking `0.12em`.
- All fonts are self-hosted in `assets/fonts/`; no Google Fonts or remote font CSS.

### Layout
- `--gutter`: `clamp(1rem,3.6vw,2.5rem)`.
- `--container`: `min(1240px, 100%)`; full-bleed sections carry their own gutter.
- `--section` padding: `clamp(4.25rem,7.5vw,7.5rem)` desktop, `3.5rem` under 720px.
- `--header-h`: `76px` desktop, `68px` mobile.
- Breakpoints: `980px`, `820px`, `720px`, `420px`, `360px`.
- Scroll offset: `scroll-padding-top` and section `scroll-margin-top` use header height + `18px`.

### Shape / Border / Depth
- Radius: `2px` for buttons, inputs, panels, and dock controls.
- Borders: `1px` hairline rules; dark surfaces use translucent jade borders.
- Shadows are restrained: dark hero visual `0 26px 60px rgba(0,0,0,.32)`, founder card `0 22px 50px rgba(8,18,31,.14)`, fixed dock `0 10px 26px rgba(0,0,0,.32)`.

## Components
- Header/nav: fixed dark header, supplied logo badge, mono labels, teal underline reveal, mobile 44px toggle with expanded/label state updates.
- Buttons: primary teal with navy label; outline jade on dark; uppercase mono labels; min-height 52px desktop and 40px small.
- Ledger rows: risk, process, artifact, stakeholder, detail; mono `--teal-ink` IDs/content and ruled separators.
- Dossier/service cards: two-column dossier grid, local image plates, honest captions.
- Evidence visuals: inline SVG dependency map, SBOM map, service topology, and original consultation graphic; sample data is labeled illustrative.
- FAQ accordion: native button + controlled region, one open at a time, `aria-expanded`, `aria-controls`, reduced-motion-safe.
- Form: labeled controls, required-markers, inline validation, dark surface, honest `mailto:` fallback, status message; required = name, email, interest, message; optional = company.
- Contact dock: fixed direct call, email, LinkedIn, and contact actions with accessible names.
- Founder profile: branded placeholder, official founder identity, personal LinkedIn in a new tab with `rel="noopener noreferrer"`.
- Footer: supplied logo, official contact channels, footer nav, copyright, no tracking note.

## Motion
- `--transition`: `200ms cubic-bezier(.2,.7,.2,1)` for hover/focus/border/background.
- FAQ open transition: `260ms` grid-template-rows.
- Reveal: `opacity` + `translateY`, `650ms`, disabled under `prefers-reduced-motion: reduce`.
- `transition: all` and heavy animation are not used.

## Accessibility
- WCAG 2.2 AA target; axe-core on shipped pages reports zero violations and one manual-review color-contrast item for dark hero backgrounds.
- `#006B60` is used for light-ground teal text after contrast correction.
- Skip link, landmarks, one H1/page, visible focus, reduced-motion, and `aria-current` are implemented.
- All functional text is at least `0.72rem` / `11.52px`; long captions use normal case and zero tracking.

## Imagery / Provenance
- Three local Pexels photos are embedded with exact source URL and Pexels License provenance:
  - `assets/images/engineering-review.jpg`
  - `assets/images/governance-dialogue.jpg`
  - `assets/images/product-team.jpg`
- All SVG assets are original and shipped locally:
  - `assets/images/sbom-layers.svg`
  - `assets/images/services-topology.svg`
  - `assets/images/founder-placeholder.svg`
  - `assets/images/consultation-desk.svg`
  - `assets/images/og-cover.svg`
- Founder portrait, client reviews, and form endpoint remain honest gaps.