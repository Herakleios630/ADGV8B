# Shooting — Spec
> @specId: shooting
> @source: 300DPI Z.3276-3494
> @confidence: extracted-from-300dpi
> @errata: applied to §fortification, §overhead
> @cross-refs: sequence-of-play.md, evade.md §post-evade, charge.md, melee.md, terrain-and-setup.md, command-and-cp.md
> @spec-version: 2.0
> @replaces: data/specs/shooting.md

---

## §timing — Timing
> @source: 300DPI Z.3284
> @errata: none

Units can shoot during both the player's sequence and during the opponent's sequence. Shooting is optional. The order of shooting is chosen by the phasing player but all shots are considered simultaneous. Enemy units that were Disordered or Routed by shooting earlier in the phase can shoot back without taking those effects into account.

---

## §eligibility — Eligibility
> @source: 300DPI Z.3287-3301
> @errata: none

Only the following units can shoot:

| Eligible Unit |
|---------------|
| Light infantry |
| Javelinmen |
| Bowmen, crossbowmen or handgunners |
| Medium swordsmen equipped with bows or spear-throwers (atlatl) |
| Mixed units with bows or crossbows |
| Light cavalry, medium cavalry or heavy cavalry and light chariots with bows, crossbows, javelins or firearms |
| Light, medium and heavy artillery |
| War wagons (except with blades) |
| Elephants with light artillery |

---

## §limitations — Shooting Limitations
> @source: 300DPI Z.3327-3335
> @errata: none

The following limitations apply to shooting:

- Medium and heavy artillery that have moved or wheeled during a player's sequence cannot shoot during the same sequence.
- Other units (including light artillery) can shoot after they have moved as long as they have not made a second or third move.
- A unit which charges, evades, disengages, or retreats out of an enemy ZoC cannot shoot during the same sequence.
- A unit engaged in melee or supporting a friend in melee cannot shoot.
- A unit cannot shoot at an enemy engaged in melee or one supporting another unit in melee even if the unit is not in contact with the enemy, because full conformation was not possible.
- Other units in contact with an enemy but not providing support in a combat can still shoot and be targeted.

---

## §target-priority — Target Priority
> @source: 300DPI Z.3338-3356
> @errata: none

### Standard Priority

If several targets are eligible, the player selects the target using the following priorities:

1. **Nearest target directly in front** of the shooter, or the **most in front** target if several targets are equally close.
2. If no target is directly in front, the **nearest target in its shooting zone**.
3. If several targets have the same priority, the player chooses, but must keep the same target in subsequent turns, unless the relative positions of the shooter or target change.

### Special Cases

- **Light cavalry** (360° arc): Always shoot at the **nearest target** regardless of direction.
- **Medium or heavy artillery**: Follow standard target priority if they have targets at 4 UD or less. If they do not have a target at 4 UD or less they can freely choose any target over 4 UD in their extended shooting zone.

---

## §line-of-sight — Line of Sight
> @source: 300DPI Z.3362-3372
> @errata: none

### Requirements

To shoot, a unit must be able to see its target. A unit cannot shoot at an enemy unit it cannot see, such as:

- Units in ambush,
- Units out of line of sight.

### LoS Geometry

To have a valid line of sight a unit must be able to trace two straight lines between the two corners of its shooting edge and a single point on one edge of the target's base. These lines must not be blocked by terrain or other friendly or enemy units.

---

## §shooting-zone — Shooting Zone & Range
> @source: 300DPI Z.3375-3390
> @errata: none

### General Rule

A unit shoots from its front edge (except in some cases, see below). It may only shoot at a target that is both within range and within its shooting zone. If the target is within the shooting zone but out of range, the shot is not possible.

### Range Measurement

- The shooting range is measured from any point on the front edge of the shooting unit to any point on the base of the target unit.

### Shooting Zone Definition

- The shooting zone is a rectangle that extends directly in front of the shooting edge, which is the length of the unit's shooting range and the width of its shooting edge plus 1 UD to either side. Some units have a different shooting zone (see below).

### Special Cases

| Unit Type | Zone |
|-----------|------|
| Light cavalry | 360° arc — can shoot from any side. The shooting zone, line of sight and range measurement can extend from any side of the unit's base, not just the front edge. |
| Light chariots | Can also shoot from their rear edge, but with a **−1 penalty**. |
| War wagons | Cannot shoot from their front or rear edge. They can only shoot from a **flank edge**. The owning player can choose which side shoots in each shooting phase. |
| Medium/Heavy artillery | Extended shooting zone: **+2 UD to each side** (width = shooting edge + 2 UD per side instead of +1 UD). |

---

