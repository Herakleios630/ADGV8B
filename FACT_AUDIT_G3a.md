# FACT_AUDIT_G3a — CORE INFRASTRUCTURE (Types, Dice, Constants, Resolver, State)

@gate: G3a
@version: 1
@generated: 2026-08-05
@profile: STATE_MACHINE
@parent-gate: G3
@step: Pipeline [0.6]

> **Auftrag:** Jede @rule factId die G3a (Types, Dice-Engine, Setup-Constants, Roster-Resolver, Setup-State-Init) benoetigt — Existenz + Quellen-Konsistenz pruefen.
> Fehlende Facts VOR der Implementierung identifizieren. Jede Behauptung mit @source.
> @source: AGENTS.md §[0.6] FACT-AUDIT; GATE_PLAN_G3a.md; SPEC_BRIEF_G3.md §§G3a-A…G3a-E; FACT_AUDIT_G3.md

---

## 1. METHODIK

Durchlief alle 26 unique @rule factIds aus den fuenf G3a-Subtasks (G3a-A…G3a-E), plus 2 Daten-Artefakte (Stufe 2). Jeder factId: Existenz via Dateisystem-Check, Statement gegen autoritative Quelle abgeglichen (Stichproben). Registrierte Gaps aus FACT_AUDIT_G3.md (GAP-01…GAP-04) auf G3a-Relevanz geprueft.

@source: GATE_PLAN_G3a.md (Subtasks + Rules-Reviewer-Listen); SPEC_BRIEF_G3.md §§G3a-A…G3a-E (Pflicht-Facts); FACT_AUDIT_G3.md §2–§4 (Parent-Audit-Erbe)

---

## 2. FACT-INVENTAR (pro Subtask)

### 2.1 G3a-A: Domain-Types (14 factIds)

| # | factId | Domain | Statement-Summary | G3a-A-Nutzen | @source (Fact-Datei) |
|:--:|--------|--------|-------------------|-------------|----------------------|
| **F48** | `operational.setup.sequence-order` | setup/ | 16 Setup-Schritte in fester Reihenfolge | `SetupPhase`-Enum-Reihenfolge | `facts/setup/operational.setup.sequence-order.json` |
| **F49** | `operational.setup.initiative-calculation` | setup/ | Initiative-Formel: floor(Summe CV/2) + Strategist + Scouting | InitiativState-Felder, CV-Mapping | `facts/setup/operational.setup.initiative-calculation.json` |
| **F50** | `operational.setup.initiative-flow` | setup/ | 1D6 je Spieler + Differenz (max +4), Gewinner waehlt Rolle+Region | InitiativeState.winner, .roleChoice | `facts/setup/operational.setup.initiative-flow.json` |
| **F52** | `operational.setup.attacker-defender-roles` | setup/ | Attacker: waehlt Region, deployt 2nd. Defender: deployt 1st | `roleChoice` Type: 'attacker' \| 'defender' | `facts/setup/operational.setup.attacker-defender-roles.json` |
| **F53** | `operational.setup.region-selection` | setup/ | Attacker waehlt Region aus Armee-Liste; bestimmt Compulsory+Verfuegbarkeit | `selectedRegion`-Feld, Region-String | `facts/setup/operational.setup.region-selection.json` |
| **F54** | `operational.setup.end-condition` | setup/ | Setup abgeschlossen wenn beide CONFIRM_SETUP | `confirmed: {P1, P2}` | `facts/setup/operational.setup.end-condition.json` |
| **F55** | `operational.setup.hidden-info-transition` | setup/ | canonicalState + playerView. UI zeigt NUR playerView(currentPlayerId) | Architektur-Constraint: private Felder | `facts/setup/operational.setup.hidden-info-transition.json` |
| **F110** | `operational.setup.battle-plans` | setup/ | Corps auf left/center/right/flank-march. MIN 1 Corps auf Feld. PRIVAT. Action: DECLARE_BATTLE_PLAN | `BattlePlan`-Type: corpsPositions, flankMarchEdge | `facts/setup/operational.setup.battle-plans.json` |
| **F111** | `operational.terrain-and-setup.battle-plan` | terrain-and-setup/ | Battle-Plan-Inhalt: Corps-Positionen, Flank-March-Corps+Flanke, Ambush-Zusammensetzung. PRIVAT. | `BattlePlan`-Feld-Detailierung | `facts/terrain-and-setup/operational.terrain-and-setup.battle-plan.json` |
| **F112** | `operational.setup.ambush-marker-placement` | setup/ | Max 2 Marker (3 mit Strategist). Defender zuerst. In legalem Terrain. | `AmbushMarker`-Type: owner, position | `facts/setup/operational.setup.ambush-marker-placement.json` |
| **F126** | `operational.setup.deployment-zones` | setup/ | Eigenes Table-Drittel. Corps im Battle-Plan-Feld. Commander in Range. | `DeploymentState`-Felder | `facts/setup/operational.setup.deployment-zones.json` |
| **F127** | `operational.setup.deployment-order` | setup/ | Defender zuerst, abwechselnd corps-weise | Deployment-Reihenfolge-Type | `facts/setup/operational.setup.deployment-order.json` |
| **F128** | `operational.setup.deployment-actions` | setup/ | PLACE_UNIT, PLACE_COMMANDER, MOVE_DEPLOYED_UNIT, CONFIRM_CORPS_DEPLOYMENT | Action-Type-Enum | `facts/setup/operational.setup.deployment-actions.json` |
| **F135** | `operational.setup.dismounting-rules` | setup/ | Cavalry→HI, Camelry→MI. Irreversibel. Action: DECLARE_DISMOUNT. | `DismountingState`-Type | `facts/setup/operational.setup.dismounting-rules.json` |
| **F25** | `operational.standard-200.setup-sequence` | standard-200/ | 5-Step-Baseline: Battle Plans, Ambushes, Visible Deployment, Flank Marches, Dismounting | `SetupPhase`-Enum (redundante Deckung mit F48) | `facts/standard-200/operational.standard-200.setup-sequence.json` |

