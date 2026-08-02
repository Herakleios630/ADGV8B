# Conformation — Spec
> @specId: conformation
> @source: 300DPI Z.2986-3225
> @confidence: extracted-from-300dpi
> @errata: applied to §shifting (non-shiftable-units), §rear-corner, §zoc-priority, §rout-conformation, §group (group-charge-range), §support (flank-rear-contact-restrictions)
> @cross-refs: zoc.md §most-threatening-enemy, zoc.md §zoc-movement, zoc.md §interpenetration, charge.md §charge-range, melee.md §combat-resolution, evade.md §evade-movement, rout-and-pursuit.md §pursuit
> @spec-version: 3.1
> @replaces: data/specs/conformation.md

---

## §definition — Definition and Fundamental Rules
> @source: 300DPI Z.2986-3013
> @errata: none

Conformation is a special movement in which units are more neatly aligned against their opponents before combat is resolved.

### Core Rules

| # | Rule | 300DPI |
|---|------|--------|
| 1 | Conformation can take place whenever a unit is in contact with the enemy, even by only one corner. | Z.2992 |
| 2 | How a unit will conform is always dictated by the ZoC of its most threatening enemy (see @cross-ref: zoc.md §most-threatening-enemy). | Z.2993 |
| 3 | **Melee/Melee Support Alignment:** A unit in melee or melee support aligns its front edge against the enemy, with a front corner against a front corner of the enemy, or if this is not possible (in a flank or rear attack) with a front corner against the enemy's rear corner. | Z.2994 |
| 4 | **Simple Support Alignment:** A unit in simple support must be aligned front corner to front corner or flank to flank. | Z.2995 |
| 5 | **Terrain Choice:** A unit must conform as fully as possible; otherwise there is an incomplete conformation (see §incomplete). A unit does not have to enter terrain in which the unit is penalised in melee to fully conform, but it may choose to do so. | Z.2996 |
| 6 | Only units belonging to the phasing player can conform. | Z.2997 |
| 7 | Conformation does not expend CPs. | Z.2998 |
| 8 | The distance moved during a conformation is not deducted from movement allowance. | Z.2999 |
| 9 | **Group Alignment:** If the conforming unit is part of a group, other units in the group may also be moved up to one UD to remain aligned as a group. | Z.3000 |

### Timing — When Conformation Occurs

Conformation takes place during the Movement phase, or the Rout and Pursuit phase, in the following cases:

| # | Trigger | Phase |
|---|---------|-------|
| T1 | After a charge to align the unit with the enemy | Movement Phase |
| T2 | To support a friendly unit already in melee | Movement Phase |
| T3 | To align with an enemy which the unit is already in contact with but not in melee | Movement Phase |
| T4 | To align units already in melee that could not fully conform in the previous turn | Movement Phase |
| T5 | During the Rout and Pursuit phase when a pursuer contacts a new enemy | Rout and Pursuit Phase |

---

## §post-charge — Conformation after a Charge
> @source: 300DPI Z.3016-3041
> @errata: none

Once contact with the enemy has been made, each unit that was within charge range conforms against the most threatening enemy (see @cross-ref: zoc.md §most-threatening-enemy).

**Procedure:** Conformation is done first by sliding and then by pivoting the units to align them corner to corner with enemy units.

**ZOC Priority — Multiple Friendly Units:** If several units are in the ZoC of the same enemy, the unit that first entered the enemy's ZoC conforms to this enemy. This may not be the unit that has actually contacted the enemy.

**Simple Support Fallback:** Units that cannot line up in front of an enemy conform in a simple support position, front corner against front corner.

---

## §support — Conformation to Give Support
> @source: 300DPI Z.3044-3054
> @errata: applied (errata.charge.flank-rear-contact-restrictions)
> @note: Errata clarifies that contact restrictions on flank/rear apply only to charge or melee support moves. When moving to give simple support, a unit can always contact the flank or rear of an opposing unit regardless of its starting position.

