# REWORK TASK CARD — G3a-C: REGION_AVAILABILITY_MAP Hills-Fix

@gate: G3a
@subtask: G3a-C-REWORK
@version: 1
@generated: 2026-08-05
@profile: STATE_MACHINE
@parent-plan: GATE_PLAN_G3a.md
@rework-of: temp/subtask-G3a-C-setup-constants.md
@trigger: FACT_MISMATCH_LOG.md → G3a-C @rules-reviewer (2026-08-05), 2× TIER-1 BLOCKER

---

## TIER-1 FINDINGS (AUS FACT_MISMATCH_LOG.md)

### F1 — Mountain: `steep-hill: 4` = falscher Flattening-Fehler

| Item | Wert |
|------|------|
| **factId** | `operational.terrain-and-setup.region-terrain-availability` (F65) |
| **IST (falsch)** | `REGION_AVAILABILITY_MAP.Mountain['steep-hill'] = 4` — behauptet 4 spezifische Steep Hills |
| **SOLL (autoritativ)** | `hills: 4` — 4 Hügel GESAMT (gentle + steep), inkl. 1 Compulsory Steep Hill |
| **autoritative Quelle** | `data/tables/Table_Page_74.json` Z.8: Mountain/Hills = `"4 (1 S)"` = 4 Hills total, (1 S) = 1 Compulsory Steep Hill zählt zum Maximum |
| **konsistente Quellen** | F65 Fact-Statement: "Steep Hill 1, Hills 4 total"; `data/terrain-region-model.json` Z.64: `mountain: "4 (1 S)"` |
| **Code-Stelle** | `src/constants/setup.ts` Z.96 |

### F2 — Steppes: `gentle-hill: 4` = gleicher Flattening-Fehler

| Item | Wert |
|------|------|
| **factId** | `operational.terrain-and-setup.region-terrain-availability` (F65) |
| **IST (falsch)** | `REGION_AVAILABILITY_MAP.Steppes['gentle-hill'] = 4` — behauptet 4 spezifische Gentle Hills |
| **SOLL (autoritativ)** | `hills: 4` — 4 Hügel GESAMT (gentle + steep), inkl. 1 Compulsory Gentle Hill |
| **autoritative Quelle** | `data/tables/Table_Page_74.json` Z.8: Steppes/Hills = `"4 (1 G)"` = 4 Hills total, (1 G) = 1 Compulsory Gentle Hill zählt zum Maximum |
| **konsistente Quellen** | F65 Fact-Statement: "Gentle Hill 1, Hills 4 total"; `data/terrain-region-model.json` Z.64: `steppes: "4 (1 G)"` |
| **Code-Stelle** | `src/constants/setup.ts` Z.116 |

### WAS NICHT GEÄNDERT WIRD (korrekte bestehende Einträge)

- **Plain:** `'gentle-hill': 1` — KORREKT. Table_Page_74: `"1 G"` = exakt 1 Gentle Hill, Gesamtpool = 1.
- **Forest:** `hills: 2` — KORREKT. Table_Page_74: `"2"` = 2 Hills (G oder S, Spielerwahl).
- **Desert:** `hills: 2` — KORREKT. Table_Page_74: `"2"` = 2 Hills (G oder S, Spielerwahl).
- **REGION_COMPULSORY_MAP:** `Mountain: 'steep-hill'`, `Steppes: 'gentle-hill'` — KORREKT, UNVERÄNDERT. Die Compulsory-Typen sind separat und korrekt.

---

## 24GB-VRAM-VALIDIERUNG

| Check | Ergebnis |
|-------|:---:|
| ≤2 Features | ✅ 1 (REGION_AVAILABILITY_MAP Hills-Korrektur: 2 Findings, 1 Feature) |
| ≤200 Z Output | ✅ Änderungsumfang ~30 Z Source + ~40 Z Test = ~70 Z |
| ≤1 Reviewer-Domäne | ✅ Nur @rules-reviewer |
| Engine/State/UI atomar | ✅ Reine Konstanten-Datei |

---

## @PROFILE + TRACE-SCOPE-VALIDIERUNG

- @profile: `STATE_MACHINE` → Erlaubte Menge ✅
- Rework ändert NUR Konstanten-Werte gegen autoritative Table_Page_74 — kein neuer Gameplay-Trace ✅
- Konsistent mit zentraler Profilmatrix ✅

