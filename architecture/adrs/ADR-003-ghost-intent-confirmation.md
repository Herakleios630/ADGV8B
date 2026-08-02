# ADR-003: Ghost Intent and Final-Position Confirmation

**Status:** Accepted

## Context

ADG players commonly state an intended final position, adjust a unit while measuring, and then
verify that the declared result is legal. A digital rules engine must preserve that intent-based
workflow without treating each intermediate pointer position as a canonical movement or as a
rule violation.

The rulebook advises players to specify their intentions during moves. The approved ZOC core
bundle additionally requires alignment and distance restrictions to be evaluated against the
declared final result of a non-charge movement.

## Decision

Movement editing has two distinct states:

```text
canonical position + move intent -> mutable Ghost position -> Confirm validation -> RuleEvent[] -> canonical reducer
```

- The Ghost is a non-canonical proposal for the currently selected unit or group.
- During proposal editing, the UI may show measurements and provisional diagnostics, but an
  intermediate Ghost position neither mutates canonical state nor rejects the proposal.
- `Confirm` evaluates the final Ghost position against the canonical start position and all
  applicable locked rules. A failed validation commits no event and leaves canonical state
  unchanged.
- A successful validation emits the deterministic RuleEvent sequence that the canonical reducer
  applies atomically.

For ZOC movement, the alignment, front-edge-distance, and retained-ZOC conditions compare the
canonical start position with the final Ghost position at Confirm. Intermediate Ghost positions
may temporarily fail those conditions.

## Consequences

- Pointer movement, UI preview, AI planning, replay recording, and network replication do not
  create alternative intermediate game states.
- The engine checks the same intended end state a tabletop opponent would measure and accept.
- Diagnostics distinguish `preview` from `confirm` without weakening canonical legality.
- This ADR does not permit an end position that fails a rule; it only prevents transient editing
  positions from being treated as moves.

## Evidence

- `rules-v4-300dpi-extract`, p.11, Moves: players are advised to specify intended movement
  outcomes in advance.
- `zoc.movement.geometric-restrictions`: final-position ZOC geometry, approved 2026-07-15.