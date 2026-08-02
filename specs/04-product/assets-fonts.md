# Asset and Font Policy — Spec

> @specId: assets-fonts
> @source: docs/V3/product/ASSET_AND_FONT_POLICY.md
> @status: V5
> @purpose: Defines the binding asset, font, glyph, image, deployment, and export policies for Art de la Guerre including the prohibition on external dependencies.

@cross-refs: visual-direction.md, unit-visuals.md

---

## §1 Fonts

| Rule | Detail |
|------|--------|
| **Primary** | Locally bundled, licensed serif display font (e.g. "Cinzel" as `@font-face` in build) |
| **Fallback** | System serif (`Georgia`, `Times New Roman`) |
| **Diagnostic text** | Monospace (system default) |
| **No external font CDN dependencies** | All fonts bundled locally |
| **No rule info ONLY via decorative font** | Information must survive font failure |

## §2 Canvas Glyphs

| Rule | Detail |
|------|--------|
| All unit symbols = Canvas paths | No fonts, no external images |
| Paths as normalized vectors (0..1) | In local coordinate system |
| Glyph-ID remains stable | For future skin/exchange systems |

### §2.1 Glyph Registry (Modularität)

Glyphen werden NICHT im Rendering-Code hartcodiert, sondern ueber eine Registry geladen:

```
data/glyphs/default.json
{
  "HeavyInfantry": { "type": "path", "data": "M0,0 L1,1 M1,0 L0,1", "stroke": 3 },
  "Cavalry":       { "type": "path", "data": "M0,0 L1,1", "stroke": 3 },
  ...
}
```

- **Heute:** `type: "path"` — SVG-Pfade als Canvas-Vektoren
- **Morgen:** `type: "png"` — `src/renderer/canvas/png-glyph.ts` rendert PNG statt Pfad
- **Übermorgen:** `type: "sprite"` — Spritesheet-basiert fuer bessere Performance

Die Rendering-Logik (`renderUnit()`) fragt NUR die Registry ab. Sie weiss nicht ob ein Pfad, PNG oder Sprite kommt.
Glyph-IDs sind stabil. Ein Skin tauscht die JSON-Datei aus, nicht den Code.

### §2.2 Status Overlay (getrennt vom Glyph)

Status-Indikatoren (Cohesion-Punkte, Activation-Bar, Disorder-Rotation, Rout-Transparenz)
sind EIGENSTAENDIGE Rendering-Schichten die UEBER jedem Glyph-Typ funktionieren:

```
renderUnit(unit):
  renderGlyph(unit.category, theme)     // Pfad, PNG, egal
  renderStatus(unit.state, theme)       // Cohesion, Activation, Disorder
  renderOwner(unit.owner, theme)        // Rahmen
```

Ein neuer Skin kann den Glyph austauschen OHNE die Status-Logik anzufassen.
Umgekehrt: Neue Status-Typen (z.B. "Blessed") werden EINMAL implementiert und funktionieren mit ALLEN Glyphen.

## §3 Images

| Rule | Detail |
|------|--------|
| No external image URLs | All assets in build bundle |
| PNG for static assets | Canvas for procedural |

## §4 Deployment

| Rule | Detail |
|------|--------|
| Single `dist/` folder after build | No loose files outside bundle |
| `pixelsPerUd` computed from viewport+zoom | No hard-coded pixel values |

## §5 Export Rules

| Rule | Detail |
|------|--------|
| Replay screenshots | `Canvas.toDataURL()` with current theme |
| No private information in exports | Player-sensitive data excluded |

---

> **Design Notes (from original):** The font policy mandates local bundling — no external CDN dependencies. "Cinzel" is referenced as an example serif display font. All unit glyphs are Canvas vector paths with stable glyph IDs to enable future skin/exchange systems. Export rules protect player privacy by ensuring no hidden information leaks through screenshots.
