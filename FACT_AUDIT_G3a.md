# FACT_AUDIT_G3a — CORE INFRASTRUCTURE (Types, Dice, Constants, Resolver, State)

@gate: G3a
@version: 5
@generated: 2026-08-05
@profile: STATE_MACHINE
@parent-gate: G3
@step: Pipeline [5] CLEANUP (Post-Build)
@previous-version: v4 (2026-08-05, nach G3a-REWORK-CLEANUP-AUDIT-Review); v3 (2026-08-05, REWORK-CLEANUP-AUDIT); v2 (2026-08-05, Pipeline [5] CLEANUP)

> **Auftrag (v2):** Post-Build-Audit nach abgeschlossenem G3a-A…E-Implementierungsdurchlauf.
> Jede @rule factId im IST-Code gegen facts/ prüfen, neue/geänderte factIds seit v1 dokumentieren,
> PRE-BUILD-Prognose vs. IST-Code-Lage abgleichen, Mismatches protokollieren.
> @source: AGENTS.md §[0.6] FACT-AUDIT + §[5] CLEANUP; GATE_PLAN_G3a.md; SPEC_BRIEF_G3.md §§G3a-A…G3a-E

---

## 1. METHODIK (v2)

**v1 (PRE-BUILD):** 26 unique @rule factIds aus den fuenf G3a-Subtask-Spezifikationen (GATE_PLAN_G3a.md) — NUR die Pflicht-Facts, nicht die vom Worker zusätzlich annotierten @rule-Referenzen + 2 Daten-Artefakte (Stufe 2). Jeder factId: Existenz via Dateisystem-Check, Statement gegen autoritative Quelle abgeglichen (Stichproben).

**v2 (POST-BUILD):** Vollständiger Scan aller @rule factIds im IST-Code (`src/domain/types.ts`, `src/constants/*.ts`, `src/engine/core/dice.ts`, `src/engine/core/rng.ts`, `src/engine/setup/roster-resolver.ts`, `src/state/setup-reducer.ts`). Abgleich IST vs. PRE-BUILD-Prognose. Prüfung auf fehlende/überschüssige factIds. FACT_MISMATCH_LOG auf G3a-spezifische Einträge durchsucht.

@source: GATE_PLAN_G3a.md (Subtasks + Rules-Reviewer-Listen); SPEC_BRIEF_G3.md §§G3a-A…G3a-E (Pflicht-Facts); FACT_AUDIT_G3a.md v1

---

## 2. POST-BUILD-ABGLEICH: PRE-BUILD-Prognose vs. IST-Code

### 2.1 G3a-A: Domain-Types — Prognose (15 factIds) vs. IST

**PRE-BUILD-Prognose (v1 §2.1):** 15 factIds: F48, F49, F50, F52, F53, F54, F55, F110, F111, F112, F126, F127, F128, F135, F25

**IST-Code (types.ts) @rule factIds (inkl. G0/G1/G2-Erbe):**
| factId | IST genutzt? | Kommentar |
|--------|:---:|-----------|
| F48 `setup.sequence-order` | ✅ | SETUP_PHASES Enum (Z.134) + GameSetupState (Z.195) |
| F49 `setup.initiative-calculation` | ✅ | InitiativeState (Z.142) |
| F50 `setup.initiative-flow` | ✅ | InitiativeState (Z.142) |
| **F51** `setup.initiative-actions` | ✅ | InitiativeState (Z.142) — **FEHLTE in v1-Prognose** |
| F52 `setup.attacker-defender-roles` | ✅ | InitiativeState (Z.142) |
| F53 `setup.region-selection` | ❌ | Im Type `region: string` implizit, keine @rule-Annotation |
| F54 `setup.end-condition` | ✅ | GameSetupState (Z.195) |
| F55 `setup.hidden-info-transition` | ✅ | GameSetupState (Z.195) |
| **F56** `setup.terrain-selection` | ✅ | TerrainPiece (Z.153) — **FEHLTE in v1-Prognose** |
| F25 `standard-200.setup-sequence` | ✅ | SETUP_PHASES (Z.134) |
| F110 `setup.battle-plans` | ✅ | BattlePlan (Z.163) |
| F111 `terrain-and-setup.battle-plan` | ✅ | BattlePlan (Z.163) |
| **F150** `setup.flank-march` | ✅ | BattlePlan (Z.163) — **FEHLTE in v1-Prognose** |
| F112 `setup.ambush-marker-placement` | ✅ | AmbushMarker (Z.170) |
| **F151** `hidden-info.ambush-marker-state-fields` | ✅ | AmbushMarker (Z.170) — **FEHLTE in v1-Prognose** |
| **F152** `hidden-info.ambush-marker-visibility-model` | ✅ | AmbushMarker (Z.170) — **FEHLTE in v1-Prognose** |
| F126 `setup.deployment-zones` | ✅ | DeploymentState (Z.178) |
| F127 `setup.deployment-order` | ✅ | DeploymentState (Z.178) |
| F128 `setup.deployment-actions` | ✅ | DeploymentState (Z.178) |
| F135 `setup.dismounting-rules` | ✅ | DismountingState (Z.189) |
| F66 `terrain-and-setup.selection-rules` | ✅ | TerrainPiece (Z.153) |

