# Charge — Spec
> @specId: charge
> @source: 300DPI Z.2512-2802
> @confidence: extracted-from-300dpi
> @errata: applied to §charge-range, §minimum-advance, §contact-restrictions, §li-contact-restrictions, §charge-start-manoeuvres
> @cross-refs: evade.md §evade-movement, evade.md §evade-eligibility, conformation.md §conformation-sequence, conformation.md §simple-support, zoc.md §zoc-movement, zoc.md §most-threatening-enemy, movement.md §movement-allowance, melee.md §first-round-bonuses, command-and-cp.md §cp-costs
> @spec-version: 2.0
> @replaces: data/specs/charge.md

---

## §definition — Definition
> @source: 300DPI Z.2515-2518
> @errata: none

A charge is a move in which a unit engages in combat with an enemy. The unit must contact the enemy with part of its front edge (even a single corner). The charge stops once contact with the target is made. The charging unit or group must then conform (see conformation.md). A charge allows units to claim those bonuses that are only valid during the first round of a melee.

---

## §charge-types — Charge Types
> @source: 300DPI Z.2521-2526
> @errata: none

There are three types of charges:

| Type | CP Cost | Description |
|------|---------|-------------|
| **Commanded** | CP as per command rules | A normal charge, in which the commander spends CPs. |
| **Spontaneous** | 0 CP | Carried out against enemies in the charging unit's ZOC, without expending CPs (see §spontaneous-charge). |
| **Uncontrolled** | 0 CP | When Impetuous units charge without orders (see §uncontrolled-charge). |

---

## §special-cases — Special Cases
> @source: 300DPI Z.2529-2534
> @errata: none

- A corner-to-corner contact is sufficient only if the unit can then conform at least partially.
- If units are already in contact (even by a single corner), they cannot charge each other, but they can conform to engage in melee (see conformation.md).
- Contacting an enemy already in melee to support a friendly unit is not a charge but a movement.

---

## §contact-restrictions — Contact Restrictions
> @source: 300DPI Z.2537-2557
> @errata: applied
> @errataId: errata.charge.flank-rear-contact-restrictions
> @errata-note: Restrictions on flank or rear contact apply ONLY to a charge or a move to provide melee support. When moving to give simple support, a unit can always contact the flank or rear of an opposing unit, regardless of its starting position.

Most troops can freely contact enemy units. Some troops however were not primarily intended to engage in combat, and such units can only contact enemy units under certain conditions.

### §li-contact-restrictions — Light Infantry Contact Restrictions
> @source: 300DPI Z.2543-2551
> @errata: applied
> @errataId: errata.charge.li-charge-clarification
> @errata-note: LI may charge enemy LI in rough or difficult terrain. LI may charge an elephant in rough terrain.

In open terrain light infantry can only charge an enemy if, after conformation, they would be in melee with: light infantry, light cavalry, elephant, scythed chariot, artillery, or the enemy camp, or they would be in a support position.

In rough or difficult terrain light infantry may charge any enemy who is penalised in that terrain.

Additionally: An LI may charge an enemy LI in rough or difficult terrain. Similarly, an LI may charge an elephant in rough terrain.

If, during a charge move, light infantry would enter melee with a unit it is not allowed to, the charge move stops just before contact (i.e. a few millimetres).

Light infantry can always contact enemy (even heavy troops) already in melee to provide simple or melee support.

### §other-contact-restrictions — Other Unit Contact Restrictions
> @source: 300DPI Z.2554-2557
> @errata: none

War wagons (except those with blades), artillery, and Expendable levies can never charge or move into contact with enemy to provide a support.

---

## §charge-range — Charge Range
> @source: 300DPI Z.2560-2575
> @errata: applied
> @errataId: errata.charge.group-charge-range
> @errata-note: Original 300DPI Z.2574 stated only units within charge range can conform. Errata adds: other units in the group benefit from a bonus of +1 UD to remain aligned with the group and conform in simple support.

A unit is within charge range if both of the following conditions are met:

- The distance between the two closest points of the units is less than or equal to the movement allowance of the charging unit.
- The charging unit can make a charge movement (see §charge-start-manoeuvres) that will contact the target unit.

**Movement adjustments for charge range:**
- If the movement includes a wheel, quarter-turn, or half-turn, the movement allowance of the unit is reduced accordingly.
- If the movement includes a slide, the movement allowance is not reduced.

