# THE SECURIFY responsive QA

## Scope and changes

Both public pages, Home and Services, use the existing static HTML, CSS, and JavaScript architecture. The responsive changes apply to the shared header, hero, navigation, content grids, service media, founder profiles, FAQs, forms, review interface, contact dock, and footer.

- Removed document-level horizontal overflow masking. Constrained grid tracks and interactive elements at their source, let labels and CTA text wrap, and kept image proportions.
- Made the mobile menu scroll independently in short landscape, accounted for display safe areas, and applied one fixed-header offset for anchor navigation.
- Cropped the existing transparent light-logo SVG by tightening its `viewBox`. The vector artwork, wordmark, shield, and color values stay in place. The root original and its duplicate remain available.
- Kept the responsive four-column footer with two columns at intermediate widths and one on small screens. The location column links to contact while the embed is unconfigured. Set both `data-map-src` and `data-map-href` once the business confirms its location.
- Removed the Services code-review stock photo and its caption from the license-compliance dossier. The service copy, scope list, and outcome stay in the dossier. The original JPEG remains available.
- Fixed mouse and touch activation of the two floating contact links. Dragging starts after a movement threshold, clamps to the visual viewport, and saves the chosen position locally. In narrow layouts, the dock looks for space around controls and diagrams at its default edge. A saved position remains user-controlled.
- Made the review dialog scroll within the visual viewport, isolated its background from keyboard interaction, and restored focus consistently. Required-field feedback, photo decoding, preview, consent, and duplicate-submit handling are included. The three sample cards retain visible demonstration labels.

## Supplied asset mapping

The rendered JPEGs were already integrated. I verified them against the three supplied root PNGs by comparing common-size samples and retained the compressed web assets.

| Original | Rendered asset | Placement |
| --- | --- | --- |
| `Trust is built into every dependency..png` | `hero-services-flow.jpg`, 1400 × 717 | Home and Services hero |
| `Evidence, not assertion..png` | `evidence-support.jpg`, 1400 × 717 | Home evidence section |
| `founder.png` | `founder-nida-hasnain.jpg`, 1024 × 1024 | Founder profile on both pages |

## Device and browser results

All sizes below are CSS pixels. Both public routes ran at every size on Chromium, Firefox, WebKit, and installed Microsoft Edge. See [raw browser results](responsive-evidence/results.json) for versions and checks.

| Device range | Viewports checked |
| --- | --- |
| Small mobile and folded-width proxy | 320×568, 344×882 |
| Standard mobile | 375×667, 390×844, 414×896 |
| Large mobile and intermediate sizes | 431×932, 480×800, 600×900 |
| Short landscape and intermediate widths | 667×375, 720×300, 820×420, 821×420, 844×390 |
| Tablet | 601×960, 768×1024, 900×700, 1024×768 |
| Laptop and desktop | 1025×768, 1120×720, 1121×720, 1280×800, 1440×900, 1920×1080 |
| Large and ultrawide desktop | 2560×1440, 3008×1269, 3840×1600 |

The browser suite checks horizontal overflow, clipping of key content and controls, and collisions within CTA groups, review headers, founder panels, footers, and form rows. It also checks same-site links and anchor IDs, mobile menu access, fixed-header anchor clearance, FAQ interaction, contact validation, modal keyboard focus, invalid photos, image preview, consent, local pending reviews, and mouse dock movement, reload persistence and orientation resize. Chromium and WebKit cover touch taps. Chromium additionally exercises touch dragging. The map check uses a local fixture to verify layout, lazy loading, and the iframe title.

Eight browser runs covered the baseline, layout and pointer fixes, modal and persistence checks, and the expanded cross-browser matrix. A targeted WebKit check confirmed the resized 325 px dialog and submit button stay within the viewport. The static site has no package manifest or build target. The preview returned HTTP 200 for Home, Services, and the responsive stylesheet. JavaScript syntax checks and local HTTP execution were used.

## Screenshots

| Page | Desktop, 1440×900 | Mobile, 390×844 |
| --- | --- | --- |
| Home | [Home desktop](responsive-evidence/index-desktop.png) | [Home mobile](responsive-evidence/index-mobile.png) |
| Services | [Services desktop](responsive-evidence/services-desktop.png) | [Services mobile](responsive-evidence/services-mobile.png) |
| Review form | | [Review dialog](responsive-evidence/review-mobile.png) |

## Production and test limits

- Google Maps needs a verified business address and map URLs. The live footer shows the location inquiry link.
- Reviews use the existing browser-local pending demonstration until a review endpoint is configured. Demo submission explicitly reports that it stays in the browser. There is no shared review store, approval workflow, or public API. The card markup excludes reviewer email and the upload validator accepts decodable JPEG, PNG, and WebP up to 5 MB. Browser storage quota can cause a visible submission failure with form entries retained.
- Windows WebKit and touch emulation cover browser-engine behavior. Native Safari, branded Chrome, physical Android and iOS devices, fold hinges, display notches, and OS keyboards were unavailable. External WhatsApp, mail, and phone app handoff uses the project’s configured links and depends on the user’s installed apps.
- Source changes are local. No GitHub push or deployment was performed.

## Files and local preview

Modified `index.html`, `services.html`, `assets/css/styles.css`, `assets/css/enhancements.css`, `assets/js/enhancements.js`, and `assets/images/logo-nav-light.svg`. Created this report plus `docs/responsive-evidence/check.cjs`, the JSON results, and five screenshots. The stock-photo markup was removed from `services.html`.

From the project root, run `node docs/responsive-evidence/check.cjs --serve` and open `http://127.0.0.1:4173/`.

The regression runner uses Playwright. With Playwright and its browsers installed, run `node docs/responsive-evidence/check.cjs --screenshots`. Set `PW_MODULE` to an external Playwright installation if needed. Set `PW_EDGE` to the installed Edge executable to include the branded Edge check.