During movement, a unit or group can conform to an enemy to give support to a friendly unit already in melee.

**Errata — Flank/Rear Contact for Simple Support:** Restrictions on flank or rear contact apply only to a charge or a move to provide melee support. When moving to give a simple support, a unit can always contact the flank or rear of an opposing unit, regardless of its starting position.

---

## §already-in-contact — Conforming Units Already in Contact
> @source: 300DPI Z.3056-3077
> @errata: none

Due to melee results, or movements in the previous sequence, a unit may still be in contact with an enemy without being either in melee or in a position to support a friend in melee: front corner against front corner or side by side, for example.

The phasing player should resolve all such situations during his movement phase if at all possible, either by conformation, by moving units, or by making charges against other enemies.

### General Rules for Already-in-Contact Conformation

| # | Rule | 300DPI |
|---|------|--------|
| R1 | Artillery, WWg and units behind a fortification, obstacle or Stakes do not have to conform. | Z.3065 |
| R2 | ZoCs and restrictions on contact with the enemy must be respected and take precedence over the obligation to conform. | Z.3068 |
| R3 | Units subject to uncontrolled charge must either conform or charge another enemy. Any other move costs 3 CP. | Z.3069 |
| R4 | When conforming to an enemy who can evade, the unit conforms first and then the enemy makes its evade movement (see @cross-ref: evade.md §evade-movement). The conforming unit does not pursue the evading enemy. | Z.3070 |
| R5 | Conformation in this way is not considered a charge since both units are already in contact. Abilities that are only valid in the first round of a melee (Impact, Javelin, etc.) and the effects of the Furious Charge do not apply. | Z.3071 |

---

## §in-melee — Conforming Units in Melee
> @source: 300DPI Z.3080-3089
> @errata: none

Following a charge, units may sometimes not be able to fully conform. In subsequent movement phases, units in melee with an enemy on their front must conform if possible.

Units that have an enemy in melee on their flank or rear must turn to conform during their own movement phase unless they are already in melee with another enemy on their front edge.

---

## §pursuit — Conformation and Pursuit
> @source: 300DPI Z.3092-3107
> @errata: none

After a victorious combat the phasing player's unit may pursue by advancing up to one UD (see @cross-ref: rout-and-pursuit.md §pursuit). Any units contacting a new enemy with their front edge (even by corner-to-corner) during this pursuit must immediately conform if possible.

If the pursuer still has other enemies in melee support on its flank or rear, it does not pursue but must conform to one of its remaining opponents at the phasing player's choice.

---

## §flank-rear-zoc — Conformation to a Flank or Rear (ZOC Restrictions)
> @source: 300DPI Z.3110-3116
> @errata: none

When conforming against enemy flank or rear, units must consider all enemy ZoCs. It is forbidden to attack an enemy on its flank or rear if the unit cannot fully conform due to enemy ZoCs (except special case — see @cross-ref: zoc.md §interpenetration).

---

## §shifting — Conformation and Shifting Units
> @source: 300DPI Z.3119-3143
> @errata: applied (errata.conformation.non-shiftable-units — see §non-shiftable)

If necessary to create space for units to conform, it is permitted to shift friendly units that are not already engaged in melee. Shifting units must respect the following rules:

### Core Shift Rules

| Rule | Description | 300DPI |
|------|-------------|--------|
| **Minimum Units** | The minimum number of units (one if possible) | Z.3125 |
| **Minimum Distance** | Units are shifted the minimum distance necessary | Z.3126 |
| **Rear Priority** | Priority to shift to the rear, then to the flank | Z.3126 |
| **Support Maintained** | A unit in a support position can only be shifted if it remains in a support position | Z.3135 |
| **ZOC Involuntary Exit/Entry** | Units are able to exit or enter enemy ZoCs involuntarily as a result of being shifted (see @cross-ref: zoc.md §zoc-movement) | Z.3136 |

### Post-Shift Restrictions

