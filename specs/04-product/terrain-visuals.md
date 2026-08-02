# Terrain Visual Profile — Spec

> @specId: terrain-visuals
> @source: docs/V3/product/TERRAIN_VISUAL_PROFILE.md
> @status: V5
> @purpose: Defines the complete 4-layer visual model for every terrain type in Art de la Guerre, including exact colors, patterns, stroke widths, decoration elements, and density reduction rules.

@cross-refs: visual-direction.md, terrain-footprint.md, zoom-density.md

---

> **Layer 1-2 NEVER reduce. Layer 4 reduce first at high density.**

## §1 Terrain Type Visual Profiles

| Type | Footprint (Layer 1) | Affordance (Layer 2) | Readability (Layer 3) | Decoration (Layer 4) |
|------|---------------------|---------------------|----------------------|---------------------|
| Forest | Polygon | Hit-test +1px | Green `rgba(34,139,34,0.25)`, dark green border 2px | Tree paths (&#9651; on trunk, 3-5 per forest) |
| Hill (gentle) | Polygon | Hit-test +1px | Brown `rgba(139,90,43,0.2)`, brown border | 2-3 curved contour lines |
| Hill (steep) | Polygon | Hit-test +1px | Darker brown, thicker border | Tighter contour lines + hatching |
| Swamp | Polygon | Hit-test +1px | Teal `rgba(70,130,120,0.25)` | Reed symbols (3 strokes: `\| \| \|`) |
| Field/Plantation | Polygon | Hit-test +1px | Light green `rgba(144,180,100,0.2)` | Row dots (`&#8226; &#8226; &#8226;`) |
| Sand dunes | Polygon | Hit-test +1px | Beige `rgba(194,178,128,0.3)` | Stippling |
| River | Line (1 UD) | Hit-test +2px | Blue `rgba(65,105,180,0.4)` | Bank hatching |
| Road | Line (1 UD) | Hit-test +2px | Brown, dashed | — |
| Village | Polygon | Hit-test +1px | Red-brown `rgba(139,69,19,0.3)` | Building rectangles (3-5) |
| Camp | Square | Hit-test +1px | `#8B4513` border 2px | Tent triangle |
| Fortification | Line | Hit-test +2px | Thick red line 3px | Crenellations (&#9568;&#9552;&#9552;&#9571;) |
| Gully | Polygon | Hit-test +1px | Gray-brown, dashed border | Hatching |

## §2 Rule

> Decoration (Layer 4) must NEVER cover or obscure the footprint border (Layer 1). The exact terrain edge must always be recognizable.

## §3 Overlay Density Priority (at High Zoom Density)

| Priority | Action | What |
|----------|--------|------|
| 1. &#10060; **Never reduce** | Keep always | Footprints, ghost, selected unit, hard illegal diagnostics |
| 2. &#9888;&#65039; **Reduce last** | Protect | Readability (Layer 3) |
| 3. &#10004;&#65039; **Reduce first** | Remove first | Decoration (Layer 4) |

---

> **Design Notes (from original):** The 4-layer model creates a strict hierarchy. Layers 1-2 are rule-critical — they define the exact resolver geometry and hit-testing areas. Layers 3-4 are purely visual and subject to density-based reduction. Layer 4 decoration should never interfere with rule-critical elements.
