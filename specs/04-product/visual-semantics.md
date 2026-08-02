# Visual Semantics — Spec

> @specId: visual-semantics
> @source: docs/V3/product/VISUAL_SEMANTICS.md
> @status: V5
> @purpose: Defines the meaning of colors (via semantic tokens), visual state representations, and hidden information display rules for Art de la Guerre.

@cross-refs: visual-direction.md, unit-visuals.md

---

## §1 Color Semantics (via Tokens, not Fixed p1/p2)

| Token | Meaning | Context-Dependent? |
|-------|---------|:---:|
| `owner.self` | Player's own units | Yes — Player View maps to color |
| `owner.opponent` | Enemy units | Yes |
| `owner.neutral` | Third parties (later) | Yes |
| `selection` | Selection, focus, active mode | No — always gold |
| `warning` | Already moved, warning | No — always yellow |
| `illegal` | Blocked, error, danger | No — always red |
| `preview` | Ghost pose, preview | No — always blue-transparent |
| `success` | Legal, success, confirmed | No — always green |
| `inactive` | Stub, placeholder | No — always gray |
| `command-range` | In command range | No — always blue-transparent |
| `threat` | MTE line, ZOC hint | No — always red |

The active **Player View** maps `owner.self` and `owner.opponent` to concrete colors. Never hard-wire `p1=red, p2=blue`.

## §2 State Semantics

| State | Visual |
|-------|--------|
| **Unit not moved** | White front bar |
| **Unit already moved** | Yellow front bar + hatching |
| **Unit MUST move (Impetuous)** | Red front bar + exclamation mark |
| **Unit selected** | Gold border, glow |
| **Unit outside command range** | Red info text "OUT OF RANGE" |
| **Unit in ZOC** | ZOC/Movement-Restriction from Player View / Resolver. **Product package does NOT define ZOC geometry.** |
| **Illegal move** | Red ghost pose + diagnostic text |
| **Legal move** | Blue ghost pose |
| **Disordered** | Glyph rotated (5-10&#176;) |
| **Routed** | Grayed out (alpha 0.4) |
| **Hidden (Ambush)** | Gray diamond &#9670; for opponent (marker), content only for owner |
| **Commander** | Golden circle + star |
| **Placeholder (Stub)** | Gray text "Coming Soon" |

## §3 Hidden Information

| Rule | Detail |
|------|--------|
| Ambush marker | Publicly visible (gray diamond). Content: ONLY for owner |
| Battle Plan (S11) | NEVER in opponent's view — neither visually nor in logs |
| Mini-Map | Respects Player View (shows only public information) |

---

> **Design Notes (from original):** Color semantics use token-based abstraction so Player View can remap colors without affecting the semantic meaning. The ZOC geometry is explicitly NOT defined by the product package — it belongs to the Rules Package. Hidden information rules are critical for hotseat and multiplayer trust models.
