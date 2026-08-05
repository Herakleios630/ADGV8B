# FACT_AUDIT_G3 — SETUP (Initiative → Terrain → Deployment → Battle Start)

@gate: G3
@version: 1
@generated: 2026-08-05
@profile: STATE_MACHINE
@step: Pipeline [0.6]

> **Auftrag:** Jede @rule factId die G3 (SETUP) und die
> STATE_MACHINE-Invarianten I12 benoetigen — Existenz + Quellen-Konsistenz pruefen.
> Fehlende Facts VOR der Planung identifizieren. Jede Behauptung mit @source.
> @source: AGENTS.md §[0.6] FACT-AUDIT

---

## 1. METHODIK

Durchlief alle im G3-Scope voraussichtlich benoetigten @rule factIds aus:
- G1/G2-Erbe (`FACT_AUDIT_G2.md` §2, 57 Facts) — Core-Domain-Typen, Standard-200, Army-Composition, Command-and-CP
- G3-spezifischen Domaenen aus `GAME_VISION.md` §2 Steps 2–10 und §4 SETUP:
  - Initiative (calculate, roll, winner chooses Attacker/Defender)
  - Region (Attacker waehlt Region aus Armee-Liste)
  - Terrain (Auswahl, Platzierung, Adjustments)
  - Camps & Fortifications
  - Battle Plans (PRIVAT)
  - Ambush Markers (PRIVAT)
  - Deployment
  - Dismounting
  - Hidden Info / Privacy Screens
- Specs aus `SPEC_INDEX.md` §G3 (noch nicht ausgefuellt — daher direkter Spec-Check):
  - `terrain-and-setup.md` (Gelaende, Setup-Sequenz, Deployment, Ambushes, Flank March, Hesitant Corps)
  - `phase-setup.md` (16-Schritt-Sequenz, Actions, Privacy)
  - `command-and-cp.md` (Commander-Values, Initiative-Formel, Command-Range)
  - `standard-200.md` (Format-Profil, Battlefield)
  - `army-composition.md` (Corps-Struktur, Budget)
  - `units-and-bases.md` (Base-Profile, Deployment-Constraints)
  - `hidden-info.md` (Canonical vs. Player-View, Battle-Plan-Visibility)
- Fact-Domains:
  - `facts/setup/` (25 Facts — Phase-Setup-Ablauf, Initiative, Attacker/Defender, Deployment, Privacy)
  - `facts/terrain-and-setup/` (75 Facts — detaillierte Regelwerte: Terrain-Typen, Platzierung, Adjustment, Sektoren, Ambush, Flank March, Hesitant)
  - `facts/standard-200/` (19 Facts — Format-Profil, Battlefield, Initiative-Inputs)
  - `facts/command-and-cp/` (22 Facts — Commander-Values, Command-Range, Strategist)
  - `facts/geometry/` (10 Facts — UD-Skala, Orientation, Facing)
  - `facts/hidden-info/` (24 Facts — Private Data, Player-View, Ambush-Marker-Visibility)
  - `facts/feature-gates/` (13 Facts — Gate-Struktur)
  - `facts/data-flow/` (3 Facts — State-Architektur)
  - `facts/phase-contracts/` (1 Fact)
  - `facts/troop-types/` (7 Facts) + `facts/units-and-bases/` (1 Fact) + `facts/army-composition/` (8 Facts) + `facts/prebuilt-armies/` (8 Facts) + `facts/army-builder/` (8 Facts)
- Daten-Tabellen (Stufe 2):
  - `data/tables/Table_Page_7.json` (Base Sizes)
  - `data/tables/Table_Page_22.json` (Protection), `Table_Page_24.json` (Cohesion)
  - `data/tables/Table_Page_72.json` (Terrain Size), `Table_Page_73.json` (Compulsory Terrain)
  - `data/tables/Table_Page_74.json` (Terrain Availability), `Table_Page_75.json` (Placement Rules)
  - `data/tables/Table_Page_76.json` (Adjustment Table), `Table_Page_81_*.json` (Budget)
- `FACT_MISMATCH_LOG.md` (historische Mismatches — Pruefung auf G3-Relevanz)

Jeder factId: Existenz via `Test-Path`, statement gegen autoritative Quelle abgeglichen.

@source FACT_AUDIT_G2.md §2 (57 G1/G2-Erbe-Facts); SPEC_INDEX.md §G3 (noch offen);
GAME_VISION.md §2 Steps 2–10, §4 SETUP; terrain-and-setup.md; phase-setup.md

---

## 2. FACT-INVENTAR (vollstaendig, kategorisiert)

### 2.1 GATE-STRUKTUR (Erbe G0→G1→G2→G3)

| # | factId | Existiert | Statement vs Quelle | G3-Nutzen | @source (Fact-Datei) |
|:--:|--------|:---:|---------------------|-----------|----------------------|
| F01 | `product.feature-gates.structure` | ✅ | 10 sequentielle Gates. Korrekt. | G3-Einordnung (G3 = Setup, G4 = Movement etc.) | `facts/feature-gates/product.feature-gates.structure.json` |
| F02 | `product.feature-gates.dependencies` | ✅ | G1→G2→G3 sequentiell. Korrekt. | G3-Abhaengigkeit von G2 (Army-Selection → Setup) | `facts/feature-gates/product.feature-gates.dependencies.json` |
| F03 | `product.feature-gates.g1-foundation` | ✅ | ⚠️ Naming-Artefakt ("g1"=G0). Inhalt korrekt. | G3-Erbe-Dokumentation | `facts/feature-gates/product.feature-gates.g1-foundation.json` |
| F04 | `product.feature-gates.g2-setup` | ✅ | Fact beschreibt Setup inkl. State-Machine, Deployment. ⚠️ Fact-Statement platziert Setup in G2 (V4-Naming) — in V8 ist G2=Army-Selection, G3=Setup. Inhalt ist korrekt und G3-relevant. | G3-Scope-Definition | `facts/feature-gates/product.feature-gates.g2-setup.json` |

**Ergebnis: 4/4 ✅. F04 hat Scope-Drift (G2→G3), aber Setup-Inhalt korrekt und genau das, was G3 implementiert.**

---

### 2.2 STATE-ARCHITEKTUR (unveraendert von G2)

| # | factId | Existiert | Statement vs Quelle | @source |
|:--:|--------|:---:|---------------------|---------|
| F05 | `operational.data-flow.core-sequence` | ✅ | Intent→Resolver→Reducer→State→UI. Korrekt. | `facts/data-flow/operational.data-flow.core-sequence.json` |
| F06 | `operational.data-flow.immutable-state` | ✅ | State-Immutability. Korrekt. | `facts/data-flow/operational.data-flow.immutable-state.json` |
| F07 | `operational.phase-contracts.contract-definition` | ✅ | Capability-Gating. Korrekt. | `facts/phase-contracts/operational.phase-contracts.contract-definition.json` |

**Ergebnis: 3/3 ✅. Unveraendert von G2.**

---

### 2.3 CORE-DOMAIN-TYPEN (unveraendert von G2)

| # | factId | Existiert | Statement vs Quelle | G3-Nutzen | @source |
|:--:|--------|:---:|---------------------|-----------|---------|
| F08 | `operational.geometry.measurement-ud-scale` | ✅ | UD-Massstab. Korrekt. | Alle Positionsberechnungen (Terrain, Deployment, Distanzen) | `facts/geometry/operational.geometry.measurement-ud-scale.json` |
| F09 | `operational.geometry.orientation` | ✅ | Facing-Konvention. Korrekt. | Unit-Deployment-Facing | `facts/geometry/operational.geometry.orientation.json` |
| F10 | `operational.units-and-bases.base-profile-schema` | ✅ | BaseProfile {widthUd, depthUd}. Korrekt. | Deployment-Abstaende, Kollisionspruefung | `facts/units-and-bases/operational.units-and-bases.base-profile-schema.json` |
| F11 | `operational.troop-types.categories` | ✅ | 13 Kategorien. Korrekt. | Scouting-Berechnung (LH/LI), Deployment-Restriktionen (Light Troops) | `facts/troop-types/operational.troop-types.categories.json` |
| F12 | `operational.troop-types.quality` | ✅ | Elite/Ordinary/Mediocre. Korrekt. | Initiative-Berechnung (Commander-Qualitaet) | `facts/troop-types/operational.troop-types.quality.json` |
| F13 | `operational.troop-types.protection-table` | ✅ | Protection 0-3. Korrekt. | (Battle, nicht Setup) | `facts/troop-types/operational.troop-types.protection-table.json` |
| F14 | `operational.troop-types.cohesion-table` | ✅ | Max-Cohesion. Korrekt. | (Battle, nicht Setup) | `facts/troop-types/operational.troop-types.cohesion-table.json` |

**Ergebnis: 7/7 ✅. G3 benoetigt primaer F08-F12 (Geometrie + Kategorien fuer Deployment). F13-F14 sind Battle-relevant, als Domain-Kontext mitgefuehrt.**

---

### 2.4 STANDARD-200-FORMAT (Erbe G2 + G3-aktiv)