**Group charges:**
- A group can charge if at least one unit of the group is within charge range of the enemy.
- Only those units of the group that start within charge range will be able to conform with the enemy to enter into melee. The other units in the group benefit from a bonus of one UD to remain aligned with the group and conform in simple support.
- A charge can take place on the enemy's front, flank, or rear depending on the initial position of the charging unit.

---

## §charge-procedure — Charge Procedure (Commanded Charge)
> @source: 300DPI Z.2581-2668
> @errata: none

The phasing player conducts their charges in any order they wish. They are not required to declare all charges in advance. For each charge, the following procedure is followed:

| Step | Action | Description |
|------|--------|-------------|
| 1 | **Target and Charge Range** | Player indicates the initial target and checks it is within charge range. The initial target must be reachable without passing through any enemy units. However, heavy troops can choose a target behind enemy LI in open terrain as LI units are forced to evade. |
| 2 | **Direction of the Charge** | Player must indicate the exact direction of the charge and if there is a slide. A small ruler indicating the direction can be used. The player can choose a charge direction that would allow other secondary units to be contacted if the initial target evades. |
| 3 | **Target Reaction** | The initial target of the charge may choose to evade if it is able to do so (see evade.md). |
| 4 | **Charge Movement** | The charging group or unit conducts its movement (see §charge-start-manoeuvres and §charge-movement-stop). |
| 5 | **If Initial Targets Do Not Evade** | See §targets-stand. |
| 6 | **If All Initial Targets Evade** | See §all-targets-evade. |
| 7 | **If Not All Targets Evade** | See §partial-evade. |
| 8 | **Continuing a Charge** | See §continuing-charge. |
| 9 | **Conformation** | All units that have contacted an enemy must then conform (see conformation.md). This is performed after each charge. |

---

## §charge-start-manoeuvres — Charge Start Manoeuvres
> @source: 300DPI Z.2607-2617
> @errata: applied
> @errataId: errata.zoc.most-threatening-enemy
> @errata-note: A unit may always charge the most threatening enemy. A wheel, quarter turn, half turn or slide is allowed to become more aligned with the most threatening enemy before charging it.

The charging group or unit conducts its movement in the following way:

At the beginning of the charge only, the unit or group can make ONE of the following combinations:

| Option | Wheel? | Slide? | Quarter/Half-Turn? |
|--------|--------|--------|---------------------|
| **A** | Yes (1×) | No | No |
| **B** | No | Yes (1×) | No |
| **C** | Yes (1×, optional after turn) | No | Yes (1×, then optional wheel) |

- Option A and B are mutually exclusive (wheel OR slide, not both).
- Option C: Quarter-turn or half-turn first, then optionally wheel, but NO slide.

The unit or group then advances straight ahead in the specified direction.

**Direction Freeze:** The direction of a charge cannot be changed once it has started.

**ZOC Compliance:** Charge movement must comply with ZoC rules (see zoc.md). A unit may always charge the most threatening enemy. A wheel, quarter turn, half turn or slide is allowed to become more aligned with the most threatening enemy before charging it.

**Extension/Contraction:** An extension or contraction manoeuvre that brings the front of one or more units into contact with the enemy is also considered a charge.

---

## §targets-stand — If the Initial Targets Do Not Evade
> @source: 300DPI Z.2620-2624
> @errata: none

- All units that can do so must contact the enemy or move into support position.
- Other units that have not contacted the enemy may continue their charge (see §continuing-charge).

---

## §all-targets-evade — If All Initial Targets Evade
> @source: 300DPI Z.2627-2645
> @errata: none

The charging unit or group rolls 1D6 to adjust its charge distance as shown below:

| D6 Roll | Adjusted Charge Distance |
|---------|--------------------------|
| 1–2 | Movement −1 UD (except Heavy Infantry: no reduction, remains at Normal Movement) |
| 3–4 | Normal Movement |
| 5–6 | Movement +1 UD |

- If units grouped together have different movement allowances (e.g. Cavalry with Knights), each sub-group sharing the same movement allowance must roll separately.
- Charging heavy infantry never reduces its charge distance (on a D6 roll of 1–2, HI retains Normal Movement).
- Units that increase their charge distance may contact secondary targets that were not originally within charge range (see §secondary-targets).

### §minimum-advance — Minimum Advance Distance
> @source: 300DPI Z.2643
> @errata: applied
> @errataId: errata.charge.turn-cost-minimum-advance
> @errata-note: If a unit performs a quarter or half turn before charging an evading enemy, the movement cost for turning is counted towards the minimum advance distance of 1 UD or 2 UD.