**G3a-A-Ergebnis: 20 @rule-annotierte factIds im IST-Code (21 Tabelleneinträge inkl. F53 ohne @rule). 6 mehr @rule-annotiert als v1-Prognose: F51, F56, F150, F151, F152, F66.**
V1 listete 15 factIds, davon 14 @rule-annotiert im IST-Code (F53 hat keine @rule-Annotation). Der Worker annotierte 6 zusätzliche factIds, die in v1 nicht gelistet waren. F66 (terrain-and-setup.selection-rules) war in v1 bei G3a-C prognostiziert, erscheint aber auch in types.ts mit @rule. Alle factIds existieren in facts/ ✅.

---

### 2.2 G3a-B: Dice-Engine — Prognose (KEINE @rule factIds) vs. IST

**PRE-BUILD-Prognose (v1 §2.2):** Keine @rule factIds — reine Infrastruktur.

**IST-Code:**
- `dice.ts`: KEINE @rule factIds. Nur @source-Referenzen auf AGENTS.md Constraint 9 + SPEC_BRIEF_G3.md.
- `rng.ts` (G0-Erbe): `operational.testing-strategie.seeded-rng-algorithm` (bereits in G0-C3 auditiert)

**Ergebnis: Prognose korrekt ✅. Dice-Engine verwendet keine eigenen @rule factIds.**

---

### 2.3 G3a-C: Setup-Constants — Prognose (8 factIds) vs. IST

**PRE-BUILD-Prognose (v1 §2.3):** F18, F63, F64, F65, F66, F126, F129, F37

**IST-Code @rule factIds (setup.ts + standard-200.ts):**
| factId | IST genutzt? | Standort |
|--------|:---:|----------|
| F18 `standard-200.battlefield-dimensions` | ✅ | standard-200.ts Z.4,11,18; setup.ts Z.6 |
| **F18b** `standard-200.points-per-army` | ✅ | standard-200.ts Z.26 — **NEU (nicht in v1-Prognose)** |
| **F18c** `standard-200.corps-per-army` | ✅ | standard-200.ts Z.33 — **NEU (nicht in v1-Prognose)** |
| F63 `terrain-and-setup.sectors` | ✅ | setup.ts Z.13,23 |
| F64 `terrain-and-setup.region-compulsory` | ✅ | setup.ts Z.60 |
| F65 `terrain-and-setup.region-terrain-availability` | ✅ | setup.ts Z.71 |
| F66 `terrain-and-setup.selection-rules` | ✅ | setup.ts Z.126 |
| F126 `setup.deployment-zones` | ✅ | setup.ts Z.43 |
| F129 `terrain-and-setup.deployment-zone-standard` | ✅ | setup.ts Z.35 |
| F37 `command-and-cp.command-range-values` | ✅ | setup.ts Z.51 |
| F48 `setup.sequence-order` | ✅ | setup.ts Z.140 |

**G3a-C-Ergebnis: 11 factIds im IST-Code. 3 mehr als v1-Prognose: `points-per-army`, `corps-per-army` (beide in standard-200.ts), `sequence-order` (in setup.ts SETUP_PHASE_ORDER).**
Alle 11 existieren in facts/ ✅. Die zwei neuen standard-200 factIds stammen aus der standard-200.ts-Datei, die in v1 nur für F18 gelistet war — der Worker hat korrekt alle @rule-Referenzen in dieser Datei annotiert.

---

### 2.4 G3a-D: Roster→UnitInstance-Resolver — Prognose (2 factIds + 2 Daten-Artefakte) vs. IST

