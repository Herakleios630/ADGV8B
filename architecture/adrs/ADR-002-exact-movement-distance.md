# ADR-002: Exact Movement Distance and Wheel Accounting

**Status:** Accepted

## Context

Movement Allowance is an exact rules budget. The rulebook describes a full 90-degree wheel by a
single unit as 1.5 UD for simplicity, but its measurement rule is the distance travelled by the
outermost front corner. Treating every wheel as a fixed 1.5 UD cost incorrectly rejects legal
partial wheels and accepts illegal wheels of different geometry.

## Decision

The geometry kernel calculates actual travel for every movement component in UD.

| Move component | Canonical budget accounting |
|---|---|
| Advance | Actual forward travel of the controlling front-edge point(s) |
| Wheel | Actual travel of the furthest-moving outer front corner |
| Slide | No movement-budget deduction when the normal slide rule applies |
| Quarter/Half Turn | Rule-defined UD cost, including applicable exceptions |

For a group wheel, the resolver checks the actual travel of every constituent unit and rejects
the move when any unit exceeds its applicable allowance. The outermost relevant corner supplies
the controlling measurement for the group movement representation.

The optional 1.5-UD figure for a full 90-degree single-unit wheel may appear only as a
human-facing quick-measurement aid. It is never an engine constant, legality shortcut, replay
value, or source of canonical state mutation.

## Consequences

- Partial wheels may consume fractional UD values.
- UI drag previews, AI simulations, scenario placement, replay validation, and multiplayer use
  the same exact geometry resolver.
- Tolerance and floating-point policy belong to the future Geometry Coordinate System ADR; they
  must not alter the rule's actual-distance semantics.

## Rule Traceability

- `movement.wheel.core`
- `operational.movement.allowance.standard`
- `operational.movement.allowance.terrain-and-group-selection`