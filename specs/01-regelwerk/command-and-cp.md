# Command & CP — Spec
> @specId: command-and-cp
> @source: 300DPI Z.1509-1797
> @confidence: extracted-from-300dpi
> @errata: applied to §engaged-commander (errata.command.engaged-commander)
> @cross-refs: sequence-of-play.md §corps-activation, charge.md §spontaneous-charge, charge.md §uncontrolled-charge, movement.md §difficult-manoeuvre, rout-and-pursuit.md §rout-phase, terrain-and-setup.md §ambushes, terrain-and-setup.md §flank-march, units-and-bases.md §unit-definition
> @spec-version: 2.0
> @replaces: data/specs/command-and-cp.md

---

## §army-structure — Army Structure & Commander Roles
> @source: 300DPI Z.1519-1533
> @errata: none

Each army must have a commander-in-chief and two sub-commanders. One of the sub-commanders can be an allied commander from another army list. Sub-commanders can be unreliable. Each commander leads an army corps.

The role of a commander:
- Giving orders to units.
- Rallying disordered units.
- Boosting a unit by fighting alongside it.

---

## §representing-commanders — Representing Commanders
> @source: 300DPI Z.1536-1543
> @errata: none

A commander can be represented in two ways:

- **Based separately:** Represented by a single figure on a standard base or a circular base. The commander figure can also be accompanied by a standard bearer, musician, etc.
- **Included in a unit:** Included in a unit of a type permitted in the army list (indicated by \*). A commander included in a unit must be easily distinguishable from ordinary units. He follows particular rules (see §included-commander).

---

## §command-value — Command Value
> @source: 300DPI Z.1552-1578
> @errata: none

Each army has a command value between **+2 and +6** to represent its overall leadership quality and organisation. Players allocate the army's command value between their commanders.

| Commander Quality | Value |
|---|---|
| Ordinary | 0 |
| Competent | +1 |
| Brilliant | +2 |
| Strategist | +3 |

- It is **not mandatory** to use all of the army's command value — it is possible, for example, to only have ordinary commanders.
- Each point of command value must be paid for from the army budget (see p 81). An army with more effective commanders will tend to have fewer or poorer units.
- The quality of a commander has a direct impact on the number and complexity of actions that can be taken by his corps each game-turn.

---

## §strategists — Strategists
> @source: 300DPI Z.1584-1596
> @errata: none

Strategists are historical personalities that proved their ability on the battlefield. Not all army lists allow a strategist, and if chosen, he must always be the commander-in-chief.

A strategist:
- Is considered a **brilliant commander** (+2) but also **adds an extra +1** when calculating command points available to his corps, for a total value of **+3** for CP calculation.
- Counts toward **2 points** of the total command value of the army. Example: an army with a command value of +4 can have two brilliant commanders, one of whom can be a strategist (2 + 2 = 4).
- Adds a **+1 bonus** to the army's initiative (see p 73).
- Can adjust **one additional terrain piece** during the terrain adjustment step (see p 75).
- Can place up to **3 ambushes** (see p 77).

---

## §unreliable-commander — Unreliable Commander
> @source: 300DPI Z.1599-1603
> @errata: none

Sub-commanders can be fielded as **unreliable**, representing a rival commander or one who is likely to betray the commander-in-chief. The commander-in-chief is **always reliable**.

If a sub-commander is unreliable, it is necessary to verify at the beginning of each battle whether the army corps led by this sub-commander is **hesitant** or not (see p 80 — Hesitant Corps rules).

> @note: Detailed Hesitant-Corps rules (activation, effects, recovery) are on p 80 and are not covered in this 300DPI range (Z.1509-1797). The old spec contained detailed Hesitant rules sourced from outside this range.

---

## §allied-commander — Allied Commander
> @source: 300DPI Z.1605-1611
> @errata: none

