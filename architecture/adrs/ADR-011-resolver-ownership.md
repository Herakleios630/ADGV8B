# ADR-011: Resolver Ownership and Application Orchestration

**Status:** Accepted

## Context

The accepted architecture contracts establish canonical state, Player Views, Intent/Resolution
Results, release pins, deterministic RNG, replay identity, and phase barriers. A future V3
repository still needs one ownership map that prevents a UI, AI policy, network adapter, replay
tool, or phase registry from becoming a second rule engine.

This decision assigns technical responsibility only. It does not assign or define any ADG rule,
phase-specific action, event vocabulary, value, or legality condition.

## Proposed Contract

Every rule-bearing feature is owned by one named **phase/domain resolver** and one application
use case. The resolver is the sole owner of legality evaluation and rule-effect calculation for
its declared Intent types. It is pure: it receives canonical state, one Intent, the pinned Loaded
Ruleset Release, and recorded RNG inputs; it returns only a Resolution Result.

The application use case owns orchestration, not rule decisions. It:

1. accepts an Intent from a UI, AI, network, replay, or Scenario adapter;
2. verifies the capability gate, canonical lifecycle position, release pin, and RNG-input
   availability before resolver invocation;
3. invokes the owning pure resolver;
4. records Intent, inputs, Result, and accepted Events in replay order; and
5. forwards accepted Events to the canonical reducer or the relevant pending-phase-effect queue.

The canonical reducer is the sole canonical-state mutation owner. It accepts only Events from a
Resolution Result for the game's pinned release, applies them atomically at the lifecycle
barrier required by ADR-001, and rejects direct state-patch requests. It does not decide
legality, call a resolver, create random inputs, or reinterpret an Intent.

Adapters have narrow translation and observation ownership:

- UI, local/remote AI, and network adapters consume Player Views and submit Intents only.
- Replay tooling records and replays the accepted contract artifacts; its presentation consumes
  Player Views, while authorized audit tooling may inspect canonical replay data.
- Scenario tooling supplies release-pinned initial state, Intent, explicit random inputs, and
  expected outputs; it invokes the same application use case and may not construct a
  state-changing Event.
- Phase registry and capability manifests decide whether a route/phase is available; they do
  not evaluate a rule or mutate state. A placeholder can neither invoke a resolver nor bypass a
  lifecycle barrier.

```text
adapter -> Intent -> application use case -> owning pure resolver
        -> Resolution Result -> canonical reducer / pending barrier
        -> canonical state -> Player View -> adapter
```

Feature modules stay small and phase/domain-local. A resolver may depend on shared kernel,
domain, and Loaded Release interfaces, but may not depend on UI, AI policy, network transport,
or replay presentation. No global action switch or monolithic reducer may absorb unrelated
phase/domain rule ownership.

## Consequences

- A new vertical slice must name its owning resolver, application use case, capability gate,
  release records, and Scenario Contracts before it becomes `available`.
- The same Intent follows the same rule path whether submitted by a human UI, AI, network client,
  replay, or Scenario runner.
- Tests can isolate resolver legality from orchestration, and validate reducer/event application
  independently from both.
- Any feature that requires cross-phase coordination remains orchestrated by the application
  layer while each phase/domain resolver retains its own rule decisions.

## Governance Traceability

- `architecture/ADR-001-canonical-phase-barriers.md`
- `architecture/ADR-005-progressive-ui-shell-and-feature-gates.md`
- `architecture/ADR-007-canonical-state-and-player-view.md`
- `architecture/ADR-008-intent-event-resolution-contract.md`
- `architecture/ADR-009-ruleset-release-loader-and-version-pinning.md`
- `architecture/ADR-010-deterministic-rng-and-replay-identity.md`
- `agent-kit/BUILD_AGENT_PLAYBOOK.md`