**Ergebnis: 14/14 ✅. F48 (16 Schritte) + F25 (5 Schritte) sind komplementaer — F48 liefert die vollstaendige Enum-Reihenfolge, F25 die Standard-200-Projektion. Kein Konflikt.**

---

### 2.2 G3a-B: Dice-Engine (KEINE @rule factIds)

| Kategorie | Referenz |
|-----------|----------|
| **Specs** | AGENTS.md Constraint 9 (deterministisches RNG, seeded, injiziert); `data-flow.md` §1 (Pure Functions) |
| **Facts** | Keine — reine Infrastruktur-Komponente, wrappt bestehendes `SeededRng`/`rollD6` aus `rng.ts` |
| **Regel-Autoritaet** | Constraint 9 (AGENTS.md) definiert das SEEDED-Prinzip; kein eigener Regel-Fact noetig |

**Ergebnis: ✅ Keine @rule factIds benoetigt. Designentscheidung: Dice-Engine als injizierbares Interface `DiceEngine` mit `roll1D6`, `roll2D6`, `rollCustom` — konsistent mit AGENTS.md Constraint 9.**

---

### 2.3 G3a-C: Setup-Constants (8 factIds)

| # | factId | Domain | Statement-Summary | G3a-C-Nutzen | @source (Fact-Datei) |
|:--:|--------|--------|-------------------|-------------|----------------------|
| **F18** | `operational.standard-200.battlefield-dimensions` | standard-200/ | 30 × 20 UD (120×80 cm, 1 UD = 4 cm) | `BATTLEFIELD = {widthUd: 30, depthUd: 20}` | `facts/standard-200/operational.standard-200.battlefield-dimensions.json` |
| **F63** | `operational.terrain-and-setup.sectors` | terrain-and-setup/ | 6 Sektoren a 10×10 UD (Left/Center/Right × 2 Halbten) | `SECTORS[]`-Array-Definition | `facts/terrain-and-setup/operational.terrain-and-setup.sectors.json` |
| **F64** | `operational.terrain-and-setup.region-compulsory` | terrain-and-setup/ | Plain→Field, Forest→Wood, Mountain→Steep Hill, Desert→Sand Dune, Steppes→Gentle Hill | COMPULSORY_TERRAIN-Mapping | `facts/terrain-and-setup/operational.terrain-and-setup.region-compulsory.json` |
| **F65** | `operational.terrain-and-setup.region-terrain-availability` | terrain-and-setup/ | Terrain-Verfuegbarkeit pro Region (Plain, Forest, Mountain, Desert, Steppes) | REGION_TERRAIN_AVAILABILITY | `facts/terrain-and-setup/operational.terrain-and-setup.region-terrain-availability.json` |
| **F66** | `operational.terrain-and-setup.selection-rules` | terrain-and-setup/ | Defender 2-4+Compulsory, Attacker 2-4, max 2 identisch, min 2 auf Feld | TERRAIN_SELECTION_RULES | `facts/terrain-and-setup/operational.terrain-and-setup.selection-rules.json` |
| **F126** | `operational.setup.deployment-zones` | setup/ | Eigenes Table-Drittel, Corps im Battle-Plan-Feld, Commander in Range | DEPLOYMENT_ZONE_STANDARD (Duplikat aus G3a-A, hier als Konstante) | `facts/setup/operational.setup.deployment-zones.json` |
| **F129** | `operational.terrain-and-setup.deployment-zone-standard` | terrain-and-setup/ | Light: 0 UD Flanke, ≤7 UD Edge. Andere: ≥4 UD Flanke, ≤5 UD Edge | DEPLOYMENT_ZONE_STANDARD-Constraints | `facts/terrain-and-setup/operational.terrain-and-setup.deployment-zone-standard.json` |
| **F37** | `operational.command-and-cp.command-range-values` | command-and-cp/ | Ordinary=4, Competent=6, Brilliant=8, Strategist=8 UD | `COMMAND_RANGE`-Record | `facts/command-and-cp/operational.command-and-cp.command-range-values.json` |

