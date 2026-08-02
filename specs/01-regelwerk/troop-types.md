# Troop Types — Spec
> @specId: troop-types
> @source: 300DPI Z.704-1050
> @confidence: extracted-from-300dpi
> @errata: applied to §cataphracts, §knights
> @cross-refs: special-abilities.md, melee.md §combat-factors, movement.md §manoeuvrability
> @spec-version: 1.0
> @replaces: none (new spec)

---

## §troop-attributes — Troop Attributes
> @source: 300DPI Z.710-714
> @errata: none

All troops have five main attributes: **category**, **type**, **protection**, **cohesion** and **quality**. Troops may also have some special abilities (see p 17).

---

## §category — Category
> @source: 300DPI Z.716-728
> @errata: none

Foot and mounted units are divided into several categories according to their manoeuvrability and relative effectiveness compared to other troop categories.

**Foot categories:** Light Infantry (LI), Loose Medium Infantry (LMI), Medium Infantry (MI), Heavy Infantry (HI), War Wagons (WWg), Artillery (Art).

**Mounted categories:** Light Cavalry (LH), Cavalry (Cv), Heavy Chariots (HCh), Cataphracts (Ct), Knights (Kn), Scythed Chariots (SCh), Elephants (El).

**Light troops:** Light Infantry (LI) and Light Cavalry (LH) maneuver more easily than other troops. All other troops are called "heavy troops".

@cross-ref: movement.md §light-troops — Light troops get free turns and easier manoeuvrability

---

## §type-and-combat-factor — Type and Combat Factor
> @source: 300DPI Z.731-735
> @errata: none

Within the same category there are different types of troops representing variations in fighting style or use of a specific primary weapon. Each type of troops has its own combat factors, bonuses and specific abilities.

---

## §protection — Protection
> @source: 300DPI Z.737-743
> @errata: none

Protection is a number between **0 and +3** which represents the unit's protection against missiles. Protection takes into account the armour worn, how densely packed the troops are and whether the unit is mounted.

The protection rating of units can be modified by some distance weapons, by terrain cover, by fortifications and by Armour, Heavy armour and Pavise abilities (see p 17 and p 58-59).

**Base Protection values (from table p.22):**

| Category | Protection |
|----------|-----------|
| LI | 1 |
| LMI Javelinmen | 1 |
| LMI Bowmen/Crossbowmen/Handgunner | 0 |
| MI (all) | 1 |
| HI Swordsmen/Spearmen/Pikemen | 1 |
| HI Foot Knights | [3] (includes Heavy armour) |
| HI Levies | 1 |
| WWg | 2 |
| Art | 1 |
| LH | 1 |
| Cv Medium/Light Chariot/Medium Camelry | 0 |
| Cv Heavy | [1] (includes Armour) |
| HCh | [1] (includes Armour) |
| Ct | [2] (includes Heavy armour) |
| Kn Medium | [1] (includes Armour) |
| Kn Heavy | [2] (includes Heavy armour) |
| El | 0 |
| SCh | 0 |

> @note: Protection in [brackets] already includes the Armour or Heavy armour ability effect.

---

## §cohesion — Cohesion
> @source: 300DPI Z.746-749
> @errata: none

Cohesion represents the resistance of the unit during a battle. Heavy units in close order are stronger than those more lightly equipped. Each unit has between **one and four cohesion points**. When a unit has lost all its cohesion points it is Routed.

**Cohesion values (from table p.22):**

| Category | Cohesion |
|----------|----------|
| LI | 2 |
| LMI (all) | 3 |
| MI (all) | 3 |
| HI Swordsmen/Spearmen/Pikemen/Foot Knights | 4 |
| HI Levies | 3 |
| WWg | 4 |
| Art | 2 |
| LH | 2 |
| Cv (all) | 3 |
| HCh | 3 |
| Ct | 3 |
| Kn (all) | 3 |
| El | 3 |
| SCh | 1 |

---

## §quality — Quality
> @source: 300DPI Z.752-786
> @errata: none

