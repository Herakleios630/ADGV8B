# ADR-012: Foundation Geometry Scenario Payload Profile

**Status:** Accepted

## Context

The Foundation release contains source-locked orientation vocabulary, standard base profiles,
and an accepted coordinate convention. Its first reserved Scenario Contract,
`geometry-orientation-vocabulary`, is therefore rule-ready. The second reserved geometry
scenario remains blocked because the core bundle deliberately excludes diagram-derived area
boundaries for flank, rear, and directly-in-front classification.

The current Scenario Contract schema intentionally leaves state, Intent, Event, Diagnostic, and
delta payloads opaque. It has no output slot for a read-only geometry observation. Creating a
fixture now would either invent event vocabulary for a non-mutating query or misuse a state-delta
field to carry an observation.

## Proposed Contract

Add a versioned **Foundation Geometry Scenario Profile** for read-only geometry observations.
It applies only to scenarios that derive geometry from public unit poses and does not establish a
gameplay action, phase transition, or Rule Event type.

The profile's canonical input vocabulary is:

```text
geometryPolicyId
units[]: {
  unitId,
  baseProfileId,
  position: { xUd, yUd },
  facingDegrees
}
```

- `geometryPolicyId` identifies the ADR-006 precision/tolerance policy.
- `baseProfileId` resolves only through the Scenario's pinned Ruleset Release Decision Table.
- `position` and `facingDegrees` use ADR-006 without coordinate conversion.
- The profile contains only public test units; it neither represents hidden information nor
  replaces canonical game state for a future game.

The profile adds a read-only **Observation Request** rather than a state-changing Intent. An
Observation Request names its requested geometry derivation and subject Unit IDs. Its expected
output is an ordered **Observation Result** with exact numeric geometry values and the Rule
Fact/Decision Table IDs used. It emits no Rule Events, Diagnostics, canonical-state delta, or
player-visible delta.

The Scenario schema evolves only after this ADR is accepted. It must distinguish a
`rule-resolution` contract from a `geometry-observation` contract, require the existing
Intent/Expected-Delta fields for `rule-resolution`, and require an Observation Request/Result
for `geometry-observation`. A geometry-observation runner uses the accepted geometry policy and
pinned release, but never calls a gameplay resolver or canonical reducer.

```text
pinned release + public geometry profile + Observation Request
  -> pure geometry derivation
  -> Observation Result
```

## Scope Boundary

After acceptance, `geometry-orientation-vocabulary` may be authored using only:

- `GEOMETRY_TOLERANCE_UD` (1e-9 kernel constant);
- `operational.geometry.orientation`;
- `data/tables/Table_Page_7.json`;
- `operational.geometry.most-in-front`;
- `operational.geometry.directly-in-front`; and
- `data/tables/Table_Page_7.json`.

`geometry-relative-position-classification` may be authored against Foundation r3 only for
candidates with a non-empty interior part inside the directly-in-front strip and a unique
greatest base portion. Outside-tangency-only membership and equal-greatest-portion cases remain
excluded. These constraints apply to `geometry.relative-position.on-flank`,
`geometry.relative-position.on-rear`, and `geometry.targeting.directly-in-front` observations.

## Consequences

- The first Geometry fixture can verify canonical pose and edge derivation without pretending a
  read-only query mutates game state.
- The second Geometry fixture cannot silently choose area shapes from illustration or intuition.
- Later game-action scenarios retain the ADR-008 Intent -> Resolution Result -> Rule Event path.
- The generic Scenario Contract stays portable; this profile adds only a narrow, explicit
  observation alternative.

## Rule Traceability

- `geometry.measurement.ud-scale`
- `geometry.orientation.front-rear-flanks`
- `basing.standard-dimensions-for-measurement`
- `basing.multi-base-integrity`
- `basing.standard-profiles`