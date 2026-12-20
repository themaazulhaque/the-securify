# THE SECURIFY final UI polish

## Navigation

Before the change, the Home FAQ and Services Founder links left their current page even though each page had a matching section. The header continued to highlight the current page after fragment navigation, and the mobile baseline showed target headings still below the viewport after the menu closed. Both navbars now use their own section IDs where available. Same-page selection closes the mobile menu, updates the URL and active section, then scrolls after the page unlocks. Lazy service and portrait images reserve space before loading so they cannot push a destination down during a long scroll. The CSS offset uses the measured header height. Separate-page links still use normal navigation. Browser history, direct hash URLs, and reduced-motion preferences are supported.

## Artwork and layout

| Previous artwork | Web asset | Placement |
| --- | --- | --- |
| `hero-services-flow.jpg` | `hero-service-flow.webp` | Home and Services heroes |
| `product-team.jpg` | `open-source-license-compliance.jpg` | Home compliance card and Services compliance section |
| `governance-dialogue.jpg` | `sbom-management.jpg` | Home SBOM card and Services SBOM section |
| `founder-nida-hasnain.jpg` | `founder-portrait-frame.jpg` | Founder section on both pages |

The root hero PNG contains the same artwork as the previous diagram. The new WebP uses the supplied PNG at 1600 × 819 with the pale outer background removed from edge-connected pixels. Directional CSS masks soften the left edge on desktop and the top and bottom on smaller screens. The hero frames and captions were removed from both routes. The Evidence image stays in place and its external caption was removed. Both contact illustrations were removed and the address now sits beside the existing contact channels and form.

The founder asset uses the supplied frame with its baked-in name and LinkedIn button cropped out below the portrait. The matching name, role, and functional LinkedIn link remain in HTML. Source images are available in the project root.

## Location

**J-76 abul fazal, okhla jamia nagar** appears in the contact section and footer of both routes. The address opens the supplied Bing destination. The Google Maps iframe and its separate directions link use coordinates **28.563605, 77.288590** from the supplied URL. The iframe is lazy-loaded, titled, and sized to its container. A live Chromium check returned HTTP 200 and displayed the pin. Both location links opened their expected destinations in new tabs.

[Supplied Bing Maps location](https://www.bing.com/maps/search?FORM=HDRSC6&q=J-76+abul+fazal%2C+okhla+jamia+nagar&cp=28.563605%7E77.288590&lvl=17.6&style=r) · [Google Maps coordinates](https://www.google.com/maps/search/?api=1&query=28.563605%2C77.288590)

## Evidence and local preview

The final run passed 224 layout checks on Chromium, Firefox, WebKit, and Microsoft Edge across 28 viewport sizes from 320 to 3840 CSS pixels. Both routes passed the layout sweep. Navigation, form validation, reviews, dock dragging and persistence, and animations passed their browser regression checks. The layout suite uses a map fixture and the separate live Chromium check confirms the embedded map.

- [Desktop hero](responsive-evidence/hero-desktop.png) · [Tablet hero](responsive-evidence/hero-tablet.png) · [Mobile hero](responsive-evidence/hero-mobile.png)
- [Home desktop](responsive-evidence/index-desktop.png) · [Home mobile](responsive-evidence/index-mobile.png)
- [Services desktop](responsive-evidence/services-desktop.png) · [Services mobile](responsive-evidence/services-mobile.png)
- [Live map](responsive-evidence/map-live.png) · [Browser regression results](responsive-evidence/results.json)

The static site runs locally with `node docs/responsive-evidence/check.cjs --serve` at `http://127.0.0.1:4173/`. There is no package build or lint command. The site scripts and regression runner were checked with Node.

Modified `index.html`, `services.html`, `assets/js/main.js`, `assets/css/styles.css`, `assets/css/enhancements.css`, and `docs/responsive-evidence/check.cjs`. Added the four derived image assets above and refreshed the evidence in `docs/responsive-evidence`. The review workflow continues to use browser-local demonstration storage. Physical devices and native Safari remain outside this browser test run. Work stayed local without a GitHub push or deployment.