**PRE-BUILD-Prognose (v1 §2.4):** F41, F47 + `profile-protection-cohesion-mapping.json` + `Table_Page_7.json`

**IST-Code (roster-resolver.ts):**
| factId | IST genutzt? |
|--------|:---:|
| F41 `prebuilt-armies.roster-schema` | ✅ (Z.75) |
| F47 `troop-types.type-to-category-mapping` | ✅ (Z.21,76) |
| `profile-protection-cohesion-mapping.json` (Stufe 2) | ✅ (Z.77) |
| `Table_Page_7.json` (Stufe 2) | ✅ (Z.22) |

**Ergebnis: Prognose deckungsgleich ✅. Keine neuen factIds.**

---

### 2.5 G3a-E: Setup-State-Initialisierung + Reducer — Prognose (6 factIds) vs. IST

**PRE-BUILD-Prognose (v1 §2.5):** F05, F06, F48, F54, F55, F25

**IST-Code (setup-reducer.ts + game-state.ts):**
| factId | IST genutzt? | Kommentar |
|--------|:---:|-----------|
| F05 `data-flow.core-sequence` | ✅ | setup-reducer.ts Z.9,18,64,84; game-state.ts Z.50 |
| F06 `data-flow.immutable-state` | ✅ | setup-reducer.ts Z.63,95; game-state.ts Z.51 |
| F48 `setup.sequence-order` | ✅ | setup-reducer.ts Z.28 |
| F54 `setup.end-condition` | ✅ | setup-reducer.ts Z.29 |
| F55 `setup.hidden-info-transition` | ✅ | setup-reducer.ts Z.30 |
| F25 `standard-200.setup-sequence` | ✅ | setup-reducer.ts Z.65 |
| F01 `feature-gates.structure` | ✅ | game-state.ts Z.24 — G0-Erbe, kein G3a-spezifischer Fact |
| F07 `phase-contracts.contract-definition` | ✅ | game-state.ts Z.52 — G0-Erbe |

**Ergebnis: Alle 6 prognostizierten factIds im Code ✅. F01+F07 sind G0-Erbe (game-state.ts), keine neuen G3a-Fakten.**

---

## 3. ZUSAMMENFASSUNG: IST-CODE @rule factIds (POST-BUILD)

### 3.1 G3a-spezifische factIds (NUR die in G3a-Subtasks eingeführt/genutzt)

| # | factId | Domain | Eingeführt in | Existiert? |
|:--:|--------|--------|:---:|:---:|
| 1 | `operational.setup.sequence-order` (F48) | setup/ | G3a-A | ✅ |
| 2 | `operational.setup.initiative-calculation` (F49) | setup/ | G3a-A | ✅ |
| 3 | `operational.setup.initiative-flow` (F50) | setup/ | G3a-A | ✅ |
| 4 | `operational.setup.initiative-actions` (F51) | setup/ | G3a-A | ✅ |
| 5 | `operational.setup.attacker-defender-roles` (F52) | setup/ | G3a-A | ✅ |
| 6 | `operational.setup.region-selection` (F53) | setup/ | G3a-A | ✅ |
| 7 | `operational.setup.end-condition` (F54) | setup/ | G3a-A | ✅ |
| 8 | `operational.setup.hidden-info-transition` (F55) | setup/ | G3a-A | ✅ |
| 9 | `operational.setup.terrain-selection` (F56) | setup/ | G3a-A | ✅ |
| 10 | `operational.setup.battle-plans` (F110) | setup/ | G3a-A | ✅ |
| 11 | `operational.terrain-and-setup.battle-plan` (F111) | terrain-and-setup/ | G3a-A | ✅ |
| 12 | `operational.setup.ambush-marker-placement` (F112) | setup/ | G3a-A | ✅ |
| 13 | `operational.setup.deployment-zones` (F126) | setup/ | G3a-A, G3a-C | ✅ |
| 14 | `operational.setup.deployment-order` (F127) | setup/ | G3a-A | ✅ |
| 15 | `operational.setup.deployment-actions` (F128) | setup/ | G3a-A | ✅ |
| 16 | `operational.setup.dismounting-rules` (F135) | setup/ | G3a-A | ✅ |
| 17 | `operational.setup.flank-march` (F150) | setup/ | G3a-A | ✅ |
| 18 | `operational.hidden-info.ambush-marker-state-fields` (F151) | hidden-info/ | G3a-A | ✅ |
| 19 | `operational.hidden-info.ambush-marker-visibility-model` (F152) | hidden-info/ | G3a-A | ✅ |
| 20 | `operational.standard-200.setup-sequence` (F25) | standard-200/ | G3a-A, G3a-E | ✅ |
| 21 | `operational.standard-200.battlefield-dimensions` (F18) | standard-200/ | G3a-C | ✅ |
| 22 | `operational.standard-200.points-per-army` | standard-200/ | G3a-C | ✅ |
| 23 | `operational.standard-200.corps-per-army` | standard-200/ | G3a-C | ✅ |
| 24 | `operational.terrain-and-setup.sectors` (F63) | terrain-and-setup/ | G3a-C | ✅ |
| 25 | `operational.terrain-and-setup.region-compulsory` (F64) | terrain-and-setup/ | G3a-C | ✅ |
| 26 | `operational.terrain-and-setup.region-terrain-availability` (F65) | terrain-and-setup/ | G3a-C | ✅ |
| 27 | `operational.terrain-and-setup.selection-rules` (F66) | terrain-and-setup/ | G3a-C | ✅ |
| 28 | `operational.terrain-and-setup.deployment-zone-standard` (F129) | terrain-and-setup/ | G3a-C | ✅ |
| 29 | `operational.command-and-cp.command-range-values` (F37) | command-and-cp/ | G3a-C | ✅ |
| 30 | `operational.prebuilt-armies.roster-schema` (F41) | prebuilt-armies/ | G3a-D | ✅ |
| 31 | `operational.troop-types.type-to-category-mapping` (F47) | troop-types/ | G3a-D | ✅ |
| 32 | `operational.data-flow.core-sequence` (F05) | data-flow/ | G3a-E | ✅ |
| 33 | `operational.data-flow.immutable-state` (F06) | data-flow/ | G3a-E | ✅ |