---

## BASELINE

### 1. ERWARTETE DATEIEN

| # | Pfad | Status | Max. Zeilen |
|---|------|--------|:-----------:|
| 1 | `src/constants/setup.ts` | ÄNDERN (Z.95–105, Z.115–122) | ≤150 (IST: 142, SOLL: ≤142) |
| 2 | `src/constants/__tests__/setup-constants.test.ts` | ÄNDERN (neue Tests hinzufügen) | ≤120 (IST: 80, SOLL: ~110) |

### 2. ERWARTETE EXPORTE/SCHLÜSSEL (nur die GEÄNDERTEN)

NUR diese zwei Keys in `REGION_AVAILABILITY_MAP` ändern sich. Alle anderen Exporte bleiben IDENTISCH.

| # | Region | Alter Key (ENTFERNT) | Neuer Key | Neuer Wert | @source |
|---|--------|---------------------|-----------|:----------:|---------|
| E1 | `Mountain` | ~~`'steep-hill': 4`~~ | `hills` | `4` | `data/tables/Table_Page_74.json` Z.8: `mountain: "4 (1 S)"` |
| E2 | `Steppes` | ~~`'gentle-hill': 4`~~ | `hills` | `4` | `data/tables/Table_Page_74.json` Z.8: `steppes: "4 (1 G)"` |

**Kommentar-Konvention (NEU für die geänderten Zeilen):**
- Mountain: `// 4 (1 S) = 4 Hills total (gentle + steep), 1 Compulsory Steep Hill zählt zum Maximum`
- Steppes: `// 4 (1 G) = 4 Hills total (gentle + steep), 1 Compulsory Gentle Hill zählt zum Maximum`

**NICHT ändern:** `REGION_COMPULSORY_MAP` bleibt unverändert — `Mountain: 'steep-hill'` und `Steppes: 'gentle-hill'` sind KORREKT und getrennt vom Availability-Pool.

**Konsistenz-Regel für `hills` vs. spezifische Typ-Keys:**
- `hills` = Gesamtpool (gentle + steep), wenn die Table einen Wert >1 OHNE Festlegung auf einen spezifischen Typ hat. Verwendet in: Forest (2), Desert (2), **Mountain (4)**, **Steppes (4)**.
- `'gentle-hill': 1` = spezifischer Typ, wenn der Wert = 1 IST und die Table den spezifischen Typ nennt. Verwendet NUR in: Plain ("1 G").

### 3. ERLAUBTE NEBENPRODUKTE

| Typ | Begründung |
|-----|-----------|
| `src/constants/__tests__/setup-constants.test.ts` | Test-Erweiterung für Mountain + Steppes Hills-Verifikation (Pflicht) |
| Keine weiteren Dateien | — |

### 4. ERWARTETE ÄNDERUNGEN

| Was? | Datei | Beschreibung |
|------|------|-------------|
| Key-Änderung | `src/constants/setup.ts` Z.96 | `'steep-hill': 4` → `hills: 4` mit korrigiertem Kommentar |
| Key-Änderung | `src/constants/setup.ts` Z.116 | `'gentle-hill': 4` → `hills: 4` mit korrigiertem Kommentar |
| Neue Tests | `src/constants/__tests__/setup-constants.test.ts` | 2 neue `test()`-Blöcke (siehe §Test-Szenarien) |
| @rule Docstring | `src/constants/setup.ts` Z.70–72 | Unverändert — `@rule operational.terrain-and-setup.region-terrain-availability` bleibt |
| Fact-Statement | `facts/terrain-and-setup/operational.terrain-and-setup.region-terrain-availability.json` | **NICHT ändern** — Fact F65 ist KORREKT ("Steep Hill 1, Hills 4 total"; "Gentle Hill 1, Hills 4 total"). NUR der Code war falsch. |

### 5. ALLOWLIST (Exakte Pfade, die der Worker ändern darf)

```
src/constants/setup.ts                               (ÄNDERN — NUR Z.95–105, Z.115–122)
src/constants/__tests__/setup-constants.test.ts       (ÄNDERN — NUR neue Test-Blöcke HINZUFÜGEN)
```