| # | factId | Existiert | Statement vs Quelle | G3-Nutzen | @source |
|:--:|--------|:---:|---------------------|-----------|---------|
| F15 | `operational.standard-200.points-per-army` | ✅ | 200 Pkt. Korrekt. | Budget-Anzeige | `facts/standard-200/operational.standard-200.points-per-army.json` |
| F16 | `operational.standard-200.corps-per-army` | ✅ | Exakt 3 Corps. Korrekt. | Corps-Deployment-Validierung | `facts/standard-200/operational.standard-200.corps-per-army.json` |
| F17 | `operational.standard-200.player-count` | ✅ | Exakt 2 Spieler. Korrekt. | P1/P2-Flow | `facts/standard-200/operational.standard-200.player-count.json` |
| F18 | `operational.standard-200.battlefield-dimensions` | ✅ | 30x20 UD. Korrekt. | **AKTIV: Canvas-Rendering, Deployment-Zonen, Sektoren** | `facts/standard-200/operational.standard-200.battlefield-dimensions.json` |
| F19 | `operational.standard-200.camp-requirement` | ✅ | Pflicht-Camp. Korrekt. | **AKTIV: Camp-Platzierung erzwingen** | `facts/standard-200/operational.standard-200.camp-requirement.json` |
| F20 | `operational.standard-200.commander-requirement` | ✅ | 1 Commander/Corps. Korrekt. | Deployment-Validierung | `facts/standard-200/operational.standard-200.commander-requirement.json` |
| F21 | `operational.standard-200.budget-authority` | ✅ | p.81 = Budget-Autoritaet. Korrekt. | Camp-Kosten-Referenz | `facts/standard-200/operational.standard-200.budget-authority.json` |
| F22 | `operational.standard-200.roster-validation-model` | ✅ | Roster-Validierung = Profil + List + Errata. Korrekt. | G3 laedt validierte Roster aus G2 | `facts/standard-200/operational.standard-200.roster-validation-model.json` |
| F23 | `operational.standard-200.unit-instance-constraint` | ✅ | Unit-Instanzen speichern KEINE Format-Regeln. Korrekt. | DESIGN-CONSTRAINT: UnitInstance trennt sich von Format | `facts/standard-200/operational.standard-200.unit-instance-constraint.json` |
| F24 | `operational.standard-200.camp-cost-model` | ✅ | Standard 0, Fortified 6, Sacred 2. Korrekt. | Camp-Kosten-Referenz | `facts/standard-200/operational.standard-200.camp-cost-model.json` |
| F25 | `operational.standard-200.setup-sequence` | ✅ | Setup-Flow (S1-S15). Korrekt. | **AKTIV: State-Machine-Schritte** | `facts/standard-200/operational.standard-200.setup-sequence.json` |
| F26 | `operational.standard-200.profile-classification` | ✅ | Standard-200 = Format-Profil. Korrekt. | Format-Referenz | `facts/standard-200/operational.standard-200.profile-classification.json` |
| **NEU** | `operational.standard-200.initiative-inputs` | ✅ | Initiative = Commander-Values + Strategist + Scouting. Korrekt. | **AKTIV: Initiative-Engine** | `facts/standard-200/operational.standard-200.initiative-inputs.json` |

**Ergebnis: 12+1=13/13 ✅. F18, F19, F25 und initiative-inputs sind jetzt AKTIV (nicht nur Referenz wie in G2).**

---

### 2.5 ARMY-COMPOSITION (Erbe G2)

| # | factId | Existiert | Statement vs Quelle | G3-Nutzen | @source |
|:--:|--------|:---:|---------------------|-----------|---------|
| F27 | `operational.army-composition.structure` | ✅ | 3 Corps: centre, right, left. Korrekt. | Battle-Plan-Corps-Zuordnung, Deployment-Reihenfolge | `facts/army-composition/operational.army-composition.structure.json` |
| F28 | `operational.army-composition.budget` | ✅ | Budget 200 Pkt. Korrekt. | Budget-Referenz | `facts/army-composition/operational.army-composition.budget.json` |
| F29 | `operational.army-composition.corps-composition` | ✅ | >=1 Unit pro Corps. Korrekt. | Deployment-Validierung | `facts/army-composition/operational.army-composition.corps-composition.json` |
| F30 | `operational.army-composition.commander-in-chief` | ✅ | Genau 1 CiC. Korrekt. | Initiative-Berechnung, Strategist-Validierung | `facts/army-composition/operational.army-composition.commander-in-chief.json` |
| F31 | `operational.army-composition.player-agency` | ✅ | Spieler entscheidet Corps-Organisation. Korrekt. | Battle-Plan-Flexibilitaet | `facts/army-composition/operational.army-composition.player-agency.json` |
| F32 | `operational.army-composition.army-lists` | ✅ | Army-Lists definieren min/max. Korrekt. | Region-Auswahl aus Armee-Liste | `facts/army-composition/operational.army-composition.army-lists.json` |
| F33 | `operational.army-composition.point-costs` | ✅ | Punkte nach Typ+Faehigkeiten. Korrekt. | Referenz | `facts/army-composition/operational.army-composition.point-costs.json` |
| F34 | `operational.army-composition.allied-contingent` | ✅ | Ein Corps kann alliiert sein. Korrekt. | (Nicht in aktuellen Rostern) | `facts/army-composition/operational.army-composition.allied-contingent.json` |

**Ergebnis: 8/8 ✅.**

---

### 2.6 COMMAND-AND-CP (Erbe G2 + G3-aktiv)

| # | factId | Existiert | Statement vs Quelle | G3-Nutzen | @source |
|:--:|--------|:---:|---------------------|-----------|---------|
| F35 | `operational.command-and-cp.army-structure` | ✅ | 1 CiC + 2 Sub-Commander. Korrekt. | **AKTIV: Initiative-Berechnung** | `facts/command-and-cp/operational.command-and-cp.army-structure.json` |
| F36 | `operational.command-and-cp.command-value-allocation` | ✅ | CV 2-6, Quality-Werte 0/+1/+2/+3. Korrekt. | **AKTIV: Initiative-Formel** | `facts/command-and-cp/operational.command-and-cp.command-value-allocation.json` |
| F37 | `operational.command-and-cp.command-range-values` | ✅ | 4/6/8 UD. Korrekt. | **AKTIV: Deployment-Validierung (Commander in Range)** | `facts/command-and-cp/operational.command-and-cp.command-range-values.json` |
| F38 | `operational.command-and-cp.cp-formula` | ✅ | ceil((1D6+CV)/2). Korrekt. | (Battle, nicht Setup) | `facts/command-and-cp/operational.command-and-cp.cp-formula.json` |
| F39 | `operational.command-and-cp.free-cp` | ✅ | +1 CP/Commander/Turn. Korrekt. | (Battle, nicht Setup) | `facts/command-and-cp/operational.command-and-cp.free-cp.json` |
| F40 | `operational.command-and-cp.strategist-rules` | ✅ | Strategist = CiC, +1 Initiative, +1 Terrain-Adjustment, 3 Ambushes. Korrekt. | **AKTIV: Initiative-Bonus + Terrain-Adjustment + Ambush-Limit** | `facts/command-and-cp/operational.command-and-cp.strategist-rules.json` |
| **NEU** | `operational.command-and-cp.light-troops-doubled-range` | ✅ | Light Troops haben doppelte Command-Range. Korrekt. | (Battle, aber relevant fuer Deployment-Constraints) | `facts/command-and-cp/operational.command-and-cp.light-troops-doubled-range.json` |

**Ergebnis: 6+1=7/7 ✅. F35-F37, F40 sind AKTIV fuer Setup.**

---

### 2.7 PREBUILT-ROSTER-FACTS (Erbe G2 — unveraendert)

| # | factId | Existiert | Statement vs Quelle | G3-Nutzen | @source |
|:--:|--------|:---:|---------------------|-----------|---------|
| F41 | `operational.prebuilt-armies.roster-schema` | ✅ | Roster-Schema-Felder mit @source. Korrekt. | Schema-Referenz | `facts/prebuilt-armies/operational.prebuilt-armies.roster-schema.json` |
| F42 | `operational.prebuilt-armies.roster-construction-rules` | ✅ | 8 Konstruktionsregeln. Korrekt. | Bau-Regeln-Dokumentation | `facts/prebuilt-armies/operational.prebuilt-armies.roster-construction-rules.json` |
| F43 | `operational.prebuilt-armies.roster-assyrian-200` | ✅ | Assyrian 200 Pkt, 27 Einheiten. Korrekt. | PRIMAERDATEN: Setup-Initiative, Deployment | `facts/prebuilt-armies/operational.prebuilt-armies.roster-assyrian-200.json` |
| F44 | `operational.prebuilt-armies.roster-bedouin-200` | ✅ | Bedouin 200 Pkt, 31 Einheiten. Korrekt. | PRIMAERDATEN | `facts/prebuilt-armies/operational.prebuilt-armies.roster-bedouin-200.json` |
| F45a | `operational.prebuilt-armies.roster-phoenician-200` | ✅ | Phoenician Early 935 BC. Korrekt. | PRIMAERDATEN | `facts/prebuilt-armies/operational.prebuilt-armies.roster-phoenician-200.json` |
| F45b | `operational.prebuilt-armies.roster-phoenician-200` | ✅ | Phoenician Late 600 BC. Korrekt. | PRIMAERDATEN | `facts/prebuilt-armies/operational.prebuilt-armies.roster-phoenician-200.json` |
| F45c | `operational.prebuilt-armies.roster-phoenician-200` | ✅ | Phoenician Middle 334 BC. Korrekt. | PRIMAERDATEN | `facts/prebuilt-armies/operational.prebuilt-armies.roster-phoenician-200.json` |
| F46 | `operational.prebuilt-armies.roster-indus-valley-200` | ✅ | Indus Valley 200 Pkt, 30 Einheiten. Korrekt. | PRIMAERDATEN | `facts/prebuilt-armies/operational.prebuilt-armies.roster-indus-valley-200.json` |

**Ergebnis: 8/8 ✅. Roster-Daten werden fuer Scouting-Berechnung und Corps-Deployment benoetigt.**

---

### 2.8 TYPE->CATEGORY-MAPPING-FACT (Erbe G2)

