# Rout & Pursuit — Spec
> @specId: rout-and-pursuit
> @source: 300DPI Z.3908-4038
> @confidence: extracted-from-300dpi
> @errata: applied to §army-cohesion (ambush units count), §pursuit (melee-support pursuit, simple-support advance, impetuous-simple-support exception), §pursuit-contact (flank-conformation clarification)
> @errata-note: rally-then-conform (errata.rout.rally-then-conform) acknowledged but not applied — the underlying rally rule is not in the 300DPI rout-and-pursuit text (Z.3918-4038); rally belongs to command-and-cp.md
> @cross-refs: conformation.md §contact, command-and-cp.md §commander-elimination, melee.md §flank-rear, evade.md §evade-eligibility, sequence-of-play.md
> @spec-version: 3.0
> @replaces: data/specs/rout-and-pursuit.md

---

## §routed-units — Routed Units
> @source: 300DPI Z.3924-3940
> @errata: none (elephant rampage deferred to §elephant-rampage)

### §routed-units.removal — Removal from Play

When a unit has lost **all its cohesion points**, by whatever cause (melee, shooting or other), it is **Routed** and removed from play.

### §routed-units.collateral — Collateral Damage

When a unit is Routed its flight can affect **friendly units** situated **less than one UD behind** it. The Routed unit passes through such friendly units causing them to **lose one cohesion point**. Enemy units are not affected.

### §routed-units.timing — Timing

Routs and pursuits are conducted **at the end of the player's sequence** after the resolution of all combats.

### §routed-units.reorientation — Reorientation

| Rout Cause | Reorientation |
|---|---|
| Rout from melee, attacked **only** on flanks and/or rear | Unit is reoriented to face the **main enemy** |
| Rout from melee, with frontal attack | **No reorientation** (unit already correctly oriented) |
| Rout from shooting | **No reorientation** |

@cross-ref: melee.md §flank-rear — Main enemy identification when attacked from multiple directions

### §routed-units.cascade — Rout Cascade

All friendly units directly behind the routing unit **after its reorientation** and **less than one UD** from it lose one cohesion point. Those units can in turn be Routed if reduced to zero cohesion points. This can result in a **"cascade" of routs**.

### §routed-units.exceptions — Routing Exceptions

| Routing Unit Type | Effect |
|---|---|
| **Artillery** | Simply removed from the table. No collateral damage. |
| **War Wagons** | Simply removed from the table. No collateral damage. |
| **Scythed Chariots** | Simply removed from the table. No collateral damage. |
| **Light Infantry** | Only cause cohesion loss to **other light infantry** units. No effect on non-LI. |
| **Elephants** | Does **not** use normal rout rules. Instead: **Elephant Rampage** (see §elephant-rampage). |

### §routed-units.commanders — Commanders in Routed Units

Commanders **engaged in combat** or **included in a Routed unit** risk being eliminated.

@cross-ref: command-and-cp.md §commander-elimination — Full elimination procedure and die-roll mechanics

---

## §elephant-rampage — Elephant Rampage
> @source: 300DPI Z.3946-3960
> @errata: none

### §elephant-rampage.procedure — Rampage Procedure

Instead of always affecting friends behind it, a routing elephant will **rampage in a random direction**.

1. **Reorient** the elephant (if applicable, as per §routed-units.reorientation)
2. Roll **1D6** and consult the following direction:

| 1D6 | Rampage Direction |
|---|---|
| 1 | Forward |
| 2 | 90° on the left |
| 3 | 90° on the right |
| 4, 5, or 6 | To the rear |

### §elephant-rampage.damage — Rampage Damage

**All friendly and enemy units, except light infantry**, lose **one cohesion point** if they are **less than one UD** from a rampaging elephant **in the indicated direction**.

### §elephant-rampage.cascade — Rampage Cascade

A rampaging elephant can affect **both sides** (friendly and enemy). Units that lose their last cohesion point to rampage damage rout in turn, which may trigger additional cascades via normal rout collateral damage (see §routed-units.collateral).

---

## §pursuit — Pursuit
> @source: 300DPI Z.3969-3987
> @errata: applied (pursuit-options: melee-support may pursue instead; simple-support advance; impetuous simple-support exempt)

### §pursuit.eligibility — Eligibility

