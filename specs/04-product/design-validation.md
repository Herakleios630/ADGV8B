# Design Validation Plan — Spec

> @specId: design-validation
> @source: docs/V3/product/DESIGN_VALIDATION_PLAN.md
> @status: V5
> @purpose: Defines the minimal pre-UI-shell validation checks and the planned automated validation tools for Art de la Guerre visual design compliance.

@cross-refs: visual-direction.md, accessibility.md, zoom-density.md

---

> **Status:** Placeholder. To be elaborated before M6.

## §1 Minimal Checks Before UI-Shell (Binding)

| # | Check |
|---|-------|
| 1 | Desktop viewport 1280&#215;800 + 1920&#215;1080 |
| 2 | High-DPI (2x Retina) |
| 3 | Keyboard navigation complete |
| 4 | Player-View leakage: opponent sees no hidden info |
| 5 | Canvas pixel readability: NATO symbols recognizable at zoom 0.5x-3.0x |
| 6 | Reduced Motion: all states understandable without animation |
| 7 | 50+ units density: overlay reduction triggers |
| 8 | Zoom limits: no clipping at stepless zoom |

## §2 To Be Elaborated Before M6

| Item | Detail |
|------|--------|
| Automated screenshot tests | Visual regression testing |
| Color blindness simulator | Simulate deuteranopia, protanopia, tritanopia |
| Contrast checker | WCAG AA compliance verification |
| Browser compatibility matrix | Target browser versions and test coverage |

---

> **Design Notes (from original):** Placeholder document created 2026-07-15. The 8 minimal checks are binding — they must pass before UI shell sign-off. Player-View leakage is a critical security/game-integrity check. Canvas pixel readability ensures NATO symbols remain functional across the full zoom range (0.5x-3.0x). The M6 elaboration plan covers automated tooling for ongoing validation.