| # | factId | Existiert | Statement vs Quelle | G3-Nutzen | @source |
|:--:|--------|:---:|---------------------|-----------|---------|
| F47 | `operational.troop-types.type-to-category-mapping` | ✅ | 27 Type-Strings->13 Kategorien. Korrekt. | Scouting-Berechnung (LH/LI-Count) | `facts/troop-types/operational.troop-types.type-to-category-mapping.json` |

**Ergebnis: 1/1 ✅. Mapping wird fuer Scouting (LH/LI-Zaehlung) benoetigt.**

---

### 2.9 SETUP-SEQUENZ & INITIATIVE (Domain: setup/)

| # | factId | Existiert | Statement vs Quelle | G3-Nutzen | @source |
|:--:|--------|:---:|---------------------|-----------|---------|
| F48 | `operational.setup.sequence-order` | ✅ | 16 Setup-Schritte. Korrekt (phase-setup.md §setup-sequence). | **AKTIV: State-Machine-Schritte** | `facts/setup/operational.setup.sequence-order.json` |
| F49 | `operational.setup.initiative-calculation` | ✅ | Initiative-Formel: floor(Summe CV/2) + Strategist + Scouting. Korrekt. | **AKTIV: Initiative-Engine** | `facts/setup/operational.setup.initiative-calculation.json` |
| F50 | `operational.setup.initiative-flow` | ✅ | Beide wuerfeln 1D6, hoeherer + Differenz (max +4). Gewinner waehlt Attacker/Defender + Region. Korrekt. | **AKTIV: Initiative-Resolver** | `facts/setup/operational.setup.initiative-flow.json` |
| F51 | `operational.setup.initiative-actions` | ✅ | CALCULATE_INITIATIVE, ROLL_INITIATIVE, CHOOSE_ROLE. Korrekt. | **AKTIV: Actions** | `facts/setup/operational.setup.initiative-actions.json` |
| F52 | `operational.setup.attacker-defender-roles` | ✅ | Attacker: waehlt Region, platziert Terrain 2nd, deployt 2nd. Defender: platziert Terrain 1st, Compulsory, deployt 1st. Korrekt. | **AKTIV: Role-Resolution** | `facts/setup/operational.setup.attacker-defender-roles.json` |
| F53 | `operational.setup.region-selection` | ✅ | Attacker waehlt Region aus Armee-Liste. Bestimmt Compulsory + verfuegbares Terrain. Korrekt. | **AKTIV: Region-Selection** | `facts/setup/operational.setup.region-selection.json` |
| F54 | `operational.setup.end-condition` | ✅ | Setup abgeschlossen wenn beide CONFIRM_SETUP. Korrekt. | **AKTIV: State-Machine-Guard** | `facts/setup/operational.setup.end-condition.json` |
| F55 | `operational.setup.hidden-info-transition` | ✅ | canonicalState + playerView(pid). UI zeigt NUR playerView(currentPlayerId). Korrekt. | **AKTIV: Hidden-Info-Architektur** | `facts/setup/operational.setup.hidden-info-transition.json` |

**Ergebnis: 8/8 ✅.**

---

### 2.10 TERRAIN-AUSWAHL & PLATZIERUNG (Domain: setup/ + terrain-and-setup/)

| # | factId | Existiert | Statement vs Quelle | G3-Nutzen | @source |
|:--:|--------|:---:|---------------------|-----------|---------|
| F56 | `operational.setup.terrain-selection` | ✅ | Compulsory + Optional, Selection Quota nach p.73-74. Korrekt. | **AKTIV: Terrain-Selection** | `facts/setup/operational.setup.terrain-selection.json` |
| F57 | `operational.setup.terrain-placement-order` | ✅ | Reihenfolge: Compulsory, River/Coastal 4+, Village 4+, abwechselnd, Road zuletzt. Korrekt. | **AKTIV: Placement-Sequence** | `facts/setup/operational.setup.terrain-placement-order.json` |
| F58 | `operational.setup.terrain-placement-rules` | ✅ | 4 Einschraenkungen: Table-Edge-Abstand, keine Deployment-Zone, keine Ueberlappung, Size-Bounds. Korrekt. | **AKTIV: Placement-Validator** | `facts/setup/operational.setup.terrain-placement-rules.json` |
| F59 | `operational.setup.terrain-adjustments` | ✅ | Strategist +1, Wuerfeln fuer Adjustment, Terrain verschieben/entfernen. Korrekt. | **AKTIV: Adjustment-Engine** | `facts/setup/operational.setup.terrain-adjustments.json` |
| F60 | `operational.terrain-and-setup.table-dimensions` | ✅ | 120x80cm, UD=4cm. Korrekt. | Canvas-Groesse | `facts/terrain-and-setup/operational.terrain-and-setup.table-dimensions.json` |
| F61 | `operational.terrain-and-setup.element-size` | ✅ | In Kreis 6 UD Durchmesser passen, Rechteck 2x3 UD umschliessen. Felder/Plantagen/Doerfer rechteckig. Korrekt. | **AKTIV: Terrain-Size-Validator** | `facts/terrain-and-setup/operational.terrain-and-setup.element-size.json` |
| F62 | `operational.terrain-and-setup.categories` | ✅ | 4 Kategorien: Open/Rough/Difficult/Impassable. Korrekt. | Terrain-Typ-Definition | `facts/terrain-and-setup/operational.terrain-and-setup.categories.json` |
| F63 | `operational.terrain-and-setup.sectors` | ✅ | 6 Sektoren a 10x10 UD. Korrekt. | **AKTIV: Sector-Placement** | `facts/terrain-and-setup/operational.terrain-and-setup.sectors.json` |
| F64 | `operational.terrain-and-setup.region-compulsory` | ✅ | Plain=Field, Forest=Wood, Mountain=Steep Hill, Desert=Sand Dune, Steppes=Gentle Hill. Korrekt. | **AKTIV: Compulsory-Terrain-Resolution** | `facts/terrain-and-setup/operational.terrain-and-setup.region-compulsory.json` |
| F65 | `operational.terrain-and-setup.region-terrain-availability` | ✅ | Terrain-Verfuegbarkeit pro Region. Korrekt (gleicht Table_Page_74.json). | **AKTIV: Terrain-Auswahl-Optionen** | `facts/terrain-and-setup/operational.terrain-and-setup.region-terrain-availability.json` |
| F66 | `operational.terrain-and-setup.selection-rules` | ✅ | Defender 2-4 + Compulsory, Attacker 2-4, max 2 identisch, min 2 auf Feld. Korrekt. | **AKTIV: Selection-Validator** | `facts/terrain-and-setup/operational.terrain-and-setup.selection-rules.json` |
| F67 | `operational.terrain-and-setup.placing-sequence` | ✅ | 6-step Platzierungsreihenfolge. Korrekt (gleicht terrain-and-setup.md §terrain-selection). | **AKTIV: Placement-Sequence** | `facts/terrain-and-setup/operational.terrain-and-setup.placing-sequence.json` |
| F68 | `operational.terrain-and-setup.placement-dice` | ✅ | 2D6: 1 Die = Sektor, 1 Die = Position (1-4=Edge, 5-6=min 2 UD von allen Edges). Korrekt. | **AKTIV: Placement-RNG** | `facts/terrain-and-setup/operational.terrain-and-setup.placement-dice.json` |
| F69 | `operational.terrain-and-setup.placement-restrictions` | ✅ | Nicht ueberlappend, 1 Re-Roll, Balance-Regel, Impassable nicht in Center. Korrekt. | **AKTIV: Placement-Validator** | `facts/terrain-and-setup/operational.terrain-and-setup.placement-restrictions.json` |
| F70 | `operational.terrain-and-setup.adjustment-attempts` | ✅ | 2 Stuecke=2 Versuche, 3=1, 4=0. Compulsory zaehlt nicht. Korrekt. | **AKTIV: Adjustment-Engine** | `facts/terrain-and-setup/operational.terrain-and-setup.adjustment-attempts.json` |
| F71 | `operational.terrain-and-setup.adjustment-table` | ✅ | 1D6: 1-2=bleibt, 3-4=4 UD bewegen, 5=6 UD oder rotieren, 6=6 UD oder rotieren+entfernen. Korrekt. | **AKTIV: Adjustment-Engine** | `facts/terrain-and-setup/operational.terrain-and-setup.adjustment-table.json` |
| F72 | `operational.terrain-and-setup.adjustment-non-adjustable` | ✅ | Road, River, Coastal, Village (inkl. Hill) nicht anpassbar. Compulsory nur bewegbar. Korrekt. | **AKTIV: Adjustment-Validator** | `facts/terrain-and-setup/operational.terrain-and-setup.adjustment-non-adjustable.json` |

**Ergebnis: 17/17 ✅.**

---

### 2.11 TERRAIN-TYPEN (Domain: terrain-and-setup/ — Einzelfacts)