The quality of troops is a measure of their training and the quality of their equipment. The majority of troops are of **Ordinary** quality, but there are also troops of **Mediocre** quality that suffer a disadvantage in combat and **Elite** troops that are more effective.

**Troop quality applies to:**
- Melee
- Shooting
- Protection against shooting

**Troop quality does NOT apply to:**
- Rally tests
- Movement adjustment rolls during a charge or evade move

**Die modification by quality (applied before all other modifiers):**

- **Elite:** Add 1 to the die result if die result is ≤ 3.
- **Mediocre:** Subtract 1 from the die result if die result is ≥ 4.

**Resulting possible die outcomes:**

| Quality | Possible die results |
|---------|---------------------|
| Elite | 2, 3, 4, 4, 5, 6 |
| Ordinary | 1, 2, 3, 4, 5, 6 |
| Mediocre | 1, 2, 3, 3, 4, 5 |

---

## §light-infantry — Light Infantry (LI)
> @source: 300DPI Z.794-803
> @errata: none

These troops are unprotected, fight in open order and are equipped with missile weapons (javelins, bows, slings, crossbows or firearms). Their main functions are to harass the enemy and occupy areas of rough or difficult terrain. In open terrain, they must evade the charge of heavy troops or be destroyed if contacted.

| Attribute | Value |
|-----------|-------|
| Protection | 1 |
| Cohesion | 2 |

**Combat factors:**
- Combat factor of **0** against all.
- Destroyed if in melee with a unit of LMI, MI, HI, Cv, Ct, HCh or Kn in open terrain.

**Special:**
- Some LI are armed with grenades, flaming naphtha pots or Greek fire. They then have the **Incendiary** ability.

@note: LI in rough or difficult terrain are not destroyed by heavy units — see errata in melee.md §light-infantry

---

## §loose-medium-infantry — Loose Medium Infantry (LMI)
> @source: 300DPI Z.805-823
> @errata: none

Troops in loose formation that mainly use shooting. They are not effective in close combat and are at a particular disadvantage when fighting heavy infantry or heavy mounted units such as heavy chariots, cataphracts or knights.

### LMI Bowmen, Crossbowmen, Handgunner

Troops with little or no armour, equipped with bows, longbows, crossbows or firearms and a small melee weapon. They shoot at long range in concentrated volleys.

| Attribute | Value |
|-----------|-------|
| Protection | 0 |
| Cohesion | 3 |

**Combat factors:**
- Combat factor of **0** against all except **+1 against LI and LH**.
- **Bonus of +1** in the first round of a melee against mounted units if the unit receives the charge on the front edge. This represents a volley of missiles before the charge.

### LMI Javelinmen

Lightly equipped with javelins and light spears. They have the Javelin ability, can shoot and evade as light infantry and are effective against elephants. Unlike light infantry, their tighter formation allows them to stand up to heavy troops without being destroyed. Examples: peltasts, nomadic warriors, mountain tribesmen.

| Attribute | Value |
|-----------|-------|
| Protection | 1 |
| Cohesion | 3 |

**Combat factors:**
- Combat factor of **0** against all except **+1 against LI, LH, elephants and scythed chariots**.
- They have the **Javelin** ability.

---

## §medium-infantry — Medium Infantry (MI)
> @source: 300DPI Z.825-844
> @errata: none

Troops with light or partial armour and sometimes a shield. They fight in a loose formation that allows them to move more quickly and not be penalized in rough terrain. However, their loose formation makes them more vulnerable against heavy mounted troops.

| Attribute | Value |
|-----------|-------|
| Protection | 1 |
| Cohesion | 3 |

### MI Medium Swordsmen

Troops equipped with a hand weapon, light spear or polearm. Focus is close combat; they can have the Impact ability or be Impetuous. Examples: Roman Auxilia, Spanish Scutarii. Some also equipped with bow or longbow (Highlanders, English longbowmen).

