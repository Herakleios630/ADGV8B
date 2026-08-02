# Movement — Spec
> @specId: movement
> @source: 300DPI Z.1805-2161
> @confidence: extracted-from-300dpi
> @errata: applied to §turns, §light-troops, §manoeuvrability, §stakes, §contraction, §difficult-manoeuvres
> @cross-refs: command-and-cp.md, zoc.md, charge.md, evade.md, conformation.md, groups.md, terrain-and-setup.md, interpenetration.md
> @spec-version: 2.0
> @replaces: data/specs/movement.md

---

## §activation-context — Activation Context
> @source: 300DPI Z.1814-1818
> @errata: none

- Movement is carried out **corps by corps** by the phasing player. All of a corps' moves must be completed before proceeding to the next corps.
- A movement can be performed by a **unit** or a **group of units**.
- To move together, a group of units must start and finish each movement as a group (see `groups.md`).
- A group of units moves at the speed of the **slowest unit**. However, during a wheel, each unit of the group can move up to the maximum of its distance as long as all units remain in the group until the end of the wheel.
- To move a unit or group of units, its commander must give it an **order** by spending one or more CP (see `command-and-cp.md`).

---

## §distance-zones — Distance Zones
> @source: 300DPI Z.1821-1831
> @errata: none

There are three zones in which movement is more or less restricted depending on the distance from the enemy:

| Zone | Distance from Enemy | Effect |
|------|---------------------|--------|
| **Operational Zone** | ≥ 4 UD (exactly 4 UD or more) | Unit can move several times per turn (see §multiple-moves) |
| **Tactical Zone** | < 4 UD | Unit may only move **once** per turn |
| **Zone of Control (ZOC)** | < 1 UD directly in front of an enemy | Only restricted movements allowed (see `zoc.md`) |

@cross-ref: zoc.md — ZOC imposes strong movement restrictions.

---

## §movement-allowance — Movement Allowance
> @source: 300DPI Z.1834-1858
> @errata: none

### Core Rules

- Each unit moves up to its **movement allowance** (expressed in UD) according to its type and the terrain crossed.
- If the unit moves, even partially, through different types of terrain, the unit uses the **lowest** relevant movement allowance.
- For mixed units, the movement allowance is that of the **slowest** troop type.
- A unit or group moving **entirely along a road** (including manoeuvres) can advance up to its movement allowance in **open terrain** regardless of the type of terrain crossed by the road. The unit can also **add 1 UD** to its movement allowance if the player chooses.
- **Heavy Infantry in open terrain**: May advance **3 UD** instead of **2 UD** if it starts its movement in the operational zone.

### Movement Allowance Table
> @source: 300DPI Z.1847-1858; @table: Table_Page_29

| Category | Open | Rough | Difficult |
|----------|------|-------|-----------|
| Light Infantry (LI) | 3 UD | 3 UD | 3 UD |
| Medium Infantry (MI) | 3 UD | 3 UD | 2 UD |
| Heavy Infantry (HI) and Foot Knights | 2 / 3* UD | 2 UD | 1 UD |
| Light Cavalry (LH) | 5 UD | 4 UD | 2 UD |
| Medium and Heavy Cavalry (Cv) | 4 UD | 3 UD | 1 UD |
| Medium and Heavy Knights (Kn) | 3 UD | 2 UD | 1 UD |
| Light Chariots and Scythed Chariots | 4 UD | 2 UD | – (not allowed) |
| Heavy Chariots (HCh) and Cataphracts (Ct) | 3 UD | 1 UD | – (not allowed) |
| Elephants (El) | 3 UD | 3 UD | 1 UD |
| War Wagons (WWg) and Mobile Artillery | 2 UD | 1 UD | – (not allowed) |

> *HI in open terrain: 3 UD when starting in operational zone, otherwise 2 UD.

- Chariots, Cataphracts, and War Wagons **cannot** move in Difficult terrain (null/– entries).

---

## §measurement — Measuring Distances
> @source: 300DPI Z.1861-1864
> @errata: none

- Each **slide** and **wheel** in a movement is measured separately.
- To simplify measurement of an advance with a **single wheel**: if both players agree, it is permitted to instead measure only the straight-line distance moved by the outside corner of the front edge of the unit (the front corner that moves the furthest). Any slide (up to 1 UD) is also included in this measurement.
- **No point** of the front edge may move further than the unit's movement allowance.

