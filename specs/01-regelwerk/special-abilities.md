# Special Abilities — Spec
> @specId: special-abilities
> @source: 300DPI Z.1055-1312
> @confidence: extracted-from-300dpi
> @errata: applied to §furious-charge, §armour-cancellation (errata.melee.furious-charge-armour, errata.melee.armour-nullified-by-furious-charge)
> @cross-refs: melee.md §flank-rear, melee.md §first-round, melee.md §furious-charge, melee.md §impact, melee.md §2hw, melee.md §cancellation-reference, melee.md §panic, shooting.md, troop-types.md §protection, stakes.md, movement.md §manoeuvrability
> @note: Z.1271-1284 (Stakes) excluded — covered by stakes.md. Z.1243 diagram text, Z.1165/Z.1287 page headers, Z.1253 image caption, Z.1256/Z.1268 image references skipped.
> @spec-version: 1.0
> @replaces: none (new spec)

---

## §overview — Overview
> @source: 300DPI Z.1055-1068
> @errata: none

Special abilities allow a more precise characterization of each troop type. They are based on the main weapon used, the possession of a missile weapon, or the ferocity of the charge. To keep a balanced game, only the **main ability** of the unit is used. For instance, cavalry that possess both lance and bow have only the Impact or Bow capability and rarely both.

### §application-order — Order of Application
> @source: 300DPI Z.1061-1068
> @errata: none

When opponents each have special abilities, the dice are rolled and the modifiers are applied in the following order:

1. Quality of the units (Elite or Mediocre)
2. Combat factors and bonuses (Impact, etc.)
3. **2HW or Polearm bonus** for the unit that wins the combat, or 2HW in case of a tie against spearmen or pikemen
4. **Armour / Heavy armour bonus** for the unit that loses the combat
5. **Missile support bonus** for the unit that loses the combat

---

## §missile-weapons — Missile Weapons
> @source: 300DPI Z.1071-1090
> @errata: none

Some troops are equipped with a missile weapon. The range and effectiveness depends on both the weapon and the type of unit.

@cross-ref: shooting.md — Full shooting ranges, target priority, and line-of-sight rules

### §missile-lmi-vs-mounted — LMI Bow/Crossbow/Firearm Bonus vs Mounted
> @source: 300DPI Z.1077-1081
> @errata: none

LMI with bow, crossbow, or firearm: In addition to their shooting capability, these units receive a specific bonus against mounted units:
- **Bonus of +1 against mounted** in the first round of a melee if the unit receives the charge on the front edge.

This does **not** apply to medium swordsmen with bow, mixed units, or javelinmen.

@cross-ref: melee.md §lmi-bowmen — LMI-Bowmen +1 First-Round vs Mounted confirmed

### §missile-cv-impact-bow — Cavalry with Impact/Bow
> @source: 300DPI Z.1083
> @errata: none

Some cavalry (Byzantine, Armenian, and Jurchen-Chin) have front ranks equipped with lances and rear ranks with bows. These units:
- Shoot as if they were **one level lower in quality**: Ordinary becomes Mediocre, Elite becomes Ordinary (Mediocre remains Mediocre).
- Also have the **Impact** ability.

### §missile-atlatl — Atlatl
> @source: 300DPI Z.1086
> @errata: none

An atlatl is a spear-thrower which can throw light darts a great distance. It was used by Mesoamerican armies (Maya, Aztecs, etc.):
- Shooting range is greater than javelins but less than foot bow.
- Atlatl gives **no bonus in close combat**.

### §missile-light-artillery — Light Artillery on Elephants/War Wagons
> @source: 300DPI Z.1089
> @errata: none

Some elephants and war wagons may be equipped with light ballista or small cannons and can shoot as **light artillery**.

@cross-ref: shooting.md — Light artillery shooting rules

---

## §armour — Armour and Heavy Armour
> @source: 300DPI Z.1092-1098
> @errata: none

Some troops are better protected by metal armour and/or a large shield.

**Protection bonus vs shooting:**
| Ability | Bonus |
|---------|-------|
| Armour | **+1** to protection value against shooting |
| Heavy armour | **+2** to protection value against shooting |