Only one of the sub-commanders can be an **allied commander** and he is **automatically unreliable**. An allied commander leads troops from another army list. The composition of an allied corps must follow specific rules (see p 87).

An allied commander:
- Can be **ordinary, competent** or **brilliant** but **cannot be a strategist**.
- The command value of an allied commander is **included** in the overall command value of the army.

---

## §cp-calculation — Command Points Calculation
> @source: 300DPI Z.1614-1629
> @errata: none

When an army corps is activated, the player rolls **1D6** and adds the command value of the corps' commander (0, +1, +2, or +3 if a strategist). This total is **divided by two and rounded up**. The result is the number of command points (CP) a commander has to give orders to units under his command.

```
CP = ceil((1D6 + commanderValue) / 2)
```

**Free CP:** Each commander also gets **one free command point each game-turn**, which allows him either to rally a unit (see §free-cp) or to move.

> @example: C-in-C Hannibal (Strategist, +3). Rolls 1D6 = 4. Total = 7. CP = ceil(7/2) = 4, plus a free command point.

---

## §order-costs — Order CP Costs
> @source: 300DPI Z.1632-1647
> @errata: none

Each CP allows **one move order** to be given to a unit or a group of units. A commander can only give orders to units under his command (i.e. those which belong to his army corps).

| Order | CP Cost |
|---|---|
| Spontaneous Charge (see p 44) | 0 CP |
| Uncontrolled Charge (see p 45) | 0 CP |
| Charge or move a unit **within command range** | 1 CP |
| Rally a unit: enemy **less than 4 UD** away | 1 CP |
| Rally a unit: unit is **in melee or in melee support** | 2 CP |
| Prevent an Uncontrolled Charge (see p 45) | 3 CP |
| **Out of command range** surcharge | +1 CP |
| **Difficult manoeuvre** surcharge (see p 34) | +1 CP |
| Commander **engaged in combat** surcharge (except rally for attached/included unit) | +1 CP |

Surcharges are cumulative. Example: a unit out of command range performing a difficult manoeuvre costs 1 CP (base) + 1 CP (out of range) + 1 CP (difficult) = **3 CP**.

---

## §max-orders — Max Orders per Unit
> @source: 300DPI Z.1632-1636
> @errata: none

A commander can issue up to **three move orders per game-turn** to the same unit or group of units.

---

## §command-range — Command Range Values
> @source: 300DPI Z.1649-1656
> @errata: none

Units or a group must be in command range from their commander to receive orders without the out-of-range surcharge.

| Commander Quality | Command Range |
|---|---|
| Ordinary | 4 UD |
| Competent | 6 UD |
| Brilliant | 8 UD |
| Strategist | 8 UD |

---

## §range-measurement — Range Measurement Rules
> @source: 300DPI Z.1658-1661
> @errata: none

- Command range is measured by a **straight line** between the **nearest points** on the commander's base and that of the selected unit or group.
- If the commander is **attached** to a unit, he is considered to be **just behind** the unit for the purpose of measuring command range.
- Command range is **not affected** by enemy units or terrain, even impassable terrain.
- Command range is evaluated at the **moment the order is given**. A commander can give an order, move to get in range, and give another order.
- In the case of a dispute due to basing, consider that the commander is based on a **square base of 1 UD** when measuring command range.
- If a unit or group is **out of command range**, the commander must expend an **extra CP** to give an order to the unit.

---

## §light-troops-range — Light Troops Command Range
> @source: 300DPI Z.1664-1667
> @errata: none

Light troops are able to operate at longer range: the command range is **doubled** for light troops.

| Commander Quality | Light Troops Range |
|---|---|
| Ordinary | 8 UD |
| Competent | 12 UD |
| Brilliant / Strategist | 16 UD |

---

## §engaged-commander — Engaged Commander CP Surcharge
> @source: 300DPI Z.1673-1676
> @errata: applied (errata.command.engaged-commander)