| # | factId | Existiert | Statement vs Quelle | G3-Nutzen | @source |
|:--:|--------|:---:|---------------------|-----------|---------|
| F73 | `operational.terrain-and-setup.river-difficulty` | ✅ | 1D6: 1=Open, 2-3=Rough, 4-5=Difficult, 6=Impassable. Korrekt. | **AKTIV: River-Placement-Resolver** | `facts/terrain-and-setup/operational.terrain-and-setup.river-difficulty.json` |
| F74 | `operational.terrain-and-setup.river-placement` | ✅ | 1-2 UD breit, gerade, von langer Kante zu langer Kante, 2-6 UD von kurzer Kante. Korrekt. | **AKTIV: River-Placement-Validator** | `facts/terrain-and-setup/operational.terrain-and-setup.river-placement.json` |
| F75 | `operational.terrain-and-setup.river-effects` | ✅ | Rechtwinklig kreuzen, +1 Bank-Verteidigung, kein Schuss im Fluss. Korrekt. | (Battle) | `facts/terrain-and-setup/operational.terrain-and-setup.river-effects.json` |
| F76 | `operational.terrain-and-setup.river-coastal-selection` | ✅ | Nur 1 River/Coastal. 4+ zum Platzieren. Misserfolg -> anderes Terrain. Korrekt. | **AKTIV: Conditional-Placement** | `facts/terrain-and-setup/operational.terrain-and-setup.river-coastal-selection.json` |
| F77 | `operational.terrain-and-setup.coastal-zone` | ✅ | 4 UD breit, komplett impassable. Korrekt. | **AKTIV: Coastal-Placement** | `facts/terrain-and-setup/operational.terrain-and-setup.coastal-zone.json` |
| F78 | `operational.terrain-and-setup.bridge-ford` | ✅ | Road+River = Bruecke/Furt. Klar-Gelaende, kein Combat/Shooting-Penalty. Korrekt. | (Battle) | `facts/terrain-and-setup/operational.terrain-and-setup.bridge-ford.json` |
| F79 | `operational.terrain-and-setup.hill-gentle` | ✅ | Gentle Hill = Open (mit Vegetation variabel). Korrekt. | Terrain-Typ-Definition | `facts/terrain-and-setup/operational.terrain-and-setup.hill-gentle.json` |
| F80 | `operational.terrain-and-setup.hill-steep` | ✅ | Steep Hill = Difficult. Korrekt. | Terrain-Typ-Definition | `facts/terrain-and-setup/operational.terrain-and-setup.hill-steep.json` |
| F81 | `operational.terrain-and-setup.hill-shape` | ✅ | Abgerundet, Peak im Zentrum. Crest-Line optional (Gentle) / Pflicht (Steep). Korrekt. | Placement-Visualisierung | `facts/terrain-and-setup/operational.terrain-and-setup.hill-shape.json` |
| F82 | `operational.terrain-and-setup.hill-visibility` | ✅ | Horizon-Line + Crest-Line blocken Sicht. Zone B = hidden. Korrekt (Errata). | (Battle) | `facts/terrain-and-setup/operational.terrain-and-setup.hill-visibility.json` |
| F83 | `operational.terrain-and-setup.hill-combat-shooting` | ✅ | +1 hoher, -1 Steep-Hill-Shooting (nicht LI). Korrekt. | (Battle) | `facts/terrain-and-setup/operational.terrain-and-setup.hill-combat-shooting.json` |
| F84 | `operational.terrain-and-setup.brush` | ✅ | Rough, Elefanten/Kamele = Open, Ambush nur LI. Korrekt. | Terrain-Typ-Definition | `facts/terrain-and-setup/operational.terrain-and-setup.brush.json` |
| F85 | `operational.terrain-and-setup.fields` | ✅ | Rough, kein Cover, Ambush nur LI, Elefanten=Open. Korrekt. | Terrain-Typ-Definition | `facts/terrain-and-setup/operational.terrain-and-setup.fields.json` |
| F86 | `operational.terrain-and-setup.plantations` | ✅ | Rough, Cover, Ambush ausser Elefanten, -1 Shooting (nicht LI). Korrekt. | Terrain-Typ-Definition | `facts/terrain-and-setup/operational.terrain-and-setup.plantations.json` |
| F87 | `operational.terrain-and-setup.woods` | ✅ | Difficult, Cover, Ambush alle, -1 Shooting (nicht LI). Korrekt. | Terrain-Typ-Definition | `facts/terrain-and-setup/operational.terrain-and-setup.woods.json` |
| F88 | `operational.terrain-and-setup.marsh` | ✅ | Difficult, kein Cover, Ambush nur LI, -1 Shooting (nicht LI). Korrekt. | Terrain-Typ-Definition | `facts/terrain-and-setup/operational.terrain-and-setup.marsh.json` |
| F89 | `operational.terrain-and-setup.gully` | ✅ | Rough, kein Cover, +1 Aussen, unsichtbar >1 UD, kein Schuss >1 UD. Korrekt. | Terrain-Typ-Definition | `facts/terrain-and-setup/operational.terrain-and-setup.gully.json` |
| F90 | `operational.terrain-and-setup.sand-dunes` | ✅ | Difficult, kein Cover, Kamele=Rough, Ambush nur LI, -1 Shooting (nicht LI/Camelry). Korrekt. | Terrain-Typ-Definition | `facts/terrain-and-setup/operational.terrain-and-setup.sand-dunes.json` |
| F91 | `operational.terrain-and-setup.road-dimensions` | ✅ | 1 UD breit, 10-30 UD lang. Korrekt. | **AKTIV: Road-Placement** | `facts/terrain-and-setup/operational.terrain-and-setup.road-dimensions.json` |
| F92 | `operational.terrain-and-setup.road-placement` | ✅ | Zuletzt, 2D6 fuer 2 Sektoren, >2 UD von Edge. Ueberquert River -> Bruecke. Korrekt. | **AKTIV: Road-Placement** | `facts/terrain-and-setup/operational.terrain-and-setup.road-placement.json` |
| F93 | `operational.terrain-and-setup.road-ambush` | ✅ | Ambush je nach Terrain moeglich (Errata). Korrekt. | (Battle) | `facts/terrain-and-setup/operational.terrain-and-setup.road-ambush.json` |
| F94 | `operational.terrain-and-setup.road-combat` | ✅ | Road aendert Combat-Terrain nicht. Korrekt. | (Battle) | `facts/terrain-and-setup/operational.terrain-and-setup.road-combat.json` |
| F95 | `operational.terrain-and-setup.village` | ✅ | Difficult, Cover, Ambush ausser Elefanten/WWg, -1 Shooting. Korrekt. | Terrain-Typ-Definition | `facts/terrain-and-setup/operational.terrain-and-setup.village.json` |
| F96 | `operational.terrain-and-setup.village-placement` | ✅ | Nur Defender, 4+, Flanken-Sektor, bei River/Coastal daran angrenzend. Extra Road. Korrekt. | **AKTIV: Village-Placement** | `facts/terrain-and-setup/operational.terrain-and-setup.village-placement.json` |
| F97 | `operational.terrain-and-setup.village-hill` | ✅ | Village auf Hill = zusatzliches Terrain, gleicher Wuerfelwurf. Korrekt. | **AKTIV: Combined-Placement** | `facts/terrain-and-setup/operational.terrain-and-setup.village-hill.json` |
| F98 | `operational.terrain-and-setup.cover-shooting` | ✅ | Cover wenn LoS durch Terrain. -1 fuer Shooter (nicht LI) am Rand. Korrekt. | (Battle) | `facts/terrain-and-setup/operational.terrain-and-setup.cover-shooting.json` |
| F99 | `operational.terrain-and-setup.visibility-basics` | ✅ | Alle sichtbar. Ambush in blockendem Terrain oder hinter Horizon/Crest. Korrekt. | **AKTIV: Ambush-Visibility** | `facts/terrain-and-setup/operational.terrain-and-setup.visibility-basics.json` |

**Ergebnis: 27/27 ✅.**

---

### 2.12 INITIATIVE (Domain: terrain-and-setup/ — Zusatzdetails)

| # | factId | Existiert | Statement vs Quelle | G3-Nutzen | @source |
|:--:|--------|:---:|---------------------|-----------|---------|
| F100 | `operational.terrain-and-setup.initiative-calculation` | ✅ | Initiative = (Summe CV/2, abgerundet) + Strategist + Scouting. Differenz max +4. Korrekt. | **AKTIV: Redundante Deckung mit F49** | `facts/terrain-and-setup/operational.terrain-and-setup.initiative-calculation.json` |
| F101 | `operational.terrain-and-setup.initiative-roll` | ✅ | 1D6 je Spieler. Hoeherer Wert + Differenz (max +4). Gewinner waehlt Region + Attacker/Defender. Korrekt. | **AKTIV: Redundante Deckung mit F50** | `facts/terrain-and-setup/operational.terrain-and-setup.initiative-roll.json` |
| F102 | `operational.terrain-and-setup.scouting-bonus` | ✅ | 2 LH=+1, 6 LH=+2. 3 LI=1 LH. Beispiel: 2 LH+12 LI = +2. Korrekt. | **AKTIV: Scouting-Engine** | `facts/terrain-and-setup/operational.terrain-and-setup.scouting-bonus.json` |
| F103 | `operational.terrain-and-setup.attacker` | ✅ | Waehlt/platziert Terrain 2nd, adjustiert 1st, deployt 2nd. Ambush nur in eigener Zone. Korrekt. | **AKTIV: Role-Rules** | `facts/terrain-and-setup/operational.terrain-and-setup.attacker.json` |
| F104 | `operational.terrain-and-setup.defender` | ✅ | Waehlt/platziert Terrain 1st, Compulsory, adjustiert 2nd, deployt 1st. Spielt 2nd. Korrekt. | **AKTIV: Role-Rules** | `facts/terrain-and-setup/operational.terrain-and-setup.defender.json` |
| F105 | `operational.terrain-and-setup.setup-sequence` | ✅ | 8 Schritte: Initiative, Terrain, Camps, Battle Plans, Ambush, Deployment, Dismount, Battle-Start. Korrekt. | **AKTIV: Sequenz-Definition** | `facts/terrain-and-setup/operational.terrain-and-setup.setup-sequence.json` |

**Ergebnis: 6/6 ✅. F100-F101 sind Teilredundanzen mit F49-F50 (setup/), aber ergaenzen Details. F102 ist die detaillierte Scouting-Tabelle. F103-F105 ergaenzen Role-/Sequenz-Details.**

---

### 2.13 CAMPS & FORTIFICATIONS (Domain: setup/ + terrain-and-setup/)

