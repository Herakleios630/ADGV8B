# TASK CARD — G3a-C: Setup-Constants

@gate: G3a
@subtask: G3a-C
@version: 1
@generated: 2026-08-05
@profile: STATE_MACHINE
@parent-plan: GATE_PLAN_G3a.md

---

## SPEC_BRIEF (Auszug aus SPEC_BRIEF_G3.md §G3a-C)

| Kategorie | Referenz |
|-----------|----------|
| **Specs** | `terrain-and-setup.md` §sectors (6 Sektoren à 10×10 UD), §deployment-zone-standard (Light ≤7 UD/0 UD Flanke, andere ≤5 UD/≥4 UD Flanke); `standard-200.md` §battlefield-dimensions (30×20 UD); `command-and-cp.md` §command-range-values (4/6/8 UD); `phase-setup.md` §setup-sequence (Phasen-Reihenfolge) |
| **Facts** | F18 (`operational.standard-200.battlefield-dimensions`), F63 (`operational.terrain-and-setup.sectors`), F64 (`operational.terrain-and-setup.region-compulsory`), F65 (`operational.terrain-and-setup.region-terrain-availability`), F66 (`operational.terrain-and-setup.selection-rules`), F126 (`operational.setup.deployment-zones`), F129 (`operational.terrain-and-setup.deployment-zone-standard`), F37 (`operational.command-and-cp.command-range-values`) |
| **Daten** | `data/terrain-region-model.json` (Sektor-Constraints: 6 Sektoren im 30×20-Raster); `data/tables/Table_Page_72.json` (Terrain-Größen-Constraints) |
| **IST-Code** | `src/constants/standard-200.ts` (BATTLEFIELD_WIDTH_UD=30, BATTLEFIELD_DEPTH_UD=20 bereits definiert); `src/constants/geometry.ts` (GEOMETRY_TOLERANCE_UD, FACING_CONVENTION); `src/domain/types.ts` (SetupPhase-Enum bereits als `SETUP_PHASES`-Array in Z.135-139) |

---

## 24GB-VRAM-VALIDIERUNG

| Check | Ergebnis |
|-------|:---:|
| ≤2 Features | ✅ 1 (Setup-Constants) |
| ≤200 Z Output (Engine/UI) | ✅ Konstanten = beliebig (Constraint 5) |
| Setup-Constants ≤150 Z | ✅ Vorgabe |
| Test ≤80 Z | ✅ Vorgabe |
| ≤1 Reviewer-Domäne | ✅ Rules-Reviewer |
| Engine/State/UI atomar | ✅ Keine Engine-/State-/UI-Logik — reine Konstanten-Datei |

---

## @PROFILE + TRACE-SCOPE-VALIDIERUNG

- @profile: `STATE_MACHINE` → Erlaubte Menge {FOUNDATION, UI_PRODUCT, DATA_RULES, STATE_MACHINE, ENGINE_GEOMETRY, COMBAT, MAJOR} ✅
- Trace-Scope: Keine GAME_VISION-§2-Gameplay-Schritte — STATE_MACHINE-Profilmatrix erlaubt NUR konkrete relevante §2-Schritte. G3a-C ist reine Konstanten-Datei ohne Gameplay-Trace ✅
- Konsistent mit zentraler Profilmatrix: ✅

---

## BASELINE

### 1. ERWARTETE DATEIEN

| # | Pfad | Status | Max. Zeilen |
|---|------|--------|:-----------:|
| 1 | `src/constants/setup.ts` | NEU | ≤150 |
| 2 | `src/constants/__tests__/setup-constants.test.ts` | NEU | ≤80 |

### 2. ERWARTETE EXPORTE/SCHLUESSEL (`src/constants/setup.ts`)

Jeder Export MUSS einen `@rule factId` Docstring tragen.

