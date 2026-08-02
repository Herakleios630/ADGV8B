# Board Zoom and Density Rules — Spec

> @specId: zoom-density
> @source: docs/V3/product/BOARD_ZOOM_AND_DENSITY_RULES.md
> @status: V5
> @purpose: Defines the complete zoom level system (px/UD thresholds), overlay reduction priorities, minimum hit target sizes, label fallback rules, and large army (>50 units) density management for the Art de la Guerre battlefield.

@cross-refs: visual-direction.md, unit-visuals.md, terrain-visuals.md

---

## §1 Zoom Levels

| Zoom | px/UD (approx.) | Visible |
|------|-----------------|---------|
| < 0.5x | 10-20px | Color rectangles + owner border + NATO symbol |
| 0.5x-1.0x | 20-40px | + cohesion circles + status marker |
| > 1.0x | 40-80px | + front bar + rear bar + all details |
| > 2.0x | 80+px | All details + optional extra overlays |

## §2 Overlay Reduction Priority (at High Density)

| When to Reduce? | What |
|------------------|------|
| &#10060; **Never** | Terrain footprints, selected unit, ghost pose, illegal diagnostics, visibility boundaries |
| &#9888;&#65039; **Last** | Non-critical labels, command range (when not selected) |
| &#10004;&#65039; **First** | Decoration (trees, contour lines, reeds), non-critical overlays, grid (when deactivatable) |

## §3 Minimum Hit Targets

| Element | Minimum Size |
|---------|-------------|
| Unit | &#8805; 24&#215;24px at current zoom |
| Terrain | &#8805; 12&#215;12px |
| Button | &#8805; 32&#215;32px (Accessibility) |
| Below threshold | Enlarged hit area (invisible buffer) |

## §4 Label Fallbacks

| Label | Visible When |
|-------|-------------|
| Unit-ID | Only when zoom &#8805; 0.5x |
| Type acronym | Only when zoom &#8805; 0.75x |
| Cohesion circles | Only when zoom &#8805; 0.5x |
| At low zoom | Only NATO symbol + owner border |

## §5 Large Armies (>50 Units)

| Measure | Detail |
|---------|--------|
| Overlay density | Globally reduced |
| ZOC zones | Transparency increased |
| Command range | Only for selected commander |
| Unit labels | Hidden (hover shows tooltip) |

---

> **Design Notes (from original):** The zoom system is designed for stepless 0.5x-3.0x zoom with computed `pixelsPerUd`. The density rules ensure the board remains readable and interactive even with large armies. Minimum hit targets follow accessibility guidelines (32px minimum for buttons aligns with WCAG touch target recommendations).