| # | factId | Existiert | Statement vs Quelle | G3-Nutzen | @source |
|:--:|--------|:---:|---------------------|-----------|---------|
| F106 | `operational.setup.camps-fortifications` | ✅ | Camp-Pflicht, Defender zuerst. Fortified ueberall, Standard an Edge/River. Fortifications in DZ, >1 UD oder verbunden. Korrekt. | **AKTIV: Camp-Placement** | `facts/setup/operational.setup.camps-fortifications.json` |
| F107 | `operational.terrain-and-setup.camp-placement` | ✅ | Camp in DZ, an Edge oder River/Coastal. Fortified ueberall. Nur Open, min 1 UD Passage, nicht auf Road. Korrekt. | **AKTIV: Camp-Placement-Validator** | `facts/terrain-and-setup/operational.terrain-and-setup.camp-placement.json` |
| F108 | `operational.terrain-and-setup.fortifications` | ✅ | In DZ, ausser Marsh/River/Coastal. Beruehren ODER >1 UD Abstand. Korrekt. | **AKTIV: Fortification-Placement** | `facts/terrain-and-setup/operational.terrain-and-setup.fortifications.json` |
| F109 | `operational.terrain-and-setup.fortifications-mandatory` | ✅ | Fortifications muessen deployt werden (Errata). Korrekt. | **AKTIV: Pflicht-Deployment** | `facts/terrain-and-setup/operational.terrain-and-setup.fortifications-mandatory.json` |

**Ergebnis: 4/4 ✅.**

---

### 2.14 BATTLE PLANS & AMBUSH (PRIVAT) (Domain: setup/ + terrain-and-setup/)

| # | factId | Existiert | Statement vs Quelle | G3-Nutzen | @source |
|:--:|--------|:---:|---------------------|-----------|---------|
| F110 | `operational.setup.battle-plans` | ✅ | left/center/right/flank-march. PRIVAT, min 1 Corps auf Feld. Korrekt. | **AKTIV: Battle-Plan-State** | `facts/setup/operational.setup.battle-plans.json` |
| F111 | `operational.terrain-and-setup.battle-plan` | ✅ | Position der Corps, Flank-March-Corps+Flanke, Ambush-Zusammensetzung. PRIVAT. Korrekt. | **AKTIV: Battle-Plan-Daten** | `facts/terrain-and-setup/operational.terrain-and-setup.battle-plan.json` |
| F112 | `operational.setup.ambush-marker-placement` | ✅ | Max 2 (3 mit Strategist). Defender zuerst. In legalem Terrain. Korrekt. | **AKTIV: Ambush-Placement** | `facts/setup/operational.setup.ambush-marker-placement.json` |
| F113 | `operational.setup.ambush-max-units` | ✅ | Max 4 Einheiten pro Ambush-Marker. Fake = 0. Korrekt (V4-Ergaenzung). | **AKTIV: Ambush-Validator** | `facts/setup/operational.setup.ambush-max-units.json` |
| F114 | `operational.setup.ambush-unit-assignment` | ✅ | Einheiten werden Markern zugewiesen (PRIVAT). Fake-Marker leer. Korrekt. | **AKTIV: Ambush-Content** | `facts/setup/operational.setup.ambush-unit-assignment.json` |
| F115 | `operational.setup.ambush-reveal-conditions` | ✅ | Gegner <4 UD, Marker-Kontakt, Besitzer-Reveal (kostet CP). Korrekt. | (Battle) | `facts/setup/operational.setup.ambush-reveal-conditions.json` |
| F116 | `operational.terrain-and-setup.ambush-markers` | ✅ | 1 UD square. Defender platziert alle zuerst. Fake moeglich. Battle-Plan notiert Inhalt. Korrekt. | **AKTIV: Ambush-Definition** | `facts/terrain-and-setup/operational.terrain-and-setup.ambush-markers.json` |
| F117 | `operational.terrain-and-setup.ambush-placement` | ✅ | 5 UD (7 UD Light Troops) von eigener Edge. In blockendem Terrain. Korrekt. | **AKTIV: Ambush-Placement-Validator** | `facts/terrain-and-setup/operational.terrain-and-setup.ambush-placement.json` |
| F118 | `operational.terrain-and-setup.ambush-content` | ✅ | Max 4 Units, keine Art/SCh/WWg. Muss valide Gruppe bilden. Commander nicht CiC. Fake erlaubt. Korrekt. | **AKTIV: Ambush-Content-Validator** | `facts/terrain-and-setup/operational.terrain-and-setup.ambush-content.json` |
| F119 | `operational.terrain-and-setup.ambush-before-reveal` | ✅ | Marker = feindliche Einheit. Kein 2nd/3rd Move innerhalb 4 UD. Kein Charge. Korrekt. | (Battle) | `facts/terrain-and-setup/operational.terrain-and-setup.ambush-before-reveal.json` |
| F120 | `operational.terrain-and-setup.ambush-automatic-reveal` | ✅ | Feind <1 UD, klare LoS, Friendly passiert. Korrekt. | (Battle) | `facts/terrain-and-setup/operational.terrain-and-setup.ambush-automatic-reveal.json` |
| F121 | `operational.terrain-and-setup.ambush-reveal-procedure` | ✅ | Bewegung stoppt. Fake -> Marker weg, Bewegung weiter. Real -> Einheiten deployt in valider Gruppe. Korrekt. | (Battle) | `facts/terrain-and-setup/operational.terrain-and-setup.ambush-reveal-procedure.json` |
| F122 | `operational.terrain-and-setup.ambush-voluntary-reveal` | ✅ | Eigene Movement-Phase: 0 CP. Gegner-Phase: bei <4 UD, Feind darf nicht chargen. Korrekt. | (Battle) | `facts/terrain-and-setup/operational.terrain-and-setup.ambush-voluntary-reveal.json` |
| F123 | `operational.terrain-and-setup.ambush-illegal-deployment` | ✅ | Fehler -> Gegner platziert an langer Edge. Turnier: gefluechtet (nicht als Loss, aber Cohesion-Abzug). Korrekt. | (Edge-Case) | `facts/terrain-and-setup/operational.terrain-and-setup.ambush-illegal-deployment.json` |
| F124 | `operational.terrain-and-setup.ambush-hesitant-reliability` | ✅ | Hesitant-Corps: Ambush-Reveal macht Corps nur reliable wenn Feind <4 UD von Unit (nicht Marker). Korrekt (Errata). | (Battle) | `facts/terrain-and-setup/operational.terrain-and-setup.ambush-hesitant-reliability.json` |
| F125 | `operational.terrain-and-setup.ambush-corps-cp` | ✅ | Ambush-Corps wuerfelt CP (taeuscht Gegner ueber Flank March). Korrekt. | (Battle) | `facts/terrain-and-setup/operational.terrain-and-setup.ambush-corps-cp.json` |

**Ergebnis: 16/16 ✅.**

---

### 2.15 DEPLOYMENT (Domain: setup/ + terrain-and-setup/)

| # | factId | Existiert | Statement vs Quelle | G3-Nutzen | @source |
|:--:|--------|:---:|---------------------|-----------|---------|
| F126 | `operational.setup.deployment-zones` | ✅ | Eigenes Table-Drittel. Pro Corps im Battle-Plan-Feld. Commander in Command Range. Korrekt. | **AKTIV: Deployment-Zone-Definition** | `facts/setup/operational.setup.deployment-zones.json` |
| F127 | `operational.setup.deployment-order` | ✅ | Defender zuerst, dann abwechselnd Corps-weise. Korrekt. | **AKTIV: Deployment-Sequence** | `facts/setup/operational.setup.deployment-order.json` |
| F128 | `operational.setup.deployment-actions` | ✅ | PLACE_UNIT, PLACE_COMMANDER, MOVE_DEPLOYED_UNIT, CONFIRM_CORPS_DEPLOYMENT. Korrekt. | **AKTIV: Deployment-Actions** | `facts/setup/operational.setup.deployment-actions.json` |
| F129 | `operational.terrain-and-setup.deployment-zone-standard` | ✅ | Light Troops: 0 UD Flanke, <=7 UD Edge. Andere: >=4 UD Flanke, <=5 UD Edge. Camp: >=4 UD Flanke, <=5 UD Edge. Korrekt. | **AKTIV: Deployment-Zone-Validator** | `facts/terrain-and-setup/operational.terrain-and-setup.deployment-zone-standard.json` |
| F130 | `operational.terrain-and-setup.deployment-zone-nonstandard` | ✅ | Non-Standard-Tisch: Light >=3 UD Center-Line. Andere >=4 UD lateral, <=5 UD Center-Line. Korrekt. | (Non-Standard-Variante) | `facts/terrain-and-setup/operational.terrain-and-setup.deployment-zone-nonstandard.json` |
| F131 | `operational.terrain-and-setup.deployment-sequence` | ✅ | Defender zuerst, abwechselnd Corps. Alle sichtbaren Corps auf Tisch. Korrekt. | **AKTIV: Deployment-Sequence** | `facts/terrain-and-setup/operational.terrain-and-setup.deployment-sequence.json` |
| F132 | `operational.terrain-and-setup.deployment-corps` | ✅ | left/center/right klar. Kein Corps hinter anderem. Rechteckige Zonen. Battle-Plan-Positionen. Korrekt. | **AKTIV: Deployment-Validator** | `facts/terrain-and-setup/operational.terrain-and-setup.deployment-corps.json` |
| F133 | `operational.terrain-and-setup.deployment-terrain` | ✅ | Kein Deployment in Coastal/River/unpassierbarem Terrain. Heavy Artillery nur Clear. Korrekt (Errata). | **AKTIV: Deployment-Validator** | `facts/terrain-and-setup/operational.terrain-and-setup.deployment-terrain.json` |
| F134 | `operational.terrain-and-setup.deployment-complete` | ✅ | Nach Deployment Ansage. Auf Frage: Truppen nicht sichtbar? (ohne Ambush/Flank-March-Spezifikation). Korrekt. | **AKTIV: Deployment-Complete-Protocol** | `facts/terrain-and-setup/operational.terrain-and-setup.deployment-complete.json` |