If at the beginning of a combat phase a commander is engaged in combat, he has to expend **one extra CP** for each order given, except if he tries to rally a unit to which he is attached or in which he is included. This modifier is cumulative with the modifiers for being out of command range and difficult manoeuvres.

Example: a commander engaged in combat must spend **3 CP** to move a unit or a group that is out of command range (1 base + 1 out-of-range + 1 engaged).

> @errata: applied — Only a commander fighting with the **main unit of a melee** counts as "Engaged in combat" for CP purposes, combat bonus, and risk of elimination. A commander with a unit in **melee support is NOT** Engaged in combat.  
> @note: Original 300DPI text at Z.1673-1676 did not distinguish between main-unit and melee-support engagement. Errata V4 clarifies this distinction.

---

## §lost-commander — Corps Without a Commander
> @source: 300DPI Z.1679-1685
> @errata: none

If a corps loses its commander:

- All units of the corps are considered to be **out of command range** for the rest of the game.
- The player still **rolls a die to determine CP** each game-turn (without adding the command value of the lost commander), to represent the actions of subordinates.
- Units of the corps can always make **spontaneous charges, uncontrolled charges, or conformations** as these moves do not require orders and cost **zero CP**.

---

## §commander-without-units — Commander Without Units
> @source: 300DPI Z.1688-1691
> @errata: none

If, at the end of a rout and pursuit phase, all units of a corps have been eliminated leaving only a commander **not included** in a unit, he is removed from the table. However, he **does not count** towards army losses.

---

## §commander-movement — Movement of Commanders
> @source: 300DPI Z.1703-1711
> @errata: none

An **individually based commander** has the following movement properties:

- **Movement allowance: 5 UD.** Not slowed by terrain except cannot cross impassable terrain.
- Unlike other units, a commander can **rotate and move in any direction** (sideways or backwards).
- A commander **does not block movement** and can pass through and be passed through by friendly units without restriction in any direction.
- A commander can be **displaced** by the minimum necessary to make room for friendly or enemy units. This does not prevent the commander from moving later in the game-turn.
- If there is not enough room for the commander's base, it is temporarily replaced by a **marker** to indicate its position.
- An individually based commander does **not count as a unit** and so does not form a group in the same way as a unit.

---

## §attaching-commander — Attaching a Commander to a Unit
> @source: 300DPI Z.1713-1725
> @errata: none

An individually based commander can be moved individually or be **attached to a unit** (which can be part of a group).

- To indicate attachment, the commander is placed **behind** the unit wherever possible. If impractical, the attached unit must be **clearly defined** to avoid confusion.
- An attached commander **moves and flees** with the unit he is attached to.
- A commander can be attached to **only one unit at a time**.
- During the movement phase, a commander can be attached to an adjacent unit or move individually (up to 5 UD) to attach to another unit. He can then move with this unit if he has enough CP to give other movement orders.
- When attached, the commander stays attached **until the end of the game-turn** or **until the end of the melee** if the unit is engaged in combat.

---

## §free-cp — Free Command Point Usage
> @source: 300DPI Z.1728-1736
> @errata: none

A commander does **not require an order to move** and can always move during a player's phase by using his free command point. Every commander receives **one free CP every game-turn**. This free CP can be used **only** in the following cases:

1. To **move the commander individually**.
2. To **move, start a charge, or halt** a unit or group if the commander is **included in** or **attached to** the unit (or one of the units in the group).
3. To **rally** a unit that the commander is **included in** or **attached to**.

---

## §commander-individually-combat — Individually Based Commander in Combat
> @source: 300DPI Z.1742-1747
> @errata: none

- An individually based commander **cannot be attacked** by enemy units in melee or by shooting.
- If **contacted** by an enemy unit, the commander must immediately move up to his maximum movement allowance (**5 UD**) towards the **nearest friendly unit**.
- If the commander does not reach a friendly unit (even of another army corps) within 5 UD, the commander is **captured** and counts towards the army's losses.

