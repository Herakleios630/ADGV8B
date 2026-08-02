# Zone of Control — Spec

> @specId: zoc
> @source: 300DPI Z.2164-2316
> @confidence: extracted-from-300dpi
> @errata: applied — §zoc-movement (most-threatening-enemy: slide/wheel/turn-to-align before charge), §voluntary-exit-non-evade (turn-in-place: pivot allowed even if front edge leaves ZoC), §exceptions (terrain-suppression: extends to "situated in" penalizing terrain), §interpenetration-zoc (interpenetration-direction: front-to-rear or rear-to-front only)
> @cross-refs: charge.md §charge-target, evade.md §evade-procedure, conformation.md §zoc-priority, movement.md §interpenetration, terrain-and-setup.md §combat-penalty-matrix
> @spec-version: 2.0
> @replaces: data/specs/zoc.md

---

## §definition — Definition
> @source: 300DPI Z.2167-2176
> @errata: none

A unit is in an enemy unit's **Zone of Control (ZoC)** if it is **directly in front** of the enemy and the distance to the enemy front edge is **less than 1 UD**.

All units with at least part of their base in an enemy ZoC have their movement restricted.

## §measurement — Measurement Method
> @source: 300DPI Z.2174
> @errata: none

To determine if a unit is in an enemy ZoC:

1. Place a marker **1 UD square** adjacent to, and aligned with, the front edge of the enemy's base.
2. If the marker **covers at least part** of the unit's base → the unit is **in** the ZoC.
3. If the marker **merely touches** the unit's base → the unit is exactly 1 UD from the enemy and is **not** in the ZoC.

## §interpenetration-zoc — ZoC through Interpenetration
> @source: 300DPI Z.2175
> @errata: applied

A unit exerts a ZoC through friendly units that it can interpenetrate.

@cross-ref: movement.md §interpenetration — Interpenetration between specified units is only permitted from front to rear or rear to front. Lateral sliding across units is only allowed for Light Infantry, Artillery, and non-included commanders during interpenetration.

> @note: Errata interpenetration-direction applied. Original 300DPI Z.2175 only stated "Units exert a ZoC through friendly units that they can interpenetrate (for instance, an HI exerts a ZoC through a LI)." Errata adds direction restriction: interpenetration only front-to-rear or rear-to-front.

## §most-threatening-enemy — Most Threatening Enemy (MTE)
> @source: 300DPI Z.2184-2197
> @errata: none

When a unit is in or enters one or more enemy ZoCs, the only movements allowed are determined by the **most threatening enemy** (MTE).

If a unit is in the ZoC of several enemy units, only the ZoC of the most threatening enemy is considered. The unit ignores the ZoCs of other units when making its move.

If several units are equally threatening, the player whose unit is inside those ZoCs chooses which individual ZoC is used.

### MTE Priority Order

| Priority | Criterion | Tie-Break |
|----------|-----------|-----------|
| 1 | Enemies **in front** of the unit | Nearest (shortest distance between front edges) |
| 2 | If no enemy is in front: enemies on **flank or rear** | Nearest whose ZoC covers the largest part of the unit's flank or rear edge |
| 3 | Several enemies at **equal distance** in front | Enemy whose ZoC covers the **largest part** of the unit's front edge |

## §zoc-movement — Movements Allowed in a ZoC
> @source: 300DPI Z.2184-2219
> @errata: applied

The only movements allowed in the ZoC of the most threatening enemy are:

### Legal Movements

1. **Stay in place.**
2. **Charge the most threatening enemy.** If needed, a wheel, quarter-turn, half-turn, or slide is allowed to become more aligned with the most threatening enemy before charging it. The unit can slide inside the ZoC to align and contact the most threatening enemy.
3. **Advance, wheel, quarter-turn, or half-turn** without charging, subject to the geometric restrictions below.
4. **Extension or contraction**, as long as no unit of the group leaves the enemy's ZoC.
5. **Retreat to exit a ZoC** (see §voluntary-exit-evade, §voluntary-exit-non-evade).