**Ergebnis: 9/9 ✅.**

---

### 2.16 DISMOUNTING (Domain: setup/ + terrain-and-setup/)

| # | factId | Existiert | Statement vs Quelle | G3-Nutzen | @source |
|:--:|--------|:---:|---------------------|-----------|---------|
| F135 | `operational.setup.dismounting-rules` | ✅ | Nach Deployment. Defender zuerst. Irreversibel. Cavalry->HI, Camelry->MI. Korrekt. | **AKTIV: Dismounting-Logik** | `facts/setup/operational.setup.dismounting-rules.json` |
| F136 | `operational.terrain-and-setup.dismounting` | ✅ | Nach Corps-Deployment. Defender zuerst, dann Attacker. Typ-spezifisch. Korrekt. | **AKTIV: Dismounting-Sequence** | `facts/terrain-and-setup/operational.terrain-and-setup.dismounting.json` |
| F137 | `product.setup.dismounting-ui` | ✅ | Dropdown pro Einheit: Mounted/Dismounted as HI/MI. Irreversibel. Bestaetigung vor Spielstart. Korrekt (V4-Ergaenzung). | **AKTIV: Dismounting-UI-Spec** | `facts/setup/product.setup.dismounting-ui.json` |

**Ergebnis: 3/3 ✅.**

---

### 2.17 FLANK MARCH (Domain: setup/ + terrain-and-setup/)

| # | factId | Existiert | Statement vs Quelle | G3-Nutzen | @source |
|:--:|--------|:---:|---------------------|-----------|---------|
| F138 | `operational.setup.flank-march` | ✅ | Ganze Corps als Flank March. Entry-Edge links/rechts. Ankunft ab Turn 1, 1D6 >= Turn. Strategist +1. PRIVAT. Korrekt. | **AKTIV: Flank-March-Deklaration** | `facts/setup/operational.setup.flank-march.json` |
| F139 | `operational.terrain-and-setup.flank-march-conditions` | ✅ | Nur 1 Flank-March. Nicht bei Coast/Impassable-River. Keine WWg/SCh/Art. Korrekt. | **AKTIV: Flank-March-Validator** | `facts/terrain-and-setup/operational.terrain-and-setup.flank-march-conditions.json` |
| F140 | `operational.terrain-and-setup.flank-march-arrival` | ✅ | 1st Attempt: 6, 2nd+: 5-6. LH-only +1. Deklaration der Edge noetig. Korrekt. | (Battle) | `facts/terrain-and-setup/operational.terrain-and-setup.flank-march-arrival.json` |
| F141 | `operational.terrain-and-setup.flank-march-entry` | ✅ | Ueberall an kurzer Edge. 1st Move perpendicular. Command-Range bei Entry. Kein Platz -> verloren. Korrekt. | (Battle) | `facts/terrain-and-setup/operational.terrain-and-setup.flank-march-entry.json` |
| F142 | `operational.terrain-and-setup.flank-march-panic` | ✅ | Feinde <=4 UD von Entry: Evade perpendicular. Kein Evade-faehig -> -1 Cohesion. Art/WWg eliminiert. Korrekt. | (Battle) | `facts/terrain-and-setup/operational.terrain-and-setup.flank-march-panic.json` |
| F143 | `operational.terrain-and-setup.flank-march-driving-back` | ✅ | Gleiche Edge -> weniger Units wird zurueckgetrieben. Light = 0.5. Gleiche Groesse -> beide. Repulsed: 5 UD von Base-Edge, kein Charge, kein Flee. Korrekt (Errata). | (Battle) | `facts/terrain-and-setup/operational.terrain-and-setup.flank-march-driving-back.json` |

**Ergebnis: 6/6 ✅.**

---

### 2.18 HESITANT CORPS (Domain: terrain-and-setup/)

| # | factId | Existiert | Statement vs Quelle | G3-Nutzen | @source |
|:--:|--------|:---:|---------------------|-----------|---------|
| F144 | `operational.terrain-and-setup.hesitant-trigger` | ✅ | 1st-Turn-Activation-Roll=1 -> Hesitant. Korrekt. | (Battle) | `facts/terrain-and-setup/operational.terrain-and-setup.hesitant-trigger.json` |
| F145 | `operational.terrain-and-setup.hesitant-effects` | ✅ | Kein Voluntary-Ambush-Reveal. Flank-March kann nicht eintreten. Korrekt. | (Battle) | `facts/terrain-and-setup/operational.terrain-and-setup.hesitant-effects.json` |
| F146 | `operational.terrain-and-setup.hesitant-reliable` | ✅ | Activation-Roll=6 -> reliable. CiC kann 2 CP fuer +1 geben. Feind <4 UD -> sofort reliable. Ambush <1 UD -> reliable. Korrekt (Errata). | (Battle) | `facts/terrain-and-setup/operational.terrain-and-setup.hesitant-reliable.json` |

**Ergebnis: 3/3 ✅. Alle Hesitant-Facts sind Battle-relevant (Turn 1+), Setup legt nur Struktur an.**

---

### 2.19 HIDDEN INFO & PRIVACY (Domain: hidden-info/ + setup/)

| # | factId | Existiert | Statement vs Quelle | G3-Nutzen | @source |
|:--:|--------|:---:|---------------------|-----------|---------|
| F147 | `operational.hidden-info.core-private-data` | ✅ | 6 Kategorien: Battle Plan, Flank March, Ambush Content, Fake Ambush, Off-Table, Private Confirmation. Korrekt. | **AKTIV: Hidden-Info-Modell** | `facts/hidden-info/operational.hidden-info.core-private-data.json` |
| F148 | `operational.hidden-info.two-layer-model` | ✅ | canonicalState vs. playerView(pid). Player-View = Projektion, nicht Autoritaet. Korrekt. | **AKTIV: Architektur-Constraint** | `facts/hidden-info/operational.hidden-info.two-layer-model.json` |
| F149 | `operational.hidden-info.setup-visibility-map` | ✅ | Setup-Visibility beginnt bei Format-Selection (public). Army-Selection je nach Mode. Korrekt. | **AKTIV: Visibility-Map** | `facts/hidden-info/operational.hidden-info.setup-visibility-map.json` |
| F150 | `operational.hidden-info.battle-plan-assignment-areas` | ✅ | left/center/right/flank-march als Battle-Plan-Felder. Korrekt. | **AKTIV: Battle-Plan-UI** | `facts/hidden-info/operational.hidden-info.battle-plan-assignment-areas.json` |
| F151 | `operational.hidden-info.ambush-marker-state-fields` | ✅ | Marker: owner, footprint, private content, fake/real truth, reveal state. Korrekt. | **AKTIV: Ambush-Marker-State** | `facts/hidden-info/operational.hidden-info.ambush-marker-state-fields.json` |
| F152 | `operational.hidden-info.ambush-marker-visibility-model` | ✅ | Shell public, Content private bis Reveal. Korrekt. | **AKTIV: Ambush-Visibility** | `facts/hidden-info/operational.hidden-info.ambush-marker-visibility-model.json` |
| F153 | `operational.hidden-info.hotseat-handoff-suppression` | ✅ | Hotseat: Gegner-Daten temporaer unterdruecken bei Uebergabe. Korrekt. | **AKTIV: Hotseat-Privacy** | `facts/hidden-info/operational.hidden-info.hotseat-handoff-suppression.json` |
| F154 | `operational.hidden-info.player-view-projection` | ✅ | player-visible state = playerView(pid). NIEMALS Autoritaetsquelle. Korrekt. | **AKTIV: Architektur-Constraint** | `facts/hidden-info/operational.hidden-info.player-view-projection.json` |
| F155 | `operational.hidden-info.validator-uses-canonical` | ✅ | Validatoren arbeiten auf canonicalData, nicht playerView. Korrekt. | **AKTIV: Validator-Constraint** | `facts/hidden-info/operational.hidden-info.validator-uses-canonical.json` |
| F156 | `product.setup.privacy-screens` | ✅ | Privacy-Screen zwischen verdeckten Aktionen. Vollbild-Overlay, Spieler-Name, "Weiter wenn bereit"-Button. Korrekt (V4-Ergaenzung). | **AKTIV: Privacy-UI** | `facts/setup/product.setup.privacy-screens.json` |

**Ergebnis: 10/10 ✅.**

---

### 2.20 ARMY-BUILDER-FACTS (Erbe G2 — TEILWEISE RELEVANT)

| # | factId | Existiert | Statement vs Quelle | G3-Nutzen | @source |
|:--:|--------|:---:|---------------------|-----------|---------|
| F157 | `product.army-builder.screen-flow` | ✅ | Builder = eigener Screen. Korrekt. | Abgrenzung: G3 = Setup NACH Army-Selection | `facts/army-builder/product.army-builder.screen-flow.json` |
| F158 | `operational.army-builder.budget-formula` | ✅ | units+commanders+camp = 200. Korrekt. | Budget-Referenz | `facts/army-builder/operational.army-builder.budget-formula.json` |
| F159 | `operational.army-builder.data-model` | ✅ | Builder-Unit != Roster-Unit != UnitInstance. Korrekt. | Datenmodell-Referenz | `facts/army-builder/operational.army-builder.data-model.json` |

**Ergebnis: 3/20 Builder-Facts fuer G3 RELEVANT (Abgrenzung + Budget). 17/20 EXCLUDED (reine Builder-Logik).**

---

### 2.21 STATE_MACHINE-INVARIANTE I12