| # | Export | Typ | @rule factId | Autoritative Quelle(n) |
|---|--------|-----|-------------|------------------------|
| E1 | `BATTLEFIELD` | `{ readonly widthUd: 30; readonly depthUd: 20 }` | `@rule operational.standard-200.battlefield-dimensions` (F18) | `operational.standard-200.battlefield-dimensions` (facts), `standard-200.md` §project-default; existierende `BATTLEFIELD_WIDTH_UD`/`BATTLEFIELD_DEPTH_UD` aus `standard-200.ts` konsultieren/referenzieren, NICHT duplizieren |
| E2 | `SECTORS` | `readonly Sector[]` mit `Sector = { readonly id: string; readonly xUd: number; readonly yUd: number; readonly widthUd: 10; readonly depthUd: 10 }` | `@rule operational.terrain-and-setup.sectors` (F63) | `operational.terrain-and-setup.sectors` (facts): 6 Sektoren à 10×10 UD in 30×20-Raster |
| E3 | `DEPLOYMENT_ZONE_STANDARD` | Objekt mit `light: { minFlankUd: 0; maxBaseEdgeUd: 7 }` und `other: { minFlankUd: 4; maxBaseEdgeUd: 5 }` | `@rule operational.terrain-and-setup.deployment-zone-standard` (F129) | `operational.terrain-and-setup.deployment-zone-standard` (facts); `terrain-and-setup.md` §deployment |
| E4 | `DEPLOYMENT_ZONE_DIMENSIONS` | `{ readonly zoneDepthUd: number; readonly zoneWidthUd: number }` (Zonen-Bounding-Box: Spielerhälfte = 10 UD tief × 30 UD breit ab Base-Edge) | `@rule operational.setup.deployment-zones` (F126) | `operational.setup.deployment-zones` (facts): Table-Drittel ab Base-Edge |
| E5 | `COMMAND_RANGE` | `Readonly<Record<'ordinary' \| 'competent' \| 'brilliant', number>>` = `{ ordinary: 4, competent: 6, brilliant: 8 }` | `@rule operational.command-and-cp.command-range-values` (F37) | `operational.command-and-cp.command-range-values` (facts), `command-and-cp.md` §command-range |
| E6 | `REGION_COMPULSORY_MAP` | `Readonly<Record<string, string>>` = `{ Plain: 'field', Forest: 'wood', Mountain: 'steep-hill', Desert: 'sand-dune', Steppes: 'gentle-hill' }` | `@rule operational.terrain-and-setup.region-compulsory` (F64) | `operational.terrain-and-setup.region-compulsory` (facts), `terrain-and-setup.md` §terrain-selection |
| E7 | `REGION_AVAILABILITY_MAP` | `Readonly<Record<string, Readonly<Record<string, number>>>>` (Region→TerrainKey→maxCount, inkl. Compulsory-Klammer-Notation als Kommentar) | `@rule operational.terrain-and-setup.region-terrain-availability` (F65) | `operational.terrain-and-setup.region-terrain-availability` (facts), `terrain-and-setup.md` §terrain-selection, `data/tables/Table_Page_74.json` |
| E8 | `TERRAIN_SELECTION_RULES` | `{ readonly minOptional: 2; readonly maxOptional: 4; readonly maxIdentical: 2; readonly minOnField: 2 }` | `@rule operational.terrain-and-setup.selection-rules` (F66) | `operational.terrain-and-setup.selection-rules` (facts), `terrain-and-setup.md` §terrain-selection |
| E9 | `SNAP_GRID_UD` | `0.1` (number) | **Kein @rule** — User-Design-/Testkonstante. Docstring: `/** Snapping-Raster für Deployment-Platzierung in UD. KEINE Regelquelle — reine QoL/Testkonstante. @design User-Entscheidung [0.86](8) */` | User-Entscheidung |
| E10 | `SETUP_PHASE_ORDER` | `readonly SetupPhase[]` (Re-Export/Wiederholung der `SETUP_PHASES` aus `src/domain/types.ts` als `as const`-Array mit Label-Zuordnung) | `@rule operational.setup.sequence-order` (F48) | `operational.setup.sequence-order` (facts), `phase-setup.md` §setup-sequence; existierendes `SETUP_PHASES`-Array in `types.ts` Z.135–139 konsultieren |

### 3. ERLAUBTE NEBENPRODUKTE