### Geometric Restrictions for Advance/Wheel/Quarter-Turn/Half-Turn (non-charge)

| Restriction | Rule |
|-------------|------|
| Alignment | The angle between the fronts must **not increase** — the unit cannot end less aligned than at the start. |
| Distance | No point on the unit's front edge may move **further** from the MTE's front edge. |
| ZoC Boundary | No point on the unit's front edge that started in the ZoC may **leave** it. |
| Advance Direction | An advance must be in a direction that would allow **contact** with the MTE's front edge. |
| Slide | **Not allowed** (except when charging the MTE to align and make contact). |

### Charge Obligation

Any charge move by a unit that is in, or enters, an enemy ZoC **must target the most threatening enemy** (except interposing enemy case, see §interposing-enemy).

It is possible to protect the flank or rear of a unit with the ZoC of other friendly units.

> @note: Errata most-threatening-enemy applied. Original 300DPI Z.2204 stated "If needed, the unit can slide inside the ZoC to align and contact the most threatening enemy" for charges but Z.2212 stated "The unit cannot slide" for advance/wheel/turn moves. Errata clarifies: wheel, quarter-turn, half-turn, or slide is explicitly allowed to become more aligned before charging the MTE.

## §interposing-enemy — Special Case: Interposing Enemy
> @source: 300DPI Z.2255
> @errata: none

If contact with the most threatening enemy is **impossible because of another interposing enemy** (and **only** in this case), the unit may charge the interposing enemy while still respecting the ZoC of the most threatening enemy.

## §voluntary-exit-evade — Voluntary Exit: Evade-capable Units
> @source: 300DPI Z.2267-2274
> @errata: none

A unit or group **capable of evading** may exit an enemy ZoC in its own turn by making an evade move **without** an enemy charge.

- Follow points 1 to 5 of the evade procedure.
- Units may exit the table in this way, as they can during an evade move to avoid a charge.

@cross-ref: evade.md §evade-procedure — Evade procedure points 1–5 govern the voluntary ZoC exit for evade-capable units.

## §voluntary-exit-non-evade — Voluntary Exit: Non-Evade-capable Units
> @source: 300DPI Z.2277-2285
> @errata: applied

Units that cannot evade cannot turn away from an enemy when that enemy is too close. Exiting a ZoC is therefore very difficult for them.

### Procedure

1. **Pivot in place:** If the enemy is on the unit's **flank or rear**, the unit pivots in place (quarter-turn or half-turn) to face the most threatening enemy. If the enemy is on the unit's **front**, the unit does not change orientation.
2. **Move straight backwards** without changing orientation:
   - **Foot troops:** 1 UD
   - **Mounted troops:** 2 UD
3. **Stop immediately** if the unit meets: an enemy unit, a non-interpenetrable friendly unit, impassable terrain, or the edge of the table.

### Restrictions

- The unit is **not allowed to contact** the enemy during this move.
- The unit is **not allowed to shoot** during this move.

### Costs and Consequences

The movement is a **Difficult Manoeuvre** with the following costs and consequences:

- **CP Cost:** 2 CP (1 CP for the order + 1 CP Difficult-Manoeuvre surcharge).
- **Disorder:** The unit becomes **Disordered** upon completing the exit.
- **Group:** This move **cannot** be performed as a group move.
- No contact or shooting during the exit.

> @note: CP cost (2 CP), Disorder, and "no group" are inferred from the Mounted Fast Exit exception (see §mounted-fast-exit, Z.2291), which states mounted troops in that special case may exit "without becoming Disordered and for only 1 CP, even as a group move" — implying the default exit imposes Disorder, costs more than 1 CP, and prohibits group moves. The 1 CP base + 1 CP Difficult-Manoeuvre surcharge structure follows the general movement CP rules.

