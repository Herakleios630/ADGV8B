# Melee Decision Matrix — Spec
> @specId: melee-decision-matrix
> @source: derived
> @confidence: draft
> @spec-version: 2.0
> @replaces: data/specs/melee-decision-matrix.md

> **Zweck:** Definiert die formale Kampf-Mathe: Stage Ledger, Lane-Level-Entscheidungen, Combat-Factor-Lookup, Modifier-Stack und Result Mapping.
> **Quelle:** 300DPI Z.XXXX-YYYY
> **Status:** ✅ verified-against-300dpi (2026-07-11)
> **Letzte Korrektur:** 2026-07-11
> **Known Gaps:** Keine

---

## §source-references — Source References

| Priorität | Quelle | Bereich |
|-----------|--------|---------|
| 1 | `melee-decision-matrix.md` | Lane-Level Decision Ownership |
| 2 | `melee.md` (P9-03TF Freeze) | Factor Rules Freeze |
| 3 | `../06-source/markdown/Rules_v2.md` § `rv2.melee-resolution-and-modifiers` | p.62-64, `scan-confirmed` |
| 4 | `errata.md` | Combat-Errata |

---

## §stage-ledger — Stage Ledger (Auflösungs-Reihenfolge)

Die Melee-Resolution MUSS in dieser **exakten Reihenfolge** ablaufen.
Spätere Cards dürfen Einträge **innerhalb** eines Stages hinzufügen, aber **niemals** die Stage-Reihenfolge ändern.

| Stage | Name | Owner | Beschreibung |
|-------|------|-------|-------------|
| **1** | **Combat Factor** | Matrix-Engine | Basis-CF aus Truppentabelle + to-0-Branch |
| **2** | **Support** | Support-Stage | Simple Support (+1) + Melee Support (CF+1) |
| **3** | **Situation** | Situation-Stage | Flank/Rear +1, First-Round-Abilities, Uncontrolled −1 |
| **4** | **Terrain** | Terrain-Stage | Terrain-Penalties, Height Advantage, Riverbank |
| **5** | **Die** | Die-Stage | Quality-Modifier, Dann Differential-Addition |
| **6** | **Final-Result** | Final-Stage | Special-Ability-Result-Modifier (z.B. 2HW Nachwirkung) |
| **7** | **Result Mapping** | Result-Stage | Differential → Cohesion Loss / Rout |

---

## §combat-factor-lookup — Combat Factor Lookup (Stage 1)

### §basis-lookup — Basis-Lookup

Combat Factor wird algorithmisch aus den **Unit-Type-Profilen** (§combat-factor-profiles) abgeleitet.
Statt einer vollständigen Matrix definiert jedes Profil eine CF-Formel, die gegen
den Defender-Type evaluiert wird.

**Lookup-Reihenfolge:**
1. **Unit-Type-Profil** des Angreifers aus §combat-factor-profiles laden
2. **CF-Formel** gegen Defender-Type + Bedingungen (Terrain, Edge, Round) evaluieren
3. **Fußnoten** prüfen (§footnotes) – Ability-Cancellation, First-Round-Boni
4. Ergebnis = Basis-CF (vor Support/Situation/Terrain Stages)

### §lane-status-model — Lane-Status-Modell

Jeder Lane-Eintrag hat einen von drei Stati:

| Status | Bedeutung |
|--------|----------|
| `approved` | Source-anchored, implementierbar |
| `source-open` | Nicht sicher schließbar, MUSS Diagnostic emittieren |
| `blocked` | Strukturell nicht verfügbar (z.B. Special Family Branch) |

### §representative-lanes — Representative Lanes (Test-Ankerpunkte)

Diese Lanes dienen als Test-Ankerpunkte für den algorithmischen CF-Lookup (§combat-factor-profiles).
Sie decken zentrale Unit-Type-Kombinationen ab, sind aber NICHT die vollständige
Berechnungsgrundlage.