**G3a-spezifisch: 33 unique factIds (v1: 26 prognostiziert in GATE_PLAN_G3a.md über alle Subtasks; v2: 7 zusätzlich im IST-Code identifiziert: F51, F56, F150, F151, F152, standard-200 points-per-army, standard-200 corps-per-army). Alle 33 existieren in facts/ als source-locked JSON-Dateien ✅.**

### 3.2 Infrastruktur-Erbe aus G0/G1/G2 (keine G3a-Fakten, aber im IST-Code @rule-annotiert)

| factId | Genutzt in | Gate-Herkunft |
|--------|-----------|:---:|
| `operational.geometry.measurement-ud-scale` | types.ts, constants/geometry.ts, engine/core/geometry.ts | G0 |
| `operational.geometry.orientation` | types.ts, constants/geometry.ts, engine/core/facing.ts | G0 |
| `operational.units-and-bases.base-profile-schema` | types.ts | G0 |
| `operational.troop-types.categories` | types.ts, constants/troop-types.ts | G0 |
| `operational.troop-types.quality` | types.ts | G0 |
| `operational.troop-types.protection-table` | types.ts, constants/troop-types.ts | G0 |
| `operational.troop-types.cohesion-table` | types.ts, constants/troop-types.ts | G0 |
| `operational.testing-strategie.seeded-rng-algorithm` | engine/core/rng.ts | G0 |
| `product.feature-gates.structure` | constants/capabilities.ts, state/game-state.ts | G0 |
| `operational.phase-contracts.contract-definition` | state/game-state.ts | G0 |
| `operational.prebuilt-armies.roster-assyrian-200` | engine/army/roster-loader.ts | G2 |
| `operational.prebuilt-armies.roster-bedouin-200` | engine/army/roster-loader.ts | G2 |
| `operational.prebuilt-armies.roster-phoenician-200` | engine/army/roster-loader.ts | G2 |
| `operational.prebuilt-armies.roster-indus-valley-200` | engine/army/roster-loader.ts | G2 |

**13 Infrastruktur-FactIds aus früheren Gates. Keiner davon wurde in G3a neu eingeführt — alle existierten bereits. 0 fehlend ✅.**

---

## 4. QUELLEN-KONSISTENZ-PRÜFUNG (Stichproben — v2 erweitert)