---

## §simple-movement — Simple Movement
> @source: 300DPI Z.1870-1873
> @errata: none

A simple movement is a **straight forward advance** of a unit or group up to its maximum movement allowance or less. A simple movement can be combined with one or more manoeuvres as long as the restrictions specified for each manoeuvre are respected.

---

## §slide — Slide
> @source: 300DPI Z.1879-1901
> @errata: none

A lateral slide of up to **1 UD maximum** is allowed to ease movement, reducing the need for complicated wheels (e.g., avoiding a friendly unit, terrain, or aligning with a friendly unit).

### Rules

- When performing a slide during a movement, a unit must also **advance at least 1 UD straight ahead** during this movement. This 1 UD advance is **not mandatory** if the unit charges or contacts an enemy.
- The unit can perform a slide at any time during its move: **before, after or during** its advance.
- The slide is **free**: the extra distance travelled is not counted in the movement distance.
- A unit can only perform **a single slide per movement phase** even if it performs 2 or 3 moves. A slide may occur in the 1st, 2nd or 3rd movement.

### Restrictions

- A slide **cannot be combined** with a quarter-turn, a half-turn, an extension or a contraction. This applies even to light troops.
- A unit **cannot slide** when it is in an enemy zone of control except to:
  - Charge the **most threatening enemy** (see `zoc.md`),
  - **Conform** to an enemy that is engaged in melee (see `conformation.md`).

@cross-ref: zoc.md — Slide blocked in ZOC except for charge at most threatening enemy or conformation.
@cross-ref: conformation.md §conformation-sequence — Conformation after melee contact.

---

## §wheel — Wheel
> @source: 300DPI Z.1912-1938
> @errata: none

During a wheel, one of the outermost front corners remains stationary while the unit or group pivots forward around it. The wheel is measured by the straight-line distance moved by the **front corner that moves furthest**.

### Core Rules

- A wheel is limited to **90°** (or **45° for WWg**), which for simplicity counts as **1.5 UD** of movement for a single unit.
- If a group consists of several ranks, their pivot is measured relative to the **widest rank**. The other ranks follow the pivot and align themselves to maintain their relative position in the group.
- Units in a wheeling group **must not exceed** their maximum movement distance.
- **Multiple wheels** can be made provided they do not total more than 90° (or 45° if WWg).
- The whole group counts as advancing the distance traveled by the outermost front corner (i.e., if the outermost unit moved 2 UD, all units have moved 2 UD).
- Units can **temporarily overlap** adjacent friendly units during a wheel provided they do not end their move overlapping them.

### Restrictions

- A wheel **cannot be combined** with an extension.

### Wheeling Artillery
> @source: 300DPI Z.1934-1938

- Light, medium and heavy artillery can change their facing by wheeling on their **central point** up to a maximum of **90°**. Artillery behind a fortification cannot wheel.
- Light and medium artillery can also perform a wheel on one of their front corners like other units.

---

## §turns — Quarter-Turn and Half-Turn
> @source: 300DPI Z.1941-2000
> @errata: applied

@note @errata: turn-combination — "It is forbidden to make two quarter turns and/or half turns in the same movement except for light troops." (Source: Errata_ADG_V4_English.pdf)

This manoeuvre is used to reorient a unit or a group of units.

### Movement Cost

- Performing a quarter-turn or a half-turn costs **1 UD** of movement allowance for most units.
- It costs **2 UD** for Unmanoeuvrable units, WWg, pikemen and cataphracts.

### Half-Turn
> @source: 300DPI Z.1951-1957

- The unit, or each unit of a group, turns in place by rotating **180°** on its centre, its former rear edge becoming its new front edge.
- In the case of a group of units with different base depths, the entire group is aligned after the half-turn on the front of the new front-rank units with the **shallowest base depth**.

### Quarter-Turn
> @source: 300DPI Z.1963-1990

- A unit that performs a quarter-turn rotates **90°** so that its front edge ends up occupying the position of the side edge before the manoeuvre. A group of units in line then becomes a column, and vice-versa.
- **Line → Column**: The other units are rotated individually and aligned behind the front unit, closing up as required. By doing so these units can sometimes gain some distance, but this is **not counted** when measuring movement.
- **Column → Line**: Rear rank units are moved individually and aligned alongside the front unit, closing up or making room as required.
- If the change from column to line is impeded due to lack of space, units that cannot be placed in the front rank are placed in a **second rank**.

