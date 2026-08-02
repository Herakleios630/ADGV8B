# Visual Direction — Spec

> @specId: visual-direction
> @source: docs/V3/product/VISUAL_DIRECTION.md
> @status: V5
> @purpose: Captures all binding visual design decisions for Art de la Guerre including color palette, unit glyph system, status indicators, terrain rendering model, ghost pose mechanics, font policy, movement animation, and thematic constraints.

@cross-refs: product-vision.md, unit-visuals.md, terrain-visuals.md, terrain-footprint.md, zoom-density.md, board-interaction.md, visual-semantics.md, assets-fonts.md

---

## §1 Ancient War Map Style

| Aspect | Decision |
|--------|----------|
| Board background | `#d4c5a9` (parchment), optional Canvas pattern texture |
| Grid | `#c4b599`, 1 UD, toggleable |
| Panels | `#1a1a2e` (dark), text `#e0d5c0` (light parchment) |
| Text on board | `#2c1810` (dark brown, ink on paper) |
| Vignette | Optional: `createRadialGradient` at board edge |

## §2 Units — NATO-Inspired Canvas Glyphs

All units are drawn as **V3-specific Canvas paths**. No text rendering. No font dependency. Glyphs are defined as normalized vector paths in local coordinate space.

| Category | Glyph | Type |
|----------|-------|------|
| HI, MI, LI | &#10005; | 2 diagonals (X), stroke 3px. LI thinner (1.5px) |
| Pikemen | &#10005; | Like HI, optionally longer rectangle |
| Cavalry, Knights | &#47; | One diagonal, stroke 3px |
| LC, Cataphracts | &#47; | Like Cavalry |
| Artillery, ElArt | &#9679; | Filled circle. Radius = 20% base width |
| Elephants | &#128024; | Custom Canvas path: Oval + trunk + tusks |
| Chariots | &#11005; | Flattened oval (NATO tank oval) |
| War Wagons | &#9634; | Square in center. Optional: 4 small wheel circles |
| Commander | &#9733; | 5-pointed star (Canvas path, not font) |
| Levy | &#10005; (thin) | Like Infantry, thinner lines |

## §3 Status Indicators ON the Unit

### §3.1 Activation/Order-State Bar (Front, 0.125 UD)

| Color | Meaning | Additional Pattern |
|-------|---------|-------------------|
| White | Not moved | Empty |
| Yellow | Already moved | Diagonal hatching |
| Red | Mandatory/Must move | Exclamation mark marker |

### §3.2 Unit-Info Bar (Rear, 0.2 UD)

```
[Type acronym] [Quality] [Equipment] [●●○○]
```

- Black background, light text
- Cohesion circles: filled ● = present, hollow ○ = lost

### §3.3 Zoom-Dependent Detail Levels

| Zoom | Visible |
|------|---------|
| < 0.5x (20px/UD) | Color rectangle + owner border + NATO symbol |
| 0.5x-1.0x | NATO symbol + cohesion circles + one critical status marker |
| > 1.0x (40px/UD) | Full: front bar + rear bar + NATO symbol + cohesion circles |

### §3.4 Rotation

All on-unit texts and bars rotate with the unit's facing direction.

## §4 Terrain — 4-Layer Model

| Layer | Description | Reducible? |
|-------|-------------|:---:|
| 1. Rule Footprint | Exact resolver geometry | &#10060; Never |
| 2. Interaction Affordance | Hit-testing, selection helper | &#10060; Never |
| 3. Semantic Readability | Border, pattern, type indicator, contrast | &#9888;&#65039; Only at extreme density |
| 4. Decoration | Trees, contour lines, buildings | &#10004;&#65039; Reduced first |

@cross-ref: terrain-visuals.md, terrain-footprint.md, zoom-density.md

## §5 Colors — Never the Sole Information Carrier

Every status color requires:
- Additional pattern or symbol
- Tooltip / Inspector text
- Diagnostic code

## §6 Ghost Pose

- Blue, semi-transparent unit (`rgba(100, 150, 255, 0.3)`) at target position
- Commit confirms → sends Intent
- Reset discards → no Intent
- No direct unit movement without preview

## §7 `pixelsPerUd` — Computed, Not Constant

```typescript
pixelsPerUd = viewportScale * baseUDSize * zoomFactor
```

Desktop, tablet, small window must all work. No fixed 40px/UD value.

## §8 Fonts — Local, No External CDN Fonts

- Primary: locally bundled, licensed serif display font
- Fallback: system serif (`Georgia`, `Times New Roman`)
- Diagnostic text: monospace
- No rule info ONLY via decorative font

@cross-ref: assets-fonts.md

## §9 Movement — Allowed, Not Rule-Relevant

- Short transitions as visual confirmation
- Respect `prefers-reduced-motion`
- State must be understandable WITHOUT animation

## §10 Legacy Reference — Not Authoritative

Legacy interactions/visuals may be CONSULTED. V5 implementations must be built NEW behind V5 contracts. No direct import of legacy assets or constants.

## §11 Faction Optics

Owner colors (p1=Red, p2=Blue) + glyphs. Historical culture/epoch optics later as skin.

## §12 Theming

One Ancient-War-Map skin. Renderer/tokens later skin-capable (exchangeable color schemes).

---

> **Design Notes (from original):** Draft document created 2026-07-15. All 11+ decisions are binding. The 4-layer terrain model is the foundation for the zoom/density system. Ghost pose (ADR-003) is mandatory for all movement interactions.
