# Melee — Spec
> @specId: melee
> @source: 300DPI Z.815-3907
> @confidence: extracted-from-300dpi
> @errata: applied to §combat-factors, §cavalry-bonus-lmi, §knight-factors, §furious-charge, §armour, §impact, §polearm, §war-wagons, §light-infantry, §flank-rear, §medium-spearmen, §commander
> @cross-refs: charge.md §contact-restrictions, charge.md §furious-charge, conformation.md §sequence, evade.md §evade-movement, rout-and-pursuit.md §pursuit, shooting.md §cover, terrain-and-setup.md §hills, terrain-and-setup.md §rivers, terrain-and-setup.md §gullies, command-and-cp.md §engaged-commander, zoc.md §zoc-movement
> @spec-version: 3.0
> @replaces: data/specs/melee.md

---

## §general — General Rules

> @source: 300DPI Z.3505-3512
> @errata: none

The melee phase occurs after all movement and shooting has been completed. Units in contact with an enemy will fight either in melee, in simple support or in melee support.

A melee may last one or more turns and ceases when all units of the same side are routed or disengage from combat.

The phasing player determines the order in which to resolve all of the melees during the melee phase. As in the shooting phase, results of melees are considered simultaneous — results are applied only after all melees have been resolved.

---

## §main-unit — Main Unit

> @source: 300DPI Z.3514-3531
> @errata: none

A melee usually involves one unit against a single enemy unit. However it can also happen that several units are in combat against a single opponent. In this case, the main unit of the combat is determined. The other units only provide support to the main unit.

After conformation, the main unit is:
1. The unit in contact with the enemy's front edge other than with just a corner-to-corner contact.
2. If the units are not fully conformed, the main unit is the one that is most in front of the enemy.
3. If the enemy is contacted only on its flank and/or rear, the main unit is the first one to contact.

---

## §corner-contact — Corner-to-Corner Contact

> @source: 300DPI Z.3528-3531
> @errata: none

A corner-to-corner contact is not sufficient to cause units to be in a melee. Units must be at least partially conformed. A unit is in melee when it is the main unit in a combat. The other units participating in the combat are in support.

---

## §role-classification — Role Classification

> @source: 300DPI Z.3508, Z.3514-3517, Z.3528-3531, Z.3534-3556
> @errata: none

Jede Einheit in Enemy Contact hat EINE der folgenden Rollen:

| Rolle | Definition | Bonus |
|-------|-----------|-------|
| **Main Unit** | Kämpft direkt auf Enemy-Front-Edge (nicht nur Corner-to-Corner) | Voller Combat Factor + alle Abilities + Modifier |
| **Simple Support** | Front-Corner zu Front-Corner mit Friendly Main Unit; ODER Flank-Edge gegen Enemy-Flank (gleiche oder entgegengesetzte Orientierung) | +1 pro Supporter |
| **Melee Support** | Front-Edge vollständig conformed gegen Enemy-Flank/Rear (gegenüber Friendly Main Unit); wenn Conformation incomplete → fällt auf Simple Support zurück | Combat Factor + 1 (Abilities/Disorder/Commander IGNORIERT) |

---

## §simple-support — Simple Support

> @source: 300DPI Z.3537-3547, Z.3559-3567
> @errata: none

A unit in melee against an enemy can receive support from other friendly units that are not in melee with another enemy.

Simple Support conditions:
- The unit is aligned and in front corner to front corner contact with a friendly unit that is in melee on its front edge against an enemy unit.
- The unit is in contact with a part of its flank edge (i.e. not just by a single corner) against all or a part of the flank edge of an enemy unit in melee on its front or rear edge. A supporting unit must be oriented either in the same direction as the enemy or in the opposite direction.

Simple Support gives **+1** per supporter. No abilities, disorder, or commander bonuses are counted for supporters.

---

## §melee-support — Melee Support

> @source: 300DPI Z.3550-3556
> @errata: none

Melee Support conditions:
- The unit is fully conformed with its front edge against the flank or the rear of the enemy in melee with the supported friendly unit.
- If the flank or rear conformation is incomplete, the support is counted as simple support.
- Each unit in melee support provides a bonus equal to its **combat factor +1**.
- Special abilities and all other modifiers (including Disorder or presence of commander) are **not counted** when calculating the melee support bonus.

---

## §support-limits — Support Limits