| factId | Claim im Statement | Autoritative Quelle (Spec) | Match? |
|--------|--------------------|-----------------------------|:---:|
| `setup.initiative-calculation` (F49) | Commander Values: Ordinary=0, Competent=+1, Brilliant=+2, Strategist=+2. `floor(sum/2) + Strategist + Scouting` | `phase-setup.md` §initiative-calculation + `command-and-cp.md` | ✅ GAP-01 dokumentiert |
| `setup.initiative-flow` (F50) | 1D6 je Spieler + Differenz (max +4). Gewinner waehlt Rolle+Region | `phase-setup.md` §initiative-flow | ✅ |
| `setup.initiative-actions` (F51) | ROLL_INITIATIVE, CHOOSE_ROLE | `phase-setup.md` §initiative-actions | ✅ |
| `setup.terrain-selection` (F56) | Defender wählt 2-4+Compulsory, Attacker 2-4 | `terrain-and-setup.md` §terrain-selection | ✅ |
| `setup.flank-march` (F150) | Corps auf flank-march, Edge left/right, Turn-2-Ankunft | `phase-setup.md` §flank-march | ✅ |
| `hidden-info.ambush-marker-state-fields` (F151) | owner, position, corpsId, isFake — privates canonical-Feld | `hidden-info.md` §ambush | ✅ |
| `hidden-info.ambush-marker-visibility-model` (F152) | Marker sichtbar, Inhalt PRIVAT | `hidden-info.md` §visibility | ✅ |
| `standard-200.battlefield-dimensions` (F18) | 30 × 20 UD | `standard-200.md` | ✅ |
| `standard-200.points-per-army` | 200 | `standard-200.md` | ✅ |
| `standard-200.corps-per-army` | 3 | `standard-200.md` | ✅ |
| `terrain-and-setup.deployment-zone-standard` (F129) | Light: 0 UD Flanke, ≤7 UD Edge. Andere: ≥4 UD Flanke, ≤5 UD Edge | `terrain-and-setup.md` §deployment | ✅ |
| `command-and-cp.command-range-values` (F37) | Ordinary=4, Competent=6, Brilliant=8, Strategist=8 UD | `command-and-cp.md` | ✅ |
| `terrain-and-setup.sectors` (F63) | 6 Sektoren a 10×10 UD | `terrain-and-setup.md` §sectors | ✅ |
| `setup.battle-plans` (F110) | left/center/right/flank-march, PRIVAT, min 1 Corps auf Feld | `phase-setup.md` §battle-plans | ✅ |
| `setup.end-condition` (F54) | Beide CONFIRM_SETUP → Turn 1 | `phase-setup.md` §end-condition | ✅ |
| `setup.hidden-info-transition` (F55) | canonicalState + playerView(pid) | `phase-setup.md` + `hidden-info.md` | ✅ |
| `prebuilt-armies.roster-schema` (F41) | ROOT: rosterId, corps[3], camp, pointBreakdown. CORPS: corpsId, commander, units[] | `schemas/prebuilt-roster.schema.json` | ✅ |

**Ergebnis: 17/17 Stichproben konsistent. Keine neuen TIER-1-Mismatches.**

---

## 5. GAPS UND ISSUES (v2 — Post-Build-Update)

### 5.1 GAP-01: Strategist-CV-Notation (⚠️ DOKUMENTARISCH — unverändert seit v1)

| # | factId | Issue | Status |
|:--:|--------|-------|:---:|
| GAP-01 | `setup.initiative-calculation` (F49) | Fact listet Strategist=+2 (identisch mit Brilliant). Für Initiative: CV=+2, +1 als SEPARATER Strategist-Bonus. Code löst korrekt: Commander.quality='strategist' → commandValue=8 (Brilliant-Wert), Initiative-Engine (G3c-A) wird separaten +1-Bonus addieren. | 🟢 DOKUMENTARISCH. Kein Code-Fix nötig. |

### 5.2 GAP-02: Army-List-Region → Gameplay-Region Mapping (🔴 DATEN-GAP — unverändert seit v1)

| # | Issue | Status |
|:--:|-------|:---:|
| GAP-02 | Roster-Feld `region: "Ancient Period"` nicht auf Gameplay-Region (Plain/Forest/Mountain/Desert/Steppes) gemappt. `GameSetupState.region: string | null` (MVP: String). Das Mapping kommt in G3c-A (Initiative-Engine + Region-Engine). | 🔴 DATEN-DESIGN-GAP. Kein Fact-Gap. G3a-C definiert REGION_COMPULSORY_MAP + REGION_AVAILABILITY_MAP für die fuenf Gameplay-Regionen. |

