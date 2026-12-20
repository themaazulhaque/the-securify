# Research Sources

Live sources reviewed (2026-12-17). Used for market/compliance/design research only; no copy reused.

## Competitors / Category
1. https://fossa.com/ — FOSSA homepage (license compliance, SBOM, security messaging)
2. https://www.mend.io/ — Mend.io homepage (AppSec/SCA/AI security positioning)
3. https://www.sonatype.com/ — Sonatype homepage (supply chain/dependency intelligence)
4. https://snyk.io/ — Snyk homepage (developer security positioning)
5. https://www.blackduck.com/ — Black Duck homepage (SCA/license compliance/SBOM)
6. https://www.chainguard.dev/ — Chainguard homepage (trusted OSS/supply chain)
7. https://www.aikido.dev/ — Aikido homepage (modern AppSec SaaS patterns)
8. https://www.anchore.com/ — Anchore homepage (SBOM/container supply chain)
9. https://www.endorlabs.com/ — Endor Labs homepage (dependency risk)
10. https://snyk.io/platform/ — platform framing
11. https://www.mend.io/solutions/ — solution segmentation reference

## Standards / Authority (factual)
12. https://openchainproject.org/ — OpenChain (ISO/IEC 5230 license compliance, ISO/IEC 18974 security assurance)
13. https://spdx.dev/ — SPDX (SBOM standard, ISO/IEC 5962)
14. https://cyclonedx.org/ — CycloneDX (BOM standard / ECMA-424)

## Design References
15. https://stripe.com/ — premium B2B layout/typography benchmark
16. https://www.withoutnations.com/portfolio/snyk — security brand design case
17. https://jtrain.studio/projects/chainguard — security brand design case
18. https://bestsaaswebdesigns.com/site/fossa — third-party design observation on FOSSA

## Typography Sources (self-hosted)
19. Google Fonts download endpoint used for origin files only:
    - https://fonts.googleapis.com/css2?family=Sora:wght@400..700&display=swap
    - https://fonts.googleapis.com/css2?family=Manrope:wght@400..800&display=swap
    - https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&display=swap
20. Self-hosted files used in production:
    - `assets/fonts/sora-latin.woff2`
    - `assets/fonts/manrope-latin.woff2`
    - `assets/fonts/ibm-plex-mono-400-latin.woff2`
    - `assets/fonts/ibm-plex-mono-500-latin.woff2`
21. Production pages do **not** request `fonts.googleapis.com` at runtime; they use local `@font-face` rules and preloads only.

## Photography Sources / Licenses
22. `assets/images/engineering-review.jpg` — `https://images.pexels.com/photos/7988747/pexels-photo-7988747.jpeg?auto=compress&cs=tinysrgb&w=1400` — Pexels License; downloaded at `1400 x 935`.
23. `assets/images/governance-dialogue.jpg` — `https://images.pexels.com/photos/7710178/pexels-photo-7710178.jpeg?auto=compress&cs=tinysrgb&w=1400` — Pexels License; downloaded at `1400 x 933`.
24. `assets/images/product-team.jpg` — `https://images.pexels.com/photos/3183183/pexels-photo-3183183.jpeg?auto=compress&cs=tinysrgb&w=1400` — Pexels License; downloaded at `1400 x 934`.
25. Each shipping raster embeds its exact source/provenance and the `impeccable embed-prompt --scan assets/images` check reports `SCAN: 3 rasters, 0 missing`.

## Notes / Constraints
- Python/UI/UX Pro Max search script could not be run (`python`/`py` unavailable); design-system synthesis was done manually from skill guidance + live references.
- No founder photograph, client reviews, contact backend, address, or legal pages were provided; site uses honest gaps rather than fabricated proof.