| Rule | Description | 300DPI |
|------|-------------|--------|
| **No Move or Rally** | A friendly unit that has been shifted cannot then move or rally in the rest of the movement phase unless it is light troops | Z.3137 |
| **Already-Moved Units Shiftable** | Units that have already moved or rallied can however still be shifted by the conformation of another unit | Z.3137 |

---

## §non-shiftable — Non-Shiftable Units
> @source: 300DPI Z.3065 (exempt from conforming) + errata
> @errata: applied (errata.conformation.non-shiftable-units)
> @note: 300DPI Z.3065 lists Artillery, WWg, and units behind fortification/obstacle/stakes as exempt from CONFORMING, but does not explicitly state they cannot be SHIFTED by a friendly unit's conformation. Errata clarifies: these units cannot be shifted to allow a friendly unit to conform.

**Errata Rule:** War wagons (including those with blades), heavy artillery and a unit defending a fortification, obstacle or behind stakes cannot be shifted to allow a friendly unit to conform.

---

## §incomplete — Incomplete Conformation
> @source: 300DPI Z.3146-3164
> @errata: none

In some situations, complete conformation may not be possible due to terrain, the table edge or friendly units that cannot be shifted. However, this does not prevent units from fighting each other even if they are not perfectly aligned.

### Fallback Rules

| Situation | Fallback | 300DPI |
|-----------|----------|--------|
| Cannot fully conform on the flank of an enemy | If possible, fully conform on the rear (if it contacts a rear corner) or on the front (if it contacts a front corner) | Z.3152 |
| Cannot fully conform on the rear of an enemy | If possible, fully conform on the nearest flank | Z.3153 |
| None of the above possible | Units remain in a position of incomplete conformation | Z.3154 |

**Temporary Status:** Incomplete conformation is temporary. As soon as possible, units must fully conform during their movement phase. | Z.3155 |

---

## §rear-corner — Rear-Corner Alignment (Errata)
> @source: none (addition from errata)
> @errata: applied (errata.conformation.rear-corner-alignment)
> @note: This rule does not exist in the base 300DPI text. It was added by the V4 errata.

**Errata Rule:** If contact is made on the flank and conformation on the front corner is not possible for physical reasons (impassable terrain, table edge, enemy unit or friendly unit that cannot be shifted), then conformation may be done on the rear corner and is considered to be complete conformation. However, this option does not allow it to avoid zone of control.

---

## §ambiguous — Ambiguous Conformation
> @source: 300DPI Z.3167-3176
> @errata: none
> @note: Z.3173 appears to have a missing first word in the 300DPI source. Context supplied as "After" based on consistent usage.

After conformation, a unit must be clearly aligned with its principal opponent, and must not be more aligned with another unit.

---

## §deep-bases — Units with Deep Bases
> @source: 300DPI Z.3179-3182
> @errata: none

Units deeper than 1 UD, or based on non-standard bases, may have difficulty in conforming. If necessary, the bases of such units can be temporarily replaced with a marker of standard dimensions to allow conformation.

---

## §light-infantry — Conforming Light Infantry
> @source: 300DPI Z.3185-3198
> @errata: none

### Safety Rule (vs Heavy Troops)

If light infantry are in a position where they must conform to heavy troops that automatically destroy them, they are moved instead of conforming. This movement:
- Has no CP cost
- Is up to one UD in any direction

If a LI cannot break contact, it is automatically destroyed in the next combat phase.

### Open Terrain Penalty

Light infantry considers open terrain as a penalizing terrain in combat. Therefore, LI attacking enemy partially in rough or difficult terrain are not required to conform if this would take them into open terrain.

---

## §war-wagons — War Wagons
> @source: 300DPI Z.3197-3201
> @errata: none

- War wagons without blades never conform to the enemy.
- War wagons with blades conform when they charge or contact an enemy. They do not conform in other cases.

---