**Ergebnis: 8/8 ✅. F126 erscheint doppelt (G3a-A fuers Type, G3a-C fuer die Konstante) — das ist korrekt: ein FactId kann mehrere Implementierungs-Artefakte begruenden.**

---

### 2.4 G3a-D: Roster→UnitInstance-Resolver (2 factIds + 2 Daten-Artefakte)

| # | Identifier | Typ | Statement/Inhalt | G3a-D-Nutzen | @source |
|:--:|-----------|:---:|------------------|-------------|---------|
| **F41** | `operational.prebuilt-armies.roster-schema` | Fact | Roster-Schema: corps[3], units[].count/profileType/category/quality, Commander, Camp | Schema-Referenz fuer Resolver-Input | `facts/prebuilt-armies/operational.prebuilt-armies.roster-schema.json` |
| **F47** | `operational.troop-types.type-to-category-mapping` | Fact | 27 profileType-Strings → 13 TroopCategories (1:1 + interpretierte Entscheidungen) | Kategorie-Validierung im Resolver | `facts/troop-types/operational.troop-types.type-to-category-mapping.json` |
| — | `data/profile-protection-cohesion-mapping.json` | Daten (Stufe 2) | 25 entries: typeString → {protection, cohesion}, Fussnoten-Parsing, decisionLevels | **PRIMAER**: Protection/Cohesion pro UnitInstance | `data/profile-protection-cohesion-mapping.json` (390 Z, schemaVersion 1.0, status source-locked) |
| — | `data/tables/Table_Page_7.json` | Daten (Stufe 2) | 12 categories → {baseWidthUd, baseDepthUd} | **PRIMAER**: BaseProfile pro UnitInstance | `data/tables/Table_Page_7.json` (23 Z, status user-transcribed) |

**Ergebnis: 2/2 Facts + 2/2 Daten-Artefakte ✅. `profile-protection-cohesion-mapping.json` (390 Z) deckt alle 25 combatUnit=true Eintraege aus `troop-type-category-mapping.json` mit autoritativen Protection/Cohesion-Werten ab. `Table_Page_7.json` (23 Z, 12 Kategorien) liefert 1:1 Base-Width (alle 1.0 UD) und Base-Depth (0.5/0.75/1.0/2.0 UD).**

