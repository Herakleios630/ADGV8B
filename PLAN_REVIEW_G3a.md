# PLAN_REVIEW — G3a: CORE INFRASTRUCTURE

@gate: G3a
@version: 1
@generated: 2026-08-05
@step: Pipeline [2.5] 4-Augen-Review + SIZE-CHECK
@reviewer: @worker-pro (4-Augen)
@profile: STATE_MACHINE

---

## ═══ VERDICT: ✅ PASS ═══

Kein Blocker. Kein Senior-Split erforderlich. Alle 7 mechanischen Checks gruen.
4 Advisories (2 Warnings, 2 Notes) — siehe §Anomalien.

---

## 1. CHECK 1 — Plan vs. Datenbrief

**Frage:** Stimmt GATE_PLAN_G3a.md mit DATA_BRIEF_G3a.md ueberein?

| Plan-Behauptung | DATA_BRIEF-Deckung | Match? |
|:---|---|:---:|
| 5 Subtasks (G3a-A…E) | §3.1–§3.5 (Daten→Code-Mapping pro Subtask) | ✅ |
| Types.ts +~120 Z | §2.8 (IST 221 Z, +120 = ~341 Z) | ✅ |
| Dice-Engine wrappt rng.ts | §2.6 („✅ PERFEKT WRAPPBAR") | ✅ |
| Setup-Constants referenzieren standard-200.ts | §2.7 („nicht duplizieren!") | ✅ |
| Resolver: 27 UnitInstances Assyrian | §2.1 („count-Summe = 27") | ✅ |
| Resolver: Protection/Cohesion aus JSON | §2.2 („25 Einträge") | ✅ |
| Resolver: BaseProfile aus Table_Page_7 | §2.3 („12 Zeilen + Mapping nötig") | ✅ |
| SETUP_PHASE_ORDER importiert SetupPhase | §6.3 („ZIRKULÄRER IMPORT? … Ist OK") | ✅ |
| CATEGORY_PROTECTION/COHESION werden NICHT verwendet | §2.7 („sind obsolet für G3a-D") + §6.4 | ✅ |
| game-state.ts 293 Z → ≤200 Z | §3.5 („~160 Z nach Extraktion") + Gap #7 | ✅ |
| START_SETUP initialisiert game | §3.5 („ruft createInitialSetupState() auf") | ✅ |
| 7 offene Gaps → alle durch 5 Subtasks addressiert | §4 (Tabelle Gaps #1–#11) | ✅ |

**Ergebnis: 12/12 Plan-Behauptungen durch DATA_BRIEF gedeckt. ✅**

@source: GATE_PLAN_G3a.md; DATA_BRIEF_G3a.md

---

## 2. CHECK 2 — AUTO-Aktionen → Subtask-Mapping

**Frage:** Jede GOLDEN_ACTIONS_G3a-AUTO-Aktion G3a-A01…A05 hat genau einen Subtask?

| Aktion | Subtask | Match? | Dateien (Plan) |
|:---|---|:---:|---|
| **G3a-A01** SETUP-STATE-SCHEMA DEFINIEREN | **G3a-A** Domain-Types | ✅ | types.ts (ÄNDERN), setup-types.test.ts (NEU) |
| **G3a-A02** DICE-ENGINE BEREITSTELLEN | **G3a-B** Dice-Engine | ✅ | dice.ts (NEU), dice.test.ts (NEU) |
| **G3a-A03** SETUP-KONSTANTEN DEFINIEREN | **G3a-C** Setup-Constants | ✅ | setup.ts (NEU), setup-constants.test.ts (NEU) |
| **G3a-A04** ROSTER→UNITINSTANCES AUFLOESEN | **G3a-D** Roster-Resolver | ✅ | roster-resolver.ts (NEU), test (NEU) |
| **G3a-A05** SETUP-STATE INITIALISIEREN | **G3a-E** State-Init + Extraction | ✅ | setup-reducer.ts (NEU), game-state.ts (ÄNDERN), test (NEU) |

**Ergebnis: 5/5 AUTO-Aktionen 1:1 auf Subtasks gemappt. Keine Aktion ohne Subtask. Keine verwaisten Subtasks. ✅**

@source: GOLDEN_ACTIONS_G3a.md; GATE_PLAN_G3a.md §Subtask-Liste

---

## 3. CHECK 3 — Dateianzahl pro Subtask

**Frage:** Jeder Subtask ≤3 Dateien?

| Subtask | Dateien | Count | Limit | Status |
|:---|:---|---:|:---:|:---:|
| G3a-A | types.ts, setup-types.test.ts | 2 | 3 | ✅ |
| G3a-B | dice.ts, dice.test.ts | 2 | 3 | ✅ |
| G3a-C | setup.ts, setup-constants.test.ts | 2 | 3 | ✅ |
| G3a-D | roster-resolver.ts, roster-resolver.test.ts | 2 | 3 | ✅ |
| G3a-E | setup-reducer.ts, game-state.ts, setup-reducer.test.ts | 3 | 3 | ✅ |

**Ergebnis: Alle 5 Subtasks ≤3 Dateien. Maximum = 3 (G3a-E), exakt am Limit. ✅**

@source: GATE_PLAN_G3a.md §Subtask-Dateien

---

## 4. CHECK 4 — Feature-Dichte

**Frage:** Erstmalig Domain ≤2 Features? Routine ≤4?

| Subtask | Worker | Domain-Status | Features | Limit | Status |
|:---|:---|:---|---:|:---:|:---:|
| G3a-A | @worker-pro | Domain-Start (Setup-Types) | 1 | 2 | ✅ |
| G3a-B | @worker-pro | Erst-Domain (Core Dice) | 1 | 2 | ✅ |
| G3a-C | @worker | Routine | 1 | 4 | ✅ |
| G3a-D | @worker-pro | Erst-Domain (Engine/Setup) | 1 | 2 | ✅ |
| G3a-E | @worker-pro | State-Refactoring (Erst-Domain) | 1 | 2 | ✅ |

**Ergebnis: Alle Subtasks innerhalb Feature-Dichte-Limits. Kein Split noetig. ✅**

@source: GATE_PLAN_G3a.md §Subtask-Features

---

## 5. CHECK 5 — Dateigroessen (SIZE-CHECK)

**Frage:** IST-Groesse + geplante Addition ≤ Limit? Warnungen bei >80%?

### 5.1 Existierende Dateien (IST gemessen am 2026-08-05)

| Datei | IST (Z) | Geplant | Nachher (Z) | Limit | % | Status |
|:---|---:|---:|---:|---:|---:|:---:|
| `src/domain/types.ts` | 221 | +120 | ~341 | 400 | **85.3%** | ⚠️ W01 |
| `src/state/game-state.ts` | 293 | −180 (Extraktion) | ~160 | 300 | 53.3% | ✅ |
| `src/engine/core/rng.ts` | 157 | 0 | 157 | 200 | 78.5% | ✅ |

### 5.2 Neue Dateien

| Datei | Geplant (max Z) | Limit | % (worst) | Status |
|:---|---:|---:|---:|:---:|
| `src/engine/core/dice.ts` | ≤100 | 200 | 50.0% | ✅ |
| `src/constants/setup.ts` | ≤150 | 200 | 75.0% | ✅ |
| `src/engine/setup/roster-resolver.ts` | ≤150 | 200 | 75.0% | ✅ |
| `src/state/setup-reducer.ts` | ≤250 | 300 | **83.3%** | ⚠️ W02 |

### 5.3 Testdateien (Konstanten/Barrel — beliebig laut AGENTS.md)

| Datei | Geplant (max Z) | Status |
|:---|---:|:---:|
| `src/domain/__tests__/setup-types.test.ts` | ≤150 | ✅ |
| `src/engine/core/__tests__/dice.test.ts` | ≤100 | ✅ |
| `src/constants/__tests__/setup-constants.test.ts` | ≤80 | ✅ |
| `src/engine/setup/__tests__/roster-resolver.test.ts` | ≤150 | ✅ |
| `src/state/__tests__/setup-reducer.test.ts` | ≤150 | ✅ |

**Ergebnis: Keine Datei ueberschreitet ihr Limit. 2 Dateien ueber 80%-Schwelle (W01, W02) — siehe §Anomalien. Kein Blocker. ✅**

### 5.4 Spezifische Pruefpunkte

| Pruefpunkt | Erwartung | Ergebnis |
|:---|---|:---:|
| types.ts 221 + 120 < 400? | 341 < 400 | ✅ (85%, ⚠️ W01) |
| game-state.ts MUSS extrahiert werden | G3a-E extrahiert ~180 Z | ✅ |
| rng.ts NICHT erweitert? | dice.ts NEU, rng.ts unveraendert | ✅ |

@source: IST-Zeilen via `Get-Content *.ts | Measure-Object -Line`; Limits aus AGENTS.md (Engine:200, State:300, Types:400); GATE_PLAN_G3a.md §Subtask-Dateien

---

## 6. CHECK 6 — Abhaengigkeiten

**Frage:** Abhaengigkeitskette logisch korrekt? Keine zirkulaeren Abhaengigkeiten?

```
G3a-A (Types)         ← KEINE Abhaengigkeiten (first)
    ├── G3a-B (Dice)   ← G3a-A (Types: SeededRng bereits in rng.ts, DiceResult via G3a-A)
    ├── G3a-C (Const.) ← G3a-A (SetupPhase-Type aus types.ts)
    ├── G3a-D (Resolver)← G3a-A (UnitInstance, PrebuiltRoster, BaseProfile aus types.ts)
    │                     ← Daten: profile-protection-cohesion-mapping.json, Table_Page_7.json
    └── G3a-E (State)  ← G3a-A (Types), G3a-D (resolveRosterToUnits())
```

| Abhaengigkeit (Plan) | Tatsaechliche Quelle | Korrekt? |
|:---|---|:---:|
| G3a-B → G3a-A | types.ts (DiceResult-Type, SeededRng-Type) | ✅ |
| G3a-C → G3a-A | types.ts (SetupPhase-Enum für SETUP_PHASE_ORDER) | ✅ |
| G3a-D → G3a-A | types.ts (UnitInstance, PrebuiltRoster, BaseProfile) | ✅ |
| G3a-D → G3a-C | 🔶 Plan sagt „BaseProfile" — BaseProfile ist in types.ts (G3a-A), nicht in constants/setup.ts (G3a-C) | 🔶 N01 |
| G3a-E → G3a-A, G3a-D | types.ts + roster-resolver.ts | ✅ |

**Ergebnis: Abhaengigkeitskette logisch korrekt. Build-Reihenfolge (A→B, A→C, A→D, D→E) deterministisch. Keine Zirkel. Eine Ungenauigkeit im Plan (N01) — siehe §Anomalien. ✅**

### Zirkulaere-Import-Pruefung

| Import-Pfad | Zirkulaer? |
|:---|---|
| `constants/setup.ts` importiert `SetupPhase` aus `domain/types.ts` | 🔷 Potentiell — aber Types sind keine Code-Logik. DATA_BRIEF §6.3: „Ist OK". |
| `engine/setup/roster-resolver.ts` importiert Types aus `domain/types.ts` | Kein Rueck-Import. ✅ |
| `state/setup-reducer.ts` importiert Types + Resolver | Kein Rueck-Import von state → engine → state. ✅ |

**Ergebnis: Keine tatsaechlichen zirkulaeren Imports. Der Types→Constants-Import ist ein Daten-Import (SetupPhase-Enum), kein logischer Zirkel. ✅**

@source: GATE_PLAN_G3a.md §Abhaengigkeiten; SPEC_BRIEF_G3.md §G3a-A…E Abhaengigkeits-Angaben; DATA_BRIEF_G3a.md §6.3

---

## 7. CHECK 7 — Kein PASS_2 eingeplant + SPEC_BRIEF-Sektionen vorhanden

### 7.1 PASS_2-Pruefung

| Subtask | PASS_2 enthalten? | @source |
|:---|:---:|---|
| G3a-A | ❌ Kein PASS_2 | GATE_PLAN: „Setup-Types" (Foundation) |
| G3a-B | ❌ Kein PASS_2 | GATE_PLAN: Dice-Engine (Infrastruktur) |
| G3a-C | ❌ Kein PASS_2 | GATE_PLAN: Setup-Constants |
| G3a-D | ❌ Kein PASS_2 | GATE_PLAN: Roster-Resolver |
| G3a-E | ❌ Kein PASS_2 | GATE_PLAN: State-Init + Extraction |

**Ergebnis: 0 PASS_2-Aktionen in G3a. G3-A12, G3-P2-01…07 explizit ausgeschlossen (SPEC_BRIEF-G3-Selbstcheck). ✅**

### 7.2 SPEC_BRIEF-Sektionen

| Subtask | SPEC_BRIEF-Sektion | Vollstaendig? |
|:---|---|:---:|
| G3a-A | SPEC_BRIEF_G3.md §G3a-A (Z.15–28) | ✅ |
| G3a-B | SPEC_BRIEF_G3.md §G3a-B (Z.31–43) | ✅ |
| G3a-C | SPEC_BRIEF_G3.md §G3a-C (Z.46–57) | ✅ |
| G3a-D | SPEC_BRIEF_G3.md §G3a-D (Z.60–71) | ✅ |
| G3a-E | SPEC_BRIEF_G3.md §G3a-E (Z.74–85) | ✅ |

**Ergebnis: Alle 5 Subtasks haben vollstaendige SPEC_BRIEF-Sektionen. ✅**

### 7.3 INTERACTION_BRIEF-Verweise

| Subtask | INTERACTION_BRIEF-Referenz | Status |
|:---|---|:---:|
| G3a-A | INTERACTION_BRIEF_G3.md §SETUP-SCREEN Grundattribute | ✅ (Parent-Dokument) |
| G3a-B | INTERACTION_BRIEF_G3.md §DESIGN (Dice-Engine) | ✅ |
| G3a-C | — (pure Konstanten) | ✅ (nicht noetig) |
| G3a-D | — (pure Engine) | ✅ (nicht noetig) |
| G3a-E | — (pure State) | ✅ (nicht noetig) |

**Ergebnis: G3a hat keine UI-Subtasks — INTERACTION_BRIEF-Referenzen nur wo sinnvoll (Grundattribute, Dice-Engine-Design). ✅**

@source: SPEC_BRIEF_G3.md; INTERACTION_BRIEF_G3.md; GOLDEN_ACTIONS_G3a.md

---

## 8. SPEZIFISCHE PRUEFPUNKTE (aus Task-Vorgabe)

| # | Pruefpunkt | Ergebnis |
|:--:|---|:---:|
| 1 | types.ts 221 + ~120 < 400? | ✅ 341 < 400 (⚠️ W01 >80%) |
| 2 | game-state.ts 293 MUSS extrahiert werden | ✅ G3a-E extrahiert ~180 Z → ~160 Z |
| 3 | rng.ts nicht ueber Limit erweitern | ✅ Unveraendert (157 Z), dice.ts separat |
| 4 | G3a Foundation ohne spielbare UI-Aktion | ✅ Alle AUTO, kein Canvas, kein UI-Flow |

---

## 9. ANOMALIEN (Advisories)

### ⚠️ W01 — types.ts >80% Auslastung (NICHT-BLOCKER)

- **IST:** 221 Z
- **Geplant:** +~120 Z
- **Erwartet:** ~341 Z
- **Limit:** 400 Z
- **Auslastung:** 85.3% (>80%-Schwelle)
- **Massnahme:** Keine — 341 < 400. Warnung dokumentiert. Kein Senior-Split noetig.
- **Risiko:** Bei spaeteren Gates (G4+) koennten weitere Types noetig werden. Typ-Definitionen-Limit ist 400 Z (nicht 200). ~60 Z Reserve.

### ⚠️ W02 — setup-reducer.ts >80% Auslastung (NICHT-BLOCKER)

- **Geplant:** ≤250 Z
- **Limit:** 300 Z (State-Reducer)
- **Auslastung:** 83.3% (>80%-Schwelle)
- **Massnahme:** Keine — 250 < 300. Warnung dokumentiert. Bei Ueberschreitung im Build → Feature-Reducer auslagern (AGENTS.md Constraint 5).
- **Risiko:** Gering. 50 Z Reserve fuer zukuenftige Setup-Actions (G3b–G3d INTENTS werden hier behandelt).

### 🔶 N01 — G3a-D Abhaengigkeit zu G3a-C ungenau (DOKUMENTATION)

- **Plan sagt:** „G3a-D Abhaengigkeiten: G3a-A (UnitInstance-Type), G3a-C (BaseProfile)"
- **Tatsache:** `BaseProfile` ist in `src/domain/types.ts` (Z.9) definiert — das ist G3a-A, NICHT G3a-C.
- **Auswirkung:** Keine funktionale. Build-Reihenfolge bleibt korrekt (A vor D, C vor D). Der Resolver importiert tatsaechlich aus types.ts.
- **Massnahme:** GATE_PLAN kann korrigiert werden — G3a-D haengt von G3a-A (Types) und Daten-JSONs ab, NICHT von G3a-C. Kein Blocker.

### 🔶 N02 — INTERACTION_BRIEF_G3a.md fehlt (DOKUMENTATION)

- **GOLDEN_ACTIONS_G3a.md Z.49** referenziert `INTERACTION_BRIEF_G3a.md (@version 1) — existiert als Quelle`
- **Tatsache:** Datei existiert NICHT auf Disk (`File not found`).
- **Auswirkung:** Keine. G3a hat KEINE UI-Interaktionen. Der Parent `INTERACTION_BRIEF_G3.md` (415 Z) deckt alle G3-UI-Flows ab (G3b–G3d).
- **Massnahme:** Entweder minimale INTERACTION_BRIEF_G3a.md erstellen („G3a hat keine UI-Interaktionen"), oder GOLDEN_ACTIONS-Referenz entfernen. Kein Blocker.

---

## 10. ZUSAMMENFASSUNG

```
╔══════════════════════════════════════════════════════════════════╗
║  PLAN_REVIEW_G3a — VERDICT                                      ║
╠══════════════════════════════════════════════════════════════════╣
║  Status:       ✅ PASS                                           ║
║  Blocker:      0                                                 ║
║  Warnings:     2 (W01 types.ts 85%, W02 setup-reducer 83%)      ║
║  Notes:        2 (N01 Dep-Inaccuracy, N02 Missing IB-G3a)        ║
║  Senior-Split: NICHT erforderlich                                ║
║  Build-Ready:  G3a kann STARTEN                                  ║
╠══════════════════════════════════════════════════════════════════╣
║  Checks:                                                         ║
║    ☑ 1  Plan ↔ DATA_BRIEF konsistent (12/12)                    ║
║    ☑ 2  5 AUTO-Aktionen = 5 Subtasks (1:1)                      ║
║    ☑ 3  Alle Subtasks ≤3 Dateien                                 ║
║    ☑ 4  Feature-Dichte ≤2 (Erst-Domain) / ≤4 (Routine)          ║
║    ☑ 5  Keine Datei ueberschreitet Limit                         ║
║    ☑ 6  Abhaengigkeitskette logisch korrekt, keine Zirkel        ║
║    ☑ 7  Kein PASS_2, alle SPEC_BRIEF-Sektionen vorhanden         ║
║    ☑    game-state.ts-Extraktion geplant (293→160 Z)             ║
║    ☑    rng.ts unveraendert (157 Z)                              ║
║    ☑    G3a Foundation ohne spielbare UI                         ║
╠══════════════════════════════════════════════════════════════════╣
║  WARNUNGEN (>80% Auslastung):                                    ║
║    ⚠️  W01: types.ts 341/400 Z (85.3%)                           ║
║    ⚠️  W02: setup-reducer.ts ≤250/300 Z (83.3%)                  ║
║  Keine dieser Warnungen blockiert den Build.                     ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 11. QUELLEN

| Quelle | Pfad | Rolle |
|:---|---|:---|
| GATE_PLAN_G3a.md | Root | Pruefling (Plan) |
| SPEC_BRIEF_G3.md | Root | Spec-Referenz (17 Sektionen) |
| DATA_BRIEF_G3a.md | Root | Daten-Ground-Truth |
| FACT_AUDIT_G3a.md | Root | Fact-Validierung (26/26) |
| GOLDEN_ACTIONS_G3a.md | Root | Aktions-Katalog (5 AUTO) |
| INTERACTION_BRIEF_G3.md | Root | UI-Referenz (Parent) |
| types.ts | src/domain/ | IST-Code (221 Z) |
| game-state.ts | src/state/ | IST-Code (293 Z) |
| rng.ts | src/engine/core/ | IST-Code (157 Z) |
| standard-200.ts | src/constants/ | IST-Code (36 Z) |
| geometry.ts | src/constants/ | IST-Code (15 Z) |
| troop-types.ts | src/constants/ | IST-Code (71 Z) |
| main.ts | src/ | IST-Code (349 Z) |
| AGENTS.md | Root | Constraints & Limits |