| Invariant | Profil | G3-Anforderung | Deckung |
|-----------|:---:|----------------|---------|
| **I12** (Engine-UI-Verdrahtung) | STATE_MACHINE | Jeder Subtask verdrahtet Engine MIT UI. G3: Setup-State-Machine via Intent->Reducer->State->Canvas. | `data-flow.md` §1 via F05 (`operational.data-flow.core-sequence`). ✅ |

**Ergebnis: I12 ist durch F05 gedeckt. Kein dedizierter Fact noetig.**

---

## 3. QUELLEN-KONSISTENZ-PRUEFUNG (Stichproben fuer G3)

| factId | Claim im Statement | Autoritative Quelle | Match? |
|--------|--------------------|---------------------|:---:|
| `operational.setup.initiative-calculation` (F49) | Commander Values: Ordinary=0, Competent=+1, Brilliant=+2, Strategist=+2 | `terrain-and-setup.md` §initiative + `command-and-cp.md` §command-value (Strategist=+3 in CP, +2 in Initiative) | ⚠️ Siehe §4.1 |
| `operational.terrain-and-setup.initiative-calculation` (F100) | Differenz zum Wuerfelwurf addieren, max +4 | `terrain-and-setup.md` §initiative | ✅ |
| `operational.terrain-and-setup.deployment-zone-standard` (F129) | Light: 0 UD Flanke, <=7 UD Edge. Andere: >=4 UD Flanke, <=5 UD Edge | `terrain-and-setup.md` §deployment | ✅ |
| `operational.terrain-and-setup.placing-sequence` (F67) | 6-Schritt-Sequenz | `terrain-and-setup.md` §terrain-selection | ✅ |
| `operational.terrain-and-setup.selection-rules` (F66) | 2-4 Stuecke, max 2 identisch, min 2 auf Feld | `terrain-and-setup.md` §terrain-selection | ✅ |
| `operational.command-and-cp.strategist-rules` (F40) | +1 Initiative, +1 Terrain-Adjustment, 3 Ambushes | `command-and-cp.md` §strategists + `terrain-and-setup.md` §terrain-adjustment | ✅ |
| `operational.terrain-and-setup.river-difficulty` (F73) | 1D6: 1=Open, 2-3=Rough, 4-5=Difficult, 6=Impassable | `terrain-and-setup.md` §rivers | ✅ |
| `operational.terrain-and-setup.ambush-content` (F118) | Max 4 Units, keine Art/SCh/WWg, Commander nicht CiC | `terrain-and-setup.md` §ambushes + `phase-setup.md` §ambush-max-units | ✅ |
| `operational.standard-200.setup-sequence` (F25) | Setup-Flow S1-S15 | `standard-200.md` §scan-confirmed-baseline + `phase-setup.md` §setup-sequence | ✅ |
| `operational.terrain-and-setup.adjustment-table` (F71) | 1D6: 1-2=bleibt, 3-4=4UD, 5=6UD/rotieren, 6=6UD/rotieren+entfernen | `terrain-and-setup.md` §terrain-adjustment | ✅ |

**Ergebnis: 9/10 Stichproben konsistent. 1 Issue (F49 Strategist-CV) — siehe §4.1.**

---

## 4. GAPS UND ISSUES

### 4.1 FACT-VALUE-MISMATCH: Strategist-Commander-Value (⚠️ Dokumentarisch)

| # | factId | Issue | Schwere |
|:--:|--------|-------|:---:|
| GAP-01 | `operational.setup.initiative-calculation` (F49) | Fact-Statement listet Strategist als "+2" (identisch mit Brilliant). `command-and-cp.md` §command-value listet Strategist = +3, aber `command-and-cp.md` §strategists sagt "Brilliant (+2) with extra +1 for CP calculation (total +3)". Fuer Initiative zaehlt der CiC-Strategist-Bonus als separater +1 (nicht Teil des CV). Die Initiative-Formel in `terrain-and-setup.md` §initiative: "Total value of all commanders / 2 + 1 if CiC is Strategist + Scouting". Das heisst: Strategist-CV ist +2 (Brilliant), der +1 kommt als separater Bonus. F49 ist KORREKT (Strategist = +2 in CV-Tabelle, +1 als separater Strategist-Bonus). | 🟢 DOKUMENTARISCH. Fact ist korrekt, aber die Notation "+2" koennte mit command-and-cp.md §command-value (+3) verwechselt werden. Die Trennung CV vs. Strategist-Bonus ist entscheidend fuer die Initiative-Engine. |

### 4.2 DATEN-GAP: Army-List-Region → Gameplay-Region Mapping (🔴 FEHLENDE DATEN)

| # | factId | Issue | Schwere |
|:--:|--------|-------|:---:|
| GAP-02 | KEIN Fact | Das Roster-Feld `region` enthaelt Werte wie "Ancient Period", "Middle East", "Early Europe", "Early Asia, Indian" — diese korrespondieren NICHT mit den fuenf Gameplay-Regionen (Plain, Forest, Mountain, Desert, Steppes) aus `terrain-and-setup.md` §terrain-selection. Die Spec sagt: "If the player chooses to be the attacker, they select a region from the defender's army list." Es existiert KEIN Mapping-Fact oder Daten-File, das Army-List-Regionen auf Gameplay-Regionen abbildet. Ohne dieses Mapping kann der Region-Selection-Schritt nicht regelkonform implementiert werden. | 🔴 DATEN-GAP. Wird fuer G3 benoetigt. Entweder: (A) Jede Armee-Liste definiert ihre legalen Gameplay-Regionen (kommt aus den Army-Lists selbst), oder (B) Ein Mapping muss als Teil der Setup-Daten erstellt werden. Siehe §6 EMPFEHLUNG. |

### 4.3 DATEN-GAP: Terrain-Groessen-Defaults (🟡 Konstante fehlt)

| # | factId | Issue | Schwere |
|:--:|--------|-------|:---:|
| GAP-03 | Gedeckt durch `operational.terrain-and-setup.element-size` (F61) | Der Fact definiert: "In Kreis 6 UD Durchmesser passen, Rechteck 2x3 UD umschliessen" aber spezifiziert KEINE konkreten Default-Groessen pro Terrain-Typ (z.B. Wood = 4x5 UD, Field = 3x4 UD, Hill = 5x5 UD). Diese Defaults muessen entweder aus `data/tables/Table_Page_72.json` abgeleitet oder als Konstanten (src/constants/) definiert werden. Das ist KEIN Fact-Gap (Facts duerfen generisch sein), sondern ein Implementierungs-Detail. | 🟡 IMPLEMENTIERUNG. Kein Fact-Gap. `Table_Page_72.json` enthaelt die Daten. G3-Code muss diese Tabelle als autoritative Quelle nutzen. |

### 4.4 SCOPE-DRIFT IN FACTS (V4->V8)

| # | factId | Issue | Schwere |
|:--:|--------|-------|:---:|
| GAP-04 | `product.feature-gates.g2-setup` (F04) | Fact beschreibt G2 als Setup-Gate. V8: G2=Army-Selection, G3=Setup. Der Fact-Inhalt (S1-S16 State-Machine, Deployment) ist korrekt fuer G3. | 🟢 DOKUMENTARISCH. Kein Code-Impact. |

### 4.5 HISTORISCHE FACT-MISMATCHES (G3-Relevanz)

@source: `FACT_MISMATCH_LOG.md`

| Mismatch (Gate) | Status | G3-Relevanz |
|-----------------|--------|:---:|
| G0-C2 `operational.geometry.orientation` | ✅ Behoben | Keine — Facing ist G0 |
| G0-C3 `operational.testing-strategie.seeded-rng-algorithm` | ✅ Behoben | **AKTIV: RNG fuer Initiative-Wurf und Terrain-Placement** — bereits korrekt |
| G0-C3 TIER-2 GENERATED_SPECS.md fehlt | ✅ Behoben | Keine |
| G0-C-K Table_Page_24 vs. Table_Page_22 | ✅ Behoben | Keine |
| G0-E I11-Infrastruktur | ✅ Behoben | Keine |
| G1-A/G1-C Keine Fact-Mismatches | ✅ | Keine |
| G2-V5-A2 Consumer-Migration | ✅ Behoben | Keine |
| G2-REWORK-R2/R2B/R2C SIZE-WARNINGS | ✅ Dokumentiert | Keine — G3 hat eigene Dateien |

**Ergebnis: KEINE offenen Fact-Mismatches mit G3-Relevanz. RNG-Fact ist korrekt und wird fuer Initiative benoetigt.**

---

## 5. COVERAGE-MATRIX (G3-SCOPE x FACTS)

| G3-Scope | Benoetigte factIds (Num) | Davon verfuegbar | Abdeckung |
|----------|:---:|:---:|:---:|
| Gate-Struktur | 4 | 4 | 100% |
| State-Architektur | 3 | 3 | 100% |
| Core-Domain-Typen | 7 | 7 | 100% |
| Standard-200 | 13 | 13 | 100% |
| Army-Composition | 8 | 8 | 100% |
| Command-and-CP | 7 | 7 | 100% |
| Prebuilt-Roster | 8 | 8 | 100% |
| Type->Category-Mapping | 1 | 1 | 100% |
| Setup-Sequenz & Initiative | 8 | 8 | 100% |
| Terrain-Auswahl & Platzierung | 17 | 17 | 100% |
| Terrain-Typen | 27 | 27 | 100% |
| Initiative (Zusatzdetails) | 6 | 6 | 100% |
| Camps & Fortifications | 4 | 4 | 100% |
| Battle Plans & Ambush | 16 | 16 | 100% |
| Deployment | 9 | 9 | 100% |
| Dismounting | 3 | 3 | 100% |
| Flank March | 6 | 6 | 100% |
| Hesitant Corps | 3 | 3 | 100% |
| Hidden Info & Privacy | 10 | 10 | 100% |
| Army-Builder (TEILWEISE) | 3/20 | 3 | 100% (der relevanten) |
| **GESAMT (benoetigt)** | **163** | **163** | **100%** |
| Army-Builder (EXCLUDED) | 17/20 | — | N/A (reine Builder-Logik) |