**WICHTIG:** Der SPEC_BRIEF_G3.md §G3a-D-Test (9) fordert "21/21 im Roster verwendete profileType|category-Paare abgedeckt". Das Protection-Cohesion-Mapping hat 25 entries — die 6 Prebuilt-Roster verwenden nur eine Teilmenge davon. Der Fact F47 deckt die Kategorie-Zuordnung ab, das Daten-Artefakt die Protection/Cohesion. Beide zusammen = Vollstaendige Abdeckung.

---

### 2.5 G3a-E: Setup-State-Initialisierung + Reducer-Extraktion (6 factIds)

| # | factId | Domain | Statement-Summary | G3a-E-Nutzen | @source (Fact-Datei) |
|:--:|--------|--------|-------------------|-------------|----------------------|
| **F05** | `operational.data-flow.core-sequence` | data-flow/ | Intent→Resolver→Reducer→State→UI | Architektur-Constraint: Reducer-Signatur, Delegation | `facts/data-flow/operational.data-flow.core-sequence.json` |
| **F06** | `operational.data-flow.immutable-state` | data-flow/ | Spread-Operator, keine direkte Mutation, Replay-faehig | Reducer-Implementierung (Spread, neue Referenz) | `facts/data-flow/operational.data-flow.immutable-state.json` |
| **F48** | `operational.setup.sequence-order` | setup/ | 16 Setup-Schritte | State-Initialisierung: initialPhase='initiative' | `facts/setup/operational.setup.sequence-order.json` |
| **F54** | `operational.setup.end-condition` | setup/ | Beide CONFIRM_SETUP → Turn 1 | `confirmed`-Felder im Initial-State | `facts/setup/operational.setup.end-condition.json` |
| **F55** | `operational.setup.hidden-info-transition` | setup/ | canonicalState + playerView | `playerView()`-Funktion im Reducer | `facts/setup/operational.setup.hidden-info-transition.json` |
| **F25** | `operational.standard-200.setup-sequence` | standard-200/ | 5-Step-Baseline (Battle Plans→Ambushes→Deployment→Flank Marches→Dismounting) | `SETUP_PHASE_ORDER` als Konstante | `facts/standard-200/operational.standard-200.setup-sequence.json` |

**Ergebnis: 6/6 ✅. F05+F06 sind Architektur-Constraints (keine Regel-Logik), begruenden die Reducer-Architektur. F48 deckt die Initialisierungsreihenfolge. F54+F55 decken den Setup-Exit und Privacy-Uebergang. F25 dient als konstante Phasenliste.**

---

## 3. QUELLEN-KONSISTENZ-PRUEFUNG (Stichproben fuer G3a)

| factId | Claim im Statement | Autoritative Quelle (Spec) | Match? |
|--------|--------------------|-----------------------------|:---:|
| `operational.setup.initiative-calculation` (F49) | Commander Values: Ordinary=0, Competent=+1, Brilliant=+2, Strategist=+2. `floor(sum/2) + Strategist + Scouting` | `phase-setup.md` §initiative-calculation + `command-and-cp.md` §command-value | ✅ Strategist-CV=+2 (identisch mit Brilliant), separater +1 Strategist-Bonus in der Summe — GAP-01 dokumentiert |
| `operational.setup.initiative-flow` (F50) | 1D6 je Spieler + Differenz (max +4). Gewinner waehlt Attacker ODER Defender + Region | `phase-setup.md` §initiative-flow | ✅ |
| `operational.standard-200.battlefield-dimensions` (F18) | 30 × 20 UD | `standard-200.md` §scan-confirmed-baseline | ✅ |
| `operational.terrain-and-setup.deployment-zone-standard` (F129) | Light: 0 UD Flanke, ≤7 UD Edge. Andere: ≥4 UD Flanke, ≤5 UD Edge | `terrain-and-setup.md` §deployment | ✅ |
| `operational.command-and-cp.command-range-values` (F37) | Ordinary=4, Competent=6, Brilliant=8, Strategist=8 UD | `command-and-cp.md` §command-range | ✅ |
| `operational.terrain-and-setup.sectors` (F63) | 6 Sektoren a 10×10 UD | `terrain-and-setup.md` §sectors | ✅ |
| `operational.setup.battle-plans` (F110) | left/center/right/flank-march, PRIVAT, min 1 Corps auf Feld | `phase-setup.md` §battle-plans | ✅ |
| `operational.setup.end-condition` (F54) | 7 Bedingungen + beide CONFIRM_SETUP → Turn 1 | `phase-setup.md` §end-condition | ✅ |
| `operational.setup.hidden-info-transition` (F55) | canonicalState + playerView(pid). UI zeigt NUR playerView | `phase-setup.md` §hidden-info-transition + `hidden-info.md` §canonical-state-vs-player-view | ✅ |
| `operational.prebuilt-armies.roster-schema` (F41) | ROOT: rosterId, corps[3], camp, pointBreakdown. CORPS: corpsId, commander, units[]. UNIT: entryName, profileType, category, count | `schemas/prebuilt-roster.schema.json` + `army-composition.md` §structure | ✅ |

