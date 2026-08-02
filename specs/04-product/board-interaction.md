# Board Interaction Model — Spec

> @specId: board-interaction
> @source: docs/V3/product/BOARD_INTERACTION_MODEL.md
> @status: V5
> @purpose: Defines the complete interaction model for the Art de la Guerre battlefield board including mouse/touch input, keyboard shortcuts, the ghost pose system, context menu structure, mini-map behavior, and in-game menu.

@cross-refs: visual-direction.md, unit-visuals.md, screen-flows.md

---

> **Model:** Intent-based. No direct state mutation via UI. Every action = Intent &#8594; Resolver &#8594; Reducer &#8594; Projection.

## §1 Mouse / Touch

| Action | Behavior |
|--------|----------|
| **Left click** | Select unit. Shift+click = add/remove |
| **Left drag** | Movement (advance/wheel/slide depending on mode) |
| **Right click** | Context menu: Move / Charge / Rally / Cancel |
| **Middle-click drag** | Pan |
| **Scroll wheel** | Zoom (stepless 0.5x-3.0x) |
| **Hover** | Unit highlight + tooltip (name, cohesion, orders) |

## §2 Keyboard

| Key | Action |
|-----|--------|
| A | Advance mode |
| S | Slide mode |
| W | Wheel mode |
| T / Shift+T | Quarter-turn left/right |
| H | Half-turn |
| Enter | Commit |
| Escape | Reset / In-game menu |
| 1-9 | Corps selection (quick access) |

## §3 Ghost Pose (ADR-003)

- Drag shows blue semi-transparent unit at target
- Commit &#8594; sends Intent (Move, Charge, etc.)
- Reset &#8594; discards preview, unit snaps back
- Illegal move &#8594; red unit + diagnostic text

## §4 Context Menu

```
&#9492;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9496;
&#9474; Move             &#9474;
&#9474; Charge (Phase 6) &#9474;
&#9474; Rally            &#9474;
&#9474; &#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472; &#9474;
&#9474; Unit Info        &#9474;
&#9474; Cancel           &#9474;
&#9492;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9496;
```

## §5 Mini-Map

- Public units + terrain + viewport rectangle
- Click &#8594; camera jumps to position
- **Respects Player View:** Shows only what the player may see
- Ambush marker = gray diamond, content hidden
- No tactical overlays in current version

## §6 In-Game Menu (ESC)

```
&#9492;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9496;
&#9474; Save Game       &#9474;
&#9474; Load Game       &#9474;
&#9474; Options         &#9474;
&#9474; &#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472; &#9474;
&#9474; Exit to Menu    &#9474;
&#9492;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9496;
```

---

> **Design Notes (from original):** The interaction model is intent-based — the UI never directly mutates state. All user actions create Intents that flow through the Resolver pipeline. The ghost pose system (ADR-003) is mandatory: no irreversible action occurs without visual preview and explicit confirmation.