| Attacker | Defender | Factor | Status |
|----------|----------|--------|--------|
| Medium Swordsmen (I4) | Heavy Spearmen (I8) | Att +1 (except Ct,HCh,Kn), Def +1 | `approved` |
| Heavy Spearmen (I8) | Medium Swordsmen (I4) | Att +2 (LMI Open), Def +1 (except Ct,HCh,Kn) | `approved` |
| Heavy Swordsmen (I6) | Heavy Spearmen (I8) | Att +2 (LMI Open), Def +1 | `approved` |
| Pikemen (I9) | Cavalry (M2a) | Att +2, Def +1 | `approved` |
| Cavalry (M2a) | Light Infantry (I1, Open) | Att +1, Def 0 (Destroyed) | `approved` |
| Light Cavalry (M1a) | Light Infantry (I1, Open) | Att +1, Def 0 (Destroyed) | `approved` |
| Elephant (M7) | Heavy Infantry (I8) | Att +2, Def +1 | `approved` |
| Heavy Spearmen (I8) | Javelinmen (I2, Open) | Att +2 (LMI Open), Def +1 (vs LI,LH,El,SCh,Javelin) | `approved` |
| Javelinmen (I2) | Heavy Spearmen (I8) | Att +1 (HI nicht in +1-Liste), Def +1 | `approved` |
| Cataphract (M4a) | Heavy Knight (M6) | Att +1, Def +2 (vs LMI,LH,Cv) | `approved` |
| Heavy Knight (M6) | Cataphract (M4a) | Att +1, Def +1 | `approved` |
| Any | Camp/Fortification/Obstacle | — | `blocked` |

### §source-open-lanes — Source-Open Lanes

> **Status nach manueller Abschrift p.22:** Keine `source-open` Lanes mehr.
> Alle Unit-Type-Profile in §combat-factor-profiles sind `approved`.
> Terrain-Conditionals (z.B. "LMI in Open Terrain") werden in Stage 4 (Terrain) evaluiert,
> nicht im CF-Lookup.

### §blocked-lanes — Blocked Lanes

| Lane | Grund |
|------|-------|
| Any vs. Camp/Fortification/Obstacle/War Wagon | Special Family Branch – nicht über generischen Lane-Lookup |

### §combat-factor-profiles — Combat Factor Profiles (pro Unit-Type)

Statt einer vollständigen Matrix wird der Combat Factor algorithmisch aus dem
Unit-Type-Profil abgeleitet. Jedes Profil definiert die generische CF-Formel,
spezifische Gegner-Modifier und zugehörige Fußnoten.

> **Lesart:** Wie ein Mensch es spielt – schaue den eigenen Unit-Type nach,
> evaluiere die Formel gegen den konkreten Gegner, prüfe Bedingungen (Terrain, Edge).
>
> **Quelle:** Manuelle Abschrift p.22 (Regelbuch). Alle Werte sind `approved`.

#### §infantry-profiles — Infantry Profiles

| # | Unit-Type | Cat | Coh | Prot | CF-Formel | Footnotes |
|---|-----------|-----|-----|------|-----------|-----------|
| I1 | Light Infantry | LI | 1 | 2 | **0 vs all.** Destroyed in Open: LMI, MI, HI, Cv, Ct, HCh, Kn | — |
| I2 | Javelinmen | LMI | 1 | 3 | **+1 vs LI, LH, El, SCh, Javelin** | `Impact` |
| I3a | Bowmen | LMI | 0 | 3 | **+1 vs LI, LH**; +1 Bonus 1st Round vs Mounted (Front Charge) | @ |
| I3b | Crossbowmen | LMI | 0 | 3 | **+1 vs LI, LH**; +1 Bonus 1st Round vs Mounted (Front Charge) | @ |
| I3c | Handgunner | LMI | 0 | 3 | **+1 vs LI, LH**; +1 Bonus 1st Round vs Mounted (Front Charge) | @ |
| I4 | Medium Swordsmen | MI | 1 | 3 | **+1 vs all except Ct, HCh, Kn** | \*\* |
| I5 | Medium Spearmen | MI | 1 | 3 | **+1 vs all except Ct, HCh, Kn** | \* @ |
| I6 | Heavy Swordsmen | HI | 1 | 4 | **+2 vs LMI (Open) / LH**; sonst **+1 vs all** | \*\* |
| I7 | Foot Knights | HI | [3] | 4 | **+2 vs LMI (Open) / LH**; sonst **+1 vs all**; `Heavy Armour`, `2HW` | \*\* |
| I8 | Heavy Spearmen | HI | 1 | 4 | **+2 vs LMI (Open) / LH**; sonst **+1 vs all** | \* @ |
| I9 | Pikemen | HI | 1 | 4 | **+2 vs all** | \* @ |
| I10 | Levies | HI | 1 | 3 | **+1 vs LI, LMI, LH** | — |
| I11 | War Wagons | WWg | 2 | 4 | **+2 vs Mounted (außer El)**; **+1 vs LI**; Bonus +1 vs all if Battle-Ready (außer Mediocre) | # |
| I12 | Artillery | Art | 1 | 2 | +1 vs El, WWg (Shooting); +1 für Gegner außer LI, LH | Shooting-Only |