**Ergebnis: 10/10 Stichproben konsistent. 1 dokumentarischer Notation-Gap aus FACT_AUDIT_G3.md uebernommen (GAP-01: Strategist-CV).**

---

## 4. GAPS UND ISSUES (G3a-Relevanz)

### 4.1 GAP-01: Strategist-CV-Notation (⚠️ DOKUMENTARISCH — G3a-relevant)

| # | factId | Issue | G3a-Relevanz | Schwere |
|:--:|--------|-------|-------------|:---:|
| GAP-01 | `operational.setup.initiative-calculation` (F49) | Fact-Statement listet Strategist=+2 (identisch mit Brilliant), aber `command-and-cp.md` §command-value listet Strategist=+3. Fuer Initiative: CV ist +2 (Brilliant), der +1 kommt als SEPARATER Strategist-Bonus. | **G3a-A**: Der `Commander`-Type braucht `quality` (ordinary/competent/brilliant) und ein separates `isStrategist`-Flag. Die Initiative-Formel im GameSetupState-Type muss den Strategist-Bonus UNTERSCHEIDBAR vom CV halten. **G3a-C**: `COMMAND_RANGE`-Konstante: Strategist=8 UD (gleicht Brilliant). | 🟢 DOKUMENTARISCH. Fact ist korrekt. Type-Design muss CV vs. Strategist-Bonus trennen. |

### 4.2 GAP-02: Army-List-Region → Gameplay-Region Mapping (🔴 DATEN-GAP — G3a-relevant)

| # | Issue | G3a-Relevanz | Schwere |
|:--:|-------|-------------|:---:|
| GAP-02 | Roster-Feld `region` enthaelt Werte wie "Ancient Period", "Middle East", "Early Europe", "Early Asia, Indian". Kein Mapping auf die fuenf Gameplay-Regionen (Plain, Forest, Mountain, Desert, Steppes) aus F64/F65. | **G3a-A**: Der `GameSetupState`-Type braucht ein `region`-Feld. Welcher Type? MVP: String (Gameplay-Region-Name) oder Enum. Das Mapping selbst ist KEIN Fact-Gap — die Facts F53/F64 existieren. | 🔴 DATEN-DESIGN-GAP. Kein Fact-Gap. Die 6 Prebuilt-Roster haben `region: "Ancient Period"`. MVP: `"Ancient Period" → "Plain"` als Default. Die Army-Lists (`data/army-lists/*.json`) muessen das enthaltene `region`-Feld mit Gameplay-Regionen abbilden — dies ist ein Implementierungs-Detail fuer G3a-A (welcher Type?) und G3c-A (welches Mapping?). |

### 4.3 GAP-03: Terrain-Groessen-Defaults (🟡 IMPLEMENTIERUNG — G3a-relevant)

| # | Issue | G3a-Relevanz | Schwere |
|:--:|-------|-------------|:---:|
| GAP-03 | F61 definiert generische Size-Bounds (6 UD circle, 2×3 UD rectangle) aber keine konkreten Default-Groessen pro Terrain-Typ. `Table_Page_72.json` enthaelt diese. | **G3a-C**: Setup-Constants koennen generische Size-Bounds als `TERRAIN_SIZE_BOUNDS` definieren. Konkrete Defaults aus `Table_Page_72.json` sind ein Implementierungs-Detail. | 🟡 IMPLEMENTIERUNG. Kein Fact-Gap. |

### 4.4 GAP-04: Scope-Drift F04 (🟢 DOKUMENTARISCH — NICHT G3a-relevant)