## §heavy-artillery — Heavy Artillery
> @source: 300DPI Z.3207-3210
> @errata: none

As it is immobile, heavy artillery can only conform by a quarter-turn or half-turn. It does not conform in other cases.

---

## §fortifications — Fortifications, Obstacles, or Stakes
> @source: 300DPI Z.3213-3216
> @errata: none

A unit defending a fortification, obstacle or that has placed its Stakes does not conform against a unit attacking through them.

---

## §columns-flank — Columns Attacked from the Flank
> @source: 300DPI Z.3219-3225
> @errata: none

Because of the difference between width and depth of some bases, conformation of a column attacked in the flank is a special case.

| Rule | Description | 300DPI |
|------|-------------|--------|
| **Shift to 1:1** | Units attacked from the flank are shifted so that each unit remains in contact with only one opponent | Z.3222 |
| **Depth = 1 UD** | When making this conformation, all units are treated as if they have a depth of one UD | Z.3222 |

---

## §zoc-priority — ZOC Priority Over Conformation (Errata)
> @source: none (correction from errata)
> @errata: applied (errata.conformation.zoc-priority)
> @note: 300DPI Z.3068 states ZoCs take precedence over the obligation to conform. This errata clarifies a specific case: when a unit must conform to enemy A but is also in the ZOC of another enemy B.

**Errata Rule:** When a unit must conform to enemy A but is also in the ZOC of another enemy B, it must respect the ZOC of B as a priority and is therefore no longer required to conform to A or make a move to break contact with A. It may remain in contact with enemy A without moving.

---

## §rout-conformation — Rout and Conformation (Errata)
> @source: none (correction from errata)
> @errata: applied (errata.conformation.incomplete-rout)
> @note: The 300DPI does not address the interaction between rout and conformation. This errata adds the rule.

**Errata Rule:** If a unit is routed, there is no conformation before the pursuit move.

---

## §group — Group Charge Range and Conformation (Errata)
> @source: 300DPI Z.3000, Z.3019; errata
> @errata: applied (errata.charge.group-charge-range)
> @note: 300DPI Z.3000 allows group units to move up to 1 UD to stay aligned. Z.3019 states "each unit that was within charge range conforms." The errata clarifies the interaction: only units within charge range may fully conform into melee; others get +1 UD for simple support alignment.

**Errata Rule:** A group can charge if at least one unit of the group is within charge range of the enemy. However, only those units of the group that start within charge range will be able to conform with the enemy to enter into melee. The other units in the group benefit from a bonus of one UD to remain aligned with the group and conform in simple support.

---

## Cross-References

| Reference | Description |
|-----------|-------------|
| @cross-ref: zoc.md §most-threatening-enemy | Most Threatening Enemy determination used for post-charge conformation direction |
| @cross-ref: zoc.md §zoc-movement | ZOC restrictions that take precedence over conformation obligation; involuntary ZOC exit/entry during shifting |
| @cross-ref: zoc.md §interpenetration | Special case referenced in flank/rear ZOC rules (p.37) |
| @cross-ref: charge.md §charge-range | Charge range determines which units may fully conform into melee |
| @cross-ref: melee.md §combat-resolution | Melee combat occurs after conformation is resolved |
| @cross-ref: evade.md §evade-movement | Evade during support/already-in-contact conformation: conform first, then enemy evades |
| @cross-ref: rout-and-pursuit.md §pursuit | Pursuit contact triggers immediate conformation; stopper rule for remaining melee support enemies |

---

## Abgrenzung

| Thema | Datei |
|-------|-------|
| Most Threatening Enemy | `zoc.md` §most-threatening-enemy |
| ZOC Movement Restrictions | `zoc.md` §zoc-movement |
| Charge → Conformation Transition | `charge.md` §charge-range |
| Melee Resolution (post-conformation) | `melee.md` |
| Evade During Conformation | `evade.md` §evade-movement |
| Pursuit Conformation | `rout-and-pursuit.md` §pursuit |
