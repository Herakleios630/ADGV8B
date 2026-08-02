# Product Vision — Spec

> @specId: product-vision
> @source: docs/V3/product/VISION.md
> @status: V5
> @purpose: Defines the core product identity of Art de la Guerre as a precise command interface with the atmosphere of an ancient field map, establishing foundational design principles that guide all visual and interaction decisions.

---

## §1 Core Vision Statement

**Art de la Guerre is not a miniature table. It is a precise command interface with the atmosphere of an ancient field map.**

> *"The board is not an illustration of the battle, but a precise command interface with the atmosphere of an ancient field map. Every visual layer must either improve orientation, rule understanding, or decision speed."*

## §2 What It Is

A **digital general staff table** (Generalstabs-Tisch). The player looks at a battlefield resembling a hand-drawn military map from antiquity:

- **Parchment background** with subtle paper texture
- **NATO-inspired tactical symbols** for units (Canvas paths, not fonts)
- **Topographic markings** for terrain (contour lines, tree symbols, reed symbols)
- **Dark panels** as workspace — like the wooden frame around the map

The commander plans, commands, reacts. Not a toy. A tool.

## §3 What It Is NOT

- No miniature table with tin figures
- No 3D battlefield
- No photorealistic textures
- No exaggerated animations
- No "video game" — a tactical planning tool

## §4 Core Principles

| # | Principle |
|---|----------|
| 1 | **Rule clarity before atmosphere.** Every visual layer improves orientation, rule understanding, or decision speed. |
| 2 | **Parchment + Ink.** Board = warm beige. Symbols = clear black/dark paths. Panels = dark for focus. |
| 3 | **NATO-inspired, not NATO-compliant.** Tactical symbols are loosely based on NATO conventions but use custom Canvas glyphs. |
| 4 | **Status on the unit.** Activation state, cohesion, type — directly on the symbol, not only in the panel. |
| 5 | **Ghost before confirm.** No irreversible movement without preview. The player sees WHERE before confirming. |
| 6 | **Replaceable.** All glyphs are Canvas paths. Later replaceable with PNGs or other assets without changing rules. |
| 7 | **Dark as default.** Easy on the eyes, focused, gaming table atmosphere. |

## §5 Architecture Principle

```text
Rules (Rules Package)
  → Defines WHAT is legal

Product (Product Package)
  → Defines HOW it looks and feels

Implementation
  → Builds both together, but NEVER mixed
```

The Product Package is **NEVER rule authority**. It defines colors, not combat factors. It defines symbols, not movement ranges.

---

> **Design Notes (from original):** Draft document created 2026-07-15. Pure design intent, no code. The architecture principle establishes a strict separation: the Product Package must never define rule logic, canonical state changes, intent semantics, or resolver behavior.
