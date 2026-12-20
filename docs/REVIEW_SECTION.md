# THE SECURIFY reviews

[Local homepage](http://127.0.0.1:4173/) · [Reviews](http://127.0.0.1:4173/index.html#reviews) · [Services](http://127.0.0.1:4173/services.html)

The homepage displays Alex Morgan, Sarah Mitchell and Daniel Reed using the supplied example.com addresses and review descriptions. Each card is labeled “Sample Review.” The cards use a three-column desktop grid, two columns at tablet widths, and a single column on phones. The sample records live together in `assets/js/reviews.js`. The prior public cards were development samples. Previously saved browser submissions continue to use the same storage key.

**Write a Review** sits below the cards. It opens a native dialog with a 280ms entrance, focus on Full name, background scroll lock, and a scrollable form. Close, Cancel, Escape, and a click on the backdrop dismiss the dialog and restore focus. Reduced motion removes the entrance. Both navbar links still reach the homepage reviews section and leave the form closed.

The form accepts an optional JPG, PNG or WebP up to 2 MB. It checks the file signature and decodes the image, with replace and remove controls available for accepted or rejected selections. The local demo stores a square 160px thumbnail alongside the review. New submissions require a name, valid email, and at least 20 characters of review text. Repeated clicks are gated during submission and identical local submissions are rejected. Rendered submissions use text nodes, and the private pending list masks email addresses.

## Storage

The current site saves reviews as pending in browser storage. The same browser can reopen its pending list after a reload. The checked optional email permission is kept with the pending record and applies to possible future public display. When a deployment explicitly configures the existing `TS_REVIEW_ENDPOINT` hook, the form requires permission to display the name, photo, and review after approval, and submits an independent email visibility field. This hook was tested against a local HTTP fixture. The current preview has no production review endpoint.

## Illustrative portraits

The built-in ImageGen tool created three fictional headshots for the demo cards. The selected images were exported locally as square 160px WebP files, totaling 12,942 bytes.

| Asset | Prompt subject |
| --- | --- |
| [review-alex.webp](../assets/images/review-alex.webp) | Fictional adult character avatar, one person only: a dark-haired man with wavy short hair, clean shaven, wearing a charcoal overshirt, relaxed friendly expression, warm pale sage studio backdrop. |
| [review-sarah.webp](../assets/images/review-sarah.webp) | Fictional adult character avatar, one person only: a woman with shoulder-length chestnut hair, warm smile, wearing a cream casual blouse, softly lit warm beige studio backdrop. |
| [review-daniel.webp](../assets/images/review-daniel.webp) | Fictional adult character avatar, one person only: a Black man with close-cropped hair and a short neat beard, wearing a dark forest-green collared shirt, muted light slate studio backdrop. |

Each prompt continued with “Original photorealistic editorial headshot for a clearly marked website demo testimonial, no real person or celebrity likeness. Square crop, centered head and shoulders, face centered with ample padding for a circular mask. Natural soft daylight. No text, logos, symbols, or borders.”

## Verification

- Frontend Design and Impeccable guided the scoped card and dialog review. Web Design Guidelines and Webapp Testing guided the accessibility and browser checks. ImageGen supplied the illustrative assets.
- Desktop and mobile captures confirmed the hidden-by-default form, readable card content, portrait crops, sample labels, and button placement. The form was tightened after the initial mobile capture. [Desktop before and after](review-evidence/before-after-1440.jpg) · [Mobile before and after](review-evidence/before-after-390.jpg)
- Chromium exercised all nine requested widths, cross-page Reviews navigation, focus, three dismissal paths, email validation, photo limits and preview, removal, reload persistence, safe review text, duplicate suppression, the configured-endpoint fixture, and email masking. WebKit testing identified empty MIME metadata on a valid WebP. Signature-based detection now handles that case.
- Chromium, Firefox, and WebKit passed 174 layout checks with zero remaining browser errors, and the navbar animation suite passed on both routes. The regression suite also covered the contact form, founder, FAQs, floating contact controls, and map configuration. WebKit’s first combined run briefly reported hero overflow after resizing to 320px. The isolated rerun and repeated wide-to-narrow checks passed without hero changes. The map uses the existing fixture. Mobile keyboard space was tested with viewport resizing and touch emulation. [Browser results](review-evidence/results.json)

## Changed files

`index.html`, `assets/js/enhancements.js`, `assets/js/reviews.js`, `assets/css/enhancements.css`, `assets/css/editorial.css`, and the three local WebP portraits contain the public changes. `docs/responsive-evidence/check.cjs` and `docs/responsive-evidence/reviews.cjs` contain the browser checks. The screenshots and results are under `docs/review-evidence/`. The workspace still contains exactly two public HTML pages. Work stayed local.