---

## §commander-attached-combat — Attached Commander in Combat
> @source: 300DPI Z.1750-1756
> @errata: none

- A commander attached to a unit is **not affected by shooting** against this unit.
- A commander **can engage in combat** but only if the player chooses and declares it to the opponent. Once engaged in combat, the commander remains so until one of the units is Routed (which can take several game-turns).
- During combat, an engaged commander must spend **one more CP** for each order given, **except** to rally the unit to which he is attached.
- A commander attached to a unit in melee but **not engaged in combat** is **not at risk** of being eliminated.

---

## §engaged-commander-risk — Commander Engaged in Combat: Risk & Bonus
> @source: 300DPI Z.1759-1767
> @errata: applied (errata.command.engaged-commander)

A commander engaged in combat:

- Gives a **+1 bonus** to the attached/included unit for combat (but not for shooting or protection).
- Faces the **risk of elimination**:
  - If the unit loses cohesion for **any reason**, the opposing player rolls 1D6: on a **1** the commander is eliminated.
  - If the unit is **Routed**, the commander is eliminated on a roll of **1, 2 or 3**.
- An engaged commander is tested **only once per player's sequence** even if the unit loses more than one cohesion point. This test is made after all combats have been resolved, in the Rout and Pursuit phase.
- If the commander is **eliminated**, the unit he is included in or attached to loses **another cohesion point** and can also be Routed.
- If the unit is Routed, the commander is left alone and must **flee** to the nearest friendly unit within 5 UD or be captured (see §commander-individually-combat).

> @errata: applied — Only a commander fighting with the **main unit of a melee** receives the +1 combat bonus and faces this elimination risk. A commander with a unit in **melee support is NOT** engaged in combat and does not receive the bonus nor face elimination risk from the support position.

---

## §included-commander — Commander Included in a Unit
> @source: 300DPI Z.1770-1797
> @errata: none

It is possible to **include a commander in a unit** instead of having them based individually.

- **Cost advantage:** The main advantage is to reduce the cost of the commander and save points when budgeting. It is only possible to include a commander with troops indicated by an asterisk (\*) in each army list.
- The unit including the commander must be **easily recognisable** by using an appropriate figure, a standard bearer, or a flag.
- If a commander included in a unit is **lost**, the unit loses an **additional cohesion point** and becomes a normal unit.

**Rules for included commanders:**

- Command points are determined **as usual** and the commander **still has a free command point**.
- The commander **always moves** with his unit and can **never be detached**.
- The commander's unit can form a **group** with other units following the normal grouping rules, depending on the unit type in which he is included.
- The commander moves as the **troop type** of the unit in which he is included. Example: a commander included in a pikemen unit moves only 2 UD.
- If the unit is in melee, the commander is **automatically engaged in combat** and runs the risk of being eliminated.
- When engaged in combat, the commander must spend **one extra CP** for each order given, **except** to try to rally the unit in which he is included.
- If the unit loses cohesion in melee, the commander is eliminated on a roll of **1**.
- Commanders **cannot be eliminated as a result of shooting** unless the unit is Routed by losing its last cohesion point.
- If the unit is **Routed** (from any cause), the included commander is **automatically eliminated**.

---

## §coverage-gap-hesitant — Hesitant Corps (Gap-Accepted)
> @status: gap-accepted
> @source: 300DPI Z.1599-1603 (brief mention only)
> @user-override:
>   reason: "Detailed Hesitant Corps rules (activation, effects, recovery) are on p 80 of the rulebook, outside the assigned 300DPI range Z.1509-1797. Only the trigger rule (unreliable commander check) is in range. Full rules belong in a separate Hesitant Corps spec or are covered by sequence-of-play.md §corps-activation."
>   date: 2026-07-26

---

