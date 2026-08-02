# Product Package — Spec

> @specId: product-readme
> @source: docs/V3/product/README.md
> @status: V5
> @purpose: Index and orientation document for the entire Art de la Guerre Product & Visual Direction Package — defines what the package is, reading order, deployment decisions, and prohibitions.

@cross-refs: product-vision.md, visual-direction.md, unit-visuals.md, terrain-visuals.md, terrain-footprint.md, board-interaction.md, zoom-density.md, screen-flows.md, capability-states.md, ux-ia.md, visual-semantics.md, accessibility.md, assets-fonts.md, i18n.md, design-validation.md

---

> **Status:** Draft. No code. Pure planning.

## §1 What This Package Is

The **Product & Visual Direction Package** for Art de la Guerre. It defines HOW the game looks and feels — not WHAT is rule-compliant (that is `docs/V5/rules/`).

This package is **not rule authority**. It must not define rule geometry, visibility, release scopes, intent semantics, or resolver behavior.

## §2 Reading Order

| # | File | Content | Priority |
|---|------|---------|:---:|
| 1 | `product-vision.md` | Core vision + guiding principle | &#128308; |
| 2 | `visual-direction.md` | All 10+ binding design decisions | &#128308; |
| 3 | `unit-visuals.md` | Per category: glyph, colors, status bars, zoom levels | &#128308; |
| 4 | `terrain-visuals.md` | 4-layer model per terrain type | &#128308; |
| 5 | `terrain-footprint.md` | Separation footprint vs. decoration (derived from #4) | &#128308; |
| 6 | `board-interaction.md` | Drag, ghost, hover, context menu, zoom/pan, keyboard | &#128308; |
| 7 | `zoom-density.md` | Zoom levels, overlay priority, label fallbacks | &#128308; |
| 8 | `screen-flows.md` | Start, New Game, Army Builder, Setup, Battle, Victory | &#128993; |
| 9 | `capability-states.md` | Feature-gate matrix per phase | &#128993; |
| 10 | `ux-ia.md` | Panel layout, info hierarchy, diagnostics, inspector | &#128993; |
| 11 | `visual-semantics.md` | Meaning of colors, icons, states | &#128993; |
| 12 | `accessibility.md` | Color blindness, contrast, keyboard, reduced motion | &#128994; |
| 13 | `assets-fonts.md` | Local fonts, Canvas paths, export rules | &#128994; |
| 14 | `i18n.md` | English-first, diagnostic codes, l10n plan (before M6) | &#128994; |
| 15 | `design-validation.md` | How to verify visual decisions are adhered to (before M6) | &#128994; |

&#128308; = Mandatory before first code. &#128993; = Mandatory before UI shell. &#128994; = Mandatory before M6.

## §3 Deployment Decisions

| Decision | Value |
|----------|-------|
| Platform | **Web browser.** No desktop client. Server hosted, clients join via browser |
| Offline mode | **No.** Always server connection |
| Hotseat | **Yes.** Two players on one computer. Player-View-Switch needed (battle plan protection) |
| Army data | **JSON.** Schema-validated, machine-readable |
| Server model | Authoritative server. Clients send intents, server resolves |

## §4 Prohibited

| # | Prohibition |
|---|------------|
| 1 | This package defines no rule logic |
| 2 | No canonical state changes via visual decisions |
| 3 | No intent semantics from UI design |
| 4 | No direct legacy asset imports (inspiration only) |
| 5 | No external font CDN or asset dependencies |

---

> **Design Notes (from original):** Created 2026-07-15 from OpenCode + GPT counter-review, unit-rendering.md, ADR-005, and DELIVERY_ROADMAP.md. The three-tier priority system (red/yellow/green) maps to implementation milestones: red specs are required before any code, yellow before UI shell, green before M6 milestone. The prohibitions section is binding — the Product Package must never encroach on rule authority.