> @source: 300DPI Z.3562-3566
> @errata: none

| Regel | Limit |
|-------|-------|
| Eine Einheit kann max **2** Friends unterstützen | 1 pro Flanke |
| Eine Einheit kann von max **3** Friends unterstützt werden | 1 pro Flanke + 1 Rear |
| Zwei Supporter auf derselben Flanke | Nur **einer** zählt (owning player wählt; kann jede Sequence wechseln) |
| Flank-Edge berührt Enemy-Rear-Edge | Kein Support gegen diesen Enemy |
| Scythed Chariots und War Wagons | Follow special rules regarding support |

---

## §panic — Panic (Camels & Elephants)

> @source: 300DPI Z.3565, Z.3707
> @errata: none

Panic caused by camels or elephants does not affect simple support or melee support. Only units in melee with an enemy are affected by the Panic from contact with camels or elephants, even if that contact is only by a single corner.

Panic ability of elephants and camels still applies even when the unit is attacked on flank or rear.

---

## §multiple-attacks — Multiple Attacks

> @source: 300DPI Z.3579-3598
> @errata: none

The following rule is used to simulate the devastating effect that can result from coordinated attacks on a single unit.

### Auslöser

- When a unit already in melee, or in melee support, is attacked by a new enemy (other than light troops, artillery or WWg) on its flank or rear edge, it immediately loses one cohesion point.
- A multiple attack can occur during a charge, movement, conformation or pursuit.
- A unit also loses a cohesion point if it is engaged in melee or in melee support on multiple sides by multiple enemy units during the same phase. At least one of the enemy units contacting its flank or the rear must conform properly and must be a unit other than LI, LH, artillery or WWg.
- Units losing cohesion in this way do so in the phase they are contacted by the new enemy.

### Limits

- The cohesion loss is limited to only one point per player's sequence. A unit attacked on both flanks and from the rear during the same phase only loses one cohesion point. Likewise, if it is attacked on the flank during the movement phase and then on the rear during the pursuit phase, it loses only one cohesion point.

### Special Cases

- If a unit moves to a position where there is an enemy unit on its flank or on its rear it does not lose a cohesion point but fights as being attacked on the flank (see §flank-rear).
- War wagons can neither initiate nor suffer multiple attacks.
- Artillery cannot initiate a multiple attack, but may be subject to one.

---

## §resolution-pipeline — Melee Resolution Pipeline

> @source: 300DPI Z.3603-3637
> @errata: none

The resolution MUST follow this exact sequence:

| Stage | Name | Description |
|-------|------|-------------|
| **1** | **Combat Factor** | Base Combat Factor from troop type vs opponent + to-0 reduction for Flank/Rear |
| **2** | **Support** | Simple Support (+1 per supporter) + Melee Support (CF+1, no abilities/modifiers) |
| **3** | **Situation** | Flank/Rear Situation Modifier (+1), First-Round-Abilities, **Disorder (−1)** |
| **4** | **Terrain** | Terrain Penalties, Height Advantage (+1) |
| **5** | **Die** | Quality Modifier, then Differential Addition |
| **6** | **Final-Result** | Special-Abilities-Result-Modifier |
| **7** | **Result Mapping** | Differential → Cohesion Loss / Rout |

### Resolution Procedure

First, compare the combat factors of the opponents and then add all the modifiers and special abilities that the units can have. The result is a combat differential in favor of one of the units (+1, +2 ...).

Each player rolls 1D6 which is modified by the quality of the unit. The player with the highest combat differential adds it to their die's result. The final result can also be modified by the special capabilities of the units.

The two players then compare their two results; the player with the highest result wins the melee.

---

## §combat-factors — Combat Factor (Stage 1)

> @source: 300DPI Z.3676-3678
> @errata: applied (cavalry-melee-support-factor, cavalry-bonus-lmi, knight-factors, flank-rear-combat-factor-zero)

Each troop type has a combat factor depending upon its opponent. These combat factors are listed in the unit characteristics tables on p.22.

**Errata — Cavalry Melee Support Factor:** A cavalry in melee support or on the flank/rear of an HI has a combat factor of 1 plus the flank bonus for a total of +2.

**Errata — Cavalry +1 First Round vs LMI:** Bonus of +1 on the first round of a melee against LMI and medium swordsmen unless cavalry has Impact or is penalised by the terrain or fighting across fortification, obstacle or stakes.