When a unit has **routed all its opponents in melee**, it can perform a pursuit **at the end of the melee phase**. Pursuit moves are conducted **after routs**. **Only the phasing player's units** can perform a pursuit.

### §pursuit.movement — Pursuit Movement

A pursuit is a move **directly forward** of a maximum of **one UD**, ignoring enemy ZoC.

- **Elephants** and **Impetuous units** that do pursue **must** move directly forward **one complete UD**.

### §pursuit.conform-instead — Conform Instead of Pursuit

A unit which routs its opponent but is still **in contact with the front edge of one or more enemies on its flank or rear** does **not** pursue. Instead, it must **immediately conform** to face one of these enemies of its choice.

@cross-ref: conformation.md §contact — Conformation procedure

### §pursuit.never — Units That Never Pursue

- War Wagons
- Artillery
- Expendable Levies

### §pursuit.optional — Optional Pursuit

Pursuit is **optional** for **Non-impetuous units**.

### §pursuit.mandatory — Mandatory Pursuit

Pursuit is **mandatory** for **Elephants** and **Impetuous units** except in the following cases:

| Exception | Condition |
|---|---|
| **Destroyed certain unit types** | The unit destroyed artillery, war wagon, scythed chariot, or elephant |
| **Off-table or penalizing terrain** | Pursuit would result in the unit exiting the table or entering terrain that would penalise it in combat |
| **Defending a position** | The unit is defending a fortification, an obstacle, or a river bank |
| **Foot vs. Mounted** | It is an Impetuous **foot** unit pursuing **mounted** troops |

### §pursuit.along-front — Movement Along Enemy Front

Pursuit causes the unit to move along an enemy's front.

> @note: This rule means that if a pursuer's path is blocked by an enemy front edge, the pursuit may slide along that front edge rather than stopping.

### §pursuit.supporting — Supporting Units
> @errata: applied

**300DPI base rule:** Supporting friendly units can also advance the **same distance** providing that they are aligned **corner to corner** with the pursuing unit and have the **same facing**.

**Errata — pursuit-options (applied):** The following additional rules apply:

1. A unit in **melee support** may pursue **instead** of the unit in melee.
2. Friendly units providing **simple support** can also advance.
3. **Impetuous units in simple support** do **not** have to pursue.

> @note: Original 300DPI text did not distinguish between melee support and simple support for pursuit-advance purposes, nor did it exempt impetuous simple-support units from mandatory pursuit. Errata V4 clarifies these cases.

### §pursuit.multi-winner — Multiple Winners Against Same Enemy

If several units are in melee with the **same enemy**, only **one** of the units can pursue — at the **player's choice**.

If one of the units is **Impetuous**, it **must** pursue unless another unit pursues **into its path**.

### §pursuit.fortification — Pursuit Through Fortifications

It is possible to pursue **through a fortification or an obstacle**.

---

## §pursuit-contact — Contacting New Enemies
> @source: 300DPI Z.3990-4001
> @errata: applied (pursuit-flank-contact: flank conformation rules clarified)

### §pursuit-contact.overview — Overview

Pursuit movement may bring the pursuing unit into contact with a **new enemy**.

### §pursuit-contact.conformation — Conformation on Contact

The pursuing unit must then **immediately conform** to the new enemy.

@cross-ref: conformation.md §contact — Conformation procedure

### §pursuit-contact.evade — Enemy Evade Option

Enemy units contacted by pursuers can **evade** if permitted. The pursuing unit's movement remains limited to **1 UD maximum**.

@cross-ref: evade.md §evade-eligibility — Evade eligibility conditions

### §pursuit-contact.non-evade — Enemy Does Not Evade

If the enemy does not evade, the combat will be resolved in the **next melee phase**. The combat will **not** be considered as a charge.

### §pursuit-contact.flank-rear — Flank or Rear Contact on Already-Engaged Enemy
> @errata: applied

**300DPI base rule:** If an enemy unit is attacked on its **flank or rear** by a pursuer (other than LI/LH) while it is already in melee or in melee support, it loses **one cohesion point**.

> @cross-ref: melee.md §flank-rear — Multiple attack logic and cohesion loss (p.61)

If the new enemy is then Routed, there is **no subsequent pursuit**.