| Typ | Begründung |
|-----|-----------|
| `src/constants/__tests__/setup-constants.test.ts` | Pflichttest (≤80 Z). Testet ALLE Exporte E1–E10. |
| Keine weiteren Dateien | — |

### 4. ERWARTETE AENDERUNGEN

| Was? | Beschreibung |
|------|-------------|
| Neue Datei `src/constants/setup.ts` | Definiert und exportiert E1–E10 als `as const`-Konstanten. Importiert ggf. bestehende Typen aus `src/domain/types.ts`. KEINE Engine-Logik. KEINE UI. Pure Daten. |
| Neue Datei `src/constants/__tests__/setup-constants.test.ts` | Vitest-Tests für alle Exporte (siehe §Test-Szenarien) |

### 5. ALLOWLIST (Exakte Pfade, die der Worker ändern darf)

```
src/constants/setup.ts                          (NEU)
src/constants/__tests__/setup-constants.test.ts  (NEU)
```

KEINE anderen Dateien. Insbesondere NICHT:
- `src/domain/types.ts` (nur lesen/importieren)
- `src/constants/index.ts` (Barrel-Update erfolgt separat oder durch G3a-E)
- `src/constants/standard-200.ts` (nicht ändern — BATTLEFIELD importieren/referenzieren)
- `src/state/game-state.ts`

### 6. RELEVANTE CHECKS (vom Worker auszuführen)

- `npm run typecheck` → 0 Fehler (I2)
- `npm test` → 100% grün für `setup-constants.test.ts` (I3)
- Alle Exporte sind `as const` / `readonly` (Immutable — Constraint 3)
- Jeder Export hat `@rule factId` Docstring (Constraint 6) — AUSNAHME: `SNAP_GRID_UD` (User-Designkonstante, explizit dokumentiert)
- Keine zirkulären Imports (Constraint 8)
- Dateigröße `setup.ts` ≤150 Z, Test ≤80 Z

### 7. REVIEWER-LISTE (nach [3.2a] Workspace-Verifikation)

| Reviewer | Bedingung | Grund |
|----------|-----------|-------|
| @code-reviewer | IMMER | tsc, tests, imports, 200-Zeilen, Immutability, Constraints |
| @rules-reviewer | JA (@rule factId) | Prüft ALLE E1–E8 gegen Facts: F18, F63, F64, F65, F66, F126, F129, F37 sowie `data/terrain-region-model.json`, `data/tables/Table_Page_72.json`, `data/tables/Table_Page_73.json`, `data/tables/Table_Page_74.json` |
| @game-designer | NEIN | Keine UI |
| @visual-artist | NEIN | Kein DOM/CSS |

---

## TEST-SZENARIEN (`setup-constants.test.ts`)

Alle Tests nutzen `describe('G3a-C Setup-Constants', ...)`.

| # | Test | Erwartung |
|---|------|-----------|
| T1 | `BATTLEFIELD` | `{ widthUd: 30, depthUd: 20 }` — Werte aus `operational.standard-200.battlefield-dimensions` (F18) |
| T2 | `SECTORS` | Array mit 6 Einträgen. Jeder Sector: `{ id, xUd, yUd, widthUd: 10, depthUd: 10 }`. Keine Überlappung. Summe = 30×20. IDs dokumentieren Sektor-Position (z.B. `'P1-left'`, `'P1-center'`, `'P1-right'`, `'P2-left'`, `'P2-center'`, `'P2-right'`) |
| T3 | `DEPLOYMENT_ZONE_STANDARD` | `light.minFlankUd === 0`, `light.maxBaseEdgeUd === 7`, `other.minFlankUd === 4`, `other.maxBaseEdgeUd === 5` |
| T4 | `DEPLOYMENT_ZONE_DIMENSIONS` | `zoneDepthUd === 10` (halbes Spielfeld), `zoneWidthUd === 30` |
| T5 | `COMMAND_RANGE` | `ordinary: 4, competent: 6, brilliant: 8`. KEIN `strategist`-Eintrag (Strategist = brilliant 8 UD per `command-and-cp.md` §command-range). |
| T6 | `REGION_COMPULSORY_MAP` | 5 Einträge: `Plain → 'field'`, `Forest → 'wood'`, `Mountain → 'steep-hill'`, `Desert → 'sand-dune'`, `Steppes → 'gentle-hill'` |
| T7 | `REGION_AVAILABILITY_MAP` | `Plain` enthält `field: 4`, `plantation: 2`, `marsh: 1`, `gully: 1`, `road: 1`, `village: 1`, `river-coastal: 1`, `gentle-hill: 1`. Weitere Regionen analog aus Facts F65 + `data/tables/Table_Page_74.json`. |
| T8 | `TERRAIN_SELECTION_RULES` | `{ minOptional: 2, maxOptional: 4, maxIdentical: 2, minOnField: 2 }` |
| T9 | `SNAP_GRID_UD` | `0.1` (Zahl, keine Regelquelle) |
| T10 | `SETUP_PHASE_ORDER` | Array in Reihenfolge: `initiative → region → terrain-selection → terrain-placement → terrain-adjustment → camps → battle-plans → ambush → deployment → dismounting → complete`. Konsistent mit `SETUP_PHASES` aus `types.ts`. |
| T11 | Alle Exporte sind `readonly` | `Object.isFrozen()` oder TypeScript-Kompilierfehler bei Zuweisung |

