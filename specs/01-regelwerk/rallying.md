# Rallying — Spec
> @specId: rallying
> @source: 300DPI Z.3226-3275
> @confidence: extracted-from-300dpi
> @errata: none
> @cross-refs: unit-status.md §disordered, command-and-cp.md §order-costs, command-and-cp.md §free-cp, command-and-cp.md §engaged-commander, command-and-cp.md §lost-commander, sequence-of-play.md §game-turn, interpenetration.md
> @spec-version: 1.0
> @replaces: none

---

## §overview — Overview
> @source: 300DPI Z.3231-3234, Z.3240
> @errata: none

Rallying is an action performed during the **movement phase** of a player's sequence. Units that are **Disordered** can attempt to regain one cohesion point by rallying.

> @cross-ref: sequence-of-play.md §game-turn — Rally occurs in the Movement phase (Phase 1 of a player sequence).
> @cross-ref: unit-status.md §disordered — Only Disordered units may rally; Good Order units have nothing to regain, and Routed units cannot rally.

A unit that attempts to rally **cannot voluntarily move or conform** during that movement phase, but it **can still shoot or fight in melee**.

---

## §procedure — Rally Procedure
> @source: 300DPI Z.3237-3240
> @errata: none

1. The player declares which Disordered unit will attempt to rally.
2. CP costs are paid (see §cp-costs).
3. A rally test is made (see §rally-test).
4. On success, the unit regains **one cohesion point**. On failure, cohesion remains unchanged.
5. Each unit may attempt to rally **only once per game-turn**.

The quality of the unit does **not** affect the rally test die roll.

---

## §rally-test — Rally Test
> @source: 300DPI Z.3243-3254
> @errata: none

A rally test is made by rolling **1D6**. The target number depends on the unit's situation relative to the enemy.

### Test Conditions

| Situation | Target Number | Base CP Cost |
|---|---|---|
| Unit is **more than 4 UD** from all enemy units | **3+** | **0 CP** |
| Unit is **4 UD or less** from at least one enemy unit, but **not** engaged in melee or melee support | **3+** | **1 CP** |
| Unit is **engaged in melee or melee support** with an enemy unit | **5+** | **2 CP** |

> @note: The 300DPI text (Z.3252) explicitly states the >4 UD case costs 0 CP and rallies on 3+. The ≤4 UD / not-in-melee case (1 CP, 3+) is derived from the CP cost table in command-and-cp.md §order-costs and the absence of a different target number in the rallying rules. The in-melee case (2 CP, 5+) is explicit in Z.3253.

### Zero-CP Rally (>4 UD)

When a unit is more than 4 UD from all enemies:
- The rally succeeds on a **3+**.
- The corps commander spends **no CPs** for this attempt.
- This remains true **even if**: the commander is lost, the commander is engaged in combat, and/or the unit is out of command range.

> @cross-ref: command-and-cp.md §lost-commander — A corps without a commander still rolls for CP each game-turn; >4 UD rally costs 0 CP regardless.

### In-Melee Rally

When a unit is engaged in melee or melee support with an enemy:
- The rally succeeds on a **5+**.
- The corps commander must spend **2 CPs**.

---

## §cp-costs — CP Costs for Rallying
> @source: 300DPI Z.3252-3253, Z.3260, Z.3266
> @errata: none

The CP costs for rallying are structured as a **base cost** plus possible **surcharges**.

### Base CP Cost

| Condition | Base CP |
|---|---|
| Unit >4 UD from all enemies | 0 CP |
| Unit ≤4 UD from enemy (not in melee) | 1 CP |
| Unit in melee or melee support | 2 CP |

> @cross-ref: command-and-cp.md §order-costs — The 1 CP and 2 CP base costs are defined in the Order CP Costs table.

### Surcharges

Surcharges are **cumulative** with the base cost.

| Surcharge Condition | Additional CP |
|---|---|
| Unit is **out of command range** AND the unit is **4 UD or less** from an enemy unit | **+1 CP** |
| Commander is **engaged in combat**, unless rallying the unit the commander is **attached to or included in** | **+1 CP** |

> @note: The out-of-command-range surcharge applies only when the unit is ≤4 UD from an enemy. For units >4 UD from all enemies, the rally costs 0 CP regardless of command range (see §rally-test: Zero-CP Rally).
>
> @cross-ref: command-and-cp.md §engaged-commander — Only a commander fighting with the main unit of a melee counts as "engaged in combat" for CP surcharge purposes. A commander with a unit in melee support is NOT engaged (Errata V4).

### Free CP Rally

A commander can use his **free command point** to rally the unit he is **included in** or **attached to**. This consumes the free CP for that game-turn.