| # | Issue | G3a-Relevanz | Schwere |
|:--:|-------|-------------|:---:|
| GAP-04 | `product.feature-gates.g2-setup` (F04) beschreibt G2 als Setup-Gate (V4-Naming). V8: G2=Army-Selection, G3=Setup. Inhalt ist korrekt. | **Keine** — F04 ist nicht in G3a-Subtask-Listen. | 🟢 DOKUMENTARISCH. |

### 4.5 F25 vs. F48: Setup-Sequenz-Redundanz (🟢 DOKUMENTARISCH)

| # | Issue | G3a-Relevanz | Schwere |
|:--:|-------|-------------|:---:|
| — | F48 (16 Schritte) und F25 (5 Schritte) beschreiben die Setup-Sequenz auf unterschiedlichen Detailebenen. | **G3a-A**: `SetupPhase`-Enum braucht die vollstaendige Liste (16 Schritte, F48). **G3a-E**: `SETUP_PHASE_ORDER` als Konstante nutzt F25 (MVP-Phasen). Kein Widerspruch — komplementaere Facts. | 🟢 Kein Gap. Unterschiedliche Abstraktionsebenen. |

---

## 5. COVERAGE-MATRIX (G3a-Subtask x Facts)

| Subtask | Benoetigte factIds | Davon verfuegbar | Daten-Artefakte | Abdeckung |
|---------|:---:|:---:|:---:|:---:|
| **G3a-A** (Domain-Types) | 14 | 14 | — | 100% |
| **G3a-B** (Dice-Engine) | 0 | — | — | N/A (Infrastruktur) |
| **G3a-C** (Setup-Constants) | 8 | 8 | — | 100% |
| **G3a-D** (Roster-Resolver) | 2 | 2 | 2/2 | 100% |
| **G3a-E** (State-Init) | 6 | 6 | — | 100% |
| **GESAMT (unique)** | **26** | **26** | **2/2** | **100%** |

**Davon doppelt verwendet (legitime Mehrfachnutzung):**
- F126: G3a-A (Type) + G3a-C (Konstante)
- F48: G3a-A (Type) + G3a-E (Init)
- F54: G3a-A (Type) + G3a-E (Init)
- F55: G3a-A (Type) + G3a-E (Init)
- F25: G3a-A (Type) + G3a-E (Init)

---

## 6. VERDICT

```
╔══════════════════════════════════════════════════════════════╗
║  FACT_AUDIT_G3a — VERDICT                                   ║
╠══════════════════════════════════════════════════════════════╣
║  Status:    ✅ PASS                                          ║
║  Facts:     26/26 benoetigte existieren, alle source-locked  ║
║  Daten:     2/2 Daten-Artefakte existieren (Stufe 2)         ║
║  Konsistenz: 10/10 Stichproben match autoritative Quellen    ║
║  Neue Facts: 0 (alle existieren aus FACT_AUDIT_G3.md-Erbe)   ║
║  Fehlende:   0 (kein Fact fehlt)                             ║
║  Gaps:       1 Daten-Design-Gap (GAP-02: Region-Mapping),    ║
║              1 Dokumentarisch (GAP-01: Strategist-CV),       ║
║              1 Implementierung (GAP-03: Terrain-Groessen),   ║
║              1 Scope-Drift (GAP-04: nicht G3a-relevant)      ║
║  Blocker:    0 (GAP-02 ist Daten-Design, kein Fact-Gap —     ║
║              MVP: "Ancient Period" → "Plain")                ║
║  Sub-Gate:   G3a kann STARTEN. Alle Facts fuer Types,        ║
║              Dice-Engine, Constants, Resolver und State-Init ║
║              sind source-locked und validiert.               ║
╚══════════════════════════════════════════════════════════════╝
```

**G3a (STATE_MACHINE, Core Infrastructure) kann auf 26 validierten, quellen-rueckgefuehrten Facts und 2 autoritativen Daten-Artefakten bauen. Der einzige substanzielle Gap (GAP-02: Army-List-Region → Gameplay-Region) ist ein Daten-Design-Problem, kein Fact-Existenz-Problem. Die MVP-Loesung ("Ancient Period" → "Plain") ist im SPEC_BRIEF_G3.md dokumentiert und blockiert G3a nicht.**