---

## CONSTRAINTS-CHECK (vor Delegation)

| Constraint | Status |
|------------|:------:|
| 1 — TypeScript strict | ✅ |
| 2 — Engine = pure functions | ✅ (keine Engine-Logik in dieser Datei) |
| 3 — State = immutable | ✅ (`as const` / `readonly`) |
| 4 — UI = Canvas | ✅ (keine UI in dieser Datei) |
| 5 — Dateigrößen: Konstanten beliebig, Test ≤80 | ✅ |
| 6 — `@rule factId` Docstrings | ✅ (E1–E8, E10; E9 explizit ausgenommen) |
| 7 — `npm run typecheck` + `npm test` | ✅ |
| 8 — Keine zirkulären Imports | ✅ |
| 9 — Deterministisches RNG | N/A (kein RNG in Konstanten) |
| 10 — Interface vor Implementation | N/A (reine Daten) |
| 11 — Max 1 Source + 2 Tests | ✅ (`setup.ts` + `setup-constants.test.ts`) |
| 12 — SPEC_BRIEF vorhanden | ✅ (SPEC_BRIEF_G3.md §G3a-C) |
| 13 — I13 data-testid | N/A (kein UI-Code) |

---

## ABHÄNGIGKEITEN

- **Vorgänger:** G3a-A (Domain-Types) — benötigt `SetupPhase`-Type und `types.ts`
- **Nachfolger:** G3a-D (Roster-Resolver), G3a-E (Setup-State-Init), G3b-A (Terrain-Engine), G3c-A (Initiative-Engine), G3d-A (Deployment-Engine)

---

## ⚠️ WICHTIGE HINWEISE

1. **BATTLEFIELD nicht duplizieren:** `src/constants/standard-200.ts` definiert bereits `BATTLEFIELD_WIDTH_UD=30` und `BATTLEFIELD_DEPTH_UD=20`. `setup.ts` soll daraus ein kombiniertes `BATTLEFIELD`-Objekt ableiten — NICHT die Zahlenwerte neu definieren.

2. **SNAP_GRID_UD = 0.1** ist KEINE Regelkonstante. Kein `@rule`-Docstring. Stattdessen explizit als User-Designentscheidung dokumentieren.

3. **Keine Regelannahmen:** Die Datei definiert NUR Zahlen/Strukturen aus autoritativen Quellen (Facts, Specs, Daten-Tabellen). Keine neuen Werte erfinden.

4. **`data/terrain-region-model.json` ist Stufe-2-Autorität:** Bei Diskrepanz zwischen Fact F63/F64/F65/F66 und terrain-region-model.json: terrain-region-model.json gewinnt (da aus User-transcribed Tables abgeleitet).

5. **Keine UI-Referenzen:** Keine `data-testid`, keine DOM-Strings, keine Canvas-Koordinaten in dieser Datei.