This bonus is added to the **base value of protection**:
- **0** for mounted units
- **1** for foot units

**Resulting protection values (base + armour):**
- Foot with Armour: **2**
- Foot with Heavy armour: **3**
- Mounted with Armour: **1** (included in unit characteristics table)
- Mounted with Heavy armour: **2** (included in unit characteristics table)

> @note: Per Table p.22, some units already include armour in their listed protection (values in brackets): Foot Knights [3], Heavy/Medium Knights [1-2], Cataphracts [2], Heavy Cavalry [1], Heavy Chariots [1]. These values already reflect Heavy Armour or Armour.

### §armour-combat — Armour Advantage in Combat
> @source: 300DPI Z.1101-1104
> @errata: none

A unit with **heavier armour** than its opponent has an advantage in combat. If it **loses a combat**, add **+1** to its die roll before determining the outcome of the combat.

The advantage goes to the unit with the best armour according to the following hierarchy:
**Without Armour < Armour < Heavy armour**

### §armour-cancellation — Armour Cancellation
> @source: 300DPI Z.1107-1112
> @errata: applied

In combat, Armour and Heavy armour abilities are **cancelled** in the following cases:

1. During the first round of a melee if the enemy has **Furious charge** (even if losing the melee).
2. If the enemy is an **elephant**.
3. If both opponents have the **same armour ability** (after accounting for points 1 and 2 above).

> @errata-note: Per errata (errata.melee.furious-charge-armour, errata.melee.armour-nullified-by-furious-charge): Furious charge can be applied **even if the Impact ability is cancelled**. When furious charge is applied, the Armour ability does **not** apply for the defending unit.

@cross-ref: melee.md §flank-rear — Armour is NOT cancelled by flank/rear attacks

---

## §two-handed-weapon — Two-Handed Weapon (2HW)
> @source: 300DPI Z.1118-1126
> @errata: none

These troops are equipped with two-handed swords, axes, or heavy maces. These weapons inflict greater damage, are capable of piercing armour, and are very effective against units armed with spears or pikes.

- When a unit with 2HW ability **wins a melee** when fighting to its front, it adds **+1** to the die roll before determining the combat outcome.
- In the case of a **tie in combat against spearmen or pikemen**, a unit with 2HW ability adds **+1** to the die roll and so wins the melee.

@cross-ref: melee.md §2hw — 2HW Tie-Breaker confirmed

### §two-handed-weapon-vs-armour — 2HW vs Armour Interaction
> @source: 300DPI Z.1131-1137
> @errata: none

The 2HW bonus (+1 when winning) may be **offset** by the opponent's armour bonus (+1 when losing):
- If both units have bonuses that cancel each other, neither bonus effectively changes the result.
- If the 2HW unit has heavier armour than its opponent, the opponent's armour no longer provides an advantage, allowing the 2HW bonus to take full effect.
- If a unit with 2HW ties against heavy Spearmen with Armour and Missile support, the +1 for 2HW and +1 for Armour cancel, returning to a tie. Missile support is not counted on a tie.

---

## §polearm — Polearm
> @source: 300DPI Z.1140-1147
> @errata: none

Polearms have a long shaft, a spike, an axe blade, and often a hook to pull down horsemen. They are known as halberds, voulges, guisarmes, or bardiches. They are effective against horsemen and can pierce their armour.

- The unit has a **+1 bonus** on the first round of a melee against **mounted troops** (except elephants) if it receives the charge on the front edge.
- When a unit **wins a melee** when fighting to its front against mounted troops, it adds **+1** to the die roll before determining the combat outcome.

> @note: Per errata (errata.melee.polearm-vs-mounted), this rule is confirmed: when a unit wins a melee fighting to its front against mounted troops, +1 to the die roll before combat outcome.

@cross-ref: melee.md §polearm — Polearm first-round and win bonus confirmed

---

## §furious-charge — Furious Charge
> @source: 300DPI Z.1149-1162
> @errata: applied

