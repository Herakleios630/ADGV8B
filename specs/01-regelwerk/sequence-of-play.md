# Sequence of Play — Spec
> @specId: sequence-of-play
> @source: 300DPI Z.1465-1516
> @confidence: extracted-from-300dpi
> @errata: none
> @cross-refs: command-and-cp.md, charge.md, rout-and-pursuit.md, shooting.md, melee.md, terrain-and-setup.md, hidden-info.md
> @spec-version: 2.0
> @replaces: data/specs/sequence-of-play.md

---

## §game-turn — Game Turn
> @source: 300DPI Z.1468
> @errata: none

A game is divided into **game-turns**, each of which consists of **two sequences** — one per player.

Each player-sequence is divided into several phases. The first player plays their entire sequence, then the second player's sequence follows.

The player who is currently playing their sequence is called the **phasing player**.

A player sequence is composed of the following phases:
1. **Movement** — Corps activation, movement, charges, rally
2. **Shooting** — Both players' units shoot
3. **Combat** — Melee for all units in contact
4. **Rout and Pursuit** — Rout removal, cohesion checks, pursuit moves
5. **Victory** — Army rout check

> @cross-ref: terrain-and-setup.md — For initiative, attacker/defender determination, and setup sequence (see p. 73).
> @cross-ref: command-and-cp.md — Commander values used in CP calculation (see p. 24).

---

## §corps-activation — Corps Activation
> @source: 300DPI Z.1474-1486
> @errata: none

### Activation Sequence

The phasing player activates each of their army corps in succession until all have been activated. Corps may be activated in any order.

Corps in **ambush** or making a **flank march** must also be activated even if they stay hidden or off the table.

> @cross-ref: hidden-info.md — Ambush marker and hidden corps rules.
> @cross-ref: terrain-and-setup.md — Flank march and ambush deployment rules.

### CP Roll

The phasing player nominates the corps being activated and rolls **1D6**. To this, add the **commander value** (see p. 24), divide the total by **two**, and round up the result. This gives the number of **Command Points (CP)** available for this army corps for the sequence.

```
CP = ceil( (1D6 + commanderValue) / 2 )
```

> @cross-ref: command-and-cp.md — Commander values and CP expenditure rules.

### Movement, Charges, and Rally

The phasing player then performs, in any order, all the **movement**, **charges**, and **rally attempts** for units in that corps up to the CP available.

**Uncontrolled charges** (see p. 45) of Impetuous units are performed **after all other movements** of the corps.

> @cross-ref: charge.md — Charge rules, including uncontrolled/impetuous charges (see p. 45).
> @cross-ref: rout-and-pursuit.md — Rally rules.

### Completion Rules

The player completes corps activation **corps by corps** until all army corps have been activated.

Each corps can only be activated **once per game-turn**. The activation of one corps **must be completed** before moving on to the next one.

---

## §shooting-phase — Shooting Phase
> @source: 300DPI Z.1492
> @errata: none

During the shooting phase, **both players' units** can shoot.

The **phasing player** shoots with their units first, followed by their opponent.

**All results are applied simultaneously.**

> @cross-ref: shooting.md — Shooting rules, ranges, and modifiers.

---

## §combat-phase — Combat Phase
> @source: 300DPI Z.1498
> @errata: none

All units **in contact with the enemy** perform their combats during this phase.

The **order** in which individual combats are resolved is decided by the **phasing player**.

**All results are applied simultaneously.**

> @cross-ref: melee.md — Melee resolution, factors, and outcomes.

---

## §rout-and-pursuit — Rout and Pursuit
> @source: 300DPI Z.1504
> @errata: none

Routs and pursuits are carried out **after the resolution of all combats** for all army corps.

Units that have lost **all their cohesion points** are routed and removed from play.

When removing routed units, a check is made to see if routed units cause a **loss of cohesion** to nearby friendly units.

After rout removal, **victorious units of the phasing player** make mandatory and optional pursuit moves (see p. 69).

> @cross-ref: rout-and-pursuit.md — Full rout, cohesion cascade, and pursuit rules (see p. 69).

---

## §victory-check — Victory Check
> @source: 300DPI Z.1510
> @errata: none

At the **end of each player sequence**, a check is made to see if one of the armies (or both) is routed (see p. 69).

- If one army is routed → **end of the game**.
- If both armies are routed → **draw**.
- If neither army is routed → a **new player sequence** is started.

> @cross-ref: rout-and-pursuit.md — Army rout conditions and army cohesion rules (see p. 69).

---

## §end-of-game — End of Game
> @source: 300DPI Z.1516
> @errata: none

The game continues until one of the following conditions is met:
1. One of the armies is **routed**, or
2. The **allotted time** or **number of turns** is reached.

If **neither** or **both** of the armies are routed, it is a **draw**.

---

## §phase-sequence — Phase Sequence Summary
> @source: 300DPI Z.1468
> @errata: none

The phases within each player sequence execute in this fixed order:

```
Movement → Shooting → Combat → Rout and Pursuit → Victory Check
```

No phase may be skipped. After the Victory Check:
- If game has not ended → next player sequence (or next turn if both players have completed)
- If game has ended → game over

---

## §cross-reference-index — Cross-Reference Index
> @source: 300DPI Z.1465-1516 (compiled)
> @errata: none

| 300DPI Ref | Topic | Spec |
|-----------|-------|------|
| Commander value (p. 24) | CP calculation | command-and-cp.md |
| Uncontrolled charges (p. 45) | Impetuous charge rules | charge.md |
| Rout and pursuit (p. 69) | Rout, cohesion cascade, pursuit | rout-and-pursuit.md |
| Army routed / victory (p. 69) | Victory conditions | rout-and-pursuit.md |
| Setting up (p. 73) | Setup, terrain, deployment | terrain-and-setup.md |
| Ambush / flank march | Hidden deployment | hidden-info.md, terrain-and-setup.md |
| Shooting | Ranged combat | shooting.md |
| Melee / Combat | Close combat | melee.md |