## §ranges — Range Table
> @source: 300DPI Z.3304-3324; Table_Page_56.json (inlined)
> @errata: none

Shooting ranges for each type of missile weapon. The effective range depends on both the weapon and the type of troops using it.

| Missile Weapon / Troop Type | Range (UD) |
|-----------------------------|------------|
| LI Javelin | 1 |
| LH Javelin | 1 |
| Cv Javelin | 1 |
| Javelinmen | 1 |
| LI Incendiary | 1 |
| LI Sling, Bow, Crossbow, Firearms | 2 |
| LH Sling, Bow, Crossbow, Firearms | 2 |
| MI Atlatl | 2 |
| Cv Bow, Crossbow, Firearms | 2 |
| Foot Bow, Crossbow, Firearms | 2 |
| War Wagon, Light Artillery | 4 |
| Medium Artillery | 6 |
| Heavy Artillery | 8 |

> **Note:** Longbow and Handgun ranges are not listed separately — their range follows the troop type using them (e.g. Foot Bow = 2 UD).

---

## §multiple-shooters — Multiple Shooters at Same Target
> @source: 300DPI Z.3393-3398
> @errata: none

- A unit can only be shot at **once per shooting phase**. Therefore, the shooting of all units against the same target must be resolved together in one calculation.
- If several shooters have the same target, the player can choose which unit will be the **main shooter**. Additional units that shoot at the same target give support to the main shooter. Each supporting unit gives a **+1 bonus** on the die roll.
- The support bonus **cannot exceed +3**.

---

## §resolution — Shooting Resolution
> @source: 300DPI Z.3410-3413
> @errata: none

The main shooter and the target each roll **1D6**, which is modified by the quality of the units (see p.12 = 300DPI Z.755-777). The target adds its **protection value** (0 to +3) to its result.

### Quality Modifier (from 300DPI Z.755-777)

> @cross-ref: command-and-cp.md — Unit quality rules

Troop quality applies to shooting and protection against shooting. The die result is modified by unit quality **before** applying any other modifier:

- **Elite troops**: +1 if the die result is ≤ 3.
- **Mediocre troops**: −1 if the die result is ≥ 4.
- **Ordinary troops**: no modifier.

Quality applies to both the shooter's die roll AND the target's protection die roll.

---

## §circumstance-modifiers — Circumstance Modifiers
> @source: 300DPI Z.3416-3432; Table_Page_58.json (inlined)
> @errata: none

The main shooter adds the following modifiers to its die result:

| Circumstance | Modifier |
|--------------|----------|
| LI or LH shooting | −1 |
| Target in cover or behind a fortification | −1 |
| Shooter is Disordered | −1 |
| Shooting from cover or from difficult terrain (except if shooter is LI) | −1 |
| For each supporting unit (max +3) | +1 |
| LMI, MI, HI with bows, crossbows or firearms shooting at mounted (see Note) | +1 |

> **Note:** Units of LMI, MI, HI and mixed units armed with bows, crossbows or firearms and shooting at mounted units have a +1 bonus. This simulates the greater vulnerability of mounted units to the massed volleys of infantry units. Light troops, javelinmen, MI with atlatl and WWg do not get this bonus.

---

## §results — Shooting Results
> @source: 300DPI Z.3435-3442
> @errata: none

- If the result of the shooter is **higher** than that of the target, the target loses **one cohesion point**. The cohesion loss from shooting is limited to just one point per phase. This represents the lesser effectiveness of shooting, compared to melee.
- If the result of the shooter is **equal to or less** than the result of the target, then there is **no effect**.

### Simultaneous Counterfire

When two units shoot at each other, shooting is resolved in two steps: A shoots at B and then B shoots at A. The results are applied simultaneously after the two steps are resolved. Both units can therefore lose one point of cohesion or both can Rout during the same shooting phase.

---

## §protection — Protection Modifiers
> @source: 300DPI Z.3445-3467
> @errata: none

### Crossbows and Firearms
All units, except elephants and war wagons, have a protection value of **1** if the main shooter is equipped with crossbow or firearm. Armour and Heavy armour protection bonuses do not apply against crossbows or firearms.

### War Wagons
Their crews can be armed with bows, crossbows, firearms or light artillery as indicated in the army list. The corresponding protection modifiers should be applied.

### Longbows
All units except war wagons, artillery and all light troops reduce their basic protection by **−1** if the main shooter is equipped with a longbow. However their protection cannot be lower than zero.

### Artillery and LI Incendiary
All units (including artillery, war wagons and those equipped with Pavises) have a protection value equal to **0** if the main shooter is an artillery or light infantry with Incendiary ability. Light troops are the only exception and keep their protection value of **1** due to their dispersion rather than their armour.