## §coverage-gap-rally-detail — Rally Detail (Gap-Accepted)
> @status: gap-accepted
> @source: 300DPI Z.1643 (CP costs only)
> @user-override:
>   reason: "Detailed rally target numbers (3+/4+/5+), modifiers, and per-unit restrictions are on p 55 of the rulebook, outside the assigned 300DPI range. Only the CP cost structure for rally is in range. Full rally mechanics belong in a separate Rally spec."
>   date: 2026-07-26

---

## Abgrenzung / Cross-References

| Thema | Datei |
|---|---|
| Corps-Aktivierung im Turn-Loop | sequence-of-play.md |
| Hesitant Corps (detaillierte Regeln) | (p. 80 — noch nicht als Spec extrahiert) |
| Rally (detaillierte Mechanik) | (p. 55 — noch nicht als Spec extrahiert) |
| Spontaneous / Uncontrolled Charges | charge.md |
| Difficult Manoeuvre Klassifikation | movement.md |
| ZOC-Effekt auf CP-Kosten | zoc.md |
| Commander-Elimination-Timing (Rout) | rout-and-pursuit.md |
| Initiative-Bonus (Strategist +1) | terrain-and-setup.md |
| Ambush-Platzierung (Strategist bis 3) | terrain-and-setup.md |
| Terrain-Anpassung (Strategist +1 piece) | terrain-and-setup.md |
| Army Lists / Commander-Kosten | units-and-bases.md |

---

## Solver-Anforderungen

| # | Anforderung | Typ |
|---|------------|-----|
| S1 | CP-Berechnung MUSS `ceil((1D6 + commanderValue) / 2)` verwenden. Strategist +3 (2 base + 1 extra) VOR Division. | MUSS |
| S2 | Command Range MUSS als Nearest-Point-Messung Kommandeur→Einheit implementiert werden, ohne Enemy/Terrain-Blocker. | MUSS |
| S3 | Light Troops MÜSSEN doppelte Command Range erhalten (×2). | MUSS |
| S4 | Der Solver MUSS Out-of-Command-Surcharge (+1 CP) bei Order-Start prüfen und einfrieren. | MUSS |
| S5 | Der Solver MUSS Difficult-Manoeuvre-Surcharge (+1 CP, nicht stackend) addieren. | MUSS |
| S6 | Der Solver MUSS die Max-3-Orders-pro-Einheit-pro-Turn-Regel durchsetzen. | MUSS |
| S7 | Der Solver MUSS Engaged-Commander-Surcharge (+1 CP) anwenden, ausser für Rally der attached/included Einheit. NUR Main-Unit-Commander (nicht Melee-Support-Commander) zählt als engaged (Errata). | MUSS |
| S8 | Commander-Attachment MUSS als eigener State modelliert werden (individually-based / attached / included). | MUSS |
| S9 | Eliminations-Risiko: Cohesion-Verlust → 1 auf D6; Rout → 1-3 auf D6; Included Commander bei Rout → automatisch eliminiert. | MUSS |
| S10 | Free CP MUSS auf 3 Fälle beschraenkt sein: Commander-Bewegung, Move/Charge/Halt der attached/included Einheit, Rally der attached/included Einheit. | MUSS |

---

## Test-Fälle

### CP-Berechnung

| ID | Beschreibung | Erwartetes Ergebnis |
|----|-------------|-------------------|
| T1 | Ordinary (0), D6=3 | CP = ceil(3/2) = 2 |
| T2 | Competent (+1), D6=4 | CP = ceil(5/2) = 3 |
| T3 | Strategist (+3), D6=2 | CP = ceil(5/2) = 3 |
| T4 | Brilliant (+2), D6=6 | CP = ceil(8/2) = 4 |
| T5 | Competent (+1), D6=1 | CP = ceil(2/2) = 1 |
| T6 | Strategist (+3), D6=1 | CP = ceil(4/2) = 2 |
| T7 | Ordinary (0), D6=1 | CP = ceil(1/2) = 1 |

### Command Range

