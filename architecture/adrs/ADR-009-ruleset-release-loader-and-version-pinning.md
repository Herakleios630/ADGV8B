# ADR-009: Ruleset Release Loader and Version Pinning

**Status:** Accepted

## Context

A Ruleset Release is the only portable authority available to a future V3 implementation. Its
manifest declares one `releaseId`, one rules profile, finite Fact/Procedure/Decision-Table ID
sets, and successful source-lock/dependency validation. Scenario Contracts, Intents, Resolver
Results, feature capability manifests, and replays already identify a Ruleset Release.

Without a shared loader boundary, an application could combine records from different releases,
silently load a later release during play, or recover a missing rule from V2 prose. Each path
would break reproducibility and the source-lock gate.

## Proposed Contract

The Ruleset Release Loader accepts an exact `releaseId` and returns an immutable **Loaded
Ruleset Release**. It succeeds only when all of these checks pass:

- the manifest validates against the Ruleset Release schema;
- its profile and release ID match the requested release;
- every listed Fact, Procedure, and Decision Table exists, is `source-locked`, and is eligible
  under its approved Bundle; and
- all declared validation flags are true and every record dependency resolves within the same
  release.

The Loaded Ruleset Release exposes lookup only for records included by that manifest. A lookup
for an absent, unresolved, superseded, rejected, proposed, or cross-release record fails
closed with a non-rule diagnostic. It must not substitute a similarly named record, a V2
specification, an extract, a source scan, or a newer release.

An application creates or restores a game with exactly one `rulesetReleaseId` and pins that ID
to every Intent, Resolution Result, Scenario Contract execution, replay entry, and capability
manifest evaluation in that game. The pure resolver receives the corresponding immutable Loaded
Ruleset Release. A reducer accepts Events only when their release ID equals the canonical
game's pinned ID.

```text
requested releaseId
  -> validate manifest + included records + dependencies
  -> immutable Loaded Ruleset Release
  -> game / scenario / resolver / replay use the exact same releaseId
```

A different release is a distinct rules context. Upgrading a saved game, replay, or Scenario
Contract requires an explicit migration artifact that declares the source and target release
IDs and is separately validated; the loader never performs an implicit upgrade or downgrade.

## Consequences

- A feature task cannot become available merely because a relevant Fact exists elsewhere in the
  corpus; that Fact must be source-locked and included in its pinned release.
- Scenario validation fails before resolver execution when its release is missing or any stated
  dependency is absent from that release.
- Replay validation can reproduce the same legal context without consulting mutable workspace
  defaults or current UI configuration.
- A Foundation release remains limited to its declared scope. Loading it does not authorize a
  resolver, reducer, UI capability, replay, or playable claim without the required scenarios
  and feature gates.

## Governance Traceability

- `ruleset-release.schema.json`
- `rules/releases/README.md`
- `tests/README.md`
- `agent-kit/IMPLEMENTATION_GATE.md`
- `agent-kit/BUILD_AGENT_PLAYBOOK.md`