### Pavises
Pavises add **+1** to the protection of the unit **after** the crossbows, firearms or longbows modifier is applied. Pavises offer no protection against artillery or LI Incendiary. The protection of Pavises plus the protection of armour cannot exceed **3** points in total. The protection bonus of Pavises is **not cumulative** with protection from terrain or fortifications.

### Terrain Cover and Fortifications
The cover given by terrain or fortifications is effective only if the line of sight of the shooter passes through the terrain or the fortification. If the two units are separated by more than one UD of terrain that gives cover (in a wood for example) shooting is not possible. Stakes and obstacles do not give any protection.

### Protection Application Order
Protection modifiers must be applied in this order:
1. Crossbow / Firearm → Armour/Heavy Armour negated, base protection = 1 (except El, WWg)
2. Longbow → −1 to basic protection (min 0, except WWg, Art, all LI)
3. Artillery / Incendiary → protection = 0 (LI = 1)
4. Pavise → +1 (not vs Artillery/Incendiary; not cumulative with terrain/fortification)
5. Terrain Cover / Fortification → +X (only if LoS passes through)

---

## §light-troops-support — Light Troops & Support
> @source: 300DPI Z.3475-3478
> @errata: none

Light troops have a slower rate of shooting than other shooting units and so they are less effective when they shoot in support. Each unit of light troops that shoots in support of another unit counts only as **half a unit**. The number of supports is then **rounded up** to give the final modifier.

| Light Troop Supporters | Effective Support Bonus |
|------------------------|------------------------|
| 1 or 2 units | +1 |
| 3 or 4 units | +2 |
| 5 units | +3 (capped) |

The overall support bonus is still capped at **+3**.

---

## §overhead — Shooting Overhead
> @source: 300DPI Z.3481-3494
> @errata: applied (see sub-section §overhead.integrated-artillery)

It is possible to shoot over intervening friendly units in the following cases:

### Higher Ground
Troops entirely situated higher on a hill can shoot over friends that are lower if the target is at least **1 UD** away from these friendly units.

### Artillery over Friendly LI/LH (Same Level)
Artillery may shoot over friendly LI or LH on the same level if the artillery and its target are both at least **1 UD** away from the intervening LI or LH.

### Artillery over Enemy LI/LH
Artillery can shoot over enemy light infantry and light cavalry without any restriction. They can therefore ignore them and choose another target.

### Integrated Light Artillery (§overhead.integrated-artillery)
> @errata: applied (errata.shooting.light-artillery-overhead)
> @note: Original 300DPI Z.3492 stated: "Light artillery Integrated in some army lists (Roman, Ming Chinese and Yi Korean), can shoot with no restriction over some named infantry units in front of them." The errata adds the melee-state restriction.

Light artillery integrated in some army lists (Roman, Ming Chinese and Yi Korean), can shoot with no restriction over some named infantry units in front of them. The artillery must be aligned corner to corner behind the infantry. The artillery's shooting range is measured from the front of the infantry unit they are behind.

**Errata addition:** A light artillery integrated behind a friendly unit providing **simple support** in melee can shoot over it. It **cannot shoot over** that friendly unit if the friendly unit is **in melee or in melee support**.

### LH over LH
LH can shoot in support over another LH with the same armament if it is aligned front corner to rear corner and facing the same direction. The shooting range is measured from the front or rear edge of the main shooting unit.

---

## §fortification — Fortification Shooting
> @source: 300DPI Z.3422-3430 (original modifier); errata-override
> @errata: applied (errata.shooting.fortification-no-penalty)
> @note: Original 300DPI circumstance table listed "Shooting from cover or from difficult terrain (except if shooter is LI)" as −1, which could be interpreted as applying to fortifications. The errata clarifies that this penalty does NOT apply when shooting from behind a fortification.

A unit that shoots from behind a fortification does **not** suffer the "Shooting from cover" penalty of −1.

A fortification still provides cover to the target: the "Target in cover or behind a fortification" modifier (−1 to the shooter) still applies when shooting AT a unit protected by a fortification.

---

## §cross-references — Cross-References
> @source: derived
> @errata: none

@cross-ref: sequence-of-play.md — Shooting occurs in both player sequences; phasing player chooses order.
@cross-ref: evade.md §post-evade — A unit that evaded cannot shoot during the same sequence.
@cross-ref: charge.md — A unit that charged cannot shoot during the same sequence.
@cross-ref: melee.md — Units in melee or melee support cannot shoot nor be shot at. Furious Charge cancels Armour in melee (protection system shared).
@cross-ref: terrain-and-setup.md — Terrain affects LoS, cover, and shooting penalties. Stakes/obstacles give no protection. Fortification deployment is mandatory.
@cross-ref: command-and-cp.md — Unit quality (Elite/Mediocre/Ordinary) modifies shooting die rolls; quality applied before other modifiers (300DPI Z.755-777).