**Errata — Knight Combat Factors:** Combat factor of +2 against LMI, LH and Cavalry. (QRS is correct.)

**Errata — Flank/Rear CF Reduction:** The combat factor is reduced to zero: this includes any bonuses such as +1 for spearmen, pikemen or bowmen against mounted in the first round or those of LI incendiary against El and WWg.

@cross-ref: melee-decision-matrix.md — Lane-level combat factor data and decision ownership.

---

## §support-modifier — Support Modifier (Stage 2)

> @source: 300DPI Z.3713-3716
> @errata: none

A unit may be supported by up to three friendly units: one on each flank and one to the rear of the enemy. These can be a simple support (+1) or melee support (+1+factor).

Scythed chariots and war wagons follow special rules regarding support.

---

## §situation-modifier — Situation Modifier (Stage 3)

> @source: 300DPI Z.3725-3731
> @errata: none

If the main unit of a melee is situated on the flank or rear of the enemy it has a **+1** modifier for the melee, even if the conformation is incomplete.

---

## §disorder-modifier — Disorder Modifier (Stage 3)

> @source: 300DPI Z.3719-3722
> @errata: none

A Disordered unit suffers a **−1** modifier when in melee. This modifier is limited to −1 even if the unit has lost more than one cohesion point. This modifier is **not applied** to troops in support or melee support.

---

## §uncontrolled-charge-penalty — Uncontrolled Charge Penalty

> @source: 300DPI Z.2760-2764
> @errata: none

Units that make an uncontrolled charge lose effectiveness due to the disorganised manner of their attack, fighting with a penalty of **−1** in the first round of the melee.

This uncontrolled charge penalty is cumulative with any Disorder penalty. Units still benefit from their special abilities if they are applicable.

@cross-ref: charge.md — Uncontrolled charge rules

---

## §terrain-modifier — Terrain Modifier (Stage 4)

> @source: 300DPI Z.3734-3774
> @errata: none

Troops that are penalised in rough or difficult terrain have a negative modifier during the melee.

### General Rules

- A unit receives the penalty if **any part** of its base is situated in the terrain.
- If the unit's base is deeper than normal, a standard-sized base should be used to judge whether or not the unit is in the terrain.
- If a unit attacks an enemy situated just at the edge of a terrain piece, the attacking unit is considered to partially enter the enemy's terrain piece. The most penalizing terrain modifier is then applied to that unit, until the end of the combat.

### Terrain Penalties by Troop Category

| Category | Rough Terrain | Difficult Terrain |
|----------|--------------|-------------------|
| **Heavy Foot (HI) and WWg** | −1 (or −2 if Heavy Spearmen or Pikemen) | −2 for all types |
| **Medium Infantry (MI and LMI)** | No penalty | −1 |
| **Mounted Units** | −2 | −3 |

### Mounted Special Effects in Penalizing Terrain

- Mounted units that are in a terrain that penalises them in melee do **not** have the Impact or Furious charge abilities.
- Mounted units (including camels) do **not** automatically destroy LI in rough and difficult terrain.

### Special Cases

- Camels count brush as open terrain and are not penalised.
- Camels are not penalised in melee when they are in sand dunes but count such terrain as rough for movement.
- Light camelry in melee against LI in sand dunes or brush have a combat factor of zero and have the Furious charge ability.
- Elephants count fields and brush as open terrain and are not penalised in such terrain.

---

## §height-advantage — Height Advantage (Stage 4)

> @source: 300DPI Z.3779-3803
> @errata: none

Units that are higher than their opponents receive a **+1** bonus in combat for the height advantage.

### Hill

A unit has the height advantage if it is entirely on the hill and if either the highest point or the crest line of the hill is located behind the line that extends its front edge. If neither of these apply, then none has the height advantage.

### Riverbank

A unit defending a riverbank gets a +1 bonus in combat for height advantage if it is not itself in the river (even partially) and if it is fighting against an enemy that is at least partially in the river.

### Edge of a Gully

A unit defending a gully edge gets a +1 bonus in combat for height advantage if it is not itself in the gully (even partially) and if it is fighting against an enemy that is at least partially in the gully.

---

## §quality-die — Quality Die (Stage 5)

> @source: 300DPI Z.3630-3637
> @errata: none

The quality of the units modifies the result of the D6. The quality modifier is applied to the D6 **before** adding the differential between the combat factors of the units and before any other modifier:

| Quality | Effect |
|---------|--------|
| **Elite** | +1 if D6 ≤ 3 |
| **Ordinary** | No modifier |
| **Mediocre** | −1 if D6 ≥ 4 |

### Differential Addition

The player with the highest combat differential adds it to their die's result. The final result can also be modified by the special capabilities of the units.

---

## §result-mapping — Result Mapping (Stage 6-7)

> @source: 300DPI Z.3617-3624
> @errata: none

The two players compare their two final results. The player with the highest result wins the melee:

| Difference | Result |
|-----------|--------|
| Tie | No cohesion loss |
| 1 or 2 pts | −1 Cohesion Point |
| 3 or 4 pts | −2 Cohesion Points |
| 5 or 6 pts | −3 Cohesion Points |
| 7 pts and more | Automatic Rout |

---

## §first-round — First-Round-Abilities

> @source: 300DPI Z.3687-3696
> @errata: none

These abilities are only effective during the first round of a melee if the unit charges or is charged by an enemy on its front edge. If the combat takes place after a conformation of an existing contact or after a pursuit, these special abilities do not apply.

### Receiving a Charge on the Front

These abilities apply only if the unit is charged by an enemy on its front edge. If the unit is charging or if the enemy is charging the unit on the flank or rear, these special abilities do not apply.

### State Definitions

- `first-contact` ≡ erster Melee-Resolution-Cycle für diese spezifische Kontakt-Paarung
- `continuing` ≡ alle Folge-Cycles nach der ersten Resolution
- Nur bei Charge/Empfang auf Front-Edge
- **NICHT** nach späterer Conformation von bestehendem Kontakt
- **NICHT** nach Pursuit-Kontakt

---

## §furious-charge — Furious Charge

> @source: 300DPI Z.3654-3663
> @errata: applied (furious-charge-armour)

If a unit with the Furious Charge ability wins the first round of a melee after a charge it inflicts the loss of **one additional cohesion point** on the enemy.

The Furious Charge ability only applies during the first round of a melee if the unit charges or is charged on its front edge. If the combat takes place after conformation by units already in contact or in melee or after a pursuit, Furious Charge does not apply.

**Errata — Furious Charge and Armour:** The furious charge can be applied even if the Impact ability is cancelled. When the furious charge is applied, the Armour ability does not apply for the defending unit.

**Missile Support vs Furious Charge:** When Mounted charges a unit with Missile Support on its front, Furious Charge of the Mounted unit is cancelled (not FC of Foot).

---

## §impact — Impact

> @source: 300DPI Z.3687-3696
> @errata: applied (impact-terrain-penalty, medium-spearmen-impact)

These abilities are only effective during the first round of a melee if the unit charges or is charged by an enemy on its front edge. If the combat takes place after conformation of existing contact or after pursuit, these abilities do not apply.

**Errata — Mounted Impact in Terrain:** The Impact ability of mounted troops (but not that of foot) does not apply if they are fighting in rough or difficult terrain that penalizes them.

**Errata — Medium Spearmen (Almughavars) Impact:** Almughavars counts their Impact ability only when they fight foot units. Against mounted units they count only combat factors of medium spearmen.

### Impact vs Specific Troops

- **Foot Impact vs Mounted:** Impact von Foot-Truppen gilt NICHT, wenn die Foot-Einheit Mounted angreift (300DPI Z.1187).
- **Javelin Cancellation:** Javelin-Bonus ist annulliert, wenn der Gegner Impact hat und auf Front-Edge kämpft, ODER gegen WWg (300DPI Z.1216).
- **Javelin vs SCh/Elephants:** Javelin-Bonus gilt gegen Scythed Chariots und Elephants (diese verlieren Impact gegen Light Troops und Javelinmen) (300DPI Z.1217).
- **HCh/Ct Impact vs Knights:** Der Impact von Heavy Chariots und Cataphracts zählt NICHT in frontalem Combat gegen Knights mit Impact. Er zählt nur, wenn die Knights KEIN Impact haben ODER wenn HCh/Ct auf Flank/Rear angreifen (300DPI Z.983, Z.994).

---

## §polearm — Polearm

> @source: 300DPI Z.1146 (cross-ref), 300DPI Z.3705
> @errata: applied (polearm-vs-mounted)

**+1 First-Round:** Against Mounted (except Elephants), when Charge is received on Front-Edge.