### 5.3 GAP-03: Terrain-Groessen-Defaults (🟡 IMPLEMENTIERUNG — unverändert seit v1)

| # | Issue | Status |
|:--:|-------|:---:|
| GAP-03 | F61 (element-size) definiert generische Size-Bounds, `Table_Page_72.json` enthält konkrete Default-Größen. G3a-C hat keine Terrain-Defaults definiert (kommt in G3b-D). | 🟡 IMPLEMENTIERUNG. Kein Fact-Gap. |

### 5.4 v1-Prognose-Lücken (🟢 GESCHLOSSEN — 7 factIds nachgetragen)

| # | Issue | Status |
|:--:|-------|:---:|
| v2-FINDING-01 | PRE-BUILD-Audit (v1) listete 26 factIds. IST-Code enthält 33 G3a-spezifische factIds. 7 wurden in v1 nicht prognostiziert: F51, F56, F150, F151, F152, `points-per-army`, `corps-per-army`. Alle 7 existieren in facts/. Kein Fact-Gap — reiner Dokumentations-Lücken-Fix. | 🟢 GESCHLOSSEN. Alle 7 in diesem v2-Audit nachgetragen. |

### 5.5 FACT_MISMATCH_LOG — G3a-Review-Einträge
(20 Einträge in 5 fachlichen Sektionen; 0 offene TIER-1-Fact-Mismatches;
 + 2 historische Prozess-Allowlist-Findings in G3a-REWORK-CLEANUP-AUDIT)

| Sektion | Typ | G3a-Einträge | Offene Mismatches? |
|---------|-----|:---:|:---:|
| G3a-PLAN_REVIEW | @code-reviewer | F01 (rng.ts Größe), F02 (DATA_BRIEF-Deckung), F02b (game-state.ts Größe), F03 (Phantom-Referenz), N01 (Abhängigkeits-Doku), CONSTRAINT-11 (Setup-Reducer) | 0 — alle INFO/MINOR |
| G3a-A | @code-reviewer | ALLOWLIST-VIOLATION (FACT_MISMATCH_LOG.md/GENERATED_SPECS.md extra), 80%-WARNUNG types.ts, 80%-WARNUNG setup-types.test.ts | 0 — 1 ALLOWLIST (kein Fact-Mismatch), 2 SIZE-WARNINGS |
| G3a-C | @code-reviewer | 80%-WARNUNG setup.ts, 80%-WARNUNG setup-constants.test.ts, MINOR T7-Testabdeckung (Regionenauswahl) | 0 — SIZE-WARNINGS / MINOR |
| G3a-C-REWORK | @rules-reviewer | RESOLVED F1 (Mountain hills-Key), RESOLVED F2 (Steppes hills-Key), REGRESSION-CHECK bestanden | 0 — beide RESOLVED ✅ |
| G3a-E | @code-reviewer | 80%-WARNUNG setup-reducer.test.ts, 80%-WARNUNG capabilities.ts, ALLOWLIST-EXTRA (domain-context.md), MINOR (never-Exhaustiveness), INFO (8 statt 7 Tests) | 0 — SIZE-WARNINGS / MINOR / INFO |
| **G3a-REWORK-CLEANUP-AUDIT** | @code-reviewer | 🔴 F1 ALLOWLIST-VIOLATION (GOLDEN_ACTIONS_G3a.md unerlaubt modifiziert), 🟡 F2 SELBSTCHECK-WIDERSPRUCH (§10 vs. §5.5) | **N/A — historische Prozess-Allowlist-Findings, keine TIER-1-Fact-Mismatches** |

**Ergebnis: 20 Einträge in den fünf fachlichen G3a-Review-Sektionen (G3a-PLAN_REVIEW, G3a-A, G3a-C, G3a-C-REWORK, G3a-E). 0 offene TIER-1-Fact-Mismatches — sämtliche Findings sind SIZE-WARNINGS, MINOR, INFO, RESOLVED oder ALLOWLIST-Extras. Zusätzlich dokumentiert die historische G3a-REWORK-CLEANUP-AUDIT-Sektion (seit v4) 2 Prozess-Allowlist-Findings (F1: GOLDEN_ACTIONS_G3a.md unerlaubt modifiziert; F2: Selbstcheck §10 vs. §5.5-Widerspruch). Keine TIER-1-Fact-Mismatches. ✅**

@source: FACT_MISMATCH_LOG.md Z.616–679 (5 fachliche G3a-Sektionen), Z.683–763 (G3a-REWORK-CLEANUP-AUDIT)

