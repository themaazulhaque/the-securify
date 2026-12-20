# THE SECURIFY redesign

Local preview is available at [127.0.0.1:4173](http://127.0.0.1:4173/) with the [Services page](http://127.0.0.1:4173/services.html) on the same server.

## Reference and research

The attachment contained the written visual brief. The workspace had historical screenshots of THE SECURIFY and no separately identifiable reference screenshot. The implementation follows the brief’s solid outer canvas, warm inset page, compact charcoal navigation, centered typography, adjacent editorial and photo panels, pill controls, standards strip, and varied service layouts.

Ten agency and consulting sites were reviewed through their public pages, with gallery listings used to discover examples. The examples informed hierarchy and composition. The written brief governed the frame, palette, and section order.

| Site | Observation |
| --- | --- |
| [Work & Co](https://work.co/) | A plain-language proposition followed by work and updates gives the landing page a clear reading order. |
| [Instrument](https://www.instrument.com/) | Work, Services, and Contact form a compact first-level navigation. |
| [BASIC/DEPT®](https://www.basicagency.com/) | Work and editorial initiatives use distinct content blocks, with meaningful labels for each. |
| [Koto](https://koto.com/) | Short top-level labels carry the structure, with descriptive context available inside the fuller menu. |
| [PORTO ROCHA](https://www.portorocha.com/) | Brief project descriptions support the work and let individual titles carry the scan. |
| [AREA 17](https://area17.com/) | A prominent proposition leads into a separate statement about the studio’s approach. |
| [Studio Freight](https://studiofreight.com/) | The opening uses a short mission line with minimal supporting chrome. |
| [MakeBuild](https://www.makebuild.studio/) | A compact pill with a directional arrow keeps the primary contact action distinct in the header. |
| [Edition](https://www.editiondesign.co/) | Generous space and adjacent image crops give the portfolio a clear editorial grid. |
| [Ragged Edge](https://raggededge.com/) | A brief introduction leads directly into project-led storytelling. |

## Design and assets

The frame uses teal `#387E77` and warm paper `#FAF9F6`, with charcoal `#202322`, muted green-grey `#58635D`, and mint `#BDE2D5`. The two pages share a 1,560px frame cap, fluid desktop gutters, 20px tablet gutters, and 8px phone gutters. The normal document is the scrolling surface.

Three headline treatments were rendered in Chromium with identical copy and layout. Manrope gave the best balance of line width, weight, and readability. Sora’s wider letterforms filled more of the line, and system sans produced a denser outline. Self-hosted Manrope is the active family.

The existing engineering, product-team, and governance photographs were reused. The founder section uses the supplied underlying portrait with a new crop and the existing founder attribution. The logo and favicon assets remain the existing files. [Project photo provenance](RESEARCH_SOURCES.md)

The former homepage headline remains in the lead photograph’s caption. The primary heading now uses the requested “Manage open-source risk with confidence.” The evidence section moves immediately below it, followed by the standards strip. The homepage review layout gives one sample quote room for larger type while preserving each sample review, rating, and the existing disclosure.

## Content and functions

A before-and-after browser DOM inventory compared headings, paragraphs, lists, review quotes, field labels and options, links, and IDs. Existing service descriptions, capabilities, deliverables, FAQs, founder details, business contact information, and destinations were retained. The retired ticker wrapper carried no content of its own. Reviews received a direct navigation link from both pages.

Both video elements, poster and source references, the playback initializer, and video styling were removed. Browser checks subscribe to network requests and fail if either public page requests video. The original media files are retained in the workspace.

The enquiry form still opens a populated email draft after validation. Valid submissions on both pages requested a draft with the official recipient and the entered subject and message. Review submission retains its browser-local pending mode when an endpoint is absent.

## Review passes and browser verification

1. Checked frame and panel alignment in desktop and mobile renders. Tightened the first-screen spacing and balanced the navigation around the logo and consultation action.
2. Compared three headline treatments and adjusted the open-source line break, photo cropping, quote hierarchy, and small review labels.
3. Ran the two routes through Chromium, Firefox, and WebKit. Exercised desktop and mobile navigation, anchor position, keyboard behavior, FAQ expansion, contact validation, local review upload and submission, draggable contact actions, map configuration, and reduced motion. Adjusted initial anchor alignment and gave Reviews extra clearance after Firefox testing exposed a late text reflow above the review section.

The responsive matrix covers 29 viewport configurations per page and browser, including all requested widths from 320 to 1,920px. Checks include horizontal overflow, clipped elements, overlap, local links, images, favicon, console errors, and absence of hero media requests. [Browser results](editorial-evidence/results.json)

## Screenshots

| Page | Desktop before | Desktop after | Mobile after |
| --- | --- | --- | --- |
| Home | [Before](editorial-evidence/before-index.png) | [After](editorial-evidence/after-index.png) | [Mobile](editorial-evidence/mobile-index.png) |
| Services | [Before](editorial-evidence/before-services.png) | [After](editorial-evidence/after-services.png) | [Mobile](editorial-evidence/mobile-services.png) |

Desktop captures use a 1,440 × 900 viewport. Mobile captures use 390 × 844. Initial captures use a map fixture. In the live browser the existing Google Maps embed returned HTTP 200, while the map tiles did not paint during capture. Browser regression tests stub the embed and check the configured iframe URL and address links.

## Skills and files

Skill discovery covered the Codex system and installed plugin catalogs, the global OpenCode catalog, and the project tree. Frontend Design guided typography and page composition. Impeccable supplied the project context, design review, and detector. Design System guided shared tokens. Web Design Guidelines and Webapp Testing guided control, focus, and browser checks. Playwright rendered the site in the installed browser engines. The requested plain hero labels triggered a static design heuristic, and the review photo placeholder is populated dynamically after file validation. The browser tests exercise the upload and confirm image loading.

The public changes are in `index.html`, `services.html`, `assets/css/editorial.css`, `assets/css/styles.css`, `assets/css/enhancements.css`, `assets/js/main.js`, and `assets/js/enhancements.js`. The design specification is in [DESIGN.md](../DESIGN.md), with updated Impeccable design metadata and surface brief. Browser checks live in [check.cjs](responsive-evidence/check.cjs), with screenshot capture and evidence in [editorial-evidence](editorial-evidence/).

Exactly two HTML pages remain. The site uses HTML, CSS, and vanilla JavaScript. Work stayed local.
