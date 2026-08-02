# Evade — Spec
> @specId: evade
> @source: 300DPI Z.2810-2982
> @confidence: extracted-from-300dpi
> @errata: applied to §movement, §zoc-exit
> @cross-refs: charge.md, zoc.md, melee.md, rout-and-pursuit.md, command-and-cp.md
> @spec-version: 2.0
> @replaces: data/specs/evade.md

---

## §definition — Definition
> @source: 300DPI Z.2810-2814
> @errata: none

An evade is a movement made in reaction to an enemy charge or pursuit in order to avoid combat. A unit can evade several times during a phase if necessary. An evade move is also performed when voluntarily exiting an enemy Zone of Control (ZoC).
@cross-ref: zoc.md — Voluntary ZOC exit uses evade procedure
@cross-ref: charge.md — Evade as reaction to charge
@cross-ref: rout-and-pursuit.md — Evade as reaction to pursuit contact

---

## §may-evade — Troops that can evade
> @source: 300DPI Z.2816-2825
> @errata: none

Only the following types of troops can evade:

- **Light infantry** and **light cavalry**.
- **Cavalry with Impact and also Bow, Crossbow, ½Bow or ½Crossbow**.
- **All other cavalry** (including camelry and light chariots) **without Impact or Impetuous ability**.
- **Javelinmen (LMI)** — can shoot and evade as light infantry.

> @note: Z.2823 "Bow or 42 Crossbow" — OCR artifact; "42" reads as "½" (half-bow/half-crossbow ability).
> @note: Javelinmen-Evade steht in 300DPI p.13 Truppenbeschreibung (Z.818), nicht im Evade-Kapitel p.47. Source: "Javelinmen: These troops are lightly equipped with javelins and light spears. They have the Javelin ability, can shoot and evade as light infantry and are effective against elephants."

---

## §cannot-evade — Cases where evade is not allowed
> @source: 300DPI Z.2827-2832
> @errata: none

Evading is not allowed in the following cases:

- The unit is **engaged in melee** or in **melee support** against an enemy.
@cross-ref: melee.md — Melee and melee support definitions
- A unit providing only **simple support** can evade.
- The evade move is **blocked** (see §blocked-zoc and §blocked-obstacle).

---

## §must-evade — Troops that must evade
> @source: 300DPI Z.2834-2844
> @errata: none

Light infantry who would be contacted in open terrain by the charge of heavy troops **must** evade, unless after conformation they would:

- Be in a position to **support a friendly unit**.

If the light infantry cannot evade or if they evade and are caught and engaged in melee by troops of a type that automatically destroy them, they are **eliminated**.
@cross-ref: melee.md — LI auto-destruction rules

---

## §procedure — Evade procedure overview
> @source: 300DPI Z.2846-2850
> @errata: none

An evade move can be attempted by a unit or by all or part of a group in which at least one of the units would be contacted by the enemy's charge. The procedure consists of the following steps:

1. Reorientation (§reorientation)
2. Blocked check (§blocked-zoc, §blocked-obstacle)
3. Optional direction wheel (§direction-wheel)
4. Adjusted evade distance roll (§adjusted-distance)
5. Evade movement (§movement)

---

## §reorientation — Evading unit's orientation (Step 1)
> @source: 300DPI Z.2852-2862
> @errata: none

The evading unit is reoriented in the opposite direction to the charge indicated by the opponent:

| Charge on… | Reorientation |
|------------|---------------|
| **Front edge** | Half-turn (180°) |
| **Flank** | Quarter-turn (90°) |
| **Rear** | No change (keeps initial facing) |

- This initial reorientation is **free** and does **not** decrease the distance of the evade move.

> @note: Z.2864-2868: Image and caption ("A LH is charged by a Cv on its flank. It must make a quarter-turn.") — illustrative, "uarter-turn" cleaned from OCR.

---