> @note: Errata turn-in-place applied. Original 300DPI Z.2283 stated "the unit is pivoted in place to face the most threatening enemy." Errata clarifies that a unit may make a quarter-turn or half-turn in place to face an enemy with ZoC on its rear or flank **even if this moves part of its front edge outside the enemy's ZoC**.

## §mounted-fast-exit — Special Case: Mounted Fast Exit
> @source: 300DPI Z.2291
> @errata: none

Mounted troops whose **rear** is within the ZoC of a **slower enemy** may move straight ahead their **full movement allowance** under the following conditions:

- **Without** becoming Disordered.
- For only **1 CP**.
- **As a group move** (even though normal ZoC exit cannot be a group move).

> @needs-clarification: "Slower enemy" requires a Movement Allowance comparison. See movement.md §movement-allowance for the MA table. The comparison is: the enemy's MA is strictly less than the mounted unit's MA.

@cross-ref: movement.md §movement-allowance — Movement Allowance table for determining whether an enemy is "slower".

## §involuntary-exit — Involuntary Exit from ZoC
> @source: 300DPI Z.2294-2301
> @errata: none

A unit may leave an enemy ZoC **involuntarily** (without penalty) due to alignment or conformation in the following cases:

1. The unit is **shifted** to allow the conformation of a friendly unit in melee.
2. The unit is part of a **group that switches from column to line**.

@cross-ref: conformation.md §shifting — Shifting rules for conformation of friendly units.

## §exceptions — Exceptions to ZoC
> @source: 300DPI Z.2307-2316
> @errata: applied

### Units That Never Exert a ZoC

| Unit / Object | Note |
|---------------|------|
| Camp | Still restricted by enemy ZoCs |
| Artillery | Still restricted by enemy ZoCs |
| War Wagons | Still restricted by enemy ZoCs |
| Any unit **engaged in melee** | Ceases to exert ZoC as soon as engaged, even if attacked only on flank or rear |

### Light Infantry — Terrain-Dependent ZoC Exertion

| Situation | ZoC Exertion |
|-----------|-------------|
| LI in **open terrain** | Exerts ZoC **only** on troops they can charge: Light Infantry, Light Cavalry, Elephants, Scythed Chariots, and Artillery |
| LI **completely** in rough or difficult terrain | Exerts ZoC on **all** enemy units (including heavy troops) that are at least **partially** in rough or difficult terrain |

### ZoC Ignored By

An enemy ZoC is **ignored** by:
- A unit situated **completely behind** a friendly fortification or an obstacle.
- A unit situated **entirely behind** an intervening friendly unit.
- Units making an **evade move**.

### Terrain-Suppression of ZoC

A unit does **not exert a ZoC into, from, or when situated in** terrain that penalises it during combat.

> @note: Errata terrain-suppression applied. Original 300DPI Z.2315 stated "A unit does not exert a ZOC into or from terrain that penalises it during combat." Errata extends this to "into, or when situated in (or from)" — adding the case where the unit itself is **inside** penalizing terrain.

@cross-ref: terrain-and-setup.md §combat-penalty-matrix — Determines which terrain penalises which unit types during combat, and thereby suppresses ZoC exertion.

---

## §cross-reference-index

| Spec | § | Description |
|------|---|-------------|
| charge.md | §charge-target | Charge must target MTE when in ZoC |
| evade.md | §evade-procedure | Points 1–5 govern voluntary ZoC exit for evade-capable units |
| conformation.md | §zoc-priority | ZoC of enemy B takes priority over conformation to enemy A |
| conformation.md | §shifting | Units shifted to allow friendly conformation may involuntarily exit ZoC |
| movement.md | §interpenetration | Interpenetration rules (front-to-rear / rear-to-front only; lateral only for LI, Art, non-included commanders) |
| movement.md | §movement-allowance | MA table for determining "slower enemy" in Mounted Fast Exit |
| terrain-and-setup.md | §combat-penalty-matrix | Terrain penalties suppress ZoC exertion |