Some units rely on a particularly powerful charge to rout their opponents swiftly. This is particularly true for Impetuous units or when mounted units charge foot units.

Furious charge applies **only during the first round of a melee** where the unit charges or receives a charge on the front edge. If the unit **wins** the first round of a melee, it inflicts the loss of **one additional cohesion point** on the enemy.

> @errata-note: Per errata (errata.melee.furious-charge-armour): Furious charge can be applied **even if the Impact ability is cancelled**. When furious charge is applied, the Armour ability does not apply for the defending unit.

@cross-ref: melee.md §furious-charge — Furious Charge adds +1 to differential before Quality-Die

### §furious-charge-troops — Troops with Furious Charge
> @source: 300DPI Z.1155-1162
> @errata: none

Troops with the Furious charge ability are:

| Troops | Condition |
|--------|-----------|
| Impetuous foot (including levies) | Against foot units except WWg |
| LH, Cv, HCh, Ct, and Kn that are Impetuous or Impact | Against all foot units except WWg |
| All Cv, HCh, and Kn non-Impetuous with no Impact | Only against LMI |
| LH | Against LI |
| Elephants and Scythed chariots | Against all foot units except LI and Javelinmen |

### §furious-charge-cancellation — When Furious Charge Does Not Apply
> @source: 300DPI Z.1168-1177
> @errata: none

Furious charge does **not** apply in the following cases:

- Against **WWg** (except when an elephant is in combat against a WWg without blades)
- Against units behind a **fortification or obstacle**
- Against units behind **Stakes** if charged by a mounted unit
- Against foot with **Missile support** ability when charged by mounted units
- If the unit with Furious charge ability is attacked on the **flank or rear**
- If the unit with Furious charge ability is in **terrain that penalises it** in combat

@cross-ref: melee.md §flank-rear — Furious charge cancelled by flank/rear attacks
@cross-ref: stakes.md — Stakes cancel Furious charge of mounted

---

## §impact — Impact
> @source: 300DPI Z.1179-1189
> @errata: none

The Impact ability corresponds to the use of a heavy throwing weapon just before contact (such as the Roman pilum) or to a very powerful charge.

- The unit has a **+1 bonus** in the first round of a melee if it charges or receives the charge on the front edge. This bonus does **not** apply for the rest of the melee.
- The Impact ability of **foot troops** does **not** apply against mounted troops if the foot unit charges the mounted unit.
- **Medium spearmen, heavy spearmen, and pikemen** cancel the Impact ability of mounted troops if they receive a charge on the front edge.
- The Impact ability of **mounted troops** (but not that of foot) is cancelled if they are fighting in rough or difficult terrain.

@cross-ref: melee.md §impact — Impact first-round bonus and cancellation
@cross-ref: melee.md §cancellation-reference — Cancellation by spearmen/pikemen/swordsmen/WWg

---

## §impetuous — Impetuous
> @source: 300DPI Z.1191-1201
> @errata: none

Some units are undisciplined and likely to charge without orders at any enemy within range. These units rely on the shock power of their charge to disrupt the enemy.

- The unit gains the **Impact** ability during the first round of a melee (except Scythed chariots).
- The Impact bonus of **Impetuous foot** is cancelled when charging **non-impetuous medium and heavy swordsmen** on the front edge, as they are better able to withstand this type of charge. The Impact ability remains valid if these target troops are charged on their flank or rear.
- Impetuous units gain the **Furious charge** ability in the first round of a melee.
- Impetuous troops are also **Unmanoeuvrable**.

@cross-ref: movement.md §manoeuvrability — Unmanoeuvrable movement restrictions
@cross-ref: melee.md §cancellation-reference — Non-impetuous swordsmen cancel Impact of Impetuous foot

---

## §javelin — Javelin
> @source: 300DPI Z.1208-1218
> @errata: none

Many troops are equipped with light spears or javelins used as ranged or melee weapons. Light troops, javelinmen, some light chariots, and medium cavalry with Javelin ability can harass the enemy and thus have a shooting capacity.

Only LH, LI, and LMI with Javelin ability have also a bonus in combat. Light chariots and cavalry do not count a combat bonus for Javelin because this effect is already included in their combat factor.