## §blocked-zoc — Evade blocked by enemy ZOC (Step 2, Case 1)
> @source: 300DPI Z.2876-2880
> @errata: none

After its reorientation, the evading unit has an enemy situated at least partially **directly in front** and this enemy exerts a **zone of control** over the unit trying to evade.
@cross-ref: zoc.md — Zone of Control rules

If both conditions are met, the evade move is **cancelled**.

---

## §blocked-obstacle — Evade blocked by an obstacle (Step 2, Case 2)
> @source: 300DPI Z.2885-2894
> @errata: none

After any change in orientation, the evading unit has enemy units, friendly units that it cannot interpenetrate, or impassable terrain situated **less than one UD directly ahead** that cannot be avoided **by a slide of one UD or less**.

- Any slide to avoid an obstacle is **not free** and is deducted from the distance of the evade move.
- If the evading unit starts **within one UD** of rough or difficult terrain it **cannot slide** to avoid it, so must enter the terrain. Its movement distance is reduced accordingly.
- It is allowed to reorient the evading unit to make an **interpenetration** if possible.

> @note: Z.2888 cleaned OCR: "less 'en one UD" → "less than one UD"; "'Sy a slide" → "by a slide"; Z.2892 "Ifthe" → "If the"; Z.2893 "itis" → "it is".

---

## §direction-wheel — Evade move direction (Step 3)
> @source: 300DPI Z.2911-2915
> @errata: none

If the evade move is not blocked after initial reorientation (see §blocked-zoc and §blocked-obstacle), an evading unit can, if the player wishes, **wheel to exactly match the direction of the charge**. 

- This wheel is **not free** — it decreases the adjusted evading distance.
- This wheel can be done **only if no obstacle blocks the evade move in this new direction** (see §blocked-obstacle).

---

## §adjusted-distance — Adjusted evade distance (Step 4)
> @source: 300DPI Z.2920-2935
> @errata: none

The unit or group that evades rolls **1D6** and adjusts its movement distance accordingly:

| D6 Roll | Adjusted Evade Distance |
|---------|------------------------|
| 1–2 | Movement − 1 UD |
| 3–4 | Normal Movement |
| 5–6 | Movement + 1 UD |

- Only **one roll** to adjust evade distance is made for each group or isolated unit which evades.
- Only if the units do **not** all have the same movement allowance (such as Cavalry with Light Cavalry), are **separate adjustment rolls** made for each sub-group.

> @note: The evade adjusted distance table is inline in the 300DPI (Z.2926-2930). Table_Page_43.json contains the *charge* adjusted distance table (with "(except HI)" note), not the evade table.

---

## §movement — Evade move (Step 5)
> @source: 300DPI Z.2937-2959
> @errata: applied

An evading unit moves in a **straight line** up to its maximum adjusted evade distance.

@cross-ref: movement.md — Movement allowances per troop type

If during the evade move the unit encounters a new obstacle in its way, it must try to manoeuvre to avoid or interpenetrate it. The manoeuvre is done when it arrives within **1 UD** of the obstacle (or the minimum more than 1 UD if a wheel is required). The edge of the table is **not** considered an obstacle — the unit must exit the table (see §table-exit).

During the evade move, the following rules apply:

- **All enemy ZoCs are ignored.**
- The unit can **slide by a maximum of one UD** to avoid an obstacle, reducing its move distance by the distance of the slide.
- If an obstacle cannot be avoided by a slide, the unit can **wheel by a maximum of 90°**. This wheel must be the **minimum necessary** to avoid the obstacle and must deviate as little as possible from the initial direction of the evade move.
- As in normal movement, an evading unit can make only **one slide** together with **several wheels** (up to a maximum of **90° in total**). Any wheel or slide reduces the distance of the evade move by the relevant amount.
- During an evade move, a unit **cannot** perform a quarter-turn or a half-turn other than the initial reorientation (see §reorientation).
- The **enemy camp** cannot be contacted and must be avoided.
- Friendly units that can be interpenetrated are passed through **without cohesion loss**.
- If a Light Infantry would be contacted in open terrain by an evading enemy heavy troop, the Light Infantry must itself try to evade. If the Light Infantry is contacted by that enemy it is **Routed** and the enemy stops. If the Light Infantry is in rough or difficult terrain it does **not** evade and is an obstacle for the evading enemy.
@cross-ref: melee.md — LI Rout rules
- An evading group reaching a gap between obstacles performs a **contraction** to continue its evade move. The contracting units are placed at the rear of the group, increasing the danger of being caught.
- **Light troops** can perform an additional **free half-turn** at the end of their evade move.
- **No troops** can shoot if they have evaded (see §post-evade).