---

## §solvers — Solver Requirements
> @source: derived
> @errata: none

The Shooting Solver MUST enforce the following rules:

| ID | Requirement | Priority |
|----|-------------|----------|
| S1 | Eligibility check MUST evaluate `hasEvaded`, `hasCharged`, `moveCount`, `isInMelee`, `isInMeleeSupport` state. | MUST |
| S2 | Target priority MUST apply: Nearest-Front → Most-in-Front → Nearest-in-Zone. | MUST |
| S3 | Line-of-Sight MUST use corner-to-point geometry and detect terrain/unit blockers. | MUST |
| S4 | Shooting zone MUST compute rectangle (depth=range, width=edge+1UD/side) and support special zones (LC 360°, Artillery extended +2UD/side, Chariot rear, WWg flank). | MUST |
| S5 | Support MUST be capped at +3. Light-troop support counts as half-units, rounded up. | MUST |
| S6 | Resolution MUST use opposed D6 + circumstance modifiers vs. protection. Maximum 1 cohesion loss per phase. | MUST |
| S7 | Simultaneity MUST allow counterfire (results applied after both rolls resolve). | MUST |
| S8 | Protection modifiers MUST be applied in order: Crossbow/Firearm → Longbow → Artillery/Incendiary → Pavise → Terrain/Fortification. | MUST |
| S9 | Solver MUST set `cannotShootThisSequence` flag after: Evade, Charge, Disengage, ZOC-Retreat. | MUST |
| S10 | Medium/Heavy artillery MUST set `cannotShootThisSequence` if moved or wheeled. Other units (incl. light artillery) can shoot after 1st move but not after 2nd or 3rd move. | MUST |
| S11 | Integrated light artillery overhead: MUST deny shooting over friendly unit in melee or melee support (errata). | MUST |
| S12 | Fortification: MUST NOT apply "shooting from cover" penalty when shooter is behind a fortification (errata). | MUST |

---

## §test-cases — Test Cases
> @source: derived
> @errata: none

### Eligibility

| ID | Description | Expected Result |
|----|-------------|-----------------|
| T1 | Bowmen, not moved, no melee | Eligible |
| T2 | Bowmen, 2nd move made | Not Eligible (SECOND_MOVE) |
| T3 | Unit has evaded | Not Eligible (HAS_EVADED) |
| T4 | Medium artillery moved or wheeled | Not Eligible (ARTILLERY_MOVED) |
| T5 | Unit in melee support | Not Eligible (IN_MELEE_SUPPORT) |
| T6 | Light artillery moved (1st move) | Eligible |

### Target Priority

| ID | Description | Expected Result |
|----|-------------|-----------------|
| T7 | Two enemies, one directly in front (3 UD), one diagonal (2 UD) | Target = directly in front (Priority 1) |
| T8 | No enemy directly in front, one in zone (4 UD) | Target = in zone (Priority 2) |
| T9 | LC (360°), two enemies (2 UD + 3 UD) | Target = 2 UD (nearest) |
| T10 | Medium artillery, nearest target at 5 UD | Free choice over 4 UD in extended zone |

### Resolution

| ID | Description | Expected Result |
|----|-------------|-----------------|
| T11 | Shooter 5, Target 3 | Target −1 Cohesion |
| T12 | Shooter 4, Target 4 | No effect |
| T13 | Shooter 3 + 2 Support = 5, Target 4 + 1 Cover = 5 | No effect |
| T14 | Three light troops as support (3 × 0.5 = 1.5 → 2) | +2 Support (capped at +3) |

### Protection Modifiers

| ID | Description | Expected Result |
|----|-------------|-----------------|
| T15 | Crossbow vs. Armour (Prot 2) | Protection = 1 (Armour negated) |
| T16 | Longbow vs. Prot 1 (not WWg/Art/LI) | Protection = 0 |
| T17 | Artillery vs. Prot 3 | Protection = 0 |
| T18 | Artillery vs. LI (Prot 1) | Protection = 1 (LI exception) |
| T19 | Pavise vs. Bow (no Artillery/Incendiary) | Protection +1 (not cumulative with cover) |
| T20 | Pavise vs. Artillery | Protection +0 (Pavise negated by Artillery) |
| T21 | Shooter behind fortification | No "shooting from cover" penalty (errata) |