**Combat factors:**
- Combat factor of **+1 against all except cataphracts, heavy chariots and knights**.
- Non-impetuous medium swordsmen **cancel the Impact ability** of Impetuous infantry if they receive the charge on the front edge. They do **not** cancel the Furious charge effect.

### MI Medium Spearmen

Equipped with a long spear; close ranks for fighting. Flexible formation avoids penalty in rough terrain. Spears combined with flexible formation give advantage against mounted charges. Examples: Greek Thureophoroi, medieval Welsh spearmen.

**Combat factors:**
- Combat factor of **+1 against all except cataphracts, heavy chariots and knights**.
- **Bonus of +1** in the first round of a melee against mounted troops, except elephants, if they receive the charge on the front edge.
- They **cancel the Impact ability** (but not the Furious charge) of mounted troops, except elephants, if they receive the charge on the front edge.

---

## §heavy-infantry — Heavy Infantry (HI)
> @source: 300DPI Z.846-892
> @errata: none

Troops trained to fight in a deep, close formation. May be equipped with sturdy armour or a large shield. Their tight formation puts them at a disadvantage in rough or difficult terrain.

### HI Heavy Swordsmen

Equipped with hand weapons; may also have heavy two-handed weapons or polearms. Examples: Roman legionaries, huscarls, Frankish warriors, medieval halberdiers. Those with a heavy throwing weapon (pilum, francisca, angon) and those classified as Impetuous have the **Impact** ability.

| Attribute | Value |
|-----------|-------|
| Protection | 1 |
| Cohesion | 4 |

**Combat factors:**
- Combat factor of **+1 against all** or **+2 against LMI in open terrain or against LH**.
- Non-impetuous heavy swordsmen **cancel the Impact ability** of Impetuous foot units if they receive the charge on the front edge. They do **not** cancel the Furious charge effect.

### HI Foot Knights

Heavy dismounted knights of the Middle Ages. Fight like heavy swordsmen but have the **Heavy armour** and **Two-handed weapon** abilities.

| Attribute | Value |
|-----------|-------|
| Protection | [3] (includes Heavy armour) |
| Cohesion | 4 |

**Combat factors:**
- Combat factor of **+1 against all** or **+2 against LMI in open terrain or against LH**.
- They **cancel the Impact ability** of Impetuous infantry if they receive the charge on the front edge. They do **not** cancel the Furious charge effect.

### HI Heavy Spearmen

Equipped with a long spear; fight shoulder to shoulder in a shield-wall formation. Great disadvantage in rough or difficult terrain. Spears combined with close formation give advantage against mounted charges. Examples: Greek hoplites, most medieval spearmen.

| Attribute | Value |
|-----------|-------|
| Protection | 1 |
| Cohesion | 4 |

**Combat factors:**
- Combat factor of **+1 against all** or **+2 against LMI in open terrain or against LH**.
- **Bonus of +1** in the first round of a melee against mounted troops, except elephants, if they receive the charge on the front edge.
- They **cancel the Impact ability** (but not the Furious charge) of mounted troops, except elephants, if they receive the charge on the front edge.

### HI Pikemen

Equipped with long pikes over five meters in length; fight in very deep formations. Powerful in frontal combat, especially against mounted troops, but vulnerable on flanks. Deep formation penalises them in certain movements and in rough/difficult terrain. Examples: Hellenistic pezhetairoi, Swiss pikemen, German landsknechts.

| Attribute | Value |
|-----------|-------|
| Protection | 1 |
| Cohesion | 4 |

**Combat factors:**
- Combat factor of **+2 against all**.
- **Bonus of +1** in the first round of a melee against mounted troops, except elephants, if they receive the charge on the front edge.
- They **cancel the Impact ability** (but not the Furious charge) of mounted troops, except elephants, if they receive the charge on the front edge.

### HI Levy

Civilians and combatants of little value or motivation, brought together in haste. Fight in close order with various weapons (hand weapons, spears, etc.) but have lower cohesion and are **Unmanoeuvrable**. Impetuous levies represent religious fanatics or revolting peasants. Mediocre levies are women and children. Expendable levies are hostages or war prisoners.

