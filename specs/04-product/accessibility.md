# Accessibility Requirements — Spec

> @specId: accessibility
> @source: docs/V3/product/ACCESSIBILITY_REQUIREMENTS.md
> @status: V5
> @purpose: Defines minimum accessibility requirements for Art de la Guerre including color blindness support, contrast ratios (WCAG AA), keyboard navigation, zoom scaling, reduced motion support, and future screen reader plans.

@cross-refs: visual-direction.md, visual-semantics.md, zoom-density.md

---

## §1 Minimum Requirements

### §1.1 Color Blindness

| Requirement | Detail |
|-------------|--------|
| No information ONLY via color | Every status color has alternative pattern or symbol |
| Red/green status | Additional icon markers (&#10003; / &#10007;) |
| Owner colors | Additional form markers |

### §1.2 Contrast (WCAG AA)

| Element Type | Minimum Ratio |
|-------------|:---:|
| Text on panels | &#8805; 4.5:1 |
| Large text (&#8805;18px) | &#8805; 3:1 |
| UI elements | &#8805; 3:1 against background |

### §1.3 Keyboard Navigation

| Requirement | Detail |
|-------------|--------|
| All actions reachable via keyboard | Tab order defined |
| No pure mouse control | Full keyboard parity |
| Keyboard shortcuts documented | In-app help or reference |

### §1.4 Zoom

| Requirement | Detail |
|-------------|--------|
| UI elements scale with zoom | No fixed pixels |
| Text remains readable at 200% zoom | Responsive sizing |
| `pixelsPerUd` computed, not constant | Viewport-aware |

### §1.5 Reduced Motion

| Requirement | Detail |
|-------------|--------|
| `prefers-reduced-motion: reduce` respected | OS-level preference honored |
| All states understandable WITHOUT animation | Static state must convey same info |
| Animation only as visual confirmation | Never rule-relevant |

### §1.6 Screen Reader (Future)

| Requirement | Detail |
|-------------|--------|
| Unit status as ARIA labels | Semantic markup |
| Diagnostic codes as text | Not only color |
| Phase transitions announced | Live regions |

## §2 Pre-UI-Shell Checklist

- [ ] Color blindness test with simulator performed
- [ ] Contrast check of all UI elements
- [ ] Full keyboard navigation tested
- [ ] Zoom 50%-200% without breakage
- [ ] Reduced motion test

---

> **Design Notes (from original):** Accessibility focuses on color blindness, contrast, keyboard navigation, zoom, and reduced motion. Screen reader support is planned for later phases. The checklist is mandatory before UI shell sign-off. WCAG AA is the minimum standard.