**KEINE anderen Dateien.** Insbesondere NICHT:
- `src/constants/index.ts` (kein Barrel-Update nötig — Exporte bleiben bestehen)
- `src/constants/standard-200.ts`
- `src/domain/types.ts`
- `src/state/game-state.ts`
- `data/tables/Table_Page_74.json` (autoritativ, UNVERÄNDERT)
- `data/terrain-region-model.json` (autoritativ, UNVERÄNDERT)
- `facts/terrain-and-setup/*.json` (Facts sind KORREKT, UNVERÄNDERT)
- `FACT_MISMATCH_LOG.md` (wird durch Review-Prozess aktualisiert)

### 6. RELEVANTE CHECKS (vom Worker auszuführen)

- `npm run typecheck` → 0 Fehler (I2)
- `npm test` → 100% grün, ALLE Tests (nicht nur `setup-constants.test.ts`) (I3)
- Keine zirkulären Imports (Constraint 8)
- `REGION_AVAILABILITY_MAP` weiterhin `Object.freeze()` / `as const` (Constraint 3)
- `@rule` Docstring an `REGION_AVAILABILITY_MAP` unverändert (Constraint 6)
- `git diff` zeigt NUR Änderungen in den beiden Allowlist-Dateien
- `git diff src/constants/setup.ts` zeigt NUR die zwei Key-Änderungen + Kommentar-Änderungen (KEINE unbeabsichtigten Formatierungsänderungen)

### 7. REVIEWER-LISTE (nach [3.2a] Workspace-Verifikation)

| Reviewer | Bedingung | Grund |
|----------|-----------|-------|
| @code-reviewer | IMMER | tsc, tests, imports, Dateigrößen, Immutability, Allowlist |
| @rules-reviewer | JA (@rule factId) | Prüft F65: `REGION_AVAILABILITY_MAP.Mountain.hills = 4` und `.Steppes.hills = 4` gegen `data/tables/Table_Page_74.json` Z.8, F65 Fact-Statement, `data/terrain-region-model.json` Z.64. Prüft dass KEINE `steep-hill`/`gentle-hill` Keys mehr in Mountain/Steppes existieren. Prüft dass `REGION_COMPULSORY_MAP` UNVERÄNDERT korrekt ist. |
| @game-designer | NEIN | Keine UI |
| @visual-artist | NEIN | Kein DOM/CSS |

---

## TEST-SZENARIEN (Erweiterung in `setup-constants.test.ts`)

Bestehende Tests T1–T11 bleiben UNVERÄNDERT. ZWEI neue `test()`-Blöcke HINZUFÜGEN:

| # | Test | Erwartung |
|---|------|-----------|
| **T7b** | `REGION_AVAILABILITY_MAP — Mountain Hills (F65/Table_Page_74)` | `REGION_AVAILABILITY_MAP.Mountain` enthält Key `hills` mit Wert `4`. Enthält KEINE Keys `'steep-hill'` oder `'gentle-hill'`. Typ-Prüfung: `typeof Mountain.hills === 'number' && Mountain.hills === 4`. `REGION_COMPULSORY_MAP.Mountain` ist weiterhin `'steep-hill'` (unverändert). |
| **T7c** | `REGION_AVAILABILITY_MAP — Steppes Hills (F65/Table_Page_74)` | `REGION_AVAILABILITY_MAP.Steppes` enthält Key `hills` mit Wert `4`. Enthält KEINE Keys `'steep-hill'` oder `'gentle-hill'`. Typ-Prüfung: `typeof Steppes.hills === 'number' && Steppes.hills === 4`. `REGION_COMPULSORY_MAP.Steppes` ist weiterhin `'gentle-hill'` (unverändert). |

**Optionaler Cross-Check (kann in T7b oder T7c integriert werden):**
- Forest: `hills: 2`, kein `steep-hill`/`gentle-hill` (war bereits korrekt — Regression-Check)
- Desert: `hills: 2`, kein `steep-hill`/`gentle-hill` (war bereits korrekt — Regression-Check)
- Plain: `'gentle-hill': 1`, kein `hills` Key (war bereits korrekt — Regression-Check)

---

## IMPLEMENTIERUNGS-DETAIL (EXAKTE Code-Änderungen)

