# THE SECURIFY navbar interactions

[Local homepage](http://127.0.0.1:4173/) · [Local Services page](http://127.0.0.1:4173/services.html)

## Reference and implementation

The original source was available in Cnippet’s public repository. The example maps five labels into a compact horizontal menu with medium-weight text and a hover color change. Its underlying component uses a shuffled sequence of letter positions, duplicate glyph layers, a 25ms stagger in the example, a 600ms spring, and a guard against concurrent playback. It resets the glyph positions after animation and exposes the original label to assistive technology. [Navigation example](https://github.com/cnippet-dev/ui-cnippet/blob/main/apps/v2/registry/default/motion-variants/m-random-letter-swap-1.tsx) · [Underlying component](https://github.com/cnippet-dev/ui-cnippet/blob/main/apps/v2/registry/default/motion/random-letter-swap.tsx)

The site implements the brief’s randomized replacement letters and left-to-right resolution on the six existing links. The original text sets the link width and remains the accessible name. An absolutely positioned, `aria-hidden` layer displays the temporary text. Mouse hover and keyboard-visible focus start the animation, and a shared animation frame cancels prior playback. Leaving the link, changing the motion preference, or leaving the page restores the label. Touch taps keep their normal navigation behavior.

| Interaction setting | Value |
| --- | ---: |
| Inactivity delay | 2,500ms |
| Always-visible zone | First 80px from the top |
| Header reveal | 300ms |
| Header hide | 350ms |
| Header easing | `cubic-bezier(.22, 1, .36, 1)` |
| Letter swap duration | 360ms |
| Letter update interval | 30ms, aligned to browser frames |

The existing sticky header keeps its space in the page. Its passive scroll listener batches changes to one animation frame, reveals on either scroll direction, and resets a single inactivity timer. Hover, an active pointer press, keyboard focus, and the open mobile menu hold the bar visible. A hidden header passes pointer events through and remains reachable by keyboard.

Both routes retain native CSS smooth scrolling. The shared anchor handler coordinates header visibility with the existing focus, URL hash, measured scroll offset, and menu closure. Initial cross-page fragments align at the destination after fonts load. Reduced motion keeps labels still, changes header visibility instantly, and uses instant anchor scrolling.

## Verification

Frontend Design and Impeccable guided the interaction and visual review. Web Design Guidelines guided focus and accessible labels. Webapp Testing guided the responsive and regression runs. The checkout has no Git metadata.

1. Captured before and after at 1440px and 390px on both routes. Recorded standard and reduced-motion frames and reviewed them independently. The neighboring links, logo, CTA, and page spacing remained aligned as the header changed state.
2. Verified rapid and repeated mouse hover, label restoration, link dimensions, accessible names during the swap, keyboard recovery and focus hold, slow and fast scroll, idle hide, hover hold, smooth anchor travel, history, and reduced motion. Chromium’s touch emulation covered a swipe, idle and reveal, open-menu hold, one-tap navigation, and resize on each route.
3. Chromium, Firefox, and WebKit passed 174 layout checks, covering all requested widths. The existing suite also passed logo and favicon loading, direct and cross-page navigation, founder and review interfaces, FAQs, enquiry validation, contact dock behavior, map configuration, image decoding, and reduced motion. The suite reported zero browser console errors or missing local requests.

The Impeccable CSS-timing capture could not sample the full JavaScript letter sequence. Real-time Playwright frames captured the sequence, including the fully restored label. Google Maps was tested with the existing fixture, and touch input was tested in emulation.

[Desktop before and after](navbar-evidence/comparison-1440.jpg) · [Mobile before and after](navbar-evidence/comparison-390.jpg) · [Standard and reduced-motion frames](navbar-evidence/motion-comparison.jpg) · [Raw regression results](navbar-evidence/results.json)

## Changes

- `assets/js/main.js` handles label animation, scroll activity, and coordination with the existing menu and anchors.
- `assets/css/editorial.css` styles the label overlay and header visibility states.
- `docs/responsive-evidence/navbar.cjs` exercises the new interactions in Chromium.
- This report and `docs/navbar-evidence/` record the captures and results.

Exactly two HTML pages remain. The official branding, existing design, and local preview were retained. The site uses HTML, CSS, and vanilla JavaScript. Work stayed local.