- Non-impetuous units must advance if possible at least 1 UD for foot or 2 UD for mounted. They may then stop their charge or continue up to their maximum adjusted charge distance (see §continuing-charge).
- Impetuous units must continue their charge up to their full adjusted charge distance.
- If a unit performs a quarter or half turn before charging an evading enemy, the movement cost for turning is counted towards the minimum advance distance of 1 UD (foot) or 2 UD (mounted).

**Charge stops immediately if the unit meets:** an enemy unit, an enemy ZoC which blocks its movement (see zoc.md), a friendly unit that cannot be interpenetrated, or a table edge.

---

## §partial-evade — If Not All Targets Evade
> @source: 300DPI Z.2648-2651
> @errata: none

Any units that do not contact the enemy must advance, following the rules set out in §all-targets-evade, except that their movement allowance is not adjusted (no D6 roll).

---

## §continuing-charge — Continuing a Charge
> @source: 300DPI Z.2654-2662
> @errata: none

- The units of a charging group who have not contacted an enemy and who are not in support of a friendly unit in melee can continue their charge up to their maximum movement allowance.
- Continuing a charge can cause a charging group to become separated but this does not change the CP cost for the charge move.
- In all cases a charge stops if the unit meets: an enemy unit, an enemy ZoC which blocks its movement (see zoc.md), terrain that is penalising in combat, a friendly unit that cannot be interpenetrated, or a table edge.

---

## §secondary-targets — Contacting Secondary Targets
> @source: 300DPI Z.2674-2681
> @errata: none

When charging or continuing a charge, a unit may meet a new enemy unit in the path of its charge. These enemies are secondary targets of the charge.

- A secondary target can evade if it has the ability to do so. The normal evade procedure is followed (see evade.md), except that the charging unit does not move further than its already determined maximum adjusted movement allowance.
- Rules for contact restrictions and zone of control still apply.

---

## §prohibited-charges — Prohibited Charges
> @source: 300DPI Z.2687-2695
> @errata: none

Charging is prohibited in the following cases:

- It is prohibited to charge a unit already in melee or in melee support by contacting it on the same edge it is in combat on. A move to provide support or to charge another edge of such an enemy is still allowed.
- Units in a column cannot be charged on their front edge or corners if they are aligned behind another unit, or on their rear edge or corners if they have a unit aligned behind them.
- A charge on the flank or rear of an enemy is prohibited if the charging unit cannot fully conform on the flank or rear due to the presence of enemy ZoCs (see conformation.md and zoc.md).

---

## §spontaneous-charge — Spontaneous Charges
> @source: 300DPI Z.2704-2714
> @errata: none

When a unit is very close to the enemy it can decide to charge or contact the enemy without any orders. In this case it is a spontaneous charge.

- If a group contains at least one unit that can spontaneously charge then the entire group can charge with the unit.
- A spontaneous charge does not cost any CPs, even if the commander is out of range or engaged in melee.
- When spontaneously charging the unit or group must advance straight ahead without sliding or wheeling. Otherwise the player must spend CP to make a commanded charge.
- Spontaneous charging is still possible even if the unit has to interpenetrate a friendly unit (e.g. LI) located between itself and its target.
- A spontaneous charge by Impetuous troops does not incur the Uncontrolled Charge combat penalty (−1).

---

## §uncontrolled-charge — Uncontrolled Charges
> @source: 300DPI Z.2720-2732
> @errata: none

Some troops are very eager to fight and tend to attack even if they do not receive orders to do so. All Impetuous troops have the potential to make uncontrolled charges against the enemy in certain circumstances (see §uncontrolled-exceptions).

When any Impetuous unit, or group of Impetuous units, is within charge range of an enemy (ignoring intervening friends), the following rules apply:

### CP Costs for Impetuous Units Within Charge Range

| Action | CP Cost |
|--------|---------|
| A charge or a move to give support to a friendly unit already in melee | 1 CP (2 CP if it is a difficult manoeuvre) |
| Any manoeuvre other than a charge or a movement to give support to a friend in melee | 3 CP |
| Staying in place and/or rallying one unit of the group | 3 CP |

- If the unit or group receives no orders, all Impetuous units that are within charge range of an enemy must make an uncontrolled charge.

---

## §uncontrolled-timing — Timing of an Uncontrolled Charge
> @source: 300DPI Z.2735-2740
> @errata: none