> @errata: applied — `errata.evade.movement` clarifies: An evading unit must move in a straight line up to its maximum adjusted evade distance. A group can **split up** when evading if this is necessary to avoid terrain or friendly or enemy units. A single roll is made to adjust the evade distance.
> @note: Original 300DPI Z.2957 describes contraction for groups at gaps. The errata adds group splitting as an additional option, not a replacement.

---

## §catching — Catching evading units
> @source: 300DPI Z.2962-2967
> @errata: none

- If an evading unit is **caught** by a charging enemy, it immediately loses **1 cohesion point** — unless the charging unit consists of **light troops** (no cohesion loss).
- In the subsequent combat phase, the unit fights as if attacked from its **rear**.
@cross-ref: charge.md — Catch during charge procedure
@cross-ref: melee.md — Rear attack combat rules

---

## §table-exit — Exiting the table
> @source: 300DPI Z.2969-2975
> @errata: none

- A unit that exits the table while evading is **lost** and will not return to the game. An attached or included commander in the unit is **also lost**.
- Units lost in this way count as **one point of loss** towards the demoralisation of the army. A commander counts as being eliminated.
@cross-ref: command-and-cp.md — Commander elimination rules
- Pursuers who reach the table edge **stop at that point**, even if their adjusted move would otherwise take them off table.

---

## §zoc-exit — ZOC exit during evade
> @source: 300DPI Z.2813 (reference)
> @errata: applied

The evade procedure is also used when voluntarily exiting an enemy ZoC. The following mechanics apply:

- If the **most threatening enemy** exerts a ZOC on the **flank** of the evading unit, but **not in a flank charge position**, the unit evades to its **rear**.
- If the most threatening enemy **is in a flank charge position**, the unit **cannot evade to its rear**; it must first make a **quarter turn**.

@cross-ref: zoc.md — Most threatening enemy and ZOC rules
> @errata: applied — `errata.evade.zoc-exit` adds these clarifications for ZOC exit during evade.
> @note: The 300DPI Z.2813 only states "An evade move is also performed when voluntarily exiting an enemy ZoC (see p 37)." The errata provides the specific mechanics for flank ZOC situations.

---

## §post-evade — After the evade
> @source: 300DPI Z.2959
> @errata: none

No troops can shoot if they have evaded.
@cross-ref: shooting.md — Shooting restrictions after evade

---

## Cross-Reference Summary

| Referenced Spec | § Reference | Context |
|----------------|-------------|---------|
| charge.md | (multiple) | Evade as reaction to charge; catch during charge procedure |
| zoc.md | ZOC rules, most threatening enemy, voluntary exit | ZOC blockade (§blocked-zoc), ZOC exit (§zoc-exit) |
| melee.md | LI destruction, Rout, rear attack | Must-evade consequences (§must-evade), catch combat (§catching), LI contacted (§movement) |
| rout-and-pursuit.md | Pursuit contact | Evade as reaction to pursuit (§definition) |
| command-and-cp.md | Commander elimination | Table exit commander loss (§table-exit) |
| shooting.md | Shooting restrictions | Post-evade no shooting (§post-evade) |
| movement.md | Movement allowances | Adjusted distance calculation (§adjusted-distance) |
