# Stakes — Spec
> @specId: stakes
> @source: 300DPI Z.1271-1284
> @confidence: extracted-from-300dpi
> @errata: applied to §placement-and-removal (errata.movement.stakes)
> @cross-refs: zoc.md §zoc-placement, melee.md §combat-factors, melee.md §furious-charge, melee.md §impact, command-and-cp.md §cp-costs, movement.md §stakes
> @spec-version: 2.0
> @replaces: data/specs/stakes.md

---

## §definition — Definition
> @source: 300DPI Z.1274
> @errata: none

Some foot units (e.g. English longbowmen) can be equipped with Stakes capable of being placed in front of the unit. Stakes are represented by bases of one UD wide and 1 to 2 cm deep.

---

## §placement-and-removal — Placement and Removal
> @source: 300DPI Z.1277-1279
> @errata: applied (errata.movement.stakes)
> @note: Original 300DPI Z.1277: "Placing or removing Stakes requires 1 CP. Units cannot move but can shoot." Errata clarifies that placing/removing stakes IS a move, imposing the standard 4 UD enemy proximity restriction.

**Placing Stakes:**
- Costs 1 CP.
- The unit is moved back the depth of the Stakes base, and the Stakes are placed in front of it.
- The front of the Stakes now becomes the front of the unit.
- The unit cannot make any other move during the same turn, but it may shoot.

**Removing Stakes:**
- Costs 1 CP.
- The unit cannot make any other move during the same turn, but it may shoot.

**Move Classification (Errata):**
- Placing or removing Stakes is considered a move.
- Therefore, it is not possible to place or remove Stakes if an enemy unit is within 4 UD (standard movement restriction applies).

**Involuntary Loss:**
- If a unit that has placed its Stakes moves, is Routed, or is forced to conform as a result of a flank or rear attack without having previously removed its Stakes, the Stakes are lost.

---

## §zoc — Stakes in Enemy Zone of Control
> @source: 300DPI Z.1280
> @errata: none

Stakes can be placed even if the unit is in an enemy Zone of Control.

@cross-ref: zoc.md §zoc-placement — Stakes placement is permitted within enemy ZOC.

---

## §combat-effects — Combat Effects
> @source: 300DPI Z.1281-1284
> @errata: none

Stakes produce the following combat effects:

| Against | Effect |
|---------|--------|
| Enemy Foot Troops | **No effect.** |
| All Mounted Troops (including Elephants) | **Impact ability cancelled.** |
| All Mounted Troops (including Elephants) | **Furious Charge cancelled.** |
| Mounted Troops except Elephants | **−2 penalty in combat.** |
| Shooting | Stakes provide **no protection** against shooting. |

@cross-ref: melee.md §impact — Stakes cancel the Impact ability of all mounted troops, including elephants.
@cross-ref: melee.md §furious-charge — Stakes cancel the Furious Charge of all mounted troops, including elephants.
@cross-ref: melee.md §combat-factors — Mounted troops except elephants suffer a −2 combat penalty when fighting across Stakes.

---

## §implementation — Implementation Notes
> @source: derived from data/specs/stakes.md §5 (pre-existing implementation guidance)
> @confidence: implementation-guidance — not extracted from 300DPI

- Stakes are a separate object with their own position, not part of the unit base.
- The front of the Stakes becomes the new front of the unit for Contact, Shooting, and ZOC purposes.
- After Stakes are lost: remove the Stakes object; the unit remains at its current position.

---

> **Status:** Authoritative implementation order. The defined Stakes rules are binding for Setup (Phase 12) and Melee (Phase 10).
