# Unit Visual Profile — Spec

> @specId: unit-visuals
> @source: docs/V3/product/UNIT_VISUAL_PROFILE.md
> @status: V5
> @purpose: Defines the exact Canvas path glyphs, base dimensions, colors, status indicators, selection styling, state-based visual modifiers, zoom-dependent detail levels, and commander overlay for every unit category in Art de la Guerre.

@cross-refs: visual-direction.md, visual-semantics.md, zoom-density.md

---

## §1 Unit Category Glyph Definitions

All glyphs are Canvas paths as vectors in a local coordinate system (0..1).

| Category | Glyph Path (local 0..1) | Base (UD) | Color |
|----------|-------------------------|-----------|-------|
| HeavyInfantry | `M0,0 L1,1 M1,0 L0,1` (X, 3px) | 1.0&#215;0.75 | `#c0392b` |
| MediumInfantry | `M0,0 L1,1 M1,0 L0,1` (X, 3px) | 1.0&#215;0.75 | `#e74c3c` |
| LightInfantry | `M0,0 L1,1 M1,0 L0,1` (X, 1.5px) | 1.0&#215;0.5 | `#e67e22` |
| Pikemen | `M0,0 L1,1 M1,0 L0,1` (X, 3px) | 1.0&#215;1.0 | `#d35400` |
| Cavalry | `M0,0 L1,1` (/, 3px) | 1.0&#215;0.75 | `#2c3e50` |
| Knights | `M0,0 L1,1` (/, 3px) | 1.0&#215;0.75 | `#2c3e50` |
| LightCavalry | `M0,0 L1,1` (/, 3px) | 1.0&#215;0.75 | `#3498db` |
| Cataphracts | `M0,0 L1,1` (/, 3px) | 1.0&#215;0.75 | `#1a5276` |
| Chariots | `ellipse(cx,cy,0.35,0.25)` | 1.0&#215;1.0 | `#8e44ad` |
| ElephantsArtillery | `circle(cx,cy,0.2)` (filled) | 1.0&#215;1.0 | `#7d3c98` |
| WarWagons | `rect(cx-0.2,cy-0.2,0.4,0.4)` + 4 wheel circles | 1.0&#215;2.0 | `#616a6b` |
| Commander | Star path (5-pointed, r=0.35) | 1.0&#215;1.0 | `#f1c40f` |
| Levy | `M0,0 L1,1 M1,0 L0,1` (X, 1.5px) | 1.0&#215;0.75 | `#95a5a6` |
| Elephants | Canvas path: circle + trunk curve + tusks | 1.0&#215;1.0 | `#7d3c98` |

## §2 Status Indicators

### §2.1 Front Bar (0.125 UD Height)

| Color | State |
|-------|-------|
| `white` | Not moved (empty) |
| `#f1c40f` | Already moved (hatched) |
| `#e74c3c` | Must move / Impetuous (!) |

### §2.2 Rear Bar (0.2 UD Height)

- `#1a1a1a` background, `#ffffff` text
- Format: `[Type] [Quality] [Equip] [●●○○]`

### §2.3 Owner Border

- 3px stroke
- p1 = `#cc4444`
- p2 = `#4448cc`

### §2.4 Selection

- `#d4a017` (antique gold), 2px stroke
- Plus outer glow

### §2.5 Disordered

- Glyph rotated 5-10&#176;

### §2.6 Routed

- Alpha reduced to 0.4

## §3 Zoom Levels

| Zoom | Rendering |
|------|-----------|
| < 0.5x | Color rectangle + owner border + NATO symbol |
| 0.5x-1.0x | NATO symbol + cohesion circles + status marker |
| > 1.0x | Full: front bar + rear bar + glyph + cohesion |

@cross-ref: zoom-density.md

## §4 Commander Attachment

Commander as overlay on unit: small star above the base, golden ring.

---

> **Design Notes (from original):** Draft document. Canvas paths are defined as vectors in local coordinate space (0..1). The glyph paths SVG path data defines exact shapes — later replaceable with PNGs or different skins without changing rule-relevant rendering logic.

## §5 Renderer-Architektur (Modularitaet)

Die Rendering-Logik ist ueber ein Interface vom Regel-Code getrennt:

```
interface UnitRenderer {
  renderGlyph(unit: UnitState, theme: Theme): void;
  renderStatus(unit: UnitState, theme: Theme): void;  
  renderSelection(unit: UnitState): void;
}
```

- **MVP (G3-G8):** Canvas2DRenderer — implementiert das Interface mit Canvas-API
- **Später:** WebGLRenderer, SVGRenderer — gleiches Interface, andere Technologie
- **Skin-System:** Theme-Objekt enthaelt Farben, Glyph-Registry-Referenz, Schrift-Referenz

Der Engine-Code (`renderUnit()`) kennt nur das Interface. Welcher Renderer aktiv ist, entscheidet die Config.
Status-Overlay und Glyph-Rendering sind getrennte Aufrufe — ein Skin kann den Glyph austauschen
ohne dass Cohesion-Punkte oder Activation-Bar kaputtgehen.