#### §mounted-profiles — Mounted Profiles

| # | Unit-Type | Cat | Coh | Prot | CF-Formel | Footnotes |
|---|-----------|-----|-----|------|-----------|-----------|
| M1a | Light Cavalry | LH | 1 | 2 | **+1 vs LI (Open)** | — |
| M1b | Light Camelry | LH | 1 | 2 | **+1 vs LI (Open)** | (1) |
| M2a | Medium Cavalry | Cv | 0 | 3 | **+1 vs Mounted, LI, LMI, MI, Levies**; +1 vs HI (Flank/Rear); +1 Bonus 1st Round vs LMI & Medium Spearmen (Front), außer wenn bereits `Impact` oder terrain-penalised | — |
| M2b | Light Chariot | Cv | 0 | 3 | wie M2a | — |
| M2c | Medium Camelry | Cv | 0 | 3 | wie M2a | (1) |
| M2d | Heavy Cavalry | Cv | [1] | 3 | wie M2a | — |
| M3 | Heavy Chariot | HCh | [1] | 3 | **+2 vs LMI, LH**; 0 vs WWg; **+1 vs others**; No `Impact` vs Kn-Front | Armour |
| M4a | Cataphract | Ct | [2] | 3 | **+2 vs LMI, LH**; 0 vs WWg; **+1 vs others**; No `Impact` vs Kn-Front | Heavy Armour |
| M4b | Cataphract Camelry | Ct | [2] | 3 | wie M4a | Heavy Armour, (1) |
| M5 | Medium Knight | Kn | [1] | 3 | **+2 vs LMI, LH, Cv**; 0 vs WWg; **+1 vs others** | Armour |
| M6 | Heavy Knight | Kn | [2] | 3 | **+2 vs LMI, LH, Cv**; 0 vs WWg; **+1 vs others** | Heavy Armour |
| M7 | Elephant | El | 0 | 3 | **+2 vs Mounted**; **+1 vs Foot**; `Impact` (außer vs LI, LH, Javelinmen) | (1) |
| M8 | Scythed Chariot | SCh | 0 | 1 | **0 vs all.** Enemy CF=0 in 1st Round (außer LI, LH, LMI, WWg, El). Cancels enemy Support in 1st Round. Cancels `Impact` of Mounted (außer El) bei Front-Charge-Empfang; `Furious Charge` bleibt. | — |

#### §special-units — Special Units

| # | Unit-Type | Cat | Coh | Prot | CF-Formel | Footnotes |
|---|-----------|-----|-----|------|-----------|-----------|
| S1 | Camp | — | — | — | [blocked – siehe §blocked-lanes] | Special Family Branch |
| S2 | Fortification | — | — | — | [blocked – siehe §blocked-lanes] | Special Family Branch |
| S3 | Obstacle | — | — | — | [blocked – siehe §blocked-lanes] | Special Family Branch |

### §footnotes — Footnotes (p.22)

