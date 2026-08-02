# UI Capability States — Spec

> @specId: capability-states
> @source: docs/V3/product/UI_CAPABILITY_STATES.md
> @status: V5
> @purpose: Defines the feature-gate matrix (placeholder → inspectable → available → playable) for all V5 features, mapping each to its target implementation phase.

@cross-refs: screen-flows.md

---

> **ADR-005:** placeholder &#8594; inspectable &#8594; available &#8594; playable
>
> &#9888;&#65039; **This is a TARGET state, not a CURRENT state.**
> No Art de la Guerre feature is currently implemented. All entries are `placeholder` (target: how they'll be promoted later).

## §1 Feature-Gate Matrix

| Feature | placeholder | inspectable | available | playable | Target |
|---------|:---:|:---:|:---:|:---:|------|
| **START Screen** | ✓ | ◻ | ◻ | ◻ | read-only |
| **Army Builder** | ✓ | ◻ | ◻ | ◻ | TBD |
| **Load Game** | ✓ | ◻ | ◻ | ◻ | read-only |
| **Replay** | ✓ | ◻ | ◻ | ◻ | read-only |
| **Setup S1-S15** | ✓ (all) | ◻ | ◻ | ◻ | TBD |
| **Corps Activation** | ✓ | ◻ | ◻ | ◻ | TBD |
| **Movement (Orders)** | ✓ | ◻ | ◻ | ◻ | TBD |
| **Charge** | ✓ | ◻ | ◻ | ◻ | TBD |
| **Shooting** | ✓ | ◻ | ◻ | ◻ | TBD |
| **Melee** | ✓ | ◻ | ◻ | ◻ | TBD |
| **Rout/Pursuit** | ✓ | ◻ | ◻ | ◻ | TBD |
| **Victory** | ✓ | ◻ | ◻ | ◻ | TBD |
| **ESC Menu** | ✓ | ◻ | ◻ | ◻ | TBD |
| **Mini-Map** | ✓ | ◻ | ◻ | ◻ | TBD |

## §2 Capability State Definitions

| State | Meaning |
|-------|---------|
| **placeholder** | Gray text "Coming Soon", no interaction, does not mutate canonical state |
| **inspectable** | Data visible, read-only interactions |
| **available** | Full interaction model, connected to game state |
| **playable** | Complete implementation with all rules, edge cases, and tests passing |

## §3 Rules

| # | Rule |
|---|------|
| 1 | No placeholder state mutates Canonical State |
| 2 | No placeholder state skips phases |
| 3 | Movement is an ORDER within Corps Activation, not a separate battle phase |

---

> **Design Notes (from original):** This is a planning template, not a status report. All features start as placeholders. The gating system (ADR-005) ensures features progress through inspectable and available before reaching playable. Movement is explicitly classified as an order type within Corps Activation, not as a standalone phase — this is a critical architectural distinction.
