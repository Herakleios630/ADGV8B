# Terrain Footprint Spec — Spec

> @specId: terrain-footprint
> @source: docs/V3/product/TERRAIN_FOOTPRINT_SPEC.md
> @status: V5
> @purpose: Establishes the strict separation between rule geometry (footprint) and visual representation (decoration) for all terrain objects, including geometry formats, decoration formats, and validation rules.

@cross-refs: terrain-visuals.md, zoom-density.md

---

## §1 Principle

Every terrain object has ONE rule-geometric definition (footprint) and ANY NUMBER of visual representations (decoration). The resolver knows only the footprint. The renderer knows both.

## §2 Footprint Formats

| Type | Geometry | Resolution |
|------|----------|------------|
| Area (Forest, Hill, Swamp, Field, Sand) | Polygon (array of {xUd, yUd}) | Vertex-precise |
| Line (River, Road, Fortification) | Polyline + width (UD) | Vertex-precise |
| Point (Village, Camp) | {xUd, yUd} + optional radius | Point-precise |

## §3 Decoration Formats

| Type | Description | Position Relative To |
|------|-------------|---------------------|
| Tree symbol | Canvas path: &#9651; on trunk | Footprint interior, randomly distributed |
| Contour line | Bezier curve | Parallel to footprint edge, offset inward |
| Building | Small rectangle | Within footprint |
| Reeds | 3 small lines | Within footprint |

## §4 Validation Rules

| # | Rule |
|---|------|
| 1 | Decoration elements must NEVER cross the footprint border |
| 2 | At zoom < 0.5x: decoration completely hidden |
| 3 | Hit-testing ALWAYS uses footprint + affordance buffer, NEVER decoration |
| 4 | No rule logic (line of sight, ZOC, movement) uses decoration |

---

> **Design Notes (from original):** Draft document. This spec enforces the architecture principle that rule geometry and visual representation must be cleanly separated. Decoration is purely cosmetic and must never influence game mechanics. The resolver operates exclusively on footprint geometry.