| Symbol | Bedeutung |
|--------|-----------|
| \* | Cancels `Impact` of mounted (except elephants) if receiving the charge on the front. `Furious Charge` is still applicable. |
| \*\* | Cancels `Impact` of Impetuous Swordsmen if receiving the charge on the front. `Furious Charge` is still applicable. |
| @ | +1 in 1st round vs mounted (except elephants) if the unit received charge on the front. |
| # | Cancels `Impact`, `Javelin` and `Furious Charge`, except if attacked by elephants. |
| (1) | Panic on mounted units with horses if camels, or with horses and camels if elephants. |
| [x] | The protection value already takes into account the `Armour` or `Heavy Armour` abilities for these troops. |
| WWg-Blades | WWg with blades have +2 vs elephants and cancel their `Impact` and `Furious Charge`. |

> **Source Status:** Alle Profile sind jetzt `approved` (manuelle Abschrift p.22, User-verified).
> Keine `source-open` Profile mehr in §combat-factor-profiles.

---

### §ability-reference — Ability Reference (p.17–21)

Jede Ability hat einen definierten **Eingriffspunkt** in der Stage-Pipeline.
Die Referenz-Tabelle ordnet jede Ability der Stage zu, in der sie wirkt.

> **Quelle:** Manuelle Abschrift p.17–21 (Special Abilities). Alle Werte sind `approved`.
> **Abgrenzung:** Shooting-only Fähigkeiten (Bow, Crossbow, Atlatl, Light Artillery)
> sind NICHT hier dokumentiert, sondern in der Shooting-Spec.

#### §ability-stage-mapping — Ability → Stage Mapping

| Ability | Stage(s) | Wirkung | Bedingung |
|---------|----------|---------|-----------|
| **Impact** | Stage 3 (Situation) | +1 Combat Factor | Erste Runde, Front-Edge Charge oder Empfang. NICHT: vs Elephants; Foot vs Mounted (wenn Foot charged); Mounted in Rough/Difficult Terrain. |
| **Javelin** | Stage 3 (Situation) | +1 Combat Factor (nur LI/LH/LMI) | Erste Runde, Front-Edge Charge oder Empfang. NICHT: Gegner hat Impact auf Front-Edge; vs Wwg. GILT: vs SCh, El (diese verlieren Impact vs LI/LH/Javelinmen). |
| **Furious Charge** | Stage 6 (Final-Result) | −1 Cohesion auf Gegner | Erste Runde, Einheit gewinnt Melee, Front-Edge Charge oder Empfang. |
| **Polearm** | Stage 3 + Stage 6 | +1 CF erste Runde vs Mounted (Front-Empfang); +1 Die-Roll bei Sieg vs Mounted (Front) | Nur vs Mounted (außer El), nur Front-Edge. |
| **2HW** | Stage 6 (Final-Result) | +1 Die-Roll bei Sieg (Front); gewinnt Unentschieden vs Spearmen/Pikemen | Nur Front-Edge. |
| **Armour** | Stage 6 (Final-Result) | +1 Die-Roll bei Niederlage | NICHT: Erste Runde wenn Gegner Furious Charge; Gegner ist Elephant; beide gleiche Armour-Klasse. |
| **Heavy Armour** | Stage 6 (Final-Result) | +1 Die-Roll bei Niederlage (schwerer als Gegner) | Wie Armour. Stackt: Heavy > Armour > None. |
| **Missile Support** | Stage 6 (Final-Result) | +1 Die-Roll bei Niederlage; cancelt Furious Charge von Mounted (nicht Foot) | Erste Runde, Front-Empfang. Kumulativ mit Armour/Heavy Armour. |
| **Panic** | Stage 3 (Situation) | −1 Combat Factor | Einheit in Kontakt mit Camel/Elephant (auch Corner). NICHT kumulativ, NICHT SCh. Panicked Units behalten Abilities und können Support geben. |
| **Impetuous** | Compound | Verleiht Impact + Furious Charge in erster Runde | Impact von Impetuous Foot wird gecancelt wenn Charge auf Non-Impetuous Medium/Heavy Swordsmen (Front). Furious Charge bleibt. Impetuous = auch Unmanoeuvrable. |
| **Stakes** | Stage 3 + Stage 6 | Cancelt Impact + Furious Charge aller Mounted (inkl. El); −2 Combat Factor für Mounted (außer El) | Nur vs Mounted. Kein Effekt auf Foot. Kein Schutz gegen Shooting. Platzierung: 1 CP, kein Move. |
| **Incendiary** | Stage 3 + Shooting | +1 Shooting & Combat vs El, Wwg; Protection=0 für alle Ziele außer LI | Shooting Range 1 UD. |
| **Pavise** | Schutz (nicht Melee) | +1 Protection vs Missiles (nicht Artillery/Handgun) | Stackt NICHT mit Terrain Cover oder Fortifications. |
| **Expendables** | Army-Level | Zählen nicht für Army Cohesion; nicht rallierbar | Scythed Chariots, bestimmte Levy-Einheiten. |
| **Mixed Units** | Unit-Definition | Bewegt wie langsamster Typ; schießt wie Bowmen; kämpft wie Close-Combat-Typ aber eine Quality-Stufe niedriger | Quality beim Schießen/Beschossenwerden bleibt original. |

