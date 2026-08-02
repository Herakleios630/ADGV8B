# Architecture Kit

Architecture documents in this directory are binding only after their relevant rule bundles are
approved. They explain how to implement rules; they never establish what the rules are.

## Required Contracts Before Code

| Contract | Required by | Must answer |
|---|---|---|
| Geometry Coordinate System | Geometry/contact | Coordinate origin, facing convention, precision, tolerance, standard measurement geometry |
| Canonical State and Player View | Setup/lifecycle | Which truth is authoritative and which data each player can see |
| Intent/Event/Resolution | Lifecycle | How a requested action becomes pure rule events and canonical state changes |
| Ruleset Release Loader | All code | How a feature pins facts, procedures, and tables to a release |
| Deterministic RNG and Replay | Setup/combat | Seed ownership, random draws, replay identity, and auditability |
| Resolver Ownership | All code | Application orchestration, pure resolver boundaries, and reducer responsibilities |

## Accepted Decisions

- [ADR-001: Canonical Phase Barriers and Deferred Results](ADR-001-canonical-phase-barriers.md)
- [ADR-002: Exact Movement Distance and Wheel Accounting](ADR-002-exact-movement-distance.md)
- [ADR-003: Ghost Intent and Final-Position Confirmation](ADR-003-ghost-intent-confirmation.md)
- [ADR-005: Progressive UI Shell and Feature Gates](ADR-005-progressive-ui-shell-and-feature-gates.md)
- [ADR-006: Geometry Coordinate System and Precision Policy](ADR-006-geometry-coordinate-system.md)
- [ADR-007: Canonical State and Player-View Projection](ADR-007-canonical-state-and-player-view.md)
- [ADR-008: Intent, Rule Event, Resolution Result, and Diagnostic Contract](ADR-008-intent-event-resolution-contract.md)
- [ADR-009: Ruleset Release Loader and Version Pinning](ADR-009-ruleset-release-loader-and-version-pinning.md)
- [ADR-010: Deterministic RNG and Replay Identity](ADR-010-deterministic-rng-and-replay-identity.md)
- [ADR-011: Resolver Ownership and Application Orchestration](ADR-011-resolver-ownership.md)
- [ADR-012: Foundation Geometry Scenario Payload Profile](ADR-012-foundation-geometry-scenario-profile.md)
- [ADR-013: Authoritative Multiplayer Intent Exchange](ADR-013-authoritative-multiplayer.md)
- [ADR-014: Save Snapshot, Replay Continuation and Compatibility](ADR-014-save-snapshot-and-replay.md)
- [ADR-015: AI Policy, Legal Intent and Headless Host Boundary](ADR-015-ai-policy-and-headless.md)
- [ADR-016: Runtime Failure, Logging and Privacy Boundary](ADR-016-runtime-failure-and-logging.md)
- [ADR-017: Deployment and Trust Model](ADR-017-deployment-and-trust.md)

## Proposed Decisions

- [ADR-004: Exact Evade Path Resolution](ADR-004-exact-evade-path-resolution.md)

## Non-Negotiable Direction

```text
UI / AI / Network intent
        -> application use case
        -> pure rule resolver
        -> RuleEvent[] + diagnostics
        -> canonical state reducer
        -> player-visible projection
        -> UI / replay / AI / network
```

No UI component, scenario editor, AI policy, or network adapter may decide rule legality or
mutate canonical game state directly.