### Restrictions
> @source: 300DPI Z.1993-2000

- A quarter-turn or half-turn **cannot be combined** with a slide, an extension or a contraction.
- **@errata: applied** — It is forbidden to make **two quarter-turns and/or half-turns** in the same movement except for light troops.

---

## §light-troops — Light Troops Turns
> @source: 300DPI Z.2002-2005
> @errata: applied

@note @errata: light-troops-free-turn — "During a move, light troops can make a first half-turn or a quarter-turn for free at the beginning or end of the move." (Source: Errata_ADG_V4_English.pdf)

- During a move, light troops can make a **first half-turn or quarter-turn for free** at the **beginning or end** of the move. This turn is not deducted from their movement allowance.
- During the **same** move, they can make a **second** half-turn or quarter-turn but their movement allowance is then **reduced by 1 UD**.
- Due to this free half-turn, these units can retreat while remaining facing the enemy.
- **@errata: applied** — Light troops are the **only** units permitted to make two quarter-turns and/or half-turns in the same movement.

---

## §extension — Extension
> @source: 300DPI Z.2017-2048
> @errata: none

An extension can only be performed by a **group of units** which are deployed several ranks deep, in one or more columns. Its purpose is to extend the width of the front of the group by deploying units to the sides of units already in the front rank.

### Core Rules

- The whole group is considered to be moving even if some units do not actually move.
- The distance of each unit's movement is **not measured** but the extension is performed simply by moving a number of units to the group's front according to their movement allowance.
- Making an extension consumes **1 UD** of movement **plus 1 UD per unit extending**. For example, a cavalry group (movement 4 UD) can extend by a maximum of **3 units**.
- Units with only **1 UD** of movement allowance **cannot** make an extension.

### Movement Combination

- A group can advance straight ahead **before or after** an extension. A unit's movement allowance is reduced according to the number of units being extended. For example, a cavalry group can move 2 UD and extend one unit.

### Terrain and Mixed Groups

- If the extension is performed in terrain that slows down the unit, the number of units that can extend is **adjusted accordingly**. Thus, a group of LH in a wood (movement 2 UD) can extend its front rank by only **one unit**.
- If the group is composed of units of different categories, the extension is limited to the **slowest category** of unit.

### Deployment Order

- Units located on the **second rank** are extended first on right and/or left, starting with those on the ends, followed by those on next ranks.
- Rear rank units not being extended into a front rank advance forward to be placed behind units in the front rank, sliding by a maximum of their movement allowance **less 1 UD**.
- The unit must have sufficient room to **slide 1 UD** to perform the extension. If the path of the units making the extension is blocked by friendly units, the normal interpenetration rules apply.

### Extension During Melee
> @source: 300DPI Z.2035

- It is possible to make an extension even if **one or more front rank units are in melee**.

### Restrictions
> @source: 300DPI Z.2044-2047