#### §cancellation-matrix — Cancellation Matrix

Folgende Cancellations sind NICHT in der Stage-Tabelle abgebildet, sondern müssen
VOR der jeweiligen Stage geprüft werden:

| Cancelled Ability | Auslöser | Gültigkeitsbereich |
|-------------------|----------|-------------------|
| Armour / Heavy Armour | Gegner hat Furious Charge (erste Runde) | Diese Runde |
| Armour / Heavy Armour | Gegner ist Elephant | Permanent |
| Armour / Heavy Armour | Beide gleiche Armour-Klasse | Permanent |
| Impact (Foot) | Foot charged Mounted mit Impact | Diese Runde |
| Impact (Foot) | Chargiert Mounted | Diese Runde |
| Impact (Mounted) | Medium/Heavy Spearmen oder Pikemen empfangen Charge (Front) | Diese Runde |
| Impact (Mounted) | Rough oder Difficult Terrain | Solange im Terrain |
| Impact (Foot, Impetuous) | Non-Impetuous Medium/Heavy Swordsmen (Front) | Diese Runde |
| Impact (Alle) | Elephant | Permanent |
| Javelin | Gegner hat Impact auf Front-Edge | Diese Runde |
| Javelin | vs Wwg | Permanent |
| Furious Charge | vs Wwg (außer El vs Wwg ohne Blades) | Permanent |
| Furious Charge | Gegner hinter Fortification/Obstacle | Permanent |
| Furious Charge (Mounted) | Gegner hat Stakes | Permanent |
| Furious Charge (Mounted) | Gegner hat Missile Support (Front-Empfang) | Diese Runde |
| Furious Charge | Auf Flank/Rear attackiert | Diese Runde |
| Furious Charge | In penalisierendem Terrain | Diese Runde |

#### §execution-order — Execution Order (innerhalb Stages)

Bei mehreren Abilities in derselben Stage gilt die p.17 definierte Reihenfolge:

1. **Quality** (Stage 5)
2. **Combat Factors und Boni** (Impact, Javelin, Polearm-Stage3, Panic) → Stage 3
3. **2HW oder Polearm für Gewinner** (bei Unentschieden: 2HW vs Spear/Pike) → Stage 6
4. **Armour/Heavy Armour für Verlierer** → Stage 6
5. **Missile Support für Verlierer** → Stage 6

> **Furious Charge** greift NACH der normalen Die-Roll-Auflösung als zusätzlicher Cohesion-Verlust.
> Die Regel platziert es nicht explizit in der p.17-Sequenz, aber sachlogisch nach Schritt 5.

---

## §flank-rear-branch — Flank/Rear Branch (Stage 1)

### §to-zero-branch — To-Zero-Branch

**Auslöser:**
- Angreifer ist **Nicht-Light**
- Angreifer ist **vollständig auf Flank/Rear conformed**

**Effekt:** Defender **Combat Factor = 0**.

Wenn Preconditions nicht erfüllt → Kein To-Zero, normale CF-Berechnung.

### §ability-cancellation — Ability-Cancellation (unabhängig von To-Zero)