- The check to see if a unit is subject to an uncontrolled charge is made before moving the Impetuous unit, or at the end of its own corps' movement phase if it did not move, rally, or was not held in place by its commander.
- After friendly units have charged and enemy units have evaded, an Impetuous unit may become subject to an uncontrolled charge even though it was not subject to one at the start of the phase.
- Uncontrolled charges are made after all other movements of the units in the same corps.

---

## §uncontrolled-resolution — Resolution of Uncontrolled Charges
> @source: 300DPI Z.2743-2757
> @errata: none

### Target Priority

If several enemies provoke an uncontrolled charge, the target is chosen according to the following priorities:

| Priority | Criterion |
|----------|-----------|
| 1 | If any such enemy exerts a ZoC on the unit, the most threatening enemy (see zoc.md) is chosen, excluding any enemies to the rear. |
| 2 | Otherwise, the nearest enemy target among those who are directly in front of the unit. |
| 3 | Otherwise, the nearest enemy target among those who are not directly in front. |

- Only enemies (including those already in melee) situated in front or to the flank of the unit are considered. Enemy units situated entirely to the rear of the unit are ignored and do not provoke an uncontrolled charge.

### Movement

- Units making an uncontrolled charge are moved unit by unit from left to right or right to left at the player's choice.
- Each unit making an uncontrolled charge advances by the shortest route towards its target in order to contact it. If the target is already in melee, the unit tries to place itself in support, choosing the closest option as priority. If two targets are equidistant the player may choose.
- Friendly units between the charging unit and its target will be interpenetrated or burst through (see movement.md).
- Units making an uncontrolled charge must continue their charge up to their full adjusted movement allowance. They stop as soon as they are in melee with an enemy or in position to support a friendly unit in melee.
- Units who cannot contact enemy do not make an uncontrolled charge.

---

## §uncontrolled-combat — Uncontrolled Charges and Combat
> @source: 300DPI Z.2760-2765
> @errata: none

- Units that make an uncontrolled charge lose effectiveness due to the disorganised manner of their attack, fighting with a penalty of **−1 in the first round of the melee**.
- This uncontrolled charge penalty is cumulative with any Disorder penalty. Units still benefit from their special abilities if they are applicable.
- **Exception — Spontaneous instead of Uncontrolled:** If the target of the charge is directly in front, and within one UD or less, Impetuous units can always choose to make a Spontaneous charge (see §spontaneous-charge), which does not incur any combat penalty.

---

## §uncontrolled-exceptions — Exceptions to Uncontrolled Charge
> @source: 300DPI Z.2774-2795
> @errata: none

An Impetuous unit is not required to make an uncontrolled charge in the following cases:

- The unit is already in melee or providing support.
- The unit is restricted by the ZoC of an enemy unit on its rear and no other enemy is more threatening.
- The unit is in ambush.
- The unit or its target is behind a fortification, an obstacle (or Stakes if the charging unit is a mounted unit), a river, or in a village.
- The only target unit is an elephant or a War Wagon.
- The charge would cause a mounted unit to become subject to Panic.
- The target enemy unit is light troops and the unit would need to interpenetrate or burst through to reach it.
- The charging unit is foot and the target is the front edge of enemy mounted troops.
- The charging unit is a cavalry unit and the target is the front edge of an enemy heavy infantry unit (except levy) that is not Disordered. However, these enemy units remain valid targets for Heavy Chariots (HCh), Knights (Kn), and Scythed Chariots (SCh) units.
- As a result of its charge, the unit would find itself with an enemy in contact on its flank or rear.
- As a result of its charge, the unit would find itself in terrain that penalises it in combat.

---

## §uncontrolled-evade-note — Pre-Evaluation Behind Evading Targets
> @source: 300DPI Z.2798-2801
> @errata: none

If the target of the uncontrolled charge can evade, any other enemy unit or terrain behind the target unit up to the movement allowance of the charging unit plus one UD must be considered before proceeding with the uncontrolled charge.

Example: An impetuous Heavy Infantry unit facing Light Infantry units will not have to make an uncontrolled charge if there is a mounted unit or difficult or rough terrain behind the LI, within 3 UD.

---

## §contact-classification — Contact Classification
> @source: 300DPI Z.2575
> @errata: none

A charge can take place on the enemy's front, flank, or rear depending on the initial position of the charging unit.

| Type | Condition |
|------|-----------|
| **Front Contact** | Attacker's front edge starts wholly or partially in front of the extended enemy front line. |
| **Flank Contact** | Attacker's front edge starts behind the enemy front line, but not fully in the rear zone. |
| **Rear Contact** | Attacker's front edge starts fully in the direct rear zone. |
| **Corner Contact** | Counts as contact only if the charger can then conform at least partially (see §special-cases). |