| Attribute | Value |
|-----------|-------|
| Protection | 1 |
| Cohesion | 3 |

**Combat factors:**
- Combat factor of **0 against all** or **+1 against LI, LH or LMI**.

---

## §war-wagons — War Wagons (WWg)
> @source: 300DPI Z.894-920
> @errata: none

Wheeled wagons protected by wooden mantlets, usually crewed by troops equipped with missile and hand-to-hand weapons. Well protected, tough and effective against mounted troops. Vulnerable against elephants and artillery. Mediocre war wagons are simple carts carrying shooters without defensive equipment (stakes, chains, etc.). Examples: Hussites, Poles, Hungarians, Chinese.

**Standard WWg:**

| Attribute | Value |
|-----------|-------|
| Protection | 2 |
| Cohesion | 4 |

**Combat factors:**
- They **cannot charge or contact the enemy**.
- Combat factor of **+2 against mounted, except elephants**, or **+1 against LI**.
- **Cancel Impact, Javelin and Furious charge** of all except elephants.

**Battle-ready (WWg except Mediocre):**
- Costs **1 CP** and the WWg must not be in melee. At the same time, the WWg can also make a quarter or half turn on the spot (+1 CP) which represents the deployment of the wagons.
- A Battle-ready WWg has **+1 bonus in melee against all enemies**.
- A Battle-ready WWg that wants to move must first spend **1 CP** to recover its stakes, chains and mantelets. It can then move during the same phase but cannot become Battle-ready again in the same phase.

**WWg with blades:**

Wagons equipped with blades, pikes and hooks used against mounted troops or elephants.

| Attribute | Value |
|-----------|-------|
| Protection | 2 |
| Cohesion | 4 |

**Combat factors:**
- They **can charge or contact the enemy**.
- Combat factor of **+2 against mounted, including elephants**, or **+1 against LI**.
- **Cancel Impact, Javelin and Furious charge** of all **including elephants**.
- They do **not** shoot and cannot become Battle-ready like other WWg.

@cross-ref: melee.md §war-wagons — WWg with blades errata: can flank/rear attack, melee support, multiple attack

---

## §artillery — Artillery (Art)
> @source: 300DPI Z.925-942
> @errata: none

All types of engines of war that used gunpowder or mechanical propulsion and were used on the battlefield.

| Attribute | Value |
|-----------|-------|
| Protection | 1 |
| Cohesion | 2 |

**Combat factors:**
- **Bonus of +1 for shooting** against elephants and war wagons.
- All opponents, **except LI and LH**, have a **+1 bonus** in melee against artillery.

**Sub-types:**

| Type | Description |
|------|-------------|
| **Light artillery** | Small ballista (scorpions), organ guns, Chinese rocket launchers. Can move easily but very short range. Integrated light artillery can fire over some infantry. |
| **Medium artillery** | Culverins and the first wheeled cannons of the late Middle Ages. Can move and has greater range than light artillery. |
| **Heavy artillery** | Large siege engines: heavy catapults, trebuchets, bombards. **Immobile** and can only rotate but has the greatest range. |

---

## §light-cavalry — Light Cavalry (LH)
> @source: 300DPI Z.944-951
> @errata: none

Unprotected cavalry, usually equipped with missile weapons and used to harass the enemy. Fight in open order allowing quick movement and evasion. Some riders have a lance instead of a missile weapon and benefit from the **Impact** ability. Also includes light units mounted on camels. Examples: Numidians, Huns, steppe tribes.

| Attribute | Value |
|-----------|-------|
| Protection | 1 |
| Cohesion | 2 |

**Combat factors:**
- Combat factor of **0 against all**, or **+1 against LI in open terrain**.

---

## §cavalry — Cavalry (Cv)
> @source: 300DPI Z.953-973
> @errata: none

