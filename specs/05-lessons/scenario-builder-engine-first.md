# Scenario Builder Engine-First — Spec

> @specId: scenario-builder-engine-first
> @source: docs/spec/03-lessons-learned/scenario-builder-engine-first.md
> @status: V5
> @purpose: Ensure every placement, snap, and group formation in the scenario builder uses the exact same engine functions as the game.

## §mistake — What Went Wrong

- Unit placement via hardcoded coordinates (`x: 20.5, y: 15.3`)
- Hours of manual fine-tuning
- No snap-to-contact, no group formation in the builder
- Builder code SEPARATED from game engine → different validation logic
- Status injection only via workarounds

## §root-cause — Why It Happened

The scenario builder was treated as a separate tool with its own codebase. Developers duplicated validation logic into the builder instead of calling the engine functions directly. Over time, the builder's validation diverged from the game engine's validation, so scenarios that passed in the builder could fail in the game.

## §constraint — V5 Rule

> **Every placement, every snap, every group formation in the Scenario Builder uses EXACTLY the same engine functions as the real game. The builder is a UI layer over the engine — no separate logic.**

### Placement Descriptor System

#### Relative Positioning (Not Coordinates)

```typescript
type PlacementDescriptor =
  | { type: 'absolute'; x: number; y: number; facing: number }
  | { type: 'relative'; anchor: UnitId; position: RelativePosition; distance: number; facing: FacingMode }
  | { type: 'contact'; anchor: UnitId; edge: 'front' | 'flank-left' | 'flank-right' | 'rear'; offset?: number }
  | { type: 'in-group'; groupId: GroupId; position: { rank: number; file: number } };

type RelativePosition = 'in-front' | 'behind' | 'left-of' | 'right-of';
type FacingMode = 'toward-anchor' | 'away-from-anchor' | 'same-as-anchor' | 'opposite-anchor' | number;
```

#### Three Input Paths (Share the Same Engine)

1. **Scenario JSON** — manual or machine-generated
2. **Visual Editor** — Drag & Snap (Canvas)
3. **Natural Language → JSON** — "Build scenario X" → Parser → Engine

### Engine Functions (Must Be Built in Phase 1-3)

| Function | Description |
|----------|-------------|
| `resolvePlacements()` | Relative → Absolute resolution |
| `snapToContact()` | Snap into Front/Flank/Rear contact |
| `formGroup()` | Group snap (ALSO used by Movement!) |
| `validatePlacement()` | Deployment validation |
| `injectScenarioState()` | Inject phase/status/cohesion |

### Scenario Test Format (Playwright Replacement)

```json
{
  "scenario": "charge-front",
  "units": [...],
  "actions": [...],
  "expected": { "contactType": "front", "phase": "melee" }
}
```

→ `runScenario()` → asserts state → <10ms, no browser, deterministic.

**@cross-ref:** V5 AGENTS.md §Scenario Testing Policy — Scenarios are JSON files tested via the engine, not via Playwright. The `runScenario()` function is the integration test harness. Every engine function that affects unit placement must work identically whether called from the game UI or the scenario builder. V5 `test/scenario/` directory contains all scenario JSON files.

## §detection — How To Catch It

1. **CI: Duplicate logic detection.** Any function in `src/scenario/` or `src/ui/` that computes placement, snap, or group formation must delegate to `src/engine/` functions. A grep for coordinate math (`xUd`, `yUd`) in UI or scenario code outside `src/engine/` triggers a warning.
2. **Scenario test suite:** Every placement descriptor type (`absolute`, `relative`, `contact`, `in-group`) must have at least one scenario test that verifies the resolved absolute coordinates match expected values.
3. **Code-review rule:** Any PR that adds placement or snap logic outside `src/engine/` is blocked. The builder imports engine functions, never reimplements them.
4. **Contract test:** The same scenario JSON run through `runScenario()` and manually executed in the game must produce identical unit positions. If they diverge, the builder is using different logic.