**Errata — Polearm Win Bonus:** When a unit wins a melee when fighting to its front against mounted troops, it adds +1 to the die roll before determining the combat outcome.

> @note: Original 300DPI description of Polearm bonus was incorrect. Errata corrects: +1 to die roll before outcome, not a separate stage modifier.

---

## §lmi-bowmen — LMI Bowmen +1 First Round vs Mounted

> @source: 300DPI Z.815, Z.1080
> @errata: applied (see §combat-factors — cavalry-bonus-lmi)

Bowmen, Crossbowmen and Handgunners (LMI) receive **+1 in the first melee round** against Mounted, when they receive the charge on the Front-Edge. This does NOT apply to Medium Swordsmen with Bow, Mixed Units or Javelinmen.

---

## §2hw — 2HW Tie-Breaker

> @source: 300DPI Z.1125
> @errata: none

At a **Tie in melee** against Spearmen or Pikemen, a unit with 2HW receives **+1** on the Die-Roll and thereby wins the melee.

---

## §scythed-chariots — Scythed Chariots — First Round Special Rules

> @source: 300DPI Z.1025-1031
> @errata: none

Scythed Chariots have **CF=0 against all**, but in the **first melee round** (when SCh charges or is charged on Front-Edge):

1. **Enemy CF = 0** (except LI, LH, LMI, WWg, Elephants — these retain their normal CF)
2. **No Support** for the enemy in the first round
3. **Only these abilities count** against SCh: Javelin, Missile Support, Stakes, Elephant Impact, Fortifications, Obstacles. All other Special Abilities have no effect.
4. **If the enemy loses the first round:** Furious Charge effects are applied.
5. **After the first round:** Enemies regain their normal CF.

---

## §artillery — Artillery — Enemy Bonus

> @source: 300DPI Z.932
> @errata: none

All enemies (except LI and LH) receive **+1 in melee** against Artillery.

---

## §flank-rear — Flank/Rear Attack

> @source: 300DPI Z.3699-3707
> @errata: applied (flank-rear-combat-factor-zero)

When a unit is in melee and has an enemy on its flank or rear (except artillery and WWg), the following rules apply:

### Combat Factor → 0

**Bedingung:** Angreifer ist **Nicht-Light**, **vollständig conformed** auf Flank/Rear. Defender CF = **0**.

**Errata — CF Reduction includes ALL bonuses:** The combat factor is reduced to zero: this includes any bonuses such as +1 for spearmen, pikemen or bowmen against mounted in the first round or those of LI incendiary against El and WWg.

### Ability Cancellation

Folgende Abilities werden **annulliert**, wenn die Einheit auf Flank/Rear attackiert wird (selbst wenn Angreifer Light ist oder nicht vollständig conformed):

- 2HW
- Impact
- Javelin
- Polearm
- Furious Charge
- Missile Support

**Nicht annulliert:**
- Armour / Heavy Armour
- Panic (Elephants/Camels)

### Cancellation Direction

A unit cannot cancel the abilities of enemies that are in melee against its flanks or its rear (e.g. troops with Impact cancelling the Javelin ability or spearmen cancelling the Impact ability of mounted units). The unit still cancels the abilities of any enemy unit attacking it from the front, even if the unit has other enemies in melee support against its flank or rear.

### Cancellation by Troop Type (Front Reception)

| Troop Type | Cancels | Condition |
|-----------|---------|-----------|
| Medium/Heavy Spearmen, Pikemen | **Impact** (not Furious Charge) of Mounted (except Elephants) | Receive Charge on Front-Edge |
| Non-Impetuous Medium/Heavy Swordsmen | **Impact** (not Furious Charge) of Impetuous Foot | Receive Charge on Front-Edge |
| War Wagons | **Impact, Javelin, Furious Charge** of All (except Elephants) | Always |
| WWg with Blades | Additionally: of Elephants | Always |

---

## §light-infantry — Light Infantry Auto-Destruction

> @source: 300DPI Z.3643-3651
> @errata: applied (li-destruction-terrain-check, li-not-routed-vs-wwg, li-flank-destruction)

Light infantry is not able to sustain a melee with most heavy troops.

### Basic Rule

If a light infantry unit is the main unit of a melee in open terrain against a unit of LMI, MI, HI, WWg, Cv, Ct, HCh or Kn, it is **Routed automatically**. The melee is not resolved, the light infantry unit is simply eliminated at the end of the melee phase and the opponent may pursue.

