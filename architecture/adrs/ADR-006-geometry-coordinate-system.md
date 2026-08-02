# ADR-006: Geometry Coordinate System and Precision Policy

**Status:** Accepted

## Context

The Foundation release pins measurement, orientation, base profiles, and contact vocabulary.
Scenario Contracts now require canonical initial state and expected canonical-state deltas. Both
need one shared coordinate and facing convention so UI, AI, replay, scenarios, and pure geometry
resolvers cannot interpret the same pose differently.

Two existing project documents disagree:

| Document | Stated convention |
| --- | --- |
| `docs/V3-build-guide.md`, P4 | `angleRad = 0` is down; forward vector is `(sin, cos)`. |
| `AGENTS.md`, Scenario-JSON format | `facing_degrees = 0` is right, `90` is down, `180` is left, `270` is up. |

Neither document is rule authority for this architectural convention. The conflict must be
resolved explicitly rather than normalized by an adapter or UI-only conversion.

## Decision

Canonical positions use `{ xUd, yUd }` in Unit Distances. The axes follow the board/canvas
orientation: positive `xUd` is right and positive `yUd` is down. Pixels are a renderer-only
projection and may never appear in canonical state, rule events, replay data, AI observations,
or scenario expectations.

Canonical facing uses `facingDegrees`, normalized to the half-open range `[0, 360)`: `0` points
right, `90` down, `180` left, and `270` up. Positive rotation is clockwise. For
`theta = facingDegrees * PI / 180`, the unit forward vector is `(cos(theta), sin(theta))` and
its right-lateral vector is `(-sin(theta), cos(theta))`.

A Unit pose represents its base centre. Given forward vector `f`, right-lateral vector `r`, base
width `w`, and base depth `d`, derive the canonical edges as follows:

- front centre: `position + f * (d / 2)`;
- rear centre: `position - f * (d / 2)`;
- right flank centre: `position + r * (w / 2)`;
- left flank centre: `position - r * (w / 2)`.

Base dimensions remain source-locked Ruleset Release data. Geometry never substitutes a visual
sprite dimension or a pixel measurement for `w` or `d`.

## Precision and Tolerance Policy

Canonical coordinates and facing are finite JSON numbers in UD/degrees. Resolvers retain full
numeric precision during calculations and round only for display. Every geometric comparison
uses the named kernel constant `GEOMETRY_TOLERANCE_UD = 1e-9`; it is a technical comparison
tolerance, not a game-rule distance, and must be used consistently by contact, distance, wheel,
scenario, and replay validation. No resolver may define its own epsilon.

The V3 repository seed must place this constant in one kernel geometry-policy module and record
the policy identifier in scenario/replay metadata. Equal inputs, a pinned Ruleset Release, and
the same policy identifier must yield the same canonical result.

## Consequences

- Scenario Contracts may now claim canonical numeric poses and edge-derived expectations using
  this convention.
- No resolver, renderer, scenario loader, AI policy, or replay format may choose or translate a
  facing convention independently.
- Existing V2 build-guide `angleRad = 0` guidance is superseded for V3 by this ADR.
- The Foundation release remains a rules-data release and still does not authorize a geometry
  implementation without its required Scenario Contracts.

## Rule Traceability

- `GEOMETRY_TOLERANCE_UD` (1e-9 kernel constant, used as comparison tolerance)
- `operational.geometry.orientation`
- `data/tables/Table_Page_7.json`