| ID | Beschreibung | Erwartetes Ergebnis |
|----|-------------|-------------------|
| T8 | Ordinary, Einheit 3.5 UD entfernt | In Command |
| T9 | Ordinary, Einheit 4.5 UD entfernt | Out of Command (+1 CP) |
| T10 | Light Troops, Ordinary (Range ×2=8), 7 UD | In Command |
| T11 | Brilliant, Einheit 8.0 UD entfernt | In Command (exakt 8 UD) |

### Order-Kosten

| ID | Beschreibung | Erwartetes Ergebnis |
|----|-------------|-------------------|
| T12 | Normal Move, In Command | 1 CP |
| T13 | Normal Move, Out of Command | 2 CP |
| T14 | Difficult Manoeuvre, In Command | 2 CP |
| T15 | Difficult Manoeuvre, Out of Command | 3 CP |
| T16 | Spontaneous Charge | 0 CP |
| T17 | Engaged Commander, Normal Move, In Command | 2 CP (1 + 1 engaged) |
| T18 | Engaged Commander, Normal Move, Out of Command | 3 CP (1 + 1 out + 1 engaged) |
| T19 | Engaged Commander rallying attached unit | 1 CP (engaged surcharge waived) |

### Free CP

| ID | Beschreibung | Erwartetes Ergebnis |
|----|-------------|-------------------|
| T20 | Commander moves individually | 0 CP (uses free CP) |
| T21 | Commander uses free CP to rally attached unit | 0 CP (uses free CP) |
| T22 | Commander uses free CP to charge with attached unit | 0 CP (uses free CP) |

### Commander in Combat

| ID | Beschreibung | Erwartetes Ergebnis |
|----|-------------|-------------------|
| T23 | Attached unit loses cohesion, D6=1 | Commander eliminated |
| T24 | Attached unit loses cohesion, D6=4 | Commander survives |
| T25 | Attached unit Routed, D6=2 | Commander eliminated (1-3) |
| T26 | Attached unit Routed, D6=5 | Commander flees to nearest friendly (5 UD) |
| T27 | Included unit Routed | Commander automatically eliminated |
| T28 | Commander in melee support (not main unit) | NOT engaged; no +1 bonus; no CP surcharge; no elimination risk (Errata) |
| T29 | Indiv. commander contacted by enemy, friendly within 3 UD | Commander escapes to friendly unit |
| T30 | Indiv. commander contacted by enemy, no friendly within 5 UD | Commander captured → counts to army losses |

### Lost Commander

| ID | Beschreibung | Erwartetes Ergebnis |
|----|-------------|-------------------|
| T31 | Corps loses commander | All units permanently Out of Command; still roll D6 for CP (no commander value added) |
| T32 | Commanderless corps: spontaneous charge | 0 CP (always allowed) |

### Commander Without Units

| ID | Beschreibung | Erwartetes Ergebnis |
|----|-------------|-------------------|
| T33 | All corps units eliminated, only non-included commander remains at end of Rout & Pursuit | Commander removed; does NOT count towards army losses |

---

## Offene Fragen (zurückgestellt)

- Exakte Free-CP-Nutzungsgrenzen. Die definierten drei Fälle (Move Commander, Move/Charge/Halt attached unit, Rally attached unit) sind der autoritative Arbeitsstand aus 300DPI Z.1728-1736.
- Hesitant Corps Detailregeln (p. 80): Auslöser, Effekte, Aufhebung. Als §coverage-gap-hesitant akzeptiert.
- Rally Detailregeln (p. 55): Target-Zahlen, Modifikatoren, Cohesion-Gewinn. Als §coverage-gap-rally-detail akzeptiert.

> **Status dieser Datei:** Autoritativer Implementierungsauftrag für Phase Command + CP. Die definierten CP-Formeln, Command-Range-Regeln und Order-Kosten sind bindend. Errata V4 (command.engaged-commander) ist eingearbeitet.