Classification is determined from the **starting position at charge declaration**, not from the end pose after conformation.

---

## §charge-stop-events — Charge Stop Events
> @source: 300DPI Z.2645, Z.2659-2662
> @errata: none

A charge stops immediately when the charging unit meets any of the following:

| Stop Event | Reference |
|------------|-----------|
| Contact with an enemy unit | See §targets-stand |
| An enemy ZoC which blocks its movement | See zoc.md |
| Terrain that is penalising in combat | See terrain-and-setup.md |
| A friendly unit that cannot be interpenetrated | See movement.md |
| A table edge | — |
| A friendly unit already in combat* | See §continuing-charge |

*Stops continuing charge only.

---

## §cross-refs — Cross-References
> @source: 300DPI Z.2512-2802 (aggregated)
> @errata: none

| Referenced Spec | Section | Context |
|----------------|---------|---------|
| evade.md | §evade-movement, §evade-eligibility | Target evades before charger moves; evade procedure for secondary targets |
| conformation.md | §conformation-sequence, §simple-support | Conformation after charge; simple support vs melee support |
| zoc.md | §zoc-movement, §most-threatening-enemy | ZOC compliance during charge; MTE for uncontrolled charges |
| movement.md | §movement-allowance | Movement allowance determines charge range |
| melee.md | §first-round-bonuses | Charge bonuses in first melee round |
| command-and-cp.md | §cp-costs | CP costs for commanded/spontaneous/uncontrolled charges |

---

## §solver-requirements — Solver Requirements
> @source: 300DPI Z.2512-2802 (aggregated)
> @errata: none

The Charge-Solver MUST enforce the following rules:

| # | Requirement | Type |
|---|-------------|------|
| S1 | Charge procedure MUST be implemented as an ordered sequence: Target → Range → Direction → Reaction → Movement → Contact → Conformation. | MUST |
| S2 | Charge start manoeuvres MUST be restricted to the three allowed combinations (Wheel, Slide, Turn+Wheel). Wheel and Slide are mutually exclusive. | MUST |
| S3 | Direction MUST be frozen after charge starts; no course correction during charge movement. | MUST |
| S4 | Contact MUST be detected along the charge path, not only at end pose. Recommended sampling interval: 0.5 UD along the path. The FIRST contact on the path determines target and contact type. | MUST |
| S5 | Adjusted Charge Distance MUST use the D6 table (1–2: −1 UD, 3–4: normal, 5–6: +1 UD). Heavy Infantry: no reduction on 1–2. | MUST |
| S6 | After all targets evade, the evader MUST be moved FIRST, then adjusted distance + minimum advance applied. | MUST |
| S7 | Contact classification (Front/Flank/Rear/Corner) MUST use the starting geometry at charge declaration. | MUST |
| S8 | Spontaneous Charge MUST be straight-ahead only and cost 0 CP. | MUST |
| S9 | Uncontrolled Charge MUST apply target priority (§uncontrolled-resolution), −1 combat penalty (§uncontrolled-combat), and exception list (§uncontrolled-exceptions) correctly. | MUST |
| S10 | Secondary targets and new targets from continuing charge MUST be treated as distinct event types from the initial target. | MUST |
| S11 | Errata: Group charge range bonus of +1 UD for non-conforming units to align in simple support (§charge-range). | MUST |
| S12 | Errata: Turn costs count towards minimum advance distance (§minimum-advance). | MUST |
| S13 | Errata: Flank/rear contact restrictions apply ONLY to charge or melee support move, NOT simple support (§contact-restrictions). | MUST |
| S14 | Errata: LI may charge enemy LI in rough/difficult terrain; LI may charge elephant in rough terrain (§li-contact-restrictions). | MUST |
| S15 | Errata: Wheel/Quarter/Half-Turn or Slide allowed to align with most threatening enemy before charging (§charge-start-manoeuvres). | MUST |
| S16 | Pre-evaluation behind evading targets for uncontrolled charges: check enemies/terrain within MA+1 UD behind evading target (§uncontrolled-evade-note). | MUST |

---

## §implementation-constants — Implementation Constants
> @source: N/A (implementation guidance)
> @errata: none