---

## 6. COVERAGE-MATRIX (v2 — Post-Build)

| Subtask | factIds PRE-BUILD (v1) | factIds IST-CODE (v2) | Diff | Daten-Artefakte | Verdict |
|---------|:---:|:---:|:---:|:---:|:---:|
| **G3a-A** (Domain-Types) | 15 | 20 @rule-annotiert (21 Tabelleneinträge) | +6 @rule vs. v1 (F51,F56,F150,F151,F152,F66); F53 gelistet aber ohne @rule | — | ✅ Alle existieren |
| **G3a-B** (Dice-Engine) | 0 | 0 | 0 | — | ✅ N/A |
| **G3a-C** (Setup-Constants) | 8 | 11 | +3 (points-per-army, corps-per-army, sequence-order) | — | ✅ Alle existieren |
| **G3a-D** (Roster-Resolver) | 2 | 2 | 0 | 2/2 | ✅ Deckungsgleich |
| **G3a-E** (State-Init) | 6 | 6 | 0 | — | ✅ Deckungsgleich |

**G3a-Infrastruktur-Erbe (G0/G1/G2):** 13 factIds, alle existieren, keine G3a-spezifisch.
**G3a-Daten-Artefakte (Stufe 2):** 2/2 (`profile-protection-cohesion-mapping.json`, `Table_Page_7.json`).

### Mehrfachnutzung (legitim):
- F48: G3a-A, G3a-C, G3a-E
- F54, F55: G3a-A, G3a-E
- F25: G3a-A, G3a-E
- F126: G3a-A, G3a-C
- F66: G3a-A, G3a-C

---

## 7. VERDICT (v2 — Post-Build)

```
╔══════════════════════════════════════════════════════════════╗
║  FACT_AUDIT_G3a — VERDICT (v2, Post-Build)                  ║
╠══════════════════════════════════════════════════════════════╣
║  Status:    ✅ PASS                                          ║
║  Facts:     33/33 G3a-spezifische existieren,                ║
║             13/13 Infrastruktur-Erbe existieren,             ║
║             ALLE source-locked                               ║
║  Daten:     2/2 Daten-Artefakte existieren (Stufe 2)         ║
║  Konsistenz: 17/17 Stichproben match autoritative Quellen    ║
║  v1→v2-Diff: 7 factIds nachgetragen, 0 neue Fact-Gaps       ║
║  Build-Mismatches: 0 (FACT_MISMATCH_LOG clean für G3a)      ║
║  Blocker:    0                                                ║
║  Gaps:       GAP-01 (dokumentarisch), GAP-02 (Daten-Design,  ║
║              G3c-A), GAP-03 (Implementierung, G3b-D)         ║
║  Typecheck:  clean (tsc --noEmit)                            ║
║  Tests:      343/343 gruen (29 Files)                        ║
║  Madge:      Keine zirkulären Imports                        ║
║                                                              ║
║  G3a BUILD IST ABGESCHLOSSEN.                                ║
║  Alle Facts für Types, Dice-Engine, Constants, Resolver      ║
║  und State-Init sind source-locked, validiert und im IST-    ║
║  Code korrekt @rule-referenziert.                            ║
║  Kein offener Fact-Mismatch blockiert G3b.                   ║
╚══════════════════════════════════════════════════════════════╝
```

---

## 8. EMPFEHLUNGEN FÜR G3b

1. **GAP-02 (Region-Mapping):** In G3c-A (Initiative-Engine) auflösen. `GameSetupState.region` ist `string | null` — die 5 Gameplay-Regionen aus F64 definieren die legalen Werte. Mapping-Tabelle in `data/army-list-region-mapping.json` (exists in facts/terrain-and-setup/) prüfen.

2. **GAP-03 (Terrain-Größen):** In G3b-D (Terrain-Placement) die konkreten Default-Größen aus `Table_Page_72.json` verwenden.

3. **GAP-01 (Strategist-CV):** Bereits korrekt im Code. Commander.quality='strategist' hat commandValue=8 (Brilliant-Wert via COMMAND_RANGE in setup.ts). Initiative-Engine (G3c-A) muss den separaten +1-Strategist-Bonus in der Initiative-Summe addieren.

4. **Keine neuen Fact-Extractions nötig.** Alle 33 G3a-factIds existieren bereits. Keine neuen Fakten wurden im Build synthetisiert.

