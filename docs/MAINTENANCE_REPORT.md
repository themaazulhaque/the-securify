# THE SECURIFY maintenance report

[Local homepage](http://127.0.0.1:4173/) · [Local Services page](http://127.0.0.1:4173/services.html)

## Corrections

- The footer set all icons to a solid fill with no stroke. The envelope’s filled rectangle swallowed its flap, and the LinkedIn paths depended on strokes, leaving only a small mark. The footer now uses a stroked envelope and a filled LinkedIn SVG. The same LinkedIn mark appears in the founder CTA and contact card. Phone, contact card email, WhatsApp, and floating email icons retain their existing implementations.
- Removed the address and its separator from each contact section. Both footers retain the approved address, Bing Maps link, Google Maps embed configuration, and directions link.
- Updated Nida Hasnain’s founder profile on both pages with the approved biography, Microsoft role, CISSP credential, eight areas of expertise, and direct LinkedIn CTA. The existing portrait file remains byte-for-byte unchanged. Microsoft appears only in the founder’s professional subtitle.
- Used the supplied `navbar-logo-fixed.svg`, `footer-logo.svg`, and `favicon.svg` without altering their bytes. The dark footer wordmark sits on a small backing using the existing paper color. The social preview keeps its existing composition and uses the new navbar wordmark.

## Verification

Frontend Design and Impeccable informed the scoped visual review. Web Design Guidelines informed the SVG, contrast, and accessibility checks. Webapp Testing informed the Playwright regression sweep. The checkout has no Git metadata.

1. Captured both pages before editing, inspected the rendered SVG and its CSS, then checked the integrated brand assets and targeted founder, footer, and contact changes.
2. Checked narrow mobile, tablet, desktop, and wide desktop layouts. The suite covered 29 viewport configurations per page and browser, including all requested widths from 320px through 1920px. The 174 combined checks passed in Chromium, WebKit, and Firefox. Firefox passed on a clean retry after the first run timed out on a navigation click.
3. Retested after asset cleanup. The suite passed navigation and anchor scrolling, FAQs, enquiry validation, review upload and local pending submission, contact dock interaction, reduced motion, address and map configuration, image decoding, and local asset loading. It reported zero console errors, missing local resources, or hero-video requests. The unchanged hero area matched at all 86,688 sampled pixels across the four desktop and mobile comparisons.

Fresh Chromium contexts decoded the new favicon and social preview on both pages. Clicking each footer email link requested the official `mailto:` address, and each valid enquiry requested a populated draft. The browser verified the handoff, with desktop app launch dependent on the device’s mail handler. Both logos also loaded when opening the two HTML files directly.

The regression suite used a map fixture and verified the configured address and map destinations. Live Google Maps tile rendering remains unverified. The attachment contained the briefs as text, so the browser baseline was used to identify the address and icon issues. Work stayed local.

[Raw results](maintenance-evidence/results.json)

| Page | Desktop before and after | Mobile before and after |
| --- | --- | --- |
| Home | [1440px comparison](maintenance-evidence/index-1440.jpg) | [390px comparison](maintenance-evidence/index-390.jpg) |
| Services | [1440px comparison](maintenance-evidence/services-1440.jpg) | [390px comparison](maintenance-evidence/services-390.jpg) |

## Files and audit decisions

Edited `index.html`, `services.html`, `assets/css/editorial.css`, `assets/css/enhancements.css`, `assets/css/styles.css`, `assets/images/og-cover.svg`, `docs/responsive-evidence/check.cjs`, and the current branding references in `PRODUCT.md`. The new evidence is under `docs/maintenance-evidence/`.

Scanned HTML, CSS, JavaScript, SVG, JSON, and the project notes for direct and generated asset usage. The replaced governance photograph is the only active raster changed. Its WebP preserves the 1400 × 933 dimensions and saved 19,358 bytes with a decoded pixel PSNR of 43.89 dB against the existing JPEG. The engineering and product photographs stayed in their existing JPEG formats for image quality and size. The active Manrope and founder photograph were retained. Sora Latin remains available for the historical typography comparison script. Retained the root founder images and unused illustrations whose originals or editable artwork may be needed, including `hero-services-flow.jpg`, `evidence-support.jpg`, `open-source-license-compliance.jpg`, `sbom-management.jpg`, and the unused diagram and founder-placeholder SVGs. Historical documents retain their original asset references.

Each removal was backed up and hash-verified outside the project directory. References to deleted files were limited to historical records or replaced declarations. Exactly two public HTML pages remain.

| Removed file | Bytes | Reason |
| --- | ---: | --- |
| `logo.svg` | 7,296 | Superseded Earth logo |
| `assets/images/logo.svg` | 7,296 | Byte-identical Earth logo copy |
| `assets/images/logo-nav-light.svg` | 7,299 | Superseded header and footer logo |
| `assets/favicon.svg` | 953 | Superseded favicon |
| `hhero video.mp4` | 2,504,347 | Retired hero source |
| `assets/images/hero-globe.mp4` | 732,713 | Retired hero web video |
| `assets/images/hero-globe-poster.jpg` | 37,643 | Retired video poster |
| `assets/images/hero-service-flow.webp` | 126,998 | Obsolete derivative of earlier hero artwork |
| `assets/images/founder-portrait-frame.jpg` | 180,427 | Inactive crop with the original frame retained |
| `assets/images/governance-dialogue.jpg` | 125,438 | Replaced by `governance-dialogue.webp` |
| `assets/fonts/ibm-plex-mono-400-latin.woff2` | 10,016 | Unused font |
| `assets/fonts/ibm-plex-mono-400-latin-ext.woff2` | 8,780 | Unused font |
| `assets/fonts/ibm-plex-mono-500-latin.woff2` | 10,056 | Unused font |
| `assets/fonts/ibm-plex-mono-500-latin-ext.woff2` | 8,872 | Unused font |
| `assets/fonts/manrope-latin-ext.woff2` | 15,212 | Unreferenced extended subset |
| `assets/fonts/sora-latin-ext.woff2` | 12,116 | Unreferenced extended subset |
| `docs/responsive-evidence/hero-video-390.png` | 137,422 | Old capture of the retired video |
| `docs/responsive-evidence/hero-video-1440.png` | 388,016 | Old capture of the retired video |

## Storage measurements

Measured recursively, including hidden files and the newly added comparison evidence. MB uses 1,000,000 bytes.

| Category | Before (bytes) | After (bytes) |
| --- | ---: | ---: |
| Images and SVGs, including evidence | 46,330,891 | 47,237,531 |
| Video | 3,237,060 | 0 |
| Fonts | 114,728 | 49,676 |
| CSS | 51,443 | 51,596 |
| JavaScript | 27,287 | 27,287 |
| Public HTML | 66,637 | 68,996 |
| Documentation, QA scripts, and other files | 101,725 | 113,417 |
| **Total** | **49,929,771** | **47,548,503** |

Net savings were **2,381,268 bytes** (2.38 MB, 4.77%). The temporary evidence and backup directories are outside the project and outside these totals.