| Constant | Value | Purpose |
|----------|-------|---------|
| `CONTACT_MIN_OVERLAP_UD` | 0.01 UD | Minimum overlap of two edges for valid contact |
| `CONTACT_SNAP_TOLERANCE_UD` | 0.05 UD | If distance between charger and target is less than this, snap into exact contact |
| `CONTACT_SAMPLE_STEP_UD` | 0.5 UD | Sampling interval for path contact detection (§solver-requirements S4) |

---

## §abgrenzung — Boundaries
> @source: N/A (cross-spec boundaries)
> @errata: none

| Topic | Spec File |
|-------|-----------|
| Charge timing in turn sequence | sequence-of-play.md |
| CP costs for commanded charges | command-and-cp.md |
| ZOC effect on charge (MTE constraint) | zoc.md |
| Evade as reaction to charge | evade.md |
| Conformation after charge | conformation.md |
| Melee after charge contact | melee.md |
| Movement allowance (charge range) | movement.md |

---

## §test-cases — Test Cases
> @source: N/A (test design)
> @errata: none

### Commanded Charge

| ID | Description | Expected Result |
|----|-------------|-----------------|
| T1 | Unit in range, target stands | Charge → Contact → Conformation |
| T2 | Unit out of range | Charge rejected (`TARGET_NOT_IN_RANGE`) |
| T3 | Charge start with Wheel + Slide | Rejected (`WHEEL_AND_SLIDE_EXCLUSIVE`) |
| T4 | LI in open terrain charges HI (not allowed) | Charge stops just before contact |

### Adjusted Distance

| ID | Description | Expected Result |
|----|-------------|-----------------|
| T5 | D6=2, Cavalry (Move 4), target evaded | Adjusted Distance = 3 UD |
| T6 | D6=1, Heavy Infantry (Move 2), target evaded | Adjusted Distance = 2 UD (no reduction) |
| T7 | D6=5, Light Infantry (Move 3), target evaded | Adjusted Distance = 4 UD |

### Spontaneous Charge

| ID | Description | Expected Result |
|----|-------------|-----------------|
| T8 | Unit in enemy ZOC, straight ahead | 0 CP, charge allowed |
| T9 | Unit in enemy ZOC, wheel needed | Spontaneous rejected, needs commanded charge |
| T10 | Impetuous: Spontaneous instead of Uncontrolled (< 1 UD, front) | 0 CP, no −1 penalty |

### Uncontrolled Charge

| ID | Description | Expected Result |
|----|-------------|-----------------|
| T11 | Impetuous in charge range, no orders | Uncontrolled charge triggered |
| T12 | Impetuous, 3 CP paid to stand still | No charge, 3 CP deducted |
| T13 | Uncontrolled target is Elephant | No charge (Exception) |
| T14 | Uncontrolled charge executed | −1 in first melee round |
| T15 | Rear-only enemy in charge range | No uncontrolled charge |

### Contact Classification

| ID | Description | Expected Result |
|----|-------------|-----------------|
| T16 | Attacker starts directly in front of enemy front | Front Contact |
| T17 | Attacker starts fully in rear zone | Rear Contact |
| T18 | Corner-only contact, conformation possible | Corner Contact → Conformation |

### Additional Tests

| ID | Description | Expected Result |
|----|-------------|-----------------|
| T19 | Charge through rough terrain (movement reduction) | Charge range = Allowance − 1 UD |
| T20 | Charge with interpenetration (LI through friends) | Charge allowed, interpenetration before contact |
| T21 | Charge on flank in melee support (prohibited) | Charge rejected (`TARGET_IN_MELEE_SUPPORT`) |
| T22 | Mixed-movement group evaded (MI+HI) | MI rolls D6, HI rolls separate D6 |
| T23 | Uncontrolled: target already in melee → support | Charger goes to support position (nearest) |
| T24 | Uncontrolled: panic trigger (Cav vs Elephant) | No charge (Exception) |
| T25 | Corner-only, conformation not possible | Charge rejected (`CORNER_ONLY_NO_CONFORMATION`) |
| T26 | Errata: Group charge, unit outside range but within +1 UD | Unit aligns in simple support |
| T27 | Errata: Turn cost counts toward minimum advance | Quarter-turn (1 UD) counts toward 1 UD min advance for foot |
| T28 | Errata: Simple support contacts flank/rear freely | Unit moves to simple support on flank without restriction |
| T29 | Errata: LI charges elephant in rough terrain | Charge allowed |
| T30 | Errata: Uncontrolled pre-eval — LI evading with mounted behind at MA+1 UD | No uncontrolled charge triggered |