Very fast and maneuverable unit but at a disadvantage in terrain and in frontal combat against heavy infantry or knights. Most horsemen are equipped with a hand-weapon, lance or light spear. Some are also equipped with a bow, crossbow or javelins; others favour the charge with a lance and have the **Impact** or **Impetuous** ability.

| Attribute | Value |
|-----------|-------|
| Protection | 0 (Medium/Light Chariot/Medium Camelry), [1] (Heavy, includes Armour) |
| Cohesion | 3 |

**Combat factors:**
- Combat factor of **+1 against mounted, LI, LMI, MI and Levy**.
- Combat factor of **+1 against HI only if attacking them on the flank or on the rear**.

**Sub-types:**

| Type | Description |
|------|-------------|
| **Medium cavalry** | Unarmoured or lightly armoured cavalry. Quite similar to light cavalry, but fight in a more compact formation. Examples: Huns, Mongols, Arab lancers. |
| **Heavy cavalry** | Noble or elite horsemen, well protected, sometimes with caparisoned horses. Automatically has the **Armour** ability. Some are double-armed with Impact and Bow (e.g. Byzantine boukellarioi, Mongolian guards). |
| **Light chariots** | Ancient period chariots drawn by two horses (Egyptians, Hittites, Celts). Generally serve as a shooting platform and for transporting warriors. Well protected chariots can have the **Armour** ability. |
| **Medium camelry** | Troops mounted on camels, armed with spears or bows (Tuaregs, Bedouins). Cause **Panic** to horses. Treat brush as open terrain and sand dunes as rough terrain. Not penalized in combat in these terrain types. |

@cross-ref: melee.md §combat-factors — Cavalry melee support/flank bonus clarifications

---

## §heavy-chariots — Heavy Chariots (HCh)
> @source: 300DPI Z.975-984
> @errata: none

Chariots of the ancient period, each drawn by four horses and with several crew members, at least one equipped with a long weapon (Assyrians, Babylonians). Automatically have the **Armour** ability. Slower than light chariots; used as shock troops. Almost all have **Impact** or **Impetuous** ability but are less powerful than medieval knights.

| Attribute | Value |
|-----------|-------|
| Protection | [1] (includes Armour) |
| Cohesion | 3 |

**Combat factors:**
- Combat factor of **+2 against LMI and LH**.
- Combat factor of **+1 against other troops except WWg** (0 vs WWg).
- The **Impact ability** of heavy chariots does **not** count in frontal combat against knights with Impact ability. It counts only if the knights do not have Impact ability or they are attacking on the flank or rear.

---

## §cataphracts — Cataphracts (Ct)
> @source: 300DPI Z.986-995
> @errata: applied

Warriors from the ancient period with full metal armour on heavily armoured horses (Romans, Parthians, Byzantines, Sassanids, Tibetans). Main weapon is the Kontos, a long two-handed lance. Some also equipped with bow but always used as shock troops able to push through enemy ranks. All cataphracts automatically have **Heavy armour** and **Impact** abilities.

| Attribute | Value |
|-----------|-------|
| Protection | [2] (includes Heavy armour) |
| Cohesion | 3 |

**Combat factors:**
- Combat factor of **+2 against LMI and LH**.
- Combat factor of **+1 against other troops except WWg** (0 vs WWg).
- The **Impact ability** of cataphracts does **not** count in frontal combat against knights with Impact ability. It counts only if the knights do not have Impact ability or are attacked on the flank or rear.

**Manoeuvrability:** Cataphracts have the same restrictions as pikemen (see p.35); they are **not** unmanoeuvrable units.

> @errata: applied — errata.movement.cataphract-manoeuvrability
> @note: Original 300DPI Z.989 states cataphracts are "Unmanoeuvrable because of their very tight formation." Errata V4 corrects: "Cataphracts are not unmanoeuvrable units: they have the same restrictions as pikemen (see p 35)."

---

## §knights — Knights (Kn)
> @source: 300DPI Z.997-1011
> @errata: applied

