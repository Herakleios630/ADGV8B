# ADR-008: Intent, Rule Event, Resolution Result, and Diagnostic Contract

**Status:** Accepted

## Context

Every V3 surface must request the same rule outcome without owning rule logic. UI interactions,
AI policy, network messages, replay playback, and Scenario Contracts therefore need one
intent-to-resolution boundary. Accepted lifecycle ADRs already require pure resolvers to return
Rule Events and Diagnostics, and reserve canonical mutation for the reducer.

## Proposed Contract

An **Intent** is an immutable request to attempt one named action. It contains an `intentId`,
actor identity, action type, action payload, the pinned `rulesetReleaseId`, and references to
any deterministic RNG inputs required for that attempt. An Intent states what the actor tries to
do; it never contains an asserted legal result or a state mutation.

A pure resolver receives canonical state, one Intent, the pinned Ruleset Release, and the
recorded RNG inputs. It returns one **Resolution Result** containing:

- the input `intentId` and `rulesetReleaseId`;
- the Rule Fact, Procedure, and Decision Table IDs evaluated for the result;
- ordered `ruleEvents`, which describe accepted state changes but do not mutate state;
- ordered `diagnostics`, which explain rejection, incompleteness, or non-fatal information; and
- a disposition of `accepted`, `rejected`, or `pending-phase-barrier`.

A result is `accepted` only when the resolver emitted an event sequence that the canonical
reducer may apply. A result is `rejected` when it emits no state-changing Rule Events; its
Diagnostics identify the failed condition without exposing private information through a Player
View. A result is `pending-phase-barrier` when accepted Events must wait for the lifecycle
barrier defined by ADR-001.

The application layer validates the release pin, invokes the pure resolver, records the Intent,
RNG inputs, Resolution Result, and emitted Rule Events in replay order, and sends only accepted
Events to the canonical reducer. The reducer applies Events atomically at the correct phase
barrier and never re-evaluates legality from UI, AI, network, or replay input.

```text
Player View -> Intent
canonical state + Intent + pinned release + recorded RNG
  -> pure resolver
  -> Resolution Result { RuleEvent[], Diagnostic[] }
  -> canonical reducer at lifecycle barrier
  -> canonical state
  -> Player View projection
```

## Consequences

- No UI, AI policy, network adapter, Scenario fixture, or replay viewer may mutate canonical
  state or construct a state-changing Rule Event directly.
- Every resolver result is traceable to the exact Release records it evaluated; a Scenario may
  assert this traceability without establishing a missing rule.
- Replay determinism comes from recorded Intent order, pinned release ID, recorded RNG inputs,
  and the reducer-applied Event sequence, not from recomputing a UI interaction.
- Concrete Intent, Rule Event, and Diagnostic type vocabularies remain future domain contracts;
  this ADR establishes only their common envelope and ownership boundary.

## Rule Traceability

- `operational.sequence-of-play.player-sequence.phase-order`
- `operational.sequence-of-play.shooting.simultaneous-results`
- `operational.sequence-of-play.combat.simultaneous-results`
- `operational.sequence-of-play.movement.corps-activation-boundary`