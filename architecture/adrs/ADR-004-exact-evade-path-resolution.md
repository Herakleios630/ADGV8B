# ADR-004: Exact Evade Path Resolution

**Status:** Proposed

## Context

Evade is a constrained movement procedure, not a teleport to a final position. Its legality and
distance depend on the actual route after initial orientation: an optional direction wheel,
straight travel, obstacle detection at a stated threshold, and only then permitted avoidance
manoeuvres. End-position-only validation loses the point where a footprint first encounters an
obstacle and was a known source of incorrect behaviour in earlier implementations.

The approved Evade entry rules require a pre-movement blocked check. The partially approved
Evade movement bundle fixes the adjusted-distance table, straight-path requirement, response
threshold, slide/wheel limits, and distance accounting. The remaining special-interactions fact
is deliberately not assumed by this ADR.

## Proposed Decision

The engine resolves Evade as an ordered, exact geometry trace in UD:

```text
canonical start
  -> initial orientation
  -> blocked-evade pre-check
  -> recorded D6 adjustment event
  -> optional charge-direction wheel
  -> traced straight segment(s)
  -> exact obstacle encounter / legal avoidance segment(s)
  -> final Evade outcome
```

- Every segment is evaluated with the moving unit's full swept footprint, never its centre point
  or final footprint alone.
- The resolver calculates the first relevant obstacle encounter before moving the Ghost. It must
  begin a response at the rule-defined one-UD threshold, or at the minimum earlier-than-threshold
  point required for a legal wheel. It cannot wait for physical overlap and retroactively claim
  an avoidance.
- For each encountered obstacle, the resolver first enumerates legal slides up to one UD. A
  wheel is considered only when no legal slide avoids that obstacle, matching the rulebook's
  `if ... cannot be avoided by a slide` ordering. This is not a UI preference or a heuristic.
- When a wheel is required, the resolver solves its smallest geometrically legal start point,
  wheel amount, and return direction. The wheel must be the minimum necessary and deviate as
  little as possible from the initial evade direction. A later compensating wheel is permitted
  only when it remains within the total wheel limit and is necessary to restore the legal escape
  route after the obstacle.
- A legal slide or wheel becomes an explicit next path segment. Its exact length or outer-corner
  travel is deducted from the same adjusted Evade distance budget before later travel.
- The resolver preserves the rulebook's direction: it traces the intended legal escape route and
  consumes as much of the adjusted distance as the legal resolved route permits. It must not
  select a shorter route or a closer final position merely as an implementation shortcut.
- If several legal player-intended Ghost routes remain, the UI presents their measured outcomes;
  `Confirm` validates the selected complete trace. The engine never silently chooses a route.
- The random D6 value and the accepted sequence of geometry segments are canonical RuleEvents,
  so replay, AI, network, and UI validate the same result.

## Consequences

- Obstacles, terrain boundaries, friendly footprints, camps, table edges, and interpenetration
  decisions are evaluated along the actual movement route.
- UI preview can render the trace and its remaining distance, but cannot approve a path merely
  because the Ghost endpoint is clear.
- Geometry precision/tolerance policy belongs to the future Geometry Coordinate System ADR and
  must be shared by normal movement, Evade, charge, and conformation.
- This ADR is non-binding until the Evade movement bundle is fully approved. It establishes no
  missing special-interaction rule and must be accepted explicitly before code is authorized.

## Required Regression Fixtures Before Implementation

The first Evade resolver is not authorized without source-backed geometry scenarios covering:

1. A clear straight-line Evade using its full legal distance.
2. A one-UD slide that avoids an obstacle and therefore prevents a wheel.
3. A wheel that must begin before one UD because beginning at one UD cannot clear the obstacle.
4. A required wheel followed by the minimum legal return wheel behind the obstacle.
5. A blocked Evade where no legal slide or wheel path exists.
6. A group split required by Errata E8, retaining its single distance roll.
7. A path whose final endpoint is clear but whose swept footprint intersects an obstacle, which
   must be rejected.

## Rule Traceability

- `operational.evade.initial-orientation`
- `operational.evade.blocked-precheck`
- `operational.evade.direction.optional-charge-direction-wheel`
- `operational.evade.distance.adjustment`
- `operational.evade.path.straight-line-and-obstacle-trigger`
- `operational.evade.path.avoidance-manoeuvre-limits`
- `operational.evade.group-splitting-errata`