The first knights appeared during the 11th century. The date of **1050** is set as a milestone: before that date, troops are classified as heavy cavalry; after that date, they become knights. Heavily armoured and move more slowly than cavalry. Tremendous shock power; almost all have **Impact** or **Impetuous** ability. Some knights, unaccustomed to the use of the lance when mounted, do not have the Impact ability.

| Attribute | Value |
|-----------|-------|
| Protection | [1] (Medium, includes Armour), [2] (Heavy, includes Heavy armour) |
| Cohesion | 3 |

**Combat factors:**
- Combat factor of **+2 against LMI, LH and Cavalry**.
- Combat factor of **+1 against other troops except WWg** (0 vs WWg).

**Sub-types:**

| Type | Period | Description |
|------|--------|-------------|
| **Medium knights** | 11th–13th century | Chain mail or partial plate, mounts with or without cloth barding. Have the **Armour** ability. |
| **Heavy knights** | 14th–15th century | Full plate armour, horses with or without cloth or metal barding. Have the **Heavy armour** ability. |

> @errata: applied — errata.melee.knight-factors
> @note: Original 300DPI Z.1003-1004 reads "+2 against LMI and LH. +1 against other troops except WWg." Errata V4 corrects: "Combat factor of +2 against LMI, LH and Cavalry. (QRS is correct)"

---

## §scythed-chariots — Scythed Chariots (SCh)
> @source: 300DPI Z.1013-1032
> @errata: none

"Suicide" scythed chariots used by the Persians and Seleucids. The driver rushes the chariot into enemy ranks to sow confusion. Also includes stampeding animals and flaming chariots used to disrupt the enemy.

Scythed chariots are **Expendable** troops with only **one cohesion point**. They are **Unmanoeuvrable** and **Impetuous**, but they do **not** benefit from the Impact ability.

| Attribute | Value |
|-----------|-------|
| Protection | 0 |
| Cohesion | 1 |

**Combat factors:**
- Combat factor of **0 against all opponents**.
- In the **first round** of a melee (if the scythed chariot charges or is charged on its front edge), the following apply:
  - The opponent of a scythed chariot has a **combat factor of 0** and **cannot receive any support** from friendly units in the first round.
  - **LI, LH, LMI, WWg and elephants retain their combat factor.**
  - Only **Javelin, Missile support, Stakes, elephant's Impact abilities**, together with **fortifications or obstacles** count against scythed chariots. All other special abilities have no effect.
  - If a unit **loses** the first round of a melee to a scythed chariot, apply the **Furious charge effects**.
- After the first round of a melee, the opponents of a scythed chariot revert to their normal combat factor.

---

## §elephants — Elephants (El)
> @source: 300DPI Z.1034-1044
> @errata: none

Used as shock troops to break enemy ranks. Formidable against other mounted troops as they have **Panic** ability, but vulnerable to light infantry and javelinmen. Not penalized in fields and brush terrain. African elephants (Carthaginians) are small and considered **Mediocre**. Elephants accompanied by an escort of light infantry are **Elite**. Some elephants can have the **Armour** ability. Others (Khmer Empire, Cham) have a light ballista and shoot as light artillery.

| Attribute | Value |
|-----------|-------|
| Protection | 0 |
| Cohesion | 3 |

**Combat factors:**
- Combat factor of **+2 against mounted units**.
- Combat factor of **+1 against foot units**.
- **Impact against all except LI, LH and Javelinmen**.
- Elephants **cannot be rallied**.

---

## §cross-reference-summary — Cross-Reference Summary

| Reference | Description |
|-----------|-------------|
| special-abilities.md | All special abilities referenced by troop types (Impact, Javelin, Armour, Heavy armour, etc.) |
| melee.md §combat-factors | How combat factors are applied in melee; errata corrections |
| melee.md §light-infantry | Errata: LI destruction conditions in terrain |
| melee.md §war-wagons | Errata: WWg with blades full combat capabilities |
| movement.md §manoeuvrability | Cataphracts and pikemen movement restrictions |
| movement.md §light-troops | Light troops free turns |
| shooting.md | Shooting rules for missile-equipped troop types |
