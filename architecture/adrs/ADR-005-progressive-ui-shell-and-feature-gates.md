# ADR-005: Progressive UI Shell and Feature Gates

**Status:** Accepted

## Context

The eventual V3 application needs a complete, navigable product shape before every rule phase is
implemented. This lets users inspect the intended flow and lets builders integrate finished
vertical slices gradually. Previous projects risked treating a clickable UI as proof that a game
phase worked, allowing UI state to bypass rule state or invent temporary rule behavior.

## Decision

Build an early UI shell with all screens and ordered phase locations visible. Each location has a
declarative feature gate:

```text
placeholder -> inspectable -> available -> playable
```

- `placeholder`: visible route/panel, no canonical action, no phase bypass.
- `inspectable`: read-only scenario/replay or rule-data inspection.
- `available`: accepts intents backed by a resolver, reducer, release facts, and diagnostics.
- `playable`: the complete phase exit condition and all mandatory dependent slices are available.

The gate is configuration derived from a pinned Ruleset Release and verified implementation
capabilities. It is not a UI-only boolean. The phase registry rejects a transition into a phase
whose required capability is unavailable in a normal game. Developer fixtures may open a
read-only inspection state but cannot create a valid replay that bypasses a phase.

## Screen and Phase Model

```text
START
  -> New Game | Army Builder | Load | Options | Replay | AI Match
SETUP
  -> ordered setup sub-states, each separately gated
BATTLE
  -> Corps Activation (orders include Movement/Charge/Rally)
  -> Shooting -> Melee -> Rout/Pursuit -> Victory
```

Movement is an order within Corps Activation. It must not appear as an independent battle phase
in canonical lifecycle, replay, or AI control.

## Consequences

- A user can navigate the planned application without pretending unavailable rules work.
- UI controls advertise capability status and render placeholders deterministically.
- Implemented Shooting may be demonstrated through a release-pinned scenario while Movement
  remains a placeholder; that demonstration is not a full legal game unless its entry state is a
  valid scenario fixture.
- AI-vs-AI uses only `available`/`playable` phases and cannot step through placeholders.
- Unit visuals may be carried forward from V2 as an explicitly non-authoritative asset/design
  reference. Their rules behavior comes only from V3 release records.
- No UI module may contain CP cost, movement distance, combat factor, or legality calculations.

## Required Capability Manifest

Every implementation repository declares a versioned capability manifest:

```json
{
  "rulesetReleaseId": "adg-v4-standard-200-r1",
  "capabilities": {
    "start": "playable",
    "setup.initiative": "available",
    "battle.corps-activation": "placeholder",
    "battle.shooting": "inspectable"
  }
}
```

CI validates that each `available` or `playable` capability names its required release IDs,
scenario IDs, resolver IDs, and phase contract. The UI only reads this manifest.