- **Shooting range:** 1 UD.
- **LI, LH, and LMI** units with the Javelin ability have a **+1 bonus** in the first round of a melee if the unit charges or receives a charge on the front edge. This does **not** apply for the rest of the melee.
- The Javelin bonus is **cancelled** if the opponent has the **Impact** ability and is in combat on its front edge, or against **WWg**.
- The Javelin bonus **applies** against **scythed chariots and elephants**, as they lose their Impact ability against light troops and javelinmen.

@cross-ref: melee.md §impact — Javelin first-round bonus and cancellation
@cross-ref: shooting.md — Javelin shooting rules

---

## §incendiary — Incendiary
> @source: 300DPI Z.1220-1229
> @errata: none

Arab, Chinese, or Byzantine armies used light troops armed with grenades, flaming naphtha pots, Greek fire, or fire throwers. These are ranged weapons with the following characteristics:

- **Shooting range:** 1 UD.
- **Zero protection** for all targets except light troops (because of their open order).
- Bonus of **+1 for shooting and fighting** against **elephants and war wagons**.

@cross-ref: shooting.md — Incendiary shooting rules

---

## §panic — Panic (Elephants and Camels)
> @source: 300DPI Z.1231-1251
> @errata: none

Horses are fearful animals and can easily be frightened by large creatures or creatures with a particular smell. This is the case with camels and elephants, which can panic them.

**Panic sources:**
| Unit | Panics |
|------|--------|
| Elephants | Horses and camels |
| Camels (LH, Cv, and Ct camelry) | Horses |

**Panic effects:**
- Friendly and enemy units **in contact** with a unit that has Panic ability (even from a single corner) have a **-1 in combat**.
- The Panic penalty is **not cumulative** if the unit is in contact with more than one camel and/or elephant unit.
- Panicked units **retain their special abilities**.
- Panicked units can still provide **support** to other friendly units.
- **Scythed chariots** are **not affected** by Panic.

@cross-ref: melee.md §panic — Panic applies only to units actually in melee, not support units

---

## §pavise — Pavise
> @source: 300DPI Z.1259-1265
> @errata: none

Units equipped with a large shield or a pavise receive a **+1 bonus to their protection against missiles**, except when shot at by **artillery** or by **incendiary** weapons. This protection **cannot** be added to that provided by terrain cover or fortifications.

Some well-protected units (Roman archers during the Empire) or units with specific anti-missile equipment (Ghurid karwah) also have the Pavise ability.

> @note: 300DPI OCR has "Teceive" (→ "receive") and "tecendiary" (→ "incendiary") at Z.1262, and "Seme" (→ "Some") at Z.1265. Corrected above.

---

## §expendables — Expendables
> @source: 300DPI Z.1290-1298
> @errata: none

Scythed chariots and levy units representing hostages or prisoners of war forced to fight are Expendable. Their loss does not affect the morale of the army.

- Expendable units **do not count** when calculating army cohesion.
- Expendable units **cannot be rallied**.

@cross-ref: rout-and-pursuit.md — Rally rules; army cohesion calculation

---

## §missile-support — Missile Support
> @source: 300DPI Z.1300-1311
> @errata: none

Some units include bowmen or crossbowmen in their rear ranks to improve their defence and their ability to withstand an enemy charge. This is particularly effective in breaking the momentum of a mounted charge.

- If the unit **loses** the first round of a melee, it adds **+1** to the die roll before determining the outcome of the combat, **if** it receives the enemy charge on the front edge. This bonus is no longer valid for the rest of the melee.
- The **Furious charge of mounted units** (but **not** that of foot) is cancelled if mounted units charge a unit with Missile support ability on its front.

**Does NOT have Missile support:** Bowmen, crossbowmen, and handgunners as well as medium swordsmen with bow and mixed units.

> @note: Missile support applies in step 5 of the application order (§application-order): it is the last modifier, applied to the unit that loses the combat.

@cross-ref: melee.md §furious-charge — Missile support cancels Furious Charge of mounted