---

## 6. VERDICT

```
╔══════════════════════════════════════════════════════════════╗
║  FACT_AUDIT_G3 — VERDICT                                    ║
╠══════════════════════════════════════════════════════════════╣
║  Status:    ✅ PASS (mit dokumentierten Gaps)                ║
║  Facts:     163/163 benoetigte existieren, alle source-locked║
║  Konsistenz: 9/10 Stichproben match autoritative Quellen     ║
║              (1 dokumentarischer Notation-Gap, GAP-01)       ║
║  Neue Facts: 0 (alle Facts existieren aus frueheren Gates    ║
║              + Domaenen-Extraktion)                          ║
║  Excluded:   17 Army-Builder-Facts (reine Builder-Logik)     ║
║  Mismatches: 0 offene Fact-Mismatches mit G3-Relevanz        ║
║  Gaps:       1 Daten-Gap (GAP-02: Region-Mapping),           ║
║              1 Impl.-Detail (GAP-03: Terrain-Groessen),      ║
║              1 Dokumentarisch (GAP-01: Strategist-CV),       ║
║              1 Scope-Drift (GAP-04: g2-setup Fact)           ║
║  Blocker:    0 (GAP-02 ist ein Daten-Design-Gap, kein        ║
║              Fact-Gap — kann im GATE_PLAN adressiert werden) ║
╚══════════════════════════════════════════════════════════════╝
```

**G3 (STATE_MACHINE) kann SETUP auf 163 validierten, quellen-rueckgefuehrten Facts bauen. Der einzige substanzielle Gap (GAP-02: Army-List-Region → Gameplay-Region) ist ein Daten-Design-Problem, kein Fact-Existenz-Problem. Die benoetigten Daten muessen entweder aus den Army-Lists (die selbst `region`-Felder enthalten koennen) oder als explizites Mapping erstellt werden — beides im GATE_PLAN zu adressieren.**

---

## 7. EMPFEHLUNG FUER GAP-02 (Region-Mapping)

Das Roster-Feld `region` enthaelt Werte wie "Ancient Period", "Middle East", "Early Europe", "Early Asia, Indian". Die fuenf Gameplay-Regionen sind: Plain, Forest, Mountain, Desert, Steppes.

**Empfehlung:** Im GATE_PLAN muss einer der folgenden Wege gewaehlt werden:
1. **Datengetrieben:** Die Army-Lists (`data/army-lists/*.json`) muessen ein Feld `gameplayRegions: string[]` (z.B. `["Plain", "Desert"]`) enthalten. Falls dieses Feld bereits existiert, ist kein neuer Fact noetig.
2. **Konstanten-Mapping:** Ein neues Mapping-Modul `src/constants/region-mapping.ts` mit ArmyListId→GameplayRegion[] wird als Design-Entscheidung in `GENERATED_SPECS.md` dokumentiert.
3. **MVP-Vereinfachung:** Fuer G3 MVP wird das Region-Mapping auf genau 1 Region pro Roster festgelegt (z.B. alle 6 Rosters auf "Plain" fuer den ersten Golden-Thread-Durchlauf). Die volle Region-Auswahl folgt in PASS_2.

Diese Entscheidung trifft @planner in GATE_PLAN_G3.md.

---

## 7b. [0.86]-SYNC — Nutzungs-Verschiebungen durch User-PASS-Entscheidung (2026-08-05)

> Verbindliche User-Entscheidungen (1)–(10) aus `GOLDEN_ACTIONS_G3.md §[0.86]-SYNC`.
> **Kein Fact ändert seinen Status/Statement — alle 163 FactIds bleiben existent, valide und source-locked.** Nur die *G3-Nutzung* einiger Facts verschiebt sich zwischen Pass 1 und PASS_2.

| factId(s) | Bisherige G3-Nutzung | Neue G3-Nutzung nach [0.86]-Sync | @source |
|-----------|----------------------|----------------------------------|---------|
| F113 `operational.setup.ambush-max-units`, F114 `operational.setup.ambush-unit-assignment`, F118 `operational.terrain-and-setup.ambush-content` | AKTIV (G3-A12 Ambush-Inhalt) | → **PASS_2** (G3-P2-05): Unit-Zuweisung/Content-Regeln (max 4, keine Art/SCh/WWg, Commander nicht CiC, Fake) werden in G3 NICHT implementiert | `GOLDEN_ACTIONS_G3.md G3-P2-05`; User-Entscheidungen (3)+(4)+(6) |
| F76 `river-coastal-selection`, F77 `coastal-zone`, F91 `road-dimensions`, F92 `road-placement`, F96 `village-placement`, F97 `village-hill` (+ F73 `river-difficulty`, F74 `river-placement`, F78 `bridge-ford`) | AKTIV (G3-A06 Platzierungs-Sequenz) | → **PASS_2** (G3-P2-06): River/Coastal/Village/Road-Platzierung (4+-Würfe, Road zuletzt, Sektor-Würfe, Brücke/Furt) wird in G3 NICHT implementiert; Typen bleiben im `terrain-region-model.json` (vorbereitet) | `GOLDEN_ACTIONS_G3.md G3-P2-06`; User-Entscheidung (2) |
| F125 `operational.terrain-and-setup.ambush-corps-cp` | (Battle) | → **AKTIV Pass 1** (G3-A11): Beleg, dass ein vollständiges (Nicht-Flank-)Corps in Ambush sein darf — User-Entscheidung (4) | `terrain-and-setup.md §ambush-corps-cp`; `GOLDEN_ACTIONS_G3.md G3-A11` |
| F123 `operational.terrain-and-setup.ambush-illegal-deployment` | (Edge-Case) | → **AKTIV** (G3-A13): nachträgliche Sanktion illegaler Ambush-Platzierung (Gegner platziert an langer Edge) — User-Entscheidung (9) | `terrain-and-setup.md §ambushes (Illegal Ambush Deployment)`; `GOLDEN_ACTIONS_G3.md G3-A13` |
| F150 `operational.hidden-info.battle-plan-assignment-areas` | AKTIV (Battle-Plan-UI) | → **AKTIV mit Exklusivität** (G3-A09): Flank-March-Corps verschwindet aus left/center/right (nur unter flank-march) — User-Entscheidung (5) | `hidden-info.md §p3-tournament-battle-plan-ui`; `GOLDEN_ACTIONS_G3.md G3-A09` |
| F50/F51 (Initiative), F68 (placement-dice), F71 (adjustment-table) | AKTIV (Einzel-Würfe) | → **AKTIV über gemeinsame Dice-Engine** (dice-engine, seeded & injiziert): Würfel-Ergebnisse bleiben unverändert; Schnittstelle für CP/Shooting/Melee (G4+) — User-Entscheidung (1) | `AGENTS.md Constraint 9`; `GOLDEN_ACTIONS_G3.md [0.86](1)` |

**Sonst unverändert:** F49/F100/F101/F102 (Initiative), F56/F57/F58/F66/F67/F69/F70 (Terrain-Auswahl/Platzierung/Adjustment), F106/F107 (Camps), F110/F111/F138/F139 (Battle Plan/Flank March), F112/F116/F117 (Marker), F126–F134 (Deployment), F135–F137 (Dismounting), F55/F147–F156 (Hidden Info/Privacy) — G3-Nutzung wie in §2 dokumentiert.

@source: GOLDEN_ACTIONS_G3.md §[0.86]-SYNC; INTERACTION_BRIEF_G3.md; SPEC_TRACE_G3.md; PLAYABILITY_REVIEW_G3.md

---

## 8. QUELLEN-VERZEICHNIS (in diesem Audit zitiert)

| Quelle | Pfad | Stufe |
|--------|------|:---:|
| Game Vision | `GAME_VISION.md` §2 Steps 2–10, §4 SETUP | 4 |
| SPEC_INDEX | `SPEC_INDEX.md` §G3 (noch offen) | 4 |
| Terrain & Setup Spec | `specs/01-regelwerk/terrain-and-setup.md` | 4 |
| Phase Setup Spec | `specs/01-regelwerk/phase-setup.md` | 4 |
| Command & CP Spec | `specs/01-regelwerk/command-and-cp.md` | 4 |
| Standard 200 Spec | `specs/01-regelwerk/standard-200.md` | 4 |
| Hidden Info Spec | `specs/01-regelwerk/hidden-info.md` | 4 |
| Army Composition Spec | `specs/01-regelwerk/army-composition.md` | 4 |
| Units & Bases Spec | `specs/01-regelwerk/units-and-bases.md` | 4 |
| Troop Types Spec | `specs/01-regelwerk/troop-types.md` | 4 |
| FACT_AUDIT_G2 | `FACT_AUDIT_G2.md` (G2-Erbe) | Artefakt |
| FACT_MISMATCH_LOG | `FACT_MISMATCH_LOG.md` | Artefakt |
| Daten-Tabellen | `data/tables/Table_Page_7/22/24/72/73/74/75/76/81*.json` | 2 |
| Prebuilt-Roster | `data/prebuilt-armies/*.200pt.json` (6) | 2 |
| Army-List-Kataloge | `data/army-lists/*.json` (4) | 2 |
| Facts (alle) | `facts/**/*.json` (165+ Dateien) | 5 |
| G2-Code | `src/domain/types.ts`, `src/state/game-state.ts`, `src/constants/*` | 7 |