Folgende Abilities werden **immer** annulliert wenn auf Flank/Rear attackiert (auch ohne vollständige Conformation):
- `2HW`
- `Impact`
- `Javelin`
- `Polearm`
- `Furious Charge`
- `Missile Support`

**Nicht annulliert:**
- `Armour` / `Heavy Armour`
- `Panic` (Camel/Elephant)

---

## §support-stage — Support-Stage (Stage 2)

| Support-Typ | Wert | Berechnung |
|-------------|------|-----------|
| Simple Support | +1 | Pro Supporter (max +1 pro Flanke) |
| Melee Support | CF + 1 | Supporter-CF aus Tabelle, +1, IGNORIERT Abilities/Disorder/Commander |

---

## §situation-stage — Situation-Stage (Stage 3)

| Modifier | Wert | Bedingung |
|----------|------|-----------|
| Flank/Rear Position | +1 | Main Unit auf Enemy-Flank/Rear (auch Incomplete) |
| Impact | +1 | First Round + Front-Edge Charge/Empfang (siehe §ability-stage-mapping für Bedingungen) |
| Javelin | +1 | First Round + Front-Edge Charge/Empfang, nur LI/LH/LMI (siehe §ability-stage-mapping) |
| Uncontrolled Charge | −1 | Erste Runde (stackt mit Disorder) |
| Disorder | −1 | Main Unit ist Disordered |

---

## §terrain-stage — Terrain-Stage (Stage 4)

| Modifier | Wert | Bedingung |
|----------|------|-----------|
| Penalizing Terrain | −1 | Einheit teilweise in penalisierendem Terrain |
| Height Advantage | +1 | Höhere Position (vollständig auf Hügel, Crest hinter Front-Edge) |
| Riverbank Defense | +1 | Verteidiger am Ufer, Angreifer teilweise im Fluss |

**Mounted in Penalizing Terrain – Zusatzeffekte:**
- Verlieren `Impact`
- Verlieren `Furious Charge`
- Kein Auto-Destroy von LI

**Terrain-Spezialfälle:**
- Camels in Brush → Open
- Camels in Sand Dunes → Rough (Move), aber nicht penalisiert (Combat)
- Elephants in Fields/Brush → Open

---

## §die-stage — Die-Stage (Stage 5)

### §quality-modifier — Quality-Modifier

| Quality | Modifier |
|---------|----------|
| Elite | +1 wenn D6 ≤ 3 |
| Ordinary | 0 |
| Mediocre | −1 wenn D6 ≥ 4 |

### §differential-addition — Differential-Addition

```
attackerDie = D6 + qualityModifier(attackerD6)
defenderDie = D6 + qualityModifier(defenderD6)

differential = attackerTotalCombatValue - defenderTotalCombatValue

if differential > 0:
    attackerDie += differential
else if differential < 0:
    defenderDie += abs(differential)
```

---

## §final-result-stage — Final-Result-Stage (Stage 6)

Special Abilities, die das **Endergebnis** modifizieren, werden hier angewendet.

> **Achtung:** Dies ist NICHT der gleiche Ort wie Situation-Modifier (Stage 3).
> Stage 3 modifiziert den Combat Factor VOR dem Die-Roll und Differential.
> Stage 6 modifiziert das Ergebnis NACH Differential-Addition.

---

## §result-mapping — Result Mapping (Stage 7)

### §loss-table — Loss-Tabelle

```
finalDiff = abs(attackerFinalResult - defenderFinalResult)

if finalDiff == 0:    kein Cohesion Loss
if finalDiff 1-2:    -1 Cohesion
if finalDiff 3-4:    -2 Cohesion
if finalDiff 5-6:    -3 Cohesion
if finalDiff >= 7:   Automatic Rout
```

### §li-auto-destruction — LI Auto-Destruction (überschreibt normale Resolution)

**Bedingungen (ALLE müssen erfüllt sein):**
1. LI ist **Main Unit**
2. LI ist in **Open Terrain**
3. Gegner ist: Heavy Troops, War Wagons, Cavalry, Cataphracts, Heavy Chariots, Knights

