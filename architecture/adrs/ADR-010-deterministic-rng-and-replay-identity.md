# ADR-010: Deterministic RNG and Replay Identity

**Status:** Accepted

## Context

Some ADG rule procedures require random inputs. V3 resolvers must remain deterministic from
canonical state, Intent, pinned Ruleset Release, and recorded RNG draws. Scenario Contracts
already reserve `randomInputs`, while ADR-008 requires the application layer to record those
inputs and the resulting Events in replay order.

The architecture must make a random outcome reproducible without inventing rule-specific dice
sizes, roll counts, reroll behavior, or secrecy rules. Those belong exclusively to the relevant
source-locked Rule Facts, Procedures, and Decision Tables.

## Proposed Contract

The application owns one deterministic **RNG Session** for a canonical game. It is identified
by an opaque `rngSessionId` and initialized from a recorded seed or an equivalent immutable
draw sequence. Neither identifier nor seed encodes gameplay meaning.

A resolver never reads a wall clock, system entropy, UI state, network timing, or a global
random function. It receives only the ordered random inputs assigned to its Intent. Each input
is recorded with a stable `drawId`, its ordinal within the Intent, and its resolved value. The
rule records selected by the pinned Release determine how many inputs are required and how each
value is interpreted.

If required random input is unavailable, duplicated, out of order, or incompatible with the
resolved procedure, the resolver returns a non-state-changing `rejected` or `incomplete`
Resolution Result with a diagnostic. It must not draw a replacement value implicitly.

The canonical replay identity consists of a `replayId`, the pinned `rulesetReleaseId`, the
canonical initial-state identity, the RNG Session identity and recorded draw sequence, and the
ordered sequence of Intents, Resolution Results, Rule Events, and reducer barrier applications.
Replay validation succeeds only when replaying that immutable identity yields the same ordered
Results, canonical state, and authorized Player Views. A shared replay remains a Player-View
projection under ADR-007 and may not expose hidden random inputs before their rule-authorized
reveal.

```text
recorded RNG Session + canonical initial state + pinned release
  + ordered Intent/draw pairs
  -> pure resolver -> Resolution Result -> RuleEvent[]
  -> canonical reducer barriers -> replayed canonical state
  -> viewer-specific replay projection
```

Scenario Contracts use explicit `randomInputs` rather than an implicit seed. This keeps a
fixture self-contained and lets it assert one rule-defined outcome without coupling it to an
RNG algorithm. A future runtime may derive those inputs from a seeded RNG Session, but its
Scenario runner must consume the recorded inputs unchanged.

## Consequences

- Changing an RNG algorithm cannot change an accepted Scenario or replay when its recorded
  random inputs are preserved.
- The replay auditor can locate every random outcome by Intent and draw ID without inferring it
  from timestamps, UI events, or regenerated entropy.
- Randomness cannot become an alternate mutation path: the resolver returns Events and only the
  canonical reducer applies them.
- This ADR does not define dice values, random-factor applicability, secret-roll visibility, or
  any rule-specific random procedure.

## Governance Traceability

- `schemas/scenario-contract.schema.json`
- `tests/README.md`
- `architecture/ADR-007-canonical-state-and-player-view.md`
- `architecture/ADR-008-intent-event-resolution-contract.md`
- `architecture/ADR-009-ruleset-release-loader-and-version-pinning.md`
- `agent-kit/BUILD_AGENT_PLAYBOOK.md`