### Ausnahmen (NO Auto-Destroy)

- LI **vollständig** in rough or difficult terrain (not automatically routed, even by camels).
- LI defending a **fortification** (but not an obstacle).
- Opponent is **Light Troops, Elephants or Scythed Chariots**.
- LI are **not routed** if they are in melee with a WWg.

**Errata — Terrain Check for LI:** When it is indicated that LI must be 'in terrain' or 'in open terrain', consider the portion of the LI's base that is contacted by the enemy after conformation. If the contacted part of the LI's base is in rough or difficult terrain, the LI does not have to evade.

**Errata — LI Flank Destruction by Melee Support:** An LI is also routed if its flank is contacted by a heavy unit in a melee support position, if this flank or rear contacted is in clear terrain (even partially).

---

## §commander — Commander in Melee

> @source: 300DPI Z.3806-3814
> @errata: applied (engaged-commander)

When a commander is attached to the main unit of a melee they can choose to be engaged in the melee.

- The player must clearly state their decision **before** rolling the dice for the melee. If in doubt the commander is not engaged.
- Commanders included in a unit are **automatically** engaged in a melee involving their unit.

**Errata — Engaged Commander:** Only commander fighting with the main unit of a melee counts as Engaged in combat for CP purposes, combat bonus and risk of elimination. Commander with a unit in melee support is **not** Engaged in combat.

@cross-ref: command-and-cp.md §engaged-commander — Commander engaged status detail.

---

## §camp-assault — Attacking the Camp

> @source: 300DPI Z.3840-3875
> @errata: none

The camp represents the baggage, provisions and civilians that accompany an army. If it is fortified, it has guards to defend it. A camp is treated as an enemy unit without a ZOC.

### General Rules

- A unit cannot contact the enemy camp during its second or third movement.
- The camp triggers the uncontrolled charge of Impetuous units, except Impetuous mounted units against a fortified camp.
- No unit can pass through a camp.

### Unfortified Camp

If an unfortified camp is attacked in melee by an enemy unit it is **automatically lost and looted**.

### Fortified Camp

- A fortified camp cannot be attacked by light troops.
- Other troops can attack a fortified camp, however the combat is resolved in a simplified way. Every unit attacking the camp rolls a die. The camp is lost on a **5 or 6** to foot troops or elephants and only on a **6** to other mounted troops.
- No factors or modifiers (including quality) are applied during an attack on the camp. The camp defenders can never inflict losses on their attackers.
- A unit attacking the enemy camp is considered to be in melee. It cannot therefore be shot at and such units cannot evade if charged. If it is attacked by another unit the attack on the camp ceases, and it fights this new opponent. It will then conform to its attacker in its next movement phase.
- The camp does not provide support in melee and cannot be part of a multiple attack.

### Looting

- When an enemy camp is lost all units that have participated in the attack start looting the camp.
- A unit that is looting a camp remains in place and cannot do anything else.
- Before giving an order to a unit looting a camp its commander must roll a **4+** on 1D6. If this roll fails, no orders can be given and the unit continues looting the camp that turn.
- A unit looting a camp is considered in melee, and does not make uncontrolled charges.
- A camp is never removed from the table when it is lost and looted. It is still an obstacle to movement.

---

## §fortifications — Fortifications and Obstacles

> @source: 300DPI Z.3880-3893
> @errata: none

Fortifications are earth embankments, palisades or a wagon laager. Obstacles are ditches, traps or pits. Fortifications and obstacles are placed at the beginning of the battle and remain fixed. They are represented by bases of one UD wide and 1 to 2 cm deep. They have a front and a rear and only the unit behind them benefits from their effects.

### Combat Effects

| Effect | Fortification | Obstacle |
|--------|--------------|----------|
| Foot (not LI/WWg) Melee Bonus | **+1** | — |
| Mounted Attacking Penalty | **−2** on Combat Factor | **−2** on Combat Factor |
| Impact / Furious Charge | Cancelled (Stage 3) | Cancelled (Stage 3) |
| LI not in Open Terrain | Yes (no auto-destroy, no evade compulsion) | No |
| Cover against Shooting | Yes (except vs Artillery) | No |
| Wheel Behind | Forbidden | Forbidden |

### General Rules

