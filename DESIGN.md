---
name: "THE SECURIFY"
description: "A framed editorial website for an open-source compliance and SBOM advisory practice."
colors:
  canvas: "#387E77"
  paper: "#FAF9F6"
  charcoal: "#202322"
  muted: "#58635D"
  mint: "#BDE2D5"
  secondary-surface: "#EDF0EB"
  border: "#D8DFD8"
  white: "#FFFFFF"
typography:
  display:
    fontFamily: "Manrope"
    fontWeight: 750
    lineHeight: 1
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Manrope"
    fontWeight: 400
    lineHeight: 1.7
rounded:
  card: "14px"
  panel: "22px"
  pill: "999px"
spacing:
  compact: "8px"
  gap: "12px"
  control: "16px"
  block: "24px"
  content: "32px"
  large: "48px"
---

# THE SECURIFY

The two pages sit on warm paper framed by a solid teal body. The shared `.site-frame` reaches from the inset sticky navigation through the footer and uses the document as its scrolling surface. Its 1,560px cap leaves generous margins on very wide screens. Side gutters narrow to 20px for tablets and 8px on phones.

## Typography

Manrope carries headings, body copy, controls, and labels. Broad centered hero headlines use a charcoal opening line and a muted continuation. Section headings scale with `clamp()` and supporting text uses shorter measures. Phone layouts allow the headline to wrap without splitting “open-source.”

## Composition

The homepage pairs a charcoal explanation of the practice with an editorial engineering photograph. A quiet standards strip leads into three problem statements. Alternating service layouts use workplace photography and numbered service identifiers. Founder copy is set on charcoal beside the supplied portrait. The homepage review section gives one demonstration quote more space and retains the explicit sample labels and disclosure.

The Services page uses the same frame, navigation, type, and controls. Its scope strip leads to the two alternating service sections with full capability lists and separate outcomes.

## Interactions

Pills use mint for the primary action and white for secondary actions. Arrow movement and keyboard focus accompany the existing link behavior. FAQ expansion, review submission and focus handling, the draggable contact dock, and mailto enquiry handling keep their established behavior. Reduced-motion preferences apply to the remaining animations.

The active visual rules live in `assets/css/editorial.css`. Shared structural styles and interaction state styles live in `assets/css/styles.css` and `assets/css/enhancements.css`.