---

## 9. QUELLEN-VERZEICHNIS (in diesem Audit zitiert)

| Quelle | Pfad | Stufe |
|--------|------|:---:|
| GATE_PLAN_G3a | `GATE_PLAN_G3a.md` | Artefakt |
| SPEC_BRIEF_G3 §§G3a-A…E | `SPEC_BRIEF_G3.md` | Artefakt |
| FACT_AUDIT_G3a v1 | `FACT_AUDIT_G3a.md` (version 1) | Artefakt |
| FACT_MISMATCH_LOG | `FACT_MISMATCH_LOG.md` | Artefakt |
| Setup Facts (25) | `facts/setup/*.json` | 5 |
| Terrain-&-Setup Facts (77) | `facts/terrain-and-setup/*.json` | 5 |
| Standard-200 Facts (19) | `facts/standard-200/*.json` | 5 |
| Command-&-CP Facts (22) | `facts/command-and-cp/*.json` | 5 |
| Data-Flow Facts (24) | `facts/data-flow/*.json` | 5 |
| Prebuilt-Armies Facts (6) | `facts/prebuilt-armies/*.json` | 5 |
| Troop-Types Facts (28) | `facts/troop-types/*.json` | 5 |
| Hidden-Info Facts (24) | `facts/hidden-info/*.json` | 5 |
| Geometry Facts (10) | `facts/geometry/*.json` | 5 |
| Units-and-Bases Facts (13) | `facts/units-and-bases/*.json` | 5 |
| Phase-Contracts Facts (35) | `facts/phase-contracts/*.json` | 5 |
| Feature-Gates Facts (13) | `facts/feature-gates/*.json` | 5 |
| Testing-Strategie Facts (26) | `facts/testing-strategie/*.json` | 5 |
| Protection-Cohesion-Mapping | `data/profile-protection-cohesion-mapping.json` | 2 |
| Table Page 7 | `data/tables/Table_Page_7.json` | 2 |
| Phase-Setup Spec | `specs/01-regelwerk/phase-setup.md` | 4 |
| Terrain-&-Setup Spec | `specs/01-regelwerk/terrain-and-setup.md` | 4 |
| Command-&-CP Spec | `specs/01-regelwerk/command-and-cp.md` | 4 |
| Standard-200 Spec | `specs/01-regelwerk/standard-200.md` | 4 |
| Hidden-Info Spec | `specs/01-regelwerk/hidden-info.md` | 4 |
| Prebuilt-Roster Schema | `schemas/prebuilt-roster.schema.json` | 3 |
| ADR-010 (RNG) | `architecture/adrs/ADR-010-seeded-rng.md` | 4 |
| AGENTS.md | `AGENTS.md` | Architektur |
| IST-Code (6 Dateien) | `src/domain/types.ts`, `src/constants/setup.ts`, `src/constants/standard-200.ts`, `src/engine/core/dice.ts`, `src/engine/setup/roster-resolver.ts`, `src/state/setup-reducer.ts` | Code |

---

## 10. SELBSTCHECK (v2)

| Check | Ergebnis |
|-------|:---:|
| ☐ Alle @rule factIds im G3a-IST-Code identifiziert? | ✅ (33 G3a + 13 Infrastruktur-Erbe = 46 total) |
| ☐ Alle 46 factIds existieren in facts/? | ✅ |
| ☐ Stichproben (17) gegen autoritative Quellen abgeglichen? | ✅ |
| ☐ PRE-BUILD-Prognose (v1) mit IST-Code abgeglichen? | ✅ (7 Lücken geschlossen) |
| ☐ FACT_MISMATCH_LOG auf G3a-Relevanz geprüft? | ✅ (20 Review-Einträge in 5 fachlichen Sektionen; 0 offene TIER-1-Fact-Mismatches; 2 historische Prozess-Allowlist-Findings in G3a-REWORK-CLEANUP-AUDIT dokumentiert) |
| ☐ Daten-Artefakte (2) existieren und sind well-formed? | ✅ |
| ☐ Gaps (GAP-01…03) Status aktualisiert? | ✅ (unverändert) |
| ☐ typecheck + npm test ausgeführt? | ✅ (clean, 343/343) |
| ☐ Kein Code geändert (reines Audit)? | ✅ |
| ☐ @gate, @version, @generated, @profile gesetzt? | ✅ |
| ☐ Quellen-Verzeichnis vollständig? | ✅ |