**Errata — pursuit-flank-contact (applied):** During a pursuit, if the unit contacts an enemy's flank:

1. It conforms **frontally** if it was **not** in a flanking position at the start of the pursuit.
2. It conforms in a **simple support position, flank against flank**, if the unit contacted is **already in melee**.

> @note: Original 300DPI text did not specify the exact conformation procedure when a pursuer contacts an enemy flank. Errata V4 clarifies.

---

## §army-rout — Army Rout
> @source: 300DPI Z.4004-4008
> @errata: none

### §army-rout.check — Rout Check Timing

At the **end of each player's sequence**, a check is made to verify whether one or both armies are routed.

### §army-rout.condition — Rout Condition

An army is routed when the army's **losses** are **equal to or greater than** its **cohesion value**.

### §army-rout.draw — Simultaneous Rout

Sometimes both armies may be routed at the same time, in which case the game is a **draw by simultaneous rout**.

---

## §army-cohesion — Army Cohesion
> @source: 300DPI Z.4011-4016
> @errata: applied (ambush units count toward cohesion, not subtracted)

### §army-cohesion.value — Cohesion Value Calculation

The total cohesion value of an army is equal to the **number of units** it is made up of.

A **fortified or sacred camp** counts as **one additional unit**.

**300DPI original text:**
> "If part of the army is not on the table (on a flank march or in ambush for example) these units do not count towards the cohesion of the army."

**Errata — army-cohesion-ambush (applied):**
> "Troops in ambush are on table and count toward the army cohesion."

**Corrected rule:** If part of the army is not on the table (e.g. on a **flank march**), those units do **not** count towards the army cohesion. **Ambush units are on the table** and **do count** towards the army cohesion.

> @note: Original 300DPI Z.4016 listed both flank march and ambush as examples of units not counting toward cohesion. Errata V4 corrects this: ambush units are physically on the table and count toward army cohesion. Only flank march units not yet arrived are excluded.

---

## §army-cohesion-losses — Army Cohesion Losses
> @source: 300DPI Z.4019-4038
> @errata: none

### §army-cohesion-losses.table — Losses Table

Losses are counted as follows:

| Situation | Losses |
|---|---|
| Per **Disordered** unit | 1 pt |
| Per unit that has **fled the table** | 1 pt |
| Per **Routed** unit | 2 pts |
| Per **lost commander** | 1 pt + Value (\*) |
| If the **camp** is lost | 4 pts |
| If a **fortified or sacred camp** is lost | 6 pts |

\* Command Value = 0, +1, +2, or +3

### §army-cohesion-losses.expendables — Expendable Units

> @source: 300DPI Z.4038

Expendable units are **not counted** in either the cohesion value of the army **nor** its losses.

---

## §notes — Implementation Notes

### §notes.fled-vs-routed — "Fled the Table" vs. "Routed"

- **"Fled the table"** (1 pt): A unit that left the battlefield for a reason other than rout (e.g. evaded off-table, failed flank march).
- **"Routed"** (2 pts): A unit removed because its cohesion reached zero.
- A routed unit that is removed from the table counts **only** as "Routed" (2 pts), **not** additionally as "fled" (1 pt).

### §notes.disordered-definition — Disordered Definition

A **Disordered** unit is one that has lost at least one cohesion point but has not yet reached zero. It counts as 1 pt of losses regardless of how many cohesion points it has lost (as long as it has not routed).

> @cross-ref: unit-status.md — Full definition of Good Order, Disordered, and Routed states

---

## §cross-references — Cross-References

| Spec | Reference | Description |
|---|---|---|
| `conformation.md` | §contact | Conformation procedure (referenced from §pursuit.conform-instead, §pursuit-contact.conformation) |
| `command-and-cp.md` | §commander-elimination | Commander elimination procedure when attached to or included in a routed unit (referenced from §routed-units.commanders) |
| `melee.md` | §flank-rear | Multiple attack logic and cohesion loss when flank/rear is attacked (referenced from §pursuit-contact.flank-rear) |
| `evade.md` | §evade-eligibility | Evade eligibility when contacted by a pursuer (referenced from §pursuit-contact.evade) |
| `sequence-of-play.md` | — | End-of-sequence timing for routs, pursuits, and army rout check |
| `unit-status.md` | — | Good Order, Disordered, and Routed state definitions |