> @cross-ref: command-and-cp.md §free-cp — Free CP can be used to rally the unit the commander is included in or attached to (use case #3).

---

## §commander-bonus — Commander Rally Bonus
> @source: 300DPI Z.3261-3265
> @errata: none

### +1 Die Roll Bonus

If a commander is **attached to** or **included in** a unit attempting to rally, the unit gains a **+1 bonus** on the rally die roll.

**Restrictions:**
- A commander can only give this bonus **once per game-turn**.
- The bonus can only be given to the unit the commander is **attached to** or **included in**.

### Commander Movement Before Rally

The commander can **move and attach itself** to a unit before rallying in order to give it the +1 bonus. This movement uses the commander's normal movement allowance (5 UD for individually-based commanders).

> @cross-ref: command-and-cp.md §attaching-commander — Rules for attaching and moving commanders.

---

## §ineligible — Units Ineligible for Rally
> @source: 300DPI Z.3254
> @errata: none

The following unit types **cannot be rallied** under any circumstances:

- **Elephants** — due to their nature.
- **Expendable units** — due to their nature.

Additionally, **Routed units** can no longer be rallied (see unit-status.md §routed).

> @cross-ref: unit-status.md §routed — A Routed unit has lost all cohesion points and cannot rally.

---

## §shifted-units-restriction — Rally Restriction for Shifted Units
> @source: 300DPI Z.3240
> @errata: none
> @needs-clarification: The exact scope of this restriction is ambiguous in the 300DPI text. The text reads: "Only light troops that have been shifted as a result of interpenetration or conformation can be rallied, others cannot."

When a unit has been **physically shifted** (displaced from its position) as a result of **interpenetration** or **conformation**:

- **Light troops** that have been shifted **can** still be rallied.
- **Non-light troops** that have been shifted **cannot** be rallied (they are ineligible while shifted).

> @cross-ref: interpenetration.md — Interpenetration rules that may cause unit shifting.
> @note: This rule appears to mean that being shifted/displaced by interpenetration or conformation blocks non-light troops from rallying. Light troops are exempt from this restriction.

---

## §cross-refs-section — Cross References
> @source: derived
> @errata: none

| Referenced Spec | § | Description |
|---|---|---|
| unit-status.md | §disordered | Disorder state, cohesion points, rally eligibility |
| unit-status.md | §routed | Routed units cannot rally |
| command-and-cp.md | §order-costs | CP cost table for rally (1 CP / 2 CP) |
| command-and-cp.md | §free-cp | Free CP usage for rallying attached/included unit |
| command-and-cp.md | §engaged-commander | Engaged commander CP surcharge (waived for attached/included unit rally) |
| command-and-cp.md | §lost-commander | Corps without commander still rolls CP; >4 UD rally still 0 CP |
| command-and-cp.md | §attaching-commander | Commander attachment rules |
| sequence-of-play.md | §game-turn | Rally occurs during the Movement phase |
| interpenetration.md | — | Interpenetration can shift units, affecting rally eligibility |

---

## Solver-Anforderungen

| # | Anforderung | Typ |
|---|------------|-----|
| S1 | Der Solver MUSS Rally-Tests mit 1D6 durchführen. Unit-Qualität spielt KEINE Rolle für den Wurf. | MUSS |
| S2 | Target-Nummer: >4 UD von allen Feinden → 3+; ≤4 UD aber nicht in Melee → 3+; in Melee/Melee Support → 5+. | MUSS |
| S3 | Der Solver MUSS pro Einheit nur EINEN Rally-Versuch pro Game-Turn erlauben. | MUSS |
| S4 | CP-Kosten: >4 UD → 0 CP; ≤4 UD (nicht Melee) → 1 CP; Melee/Melee Support → 2 CP. | MUSS |
| S5 | Out-of-Command-Range Surcharge (+1 CP) MUSS nur angewendet werden, wenn die Einheit ≤4 UD von einem Feind entfernt ist. | MUSS |
| S6 | Engaged-Commander Surcharge (+1 CP) MUSS angewendet werden, AUSSER wenn die rallied Einheit diejenige ist, an die der Commander attached/included ist. | MUSS |
| S7 | Commander-Attached/Included Bonus (+1) MUSS auf den Rally-Wurf angewendet werden. Nur 1× pro Game-Turn pro Commander. | MUSS |
| S8 | Elefanten und Expendables KÖNNEN NICHT rallied werden. Routed Units KÖNNEN NICHT rallied werden. | MUSS |
| S9 | Free CP KANN für Rally der attached/included Einheit verwendet werden. | MUSS |
| S10 | Commander kann sich VOR dem Rally-Versuch zur Einheit bewegen und attachen, um den +1 Bonus zu geben. | MUSS |
| S11 | Verschoebene Non-Light-Troops (durch Interpenetration/Konformation) KÖNNEN NICHT rallied werden. Verschoebene Light Troops KÖNNEN rallied werden. | MUSS |

---

## Test-Fälle

### Rally Test Target Numbers

| ID | Beschreibung | Erwartetes Ergebnis |
|----|-------------|-------------------|
| T1 | Disordered unit, >4 UD from all enemies, D6=3 | Rally succeeds (3 ≥ 3) |
| T2 | Disordered unit, >4 UD from all enemies, D6=2 | Rally fails (2 < 3) |
| T3 | Disordered unit, ≤4 UD from enemy, not in melee, D6=3 | Rally succeeds (3 ≥ 3) |
| T4 | Disordered unit, in melee, D6=5 | Rally succeeds (5 ≥ 5) |
| T5 | Disordered unit, in melee, D6=4 | Rally fails (4 < 5) |
| T6 | Disordered unit, in melee support, D6=5 | Rally succeeds (5 ≥ 5) |
| T7 | Disordered unit, in melee, D6=6 | Rally succeeds (6 ≥ 5) |

### CP Costs

| ID | Beschreibung | Erwartetes Ergebnis |
|----|-------------|-------------------|
| T8 | Rally unit >4 UD from enemies, in command range | 0 CP |
| T9 | Rally unit >4 UD from enemies, out of command range, commander lost | 0 CP (still 0) |
| T10 | Rally unit ≤4 UD from enemy, in command range | 1 CP |
| T11 | Rally unit ≤4 UD from enemy, out of command range | 2 CP (1 base + 1 out-of-range) |
| T12 | Rally unit in melee, in command range | 2 CP |
| T13 | Rally unit in melee, out of command range, commander engaged (different unit) | 4 CP (2 base + 1 out-of-range + 1 engaged) |
| T14 | Rally unit in melee, out of command range, commander engaged but ATTACHED to rallied unit | 3 CP (2 base + 1 out-of-range; engaged surcharge WAIVED) |
| T15 | Rally attached unit using free CP | 0 CP (free CP consumed) |

### Commander Bonus

| ID | Beschreibung | Erwartetes Ergebnis |
|----|-------------|-------------------|
| T16 | Commander attached, rally ≤4 UD from enemy, D6=2 | Rally succeeds (2 + 1 bonus = 3 ≥ 3) |
| T17 | Commander attached, rally in melee, D6=4 | Rally succeeds (4 + 1 bonus = 5 ≥ 5) |
| T18 | Commander attached, rally in melee, D6=3 | Rally fails (3 + 1 bonus = 4 < 5) |
| T19 | Commander already used bonus this game-turn on Unit A, now Unit B (also attached) attempts rally | No bonus for Unit B (already used) |

### Ineligible Units

| ID | Beschreibung | Erwartetes Ergebnis |
|----|-------------|-------------------|
| T20 | Elephant unit, Disordered | Rally NOT allowed |
| T21 | Expendable unit, Disordered | Rally NOT allowed |
| T22 | Routed unit | Rally NOT allowed |
| T23 | Heavy Infantry, shifted by interpenetration, Disordered | Rally NOT allowed (non-light, shifted) |
| T24 | Light Cavalry, shifted by interpenetration, Disordered | Rally allowed (light troops exempt) |

### Rally Limitations

| ID | Beschreibung | Erwartetes Ergebnis |
|----|-------------|-------------------|
| T25 | Unit rallies successfully, then attempts second rally same game-turn | NOT allowed (once per game-turn) |
| T26 | Unit rallies successfully, regains 1 cohesion point | Cohesion increases by 1 |
| T27 | Unit rallies but fails, cohesion unchanged | Cohesion stays the same |
| T28 | Unit rallies while in melee — can still fight? | Yes, rally unit can still fight in melee |
| T29 | Unit rallies — can it voluntarily move? | No, cannot voluntarily move or conform |

---

## Offene Fragen (zurueckgestellt)

- **§shifted-units-restriction**: Die genaue Bedingung "shifted as a result of interpenetration or conformation" ist im 300DPI-Text uneindeutig formuliert. Die Regel wurde wortgetreu uebernommen, aber die Interaktion mit anderen Shift-Szenarien (z.B. shift durch Conformation einer anderen Einheit) sollte in der Praxis geklaert werden.
- **≤4 UD, nicht in Melee — Target Number**: Der 300DPI-Text gibt explizit nur 3+ fuer >4 UD und 5+ fuer Melee an. Dass ≤4 UD / nicht-Melee ebenfalls 3+ ist, wird aus dem Fehlen einer abweichenden Target-Number und der Logik des Spiels abgeleitet. Eine explizite Bestaetigung waere hilfreich.