### Änderung 1 — `src/constants/setup.ts` Z.95–105 (Mountain-Block)

**VORHER:**
```typescript
  Mountain: Object.freeze({
    'steep-hill': 4, // (1 S) Compulsory-Steep-Hill zählt zum Maximum
    brush: 2,
    wood: 2,
    marsh: 1,
    gully: 2,
    road: 1,
    village: 1,
    'river-coastal': 1,
    impassable: 1,
  }),
```

**NACHHER:**
```typescript
  Mountain: Object.freeze({
    hills: 4, // 4 (1 S) = 4 Hills total (gentle + steep), 1 Compulsory Steep Hill zählt zum Maximum
    brush: 2,
    wood: 2,
    marsh: 1,
    gully: 2,
    road: 1,
    village: 1,
    'river-coastal': 1,
    impassable: 1,
  }),
```

### Änderung 2 — `src/constants/setup.ts` Z.115–122 (Steppes-Block)

**VORHER:**
```typescript
  Steppes: Object.freeze({
    'gentle-hill': 4, // (1 G) Compulsory-Gentle-Hill zählt zum Maximum
    brush: 3,
    marsh: 1,
    gully: 1,
    road: 1,
    'river-coastal': 1, // "1 River only" — keine Coastal Zone in Steppes
  }),
```

**NACHHER:**
```typescript
  Steppes: Object.freeze({
    hills: 4, // 4 (1 G) = 4 Hills total (gentle + steep), 1 Compulsory Gentle Hill zählt zum Maximum
    brush: 3,
    marsh: 1,
    gully: 1,
    road: 1,
    'river-coastal': 1, // "1 River only" — keine Coastal Zone in Steppes
  }),
```

---

## CONSTRAINTS-CHECK (vor Delegation)

| Constraint | Status |
|------------|:------:|
| 1 — TypeScript strict | ✅ |
| 2 — Engine = pure functions | ✅ (keine Engine-Logik) |
| 3 — State = immutable | ✅ (`as const` / `Object.freeze` bleibt) |
| 4 — UI = Canvas | ✅ (keine UI) |
| 5 — Dateigrößen: Konstanten beliebig, Test ≤200 | ✅ |
| 6 — `@rule factId` Docstrings | ✅ (unverändert vorhanden) |
| 7 — `npm run typecheck` + `npm test` | ✅ |
| 8 — Keine zirkulären Imports | ✅ |
| 9 — Deterministisches RNG | N/A |
| 11 — Max 1 Source + 2 Tests | ✅ (`setup.ts` + `setup-constants.test.ts`) |
| 12 — SPEC_BRIEF vorhanden | ✅ (SPEC_BRIEF_G3.md §G3a-C) |
| **Rework-Feature-Limit** | ✅ ≤2 Findings, 1 Feature |

---

## ⚠️ WICHTIGE HINWEISE

1. **Compulsory ≠ Availability:** `REGION_COMPULSORY_MAP` (Z.62–68) bleibt UNVERÄNDERT. Die Compulsory-Typen (`Mountain→steep-hill`, `Steppes→gentle-hill`) sind KORREKT. Die Availability regelt NUR den Gesamtpool. Consumer-Code kombiniert beide Maps.

2. **Keine neuen Terrain-Keys erfinden.** Es werden KEINE neuen Einträge hinzugefügt. NUR die zwei bestehenden falschen Keys werden durch `hills` ersetzt.

3. **Kein Fact-Update nötig.** Fact F65 (`operational.terrain-and-setup.region-terrain-availability`) sagt bereits korrekt "Steep Hill 1, Hills 4 total" und "Gentle Hill 1, Hills 4 total". Der Code war falsch, nicht der Fact.

4. **Table_Page_74.json ist Stufe-2-Autorität** und wird NICHT geändert. Z.8 (`mountain: "4 (1 S)"`, `steppes: "4 (1 G)"`) bestätigt den Fix.

5. **Plain `gentle-hill: 1` bleibt.** Das ist korrekt: Table_Page_74 sagt `"1 G"` — exakt 1 Gentle Hill, kein separater Gesamtpool nötig.

6. **Keine UI-Referenzen, keine data-testid, keine DOM/CSS-Änderungen.**