---

## 7. EMPFEHLUNG FUER GAP-02 (Region-Mapping) — G3a-spezifisch

**Fuer G3a-A (Domain-Types):** Der `GameSetupState`-Type soll ein `region: string`-Feld verwenden (MVP: String, nicht Enum). Die 5 Gameplay-Regionen (Plain/Forest/Mountain/Desert/Steppes) aus F64 definieren die legalen Werte, aber der Type bleibt `string` solange das Mapping "Army-List-Region → Gameplay-Region" nicht vollstaendig als Daten-Artefakt existiert.

**Fuer G3a-C (Constants):** `REGION_COMPULSORY_MAP` (F64) und `REGION_TERRAIN_AVAILABILITY` (F65) werden als Konstanten definiert — diese referenzieren die fuenf Gameplay-Regionen, nicht die Army-List-Region-Strings.

**Das Mapping selbst (Army-List-Region → Gameplay-Region) kommt in G3c-A (Initiative-Engine + Region-Engine).** G3a benoetigt es NICHT.

---

## 8. QUELLEN-VERZEICHNIS (in diesem Audit zitiert)

| Quelle | Pfad | Stufe |
|--------|------|:---:|
| GATE_PLAN_G3a | `GATE_PLAN_G3a.md` | Artefakt |
| SPEC_BRIEF_G3 §§G3a-A…E | `SPEC_BRIEF_G3.md` | Artefakt |
| FACT_AUDIT_G3 | `FACT_AUDIT_G3.md` | Artefakt (Parent) |
| DATA_BRIEF_G3 | `DATA_BRIEF_G3.md` | Artefakt |
| Setup Facts (15) | `facts/setup/*.json` | 5 |
| Terrain-&-Setup Facts (7) | `facts/terrain-and-setup/*.json` | 5 |
| Standard-200 Facts (2) | `facts/standard-200/*.json` | 5 |
| Command-&-CP Facts (1) | `facts/command-and-cp/*.json` | 5 |
| Data-Flow Facts (2) | `facts/data-flow/*.json` | 5 |
| Prebuilt-Armies Facts (1) | `facts/prebuilt-armies/*.json` | 5 |
| Troop-Types Facts (1) | `facts/troop-types/*.json` | 5 |
| Protection-Cohesion-Mapping | `data/profile-protection-cohesion-mapping.json` | 2 |
| Table Page 7 | `data/tables/Table_Page_7.json` | 2 |
| Phase-Setup Spec | `specs/01-regelwerk/phase-setup.md` | 4 |
| Terrain-&-Setup Spec | `specs/01-regelwerk/terrain-and-setup.md` | 4 |
| Command-&-CP Spec | `specs/01-regelwerk/command-and-cp.md` | 4 |
| Standard-200 Spec | `specs/01-regelwerk/standard-200.md` | 4 |
| Hidden-Info Spec | `specs/01-regelwerk/hidden-info.md` | 4 |
| Army-Composition Spec | `specs/01-regelwerk/army-composition.md` | 4 |
| Troop-Types Spec | `specs/01-regelwerk/troop-types.md` | 4 |
| Prebuilt-Roster Schema | `schemas/prebuilt-roster.schema.json` | 3 |
| AGENTS.md Constraint 9 | `AGENTS.md` | Architektur |

---

## 9. SELBSTCHECK

| Check | Ergebnis |
|-------|:---:|
| ☐ Alle 26 factIds aus GATE_PLAN_G3a.md geprueft? | ✅ |
| ☐ Alle 26 factIds existieren in `facts/`? | ✅ |
| ☐ Stichproben (10) gegen autoritative Quellen abgeglichen? | ✅ |
| ☐ Daten-Artefakte (2) existieren und sind well-formed? | ✅ |
| ☐ Gaps aus FACT_AUDIT_G3.md auf G3a-Relevanz geprueft? | ✅ (4 Gaps, 2 G3a-relevant) |
| ☐ Kein Code geschrieben? | ✅ |
| ☐ @gate, @version, @generated, @profile gesetzt? | ✅ |
| ☐ Quellen-Verzeichnis vollstaendig? | ✅ |
