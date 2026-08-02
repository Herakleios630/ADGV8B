# Disengage — Spec
> @specId: disengage
> @source: 300DPI Z.2404-2449
> @confidence: extracted-from-300dpi
> @errata: none
> @cross-refs: command-and-cp.md §cp-costs, zoc.md §definition, melee.md §definition, interpenetration.md §allowed, shooting.md §restrictions, groups.md §definition
> @spec-version: 2.0
> @replaces: data/specs/disengage.md

---

## §definition — Definition
> @source: 300DPI Z.2407
> @errata: none

A disengage move allows a unit or a group that is in melee or in melee support with the enemy to disengage from combat and fall back.

@cross-ref: melee.md §definition — Unit must be in melee or melee support status.
@cross-ref: groups.md §definition — Groups may disengage as a group.

---

## §cp-cost — CP Cost
> @source: 300DPI Z.2410
> @errata: none
> @note: 300DPI Z.2410 ends with stray character "J" — probable OCR artefact, ignored.
> @needs-clarification: 300DPI only explicitly states the cost for unmanoeuvrable units (2 CPs). The CP cost for manoeuvrable units is not stated in this section. Inference: manoeuvrable units likely pay 1 CP (standard manoeuvre cost), but this must be verified against the Command & CP rules.

A disengage move is a difficult manoeuvre for unmanoeuvrable units. The commander must spend **2 CPs** to order it.

@cross-ref: command-and-cp.md §cp-costs — Disengage costs 2 CPs for unmanoeuvrable units (difficult manoeuvre).

---

## §allowed-cases — Allowed Cases
> @source: 300DPI Z.2416-2426
> @errata: none

Disengaging is possible only in the following cases:

| # | Unit | Opponent Condition |
|---|------|-------------------|
| 1 | **Light Infantry** | Fighting foot or elephant units. |
| 2 | **Light Infantry** | Fighting mounted units in terrain that penalises the mounted unit in combat. |
| 3 | **Mounted units** (except elephants and scythed chariots) | Fighting foot or slower mounted units. |
| 4 | **Javelinmen** | Fighting heavy infantry or elephants. |
| 5 | **Any unit** | Fighting war wagons, artillery, or an enemy across a fortification/obstacle. |

---

## §restrictions — Restrictions
> @source: 300DPI Z.2429-2437
> @errata: none

Disengaging is **not allowed** if any of the following conditions apply:

1. **Flank/Rear Contact:** The front of an enemy is in contact with the unit's flank or rear.

2. **Enemy ZoC on Flank/Rear:** The unit is in the Zone of Control of **another** enemy unit to its flank or its rear.
   @cross-ref: zoc.md §definition — ZoC of an enemy other than the one being disengaged from blocks disengage.

3. **Insufficient Space:** Any of the following is **less than one UD directly behind** the unit:
   - An enemy unit
   - A friendly unit that cannot be interpenetrated
   - Impassable terrain
   - A table edge

   @cross-ref: interpenetration.md §allowed — Friendly units that CAN be interpenetrated do not block disengage.

---

## §move-execution — Disengage Move Execution
> @source: 300DPI Z.2440-2448
> @errata: none

The following rules govern the disengage move itself:

1. **Direction and Distance:** A unit or group that disengages moves **directly backwards** while still facing towards the enemy. It must move its **full movement allowance minus one UD**.

2. **Stop Conditions:** The unit stops if it meets any of the following:
   - An enemy unit
   - A friendly unit that cannot be interpenetrated
   - Impassable terrain
   - A table edge
   - An enemy Zone of Control

   @cross-ref: movement.md §movement-allowance — Movement allowance is reduced by 1 UD for disengage.
   @cross-ref: interpenetration.md §allowed — Friendly units that cannot be interpenetrated block the disengage move.

3. **No Enemy Contact:** The disengaging unit may **not contact any enemy**, even the camp.

4. **ZoC Ignored:** A disengaging unit **ignores the Zone of Control** of the enemy from which it is disengaging.
   @cross-ref: zoc.md §definition — The ZoC of the disengaged-from enemy does not restrict the disengage move.

5. **Interpenetration Allowed:** It is possible to **interpenetrate friendly units to the rear** while disengaging.
   @cross-ref: interpenetration.md §allowed — Rearward interpenetration of friendlies is permitted during disengage.

6. **No Shooting:** The disengaging unit and the enemy unit with which it was in melee **cannot shoot**.
   @cross-ref: shooting.md §restrictions — Both the disengaging unit and its former melee opponent are barred from shooting.

7. **Enemy Does Not Move:** The enemy with which the disengaging unit was in melee **does not move**.

---

## §post-disengage — Post-Disengage State
> @source: derived from 300DPI Z.2407, Z.2447-2448
> @confidence: implementation-guidance — inferred from 300DPI rules

The following state transitions occur after a successful disengage:

- The disengaging unit is **no longer in melee or melee support**.
- The former melee opponent remains in place (no pursuit, no move).
- Neither unit may shoot for the remainder of the sequence.

@cross-ref: melee.md §definition — Melee status is terminated by disengage.
@cross-ref: shooting.md §restrictions — Shooting is prohibited for both units.

---

> **Status:** Authoritative implementation order. The defined disengage cases, restrictions, and movement rules are binding for the Movement Phase.