**Effekt:** LI wird **automatisch geroutet** (keine normale Resolution).

**Ausnahme (kein Auto-Destroy):**
- LI vollständig in Rough/Difficult Terrain
- LI hinter Fortification (nicht Obstacle)

---

## §multiple-attack-event — Multiple Attack Event (Stage 0 – VOR Stage 1)

### §trigger — Trigger

- Einheit in Melee/Melee Support wird **neu auf Flank/Rear attackiert**
- Angreifer: **Nicht-Light**, **vollständig conformed**, **nicht Artillery/War Wagon**

### §effect — Effekt

- **Sofort −1 Cohesion** (vor normaler Melee-Resolution)
- Max 1× pro Player Sequence pro Einheit
- Wenn letzter Cohesion-Punkt → **sofort Rout**, keine normale Resolution

---

## §solver-requirements — Solver-Anforderungen

| # | Anforderung | Typ |
|---|------------|-----|
| S1 | Jeder CF-Lookup MUSS das Unit-Type-Profil (§combat-factor-profiles) gegen den Defender-Type evaluieren und `value`, `sourceStatus`, `explanation` zurückgeben. | MUSS |
| S2 | `source-open` Lanes MÜSSEN Diagnostic emittieren und dürfen nicht stillschweigend schließen. | MUSS |
| S3 | Die Stage-Reihenfolge (1–7) DARF NIEMALS verändert werden. | MUSS |
| S4 | Multiple-Attack-Event MUSS VOR Stage 1 als separates Cohesion-Event verarbeitet werden (nicht als Factor-Modifier). | MUSS |
| S5 | Flank/Rear To-Zero MUSS Preconditions (Nicht-Light + Vollständige Conformation) validieren. | MUSS |
| S6 | Ability-Cancellation bei Flank/Rear MUSS unabhängig von To-Zero erfolgen. | MUSS |
| S7 | LI-Auto-Destruction MUSS Terrain- und Fortification-Ausnahmen korrekt prüfen. | MUSS |

---

## §test-cases — Test-Fälle

### §pipeline — Pipeline

| ID | Beschreibung | Erwartetes Ergebnis |
|----|-------------|-------------------|
| T1 | Beide CF=3, kein Support, kein Terrain, beide Ordinary, beide D6=4 | Diff=0, kein Loss |
| T2 | Att CF=5, Def CF=2, Att Simple Support +1, Def Ordinary D6=4 | Att Diff=4, Def Roll 4, Att Roll 4+4=8, Diff=4 → −2 Cohesion |
| T3 | Att CF=8, Def CF=1 | Diff=7 → Automatic Rout |

### §flank-rear — Flank/Rear

| ID | Beschreibung | Erwartetes Ergebnis |
|----|-------------|-------------------|
| T4 | Heavy Cavalry voll conformed auf Flank | Defender CF=0 |
| T5 | LI auf Flank (nicht voll conformed) | Defender behält CF, Abilities cancelled |

### §li-auto-destroy — LI Auto-Destroy

| ID | Beschreibung | Erwartetes Ergebnis |
|----|-------------|-------------------|
| T6 | LI Main Unit, Open Terrain, vs. Heavy Cavalry | Auto Rout |
| T7 | LI Main Unit, Rough Terrain, vs. Heavy Cavalry | Normale Resolution |
| T8 | LI Main Unit, hinter Fortification, vs. Heavy Cavalry | Normale Resolution |

---

## §boundary — Abgrenzung

| Thema | Datei |
|-------|-------|
| Melee-Rollen (Main/Support) | `melee.md` §role-classification |
| Resolution-Pipeline (Stage-Liste) | `melee.md` §resolution-pipeline |
| Camp Assault | `melee.md` §camp-assault |
| War Wagon Combat | `melee.md` §war-wagons |
| Truppentabelle p.22 | Externe Datenquelle |

---

> **Status dieser Datei:** Autoritativer Implementierungsauftrag. Die definierte Stage-Reihenfolge, Lane-Status-Modell und Solver-Anforderungen sind bindend für Phase 10 (Melee).