- A unit moving into a front rank can only move to the end of the front rank it is **closest** to at the start of the extension (player's choice if equal).

---

## §contraction — Contraction
> @source: 300DPI Z.2050-2067
> @errata: applied

@note @errata: contraction-mixed-groups — "If the group is composed of units of different categories, the slowest category determines the maximum contraction (extension) allowed." (Source: Errata_ADG_V4_English.pdf)

This is the **reverse manoeuvre** of an extension: a reduction in the frontal width of a group by advancing the lead units straight forward and then moving the units located to the right and/or left behind the units which have advanced.

### Core Rules

- The lead units must advance at least **one base depth** so that the subsequent units can slide behind them.
- The movement distances of the other units are **not measured**, but the contraction of the group is simply completed by the allowed number of units according to their movement allowance.
- A group can contract a number of units equal to their movement allowance **minus one**. For instance, a cavalry group (movement 4 UD) can contract by a maximum of **3 units**.
- Units with only **1 UD** of movement allowance **cannot** make a contraction.

### Terrain and Mixed Groups

- If the contraction is performed in terrain which slows down the unit, the number of units that can contract is **adjusted accordingly**. Thus, a group of LH in woods (movement 2 UD) can contract its front rank by only **one unit**.
- **@errata: applied** — If the group is composed of units of different categories, the **slowest category** determines the maximum contraction allowed.

### Restrictions
> @source: 300DPI Z.2063-2066

- A contraction **cannot be combined** with a slide, a quarter-turn, a half-turn or an extension.

---

## §multiple-moves — Multiple Movements
> @source: 300DPI Z.2078-2090
> @errata: none

A unit or group of units can perform a **second** or even a **third** consecutive move in the same phase under the following conditions:

### Conditions

| Move | Condition |
|------|-----------|
| **1st Move** | Normal, if CP is available |
| **2nd Move** | During the **entire** movement phase, all units of the group must remain **outside tactical distance** (at exactly 4 UD or more) from all enemy units, including the camp or ambush markers. An enemy commander not included in a unit does **not** prevent multiple movements. |
| **3rd Move** | Requires: (a) outside tactical distance for the **entire** phase, (b) **corps commander accompanies** the group during all three movements, (c) unit is **not** Unmanoeuvrable (except Impetuous Cavalry). |

### Exceptions

- **Unmanoeuvrable troops** (except Impetuous Cavalry), **Artillery** and **WWg** cannot perform a third movement.
- All other troops (including Impetuous Cavalry) can perform a third consecutive movement provided the corps commander accompanies the group during all three movements.
- A third movement is treated as a **difficult manoeuvre** (see §difficult-manoeuvres), **except** for light troops and non-impetuous cavalry.

---

## §unmanoeuvrable — Unmanoeuvrable Units
> @source: 300DPI Z.2096-2105
> @errata: applied

@note @errata: cataphract-manoeuvrability — "Cataphracts are not unmanoeuvrable units: they have the same restrictions as pikemen (see p 35)." (Source: Errata_ADG_V4_English.pdf)

Not all units perform equally well when manoeuvring. Some will have difficulty performing manoeuvres more complex than a simple advance. These units are referred to as **unmanoeuvrable**.

### Unmanoeuvrable Unit List

| Unit Type | Notes |
|-----------|-------|
| Impetuous Units | Exception: Impetuous Cavalry may perform a 3rd move |
| Elephants | |
| Levies | |
| Heavy Artillery | Cannot move; only centre-point wheel up to 90° (Difficult) |
| Scythed Chariots | Can only perform simple movement (wheels + slides); no other manoeuvres |

> **@errata: applied** — Cataphracts are **NOT** unmanoeuvrable. They have the same restrictions as Pikemen (quarter-turns and half-turns are difficult manoeuvres).

---

## §difficult-manoeuvres — Difficult Manoeuvres
> @source: 300DPI Z.2108-2134
> @errata: applied

Manoeuvres can be **easy** or **difficult**. A difficult manoeuvre requires the commander to spend **1 additional CP**. If several causes make a manoeuvre difficult, the **total expense is still only 1 additional CP** (causes do not stack).

### Difficult for ALL Units
> @source: 300DPI Z.2114-2118

- A **third movement** in the same phase (except if performed by light troops or non-impetuous cavalry).
- To **exit an enemy's zone of control** (see `zoc.md`) except when performed by troops that can evade.

### Difficult for UNMANOEUVRABLE Units Only
> @source: 300DPI Z.2121-2125

- Any manoeuvre that includes a **quarter-turn, half-turn, extension or contraction**, whether the unit ends in contact with the enemy or not.
- An **advance of less than the unit's full movement allowance** (excluding any road bonus) unless the unit ends in contact with the enemy. An advance of full movement allowance, with a wheel and/or a slide, is still an **easy manoeuvre**.

### Group Contagion
> @source: 300DPI Z.2128-2131

- If a group contains **one or more** unmanoeuvrable units, the CP penalty for performing a difficult manoeuvre applies to the **whole group**.

### War Wagons — Turn Cost Clarification
> @errata: applied
> @source: Errata_ADG_V4_English.pdf

@note @errata: difficult-manoeuvres-war-wagons — "War wagons: Quarter-turns and half-turns cost 2 UD of movement but cost only 1 CP." (Source: Errata_ADG_V4_English.pdf)

- War Wagons: Quarter-turns and half-turns cost **2 UD** of movement allowance but cost only **1 CP** (the manoeuvre is not treated as difficult for CP purposes).

---

## §specific-cases — Specific Cases
> @source: 300DPI Z.2137-2155
> @errata: applied

### Pikemen and Cataphracts
> @source: 300DPI Z.2140; @errata: applied (cataphract-manoeuvrability)

- Pikemen and cataphracts operate in very compact formations. They consider a **quarter-turn** or **half-turn** as a **difficult manoeuvre**.
- @errata note: Cataphracts are **not** unmanoeuvrable; their only restriction is that quarter-turns and half-turns are difficult.

### Impetuous Cavalry
> @source: 300DPI Z.2143

- Impetuous cavalry can perform a **third movement** even though these units are unmanoeuvrable. The third movement is treated as a **difficult manoeuvre**.

### War Wagons
> @source: 300DPI Z.2146

- Quarter-turns and half-turns cost **2 UD** of movement.
- They **cannot** be performed by a group containing units other than WWg.
- Changing from line to column or vice-versa is limited to a group of at most **2 WWg**.
- When performing a quarter-turn with a single WWg or group of 2 WWg maximum, it is permitted to **slide** one of the WWg sideways **1 UD** to the right or left to make room to turn them (300DPI Z.2011).

### Heavy Artillery
> @source: 300DPI Z.2149

- Heavy artillery **cannot move** but can change orientation by wheeling on the **centre point** of the unit.
- The wheel must be done **individually**, is limited to a maximum of **90°** and counts as a **difficult manoeuvre**.

### Scythed Chariots
> @source: 300DPI Z.2152

- Scythed chariots can **only** perform simple movement including wheels and slides. All other manoeuvres are **not allowed**.

---

## §impetuous-charge-range — Impetuous Within Charge Range
> @source: 300DPI Z.2155
> @errata: none

When an impetuous unit or group is **within charge range** of an enemy:

- Any manoeuvre **other than a charge** or movement that ends in support of a friend in melee costs **3 CP** (see `command-and-cp.md`).
- **Preventing** an impetuous unit or group from charging the enemy also costs **3 CP**.

@cross-ref: charge.md — Charge range and impetuous charge rules.

---

## §stakes — Stakes
> @source: Errata_ADG_V4_English.pdf
> @errata: applied

@note @errata: stakes — "Place or remove stakes is considered as a move. So it is not possible to move and place stakes if the enemy is at less than 4 UD." (Source: Errata_ADG_V4_English.pdf)

- Placing or removing stakes is considered as a **move**.
- It is **not possible** to move and place/remove stakes if the enemy is at less than **4 UD** (tactical distance).

@cross-ref: terrain-and-setup.md — Stakes as terrain feature.

---

## Engine Invariants

| # | Invariant |
|---|-----------|
| M1 | Movement legality requires explicit state fields: `moveCountThisPhase`, `startedInOperationalZone`, `outsideTacticalForWholePhase`, `usedSlideThisPhase`, `activeCorpsId`. |
| M2 | Movement Allowance comes from data-tables (Troop Family × Terrain × Road × Special State), NOT from UI sliders. |
| M3 | Measurement is footprint-aware: Front-Edge-Travel, Wheel-Pivot, Slide-Offset, Group-Widest-Rank-Wheel are separate calculations. |
| M4 | Difficult-Manoeuvre classification is a rules-function that feeds Command-Cost and consequence resolution. |
| M5 | Troop-specific exceptions are data-backed rule hooks, NOT hardcoded in UI controls. |
| M6 | A Move-Order is atomic: Unit/Group is completely moved before the next order begins. No interleaving. |

---

## Solver Requirements

The **Movement-Solver** MUST enforce the following rules:

| # | Requirement | Type |
|---|-------------|------|
| S1 | The solver MUST derive Movement Allowance from a data-table (Troop Family × Terrain), not from UI input. | MUST |
| S2 | The solver MUST calculate Front-Edge-Travel distance and ensure no point of the front edge exceeds movement allowance. | MUST |
| S3 | The Wheel-solver MUST pivot at the outermost front corner and measure the opposite corner's travel distance. | MUST |
| S4 | The Slide-solver MUST check: (a) max 1 slide per movement phase, (b) slide not combined with quarter/half-turn/extension/contraction, (c) slide requires ≥ 1 UD advance (unless charge/contact). | MUST |
| S5 | The solver MUST track `outsideTacticalForWholePhase` for multiple moves: once a unit enters tactical distance, further moves are blocked. | MUST |
| S6 | The Difficult-Manoeuvre classifier MUST (a) check unmanoeuvrable status, (b) classify move type, (c) trigger +1 CP surcharge (non-stacking). | MUST |
| S7 | A unit with insufficient movement allowance for a manoeuvre **may not perform** that manoeuvre. | MUST |
| S8 | The solver MUST enforce group-internal rules: valid group at start/end, slowest movement allowance, unmanoeuvrable contagion. | MUST |
| S9 | The solver MUST handle troop-specific rules (WWg 45° wheel, Heavy Artillery centre-pivot, Scythed Chariot simple-only, Cataphract turn-difficulty) as data-backed hooks. | MUST |

---

## Test Cases

### Distance Zones

| ID | Description | Expected Result |
|----|-------------|-----------------|
| T1 | Unit starts at exactly 4.0 UD from enemy | Operational Zone → Multiple moves allowed |
| T2 | Unit starts at 3.9 UD from enemy | Tactical Zone → only 1 move |
| T3 | Unit starts at 0.9 UD directly in front of enemy | ZOC → ZOC rules apply |
| T4 | Unit at 4.0 UD, advances to 3.5 UD | Move 1 legal, Move 2 blocked (entered tactical distance) |

### Slide

| ID | Description | Expected Result |
|----|-------------|-----------------|
| T5 | One slide (0.8 UD) + 1.2 UD advance | Allowed; slide distance not added to movement allowance |
| T6 | Two slides in same phase | Second slide rejected (`SLIDE_ALREADY_USED`) |
| T7 | Slide without advance (no charge/contact) | Rejected (`SLIDE_REQUIRES_ADVANCE`) |
| T8 | Slide in enemy ZOC (not charging most threatening enemy or conforming) | Rejected (`SLIDE_BLOCKED_IN_ZOC`) |

### Wheel

| ID | Description | Expected Result |
|----|-------------|-----------------|
| T9 | Single unit wheel 90° | Allowed, 1.5 UD deducted from movement allowance |
| T10 | War Wagon wheel 90° | Rejected (`WHEEL_EXCEEDS_45_FOR_WAR_WAGON`) |
| T11 | Heavy Artillery centre-point wheel 90° | Allowed (Difficult) |

### Multiple Moves

| ID | Description | Expected Result |
|----|-------------|-----------------|
| T12 | Unit at 5 UD, 2nd move | Allowed |
| T13 | Unit at 5 UD, 3rd move with corps commander accompanying all 3 | Allowed (Difficult, except Light/Non-Impetuous Cavalry) |
| T14 | Unmanoeuvrable unit (Elephant), 3rd move | Rejected (`THIRD_MOVE_NOT_ALLOWED`) |
| T15 | Impetuous Cavalry, 3rd move | Allowed (Difficult) |

### Difficult Manoeuvres

| ID | Description | Expected Result |
|----|-------------|-----------------|
| T16 | Unmanoeuvrable unit: advance 1 UD (less than full allowance, no enemy contact) | Difficult → +1 CP |
| T17 | Full allowance advance + wheel (Unmanoeuvrable) | Easy (no difficult surcharge) |
| T18 | Group with 1 Unmanoeuvrable + 2 Normal units | Entire group treated as Difficult |
| T19 | Cataphract quarter-turn | Difficult (per §specific-cases), but NOT unmanoeuvrable-contagion to group |
| T20 | WWg half-turn | Costs 2 UD movement, costs 1 CP (not difficult per errata) |

### Troop-Specific Rules

| ID | Description | Expected Result |
|----|-------------|-----------------|
| T21 | Scythed Chariot attempts half-turn | Rejected (`MANOEUVRE_NOT_ALLOWED`) |
| T22 | WWg column → line in 3-element group | Rejected (`WWG_GROUP_MAX_2`) |
| T23 | Pikemen half-turn | Difficult |
| T24 | Heavy Artillery centre-point wheel 90° | Difficult |
| T25 | Cataphract advance + wheel (full allowance) | Easy (Cataphract is NOT unmanoeuvrable) |

---

## Cross-Reference Summary

| Topic | Spec File |
|-------|-----------|
| When movement is executed | `sequence-of-play.md` |
| CP costs for orders | `command-and-cp.md` |
| ZOC restrictions | `zoc.md` |
| Charge movement | `charge.md` |
| Evade movement | `evade.md` |
| Conformation movement | `conformation.md` |
| Group validity | `groups.md` |
| Interpenetration / Burst Through / Disengage | `interpenetration.md`, `burst-through.md`, `disengage.md` |
| Terrain effects on movement | `terrain-and-setup.md` |
