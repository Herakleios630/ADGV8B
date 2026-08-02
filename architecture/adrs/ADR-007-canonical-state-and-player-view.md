# ADR-007: Canonical State and Player-View Projection

**Status:** Accepted

## Context

Standard 200 setup contains information that is both rule-relevant and deliberately hidden:
Battle Plans name flank marches and Ambush composition; unrevealed Ambushes behave as enemy
units while exposing only their marker; a Corps in Ambush or on Flank March still activates
while hidden or off-table. A UI, AI, replay viewer, or network client that reads canonical state
directly would leak private information and could make illegal decisions.

## Proposed Decision

The canonical state is the sole complete game truth. It retains every Rule-relevant fact,
including private Battle Plan declarations, real/fake Ambush status, Ambush Unit assignments,
Flank-March assignments and entry edge, and off-table Corps state.

Every player-facing surface receives a pure, read-only Player View derived from canonical state,
the requesting player identity, and the current lifecycle position. The projection must:

- expose all public terrain, Camps, Fortifications, visible Units, public Ambush Markers, phase,
  and public outcomes;
- expose the requesting player's own private Battle Plan, Ambush contents, and Flank-March data;
- suppress the opponent's unrevealed Ambush contents, real/fake status, private Battle Plan,
  hidden Unit identities/positions, and Flank-March assignment or entry edge;
- preserve public rule effects of a hidden object without exposing its hidden content; and
- derive visibility on every projection rather than storing a separately mutable player-view
  state.

Resolvers consume canonical state and never a Player View. UI, AI policy, network output,
replay presentation, and Scenario player-visible assertions consume Player Views only. A
canonical replay/audit artifact is restricted to authorized local/server inspection; a shared
replay view is projected for a declared viewer identity and lifecycle point.

## Projection Boundary

```text
canonical state + viewer identity + lifecycle position
  -> pure projection
  -> Player View
  -> UI / AI policy / network payload / replay presentation / scenario-visible assertion
```

No Player View may contain an identifier, count, flag, diagnostic detail, or serialized field
from which hidden Battle Plan or Ambush information can be reconstructed. Diagnostics are
projected under the same rule: an opponent receives only the public reason and result, never a
private failure condition.

## Consequences

- A hidden/off-table Corps can receive canonical activation and CP processing without becoming
  visible to the opponent.
- Ambush discovery/reveal changes projection visibility through canonical Rule Events; a UI or
  network client cannot reveal an Ambush by changing a local flag.
- A Scenario Contract must specify both canonical preconditions and Player-View preconditions;
  it may assert that a private field is absent from an opponent view.
- A resolver, reducer, or replay auditor may never use a projected view as a substitute for
  canonical state.

## Rule Traceability

- `setup.battle-plan.required-corps-flank-march-and-ambush-information`
- `setup.ambush.unrevealed-treatment-movement-restriction-and-charge-prohibition`
- `setup.ambush.discovery-resolution-deployment-and-voluntary-reveal`
- `setup.ambush-marker.fake-marker-and-battle-plan-unit-assignment`
- `setup.corps.standard-table-deployment-boundaries-terrain-and-completion-disclosure`
- `operational.sequence-of-play.movement.hidden-and-off-table-corps-must-activate`
- `terrain.visibility.physical-units-visible-and-known`