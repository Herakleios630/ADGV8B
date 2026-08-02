# ADR-001: Canonical Phase Barriers and Deferred Results

**Status:** Accepted

## Context

The approved lifecycle bundle requires ordered phases, simultaneous result application inside
Shooting and Combat, and non-interleaved Corps activations. A V3 implementation must represent
these requirements in canonical state rather than relying on UI sequencing or mutation timing.

## Decision

The canonical game state exposes an explicit lifecycle position:

```text
gameTurn
sequencePlayerId
phase: movement | shooting | combat | rout-pursuit | victory
activeCorpsId: CorpsId | null
activatedCorpsIds: CorpsId[]
pendingPhaseEffects: RuleEvent[]
```

The application layer may resolve individual shooting or combat interactions into pending Rule
Events, but must not mutate cohesion, rout status, removal, or other canonical effects until
the matching phase-resolution barrier is reached.

```text
resolve shooting interactions -> pending shooting effects
close shooting phase        -> apply all pending shooting effects atomically
enter combat phase          -> resolve combat interactions
close combat phase          -> apply all pending combat effects atomically
enter rout-pursuit phase    -> resolve downstream effects
```

Movement activates exactly one corps at a time. Starting a new corps is rejected until the
active corps is completed; a completed corps cannot become active again during that sequence.

## Consequences

- A unit that suffers a pending shooting result retains its pre-shooting capability while all
  shooting interactions for the phase are resolved.
- Combat starts from the state after all Shooting effects have been applied.
- Later resolvers return `RuleEvent[]` and diagnostics; the canonical reducer is the only
  component that applies phase-completion effects.
- UI, AI, network, replay, and scenario tooling observe the same state and cannot create an
  alternate phase ordering.

## Rule Traceability

- `operational.sequence-of-play.player-sequence.phase-order`
- `operational.sequence-of-play.shooting.simultaneous-results`
- `operational.sequence-of-play.combat.simultaneous-results`
- `operational.sequence-of-play.movement.corps-activation-boundary`