- Moving through a fortification or obstacle costs one UD for foot units and two UD for mounted.
- A unit must be aligned corner to corner behind a fortification or obstacle to benefit from its effect. If the unit is attacked on its flank or rear, it only benefits if the resulting combat takes place through the fortification or obstacle.
- The front edge of the fortification or obstacle is considered to be the front edge of the unit behind, including when measuring shooting ranges.
- A light infantry unit defending a fortification (but not an obstacle) is not considered in open terrain. Thus, it is not destroyed by heavy troops and is not compelled to evade.
- All units (except WWg) placed behind a fortification (but not an obstacle) count as being in cover, except when shot at by artillery.
- A unit placed behind a fortification or obstacle cannot wheel.

---

## §war-wagons — War Wagon Combat

> @source: 300DPI Z.3896-3907, Z.3596-3597, Z.3567
> @errata: applied (war-wagons-blades)

War wagons follow specific rules for combat.

### Basic Combat Rules

- A WWg can never be attacked on its flank or rear as all its edges are considered as a front edge for combat purposes. A WWg cannot therefore be the subject of a multiple attack.
- A WWg can only be attacked by **one unit at a time**. The phasing player decides which unit in contact with the WWg is the main unit for that melee phase.
- A WWg cannot make a flank or rear attack, or provide melee support against an enemy. If a WWg is in contact with an enemy's flank or rear during a melee, it instead only provides simple support (+1 bonus).

### WWg Support

- Units in contact with their front edge against the other sides of an enemy WWg provide simple support to the main unit (bonus limited to **+1 per side**). Units in corner-to-corner contact or in flank contact cannot provide support.

**Errata — WWg with Blades:** A WWg with blades can always charge or contact the enemy. It does not have the restrictions of the WWg: It can make a flank or rear attack and count in melee support. It can count in a multiple attack but cannot suffer one. It does not conform if it's in corner-to-corner or flank-to-flank contact with the enemy. The player may spend 1 CP if he wishes to conform.

### WWg with Blades — Additional Rules

> @source: 300DPI Z.916-919
> @errata: none

- **Dürfen chargen** und Enemy kontaktieren.
- **CF +2 gegen Mounted inkl. Elephants**, +1 gegen LI.
- **Cancel Impact, Javelin, Furious Charge** von Allen **inkl. Elephants**.
- Schießen nicht und können **nicht Battle-Ready** werden.

### Battle-Ready WWg

> @source: 300DPI Z.905-910
> @errata: none

Gilt für ALLE WWg außer Mediocre und WWg mit Blades.

- **Deploy (Battle-Ready werden):** Kostet **1 CP**. WWg darf nicht im Melee sein. Gleichzeitig ist ein Quarter/Half-Turn auf der Stelle möglich (+1 CP).
- **Effekt:** **+1 im Melee** gegen alle Gegner.
- **Recover (Stakes abbauen):** Zum Bewegen muss der WWg zuerst **1 CP** zahlen. Kann danach in derselben Phase bewegen, aber nicht erneut Battle-Ready werden.

---

## §cancellation-reference — Impact Cancellation by Spearmen & Swordsmen (Front Reception)

> @source: 300DPI Z.835, Z.843, Z.859, Z.874, Z.882
> @errata: none

| Troop Type | Cancels | Condition |
|-----------|---------|-----------|
| Medium/Heavy Spearmen, Pikemen | **Impact** (not Furious Charge) of Mounted (except Elephants) | Receive Charge on Front-Edge |
| Non-Impetuous Medium/Heavy Swordsmen | **Impact** (not Furious Charge) of Impetuous Foot | Receive Charge on Front-Edge |

@cross-ref: charge.md §impact — Impact ability detail.
@cross-ref: conformation.md §sequence — Conformation sequences before melee.
@cross-ref: melee-decision-matrix.md — Lane-level combat factor data.

---

## §abgrenzung — Abgrenzung zu anderen Specs

| Thema | Spec |
|-------|------|
| Melee im Turn-Loop | `sequence-of-play.md` |
| Conformation vor Melee | `conformation.md` |
| Charge → Melee Übergang | `charge.md` |
| Rout + Pursuit nach Melee | `rout-and-pursuit.md` |
| Commander im Melee (Detail) | `command-and-cp.md` |
| Combat-Factor-Tabelle (Daten) | `melee-decision-matrix.md` |
| Terrain-Effekte (Setup) | `terrain-and-setup.md` |
