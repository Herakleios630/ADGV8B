@gate: G2
@subtask: G2-V5-A2-REWORK-TEST-SYNC
@profile: UI_PRODUCT
@version: 2
@generated: 2026-08-04
@dependencies: G2-V5-A2 (Produktions-Code deployed — types.ts, game-state.ts, army-selection-state.ts auf G2-V5-A2-Stand)
@reviewers: @code-reviewer
@rework-for: G2-V5-A2 (State-Adaptierung auf Dreistufen-Filter)
@correction: v1→v2 — types.test.ts IST 201 Z (>200 Limit). Fixture-Minimal-Fix net-zero (MANIFEST_FIXTURE inlinen). Neue period-subperiod-types.test.ts für G2-V5-A2-Assertions.

# Task Card: G2-V5-A2-REWORK — Test-Synchronisation Period/SubPeriod (v2)

> **Planlücke aus G2-V5-A2:** Produktions-Code (`types.ts`, `game-state.ts`, `army-selection-state.ts`) wurde auf
> Named Period/SubPeriod/SELECT_SUBPERIOD umgestellt. Zwei Testdateien blieben auf dem v3-Stand (numeric period,
> fehlende SubPeriod-Felder) und brechen jetzt `tsc` und `npm test`.
>
> **3 Dateien:** `types.test.ts` (Minimal-Fix, net-zero), `period-subperiod-types.test.ts` (NEU, G2-V5-A2-Assertions),
> `p2-period-sequencing.test.ts` (numeric→string-Migration + SELECT_SUBPERIOD-Tests).
> **Keine Produktionslogik.**

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | Status |
|-----------|------|-------|:------:|
| Kontext-Tokens (geschätzt) | ~10K | ~32K | ✅ |
| Output — types.test.ts | 201→~199 Z (net-zero: -7+2) | 200 | ✅ |
| Output — period-subperiod-types.test.ts | NEU ~35 Z | 200 | ✅ |
| Output — p2-period-sequencing.test.ts | 91→~120 Z | 200 | ✅ |
| Features | 1 (Test-Synchronisation: numeric→string, +SubPeriod-Felder, +SELECT_SUBPERIOD-Tests) | ≤2 | ✅ |
| Source-Dateien (Logik) | 0 — NUR Test-Dateien | — | ✅ |
| Reviewer-Domänen | 1 (@code-reviewer) | — | ✅ |
| Engine/State/UI atomar | N/A — reine Test-Dateien | — | ✅ |

---

## IST-ZUSTAND: 8 tsc-Fehler, `npm test` rot

```
types.test.ts(108,44): TS1360 — does not satisfy 'AppState'
  → APP_STATE_FIXTURE fehlt filterSubPeriodP1 + filterSubPeriodP2

p2-period-sequencing.test.ts(18,80): TS2322 — period: -745 (number) not assignable to string
p2-period-sequencing.test.ts(33,33): TS2345 — filterPeriodP2: -999 (number) not assignable
p2-period-sequencing.test.ts(43,82): TS2322 — period: -745 (number) not assignable
p2-period-sequencing.test.ts(52,90): TS2322 — period: -745 (number) not assignable
p2-period-sequencing.test.ts(65,86): TS2322 — period: -999 (number) not assignable
p2-period-sequencing.test.ts(74,80): TS2322 — period: -745 (number) not assignable
p2-period-sequencing.test.ts(86,81): TS2322 — period: -999 (number) not assignable
```

---

## QUELLEN (liest @worker)

| # | Quelle | Relevanz |
|---|--------|----------|
| 1 | `SPEC_BRIEF_G2.md` §G2-V5-A2 | Soll-Zustand: filterPeriod→string, filterSubPeriod neu, SELECT_SUBPERIOD Action |
| 2 | `GATE_PLAN_G2.md` §G2-V5-A2 | Detaillierte Änderungsbeschreibung + Test-Szenarien |
| 3 | `src/domain/types.ts` (IST nach G2-V5-A2) | L.118–121 (filterPeriod/SubPeriod), L.140–141 (SELECT_PERIOD/SELECT_SUBPERIOD) |
| 4 | `src/state/game-state.ts` (IST nach G2-V5-A2) | L.59–65 (createInitialState), L.149–183 (SELECT_PERIOD/SUBPERIOD Reducer) |
| 5 | `src/constants/period-model.ts` (IST nach G2-V5-A1) | PERIODS-Array (7 Period-Namen), PeriodName-Type |
| 6 | `INTERACTION_BRIEF_G2.md` §PERIOD- UND SUB-PERIOD-MODELL (v4) | Period/SubPeriod-Namen und Roster-Zuordnung |

---

## BASELINE

### ERWARTETE DATEIEN

| # | Datei | Typ | Aktion | IST-Zeilen | Limit | SOLL-Zeilen | Δ |
|---|-------|-----|--------|:---:|:---:|:---:|:---:|
| 1 | `src/domain/__tests__/types.test.ts` | Test | ÄNDERN (Minimal) | 201 | 200 | ~199 | -2 (net-zero) |
| 2 | `src/domain/__tests__/period-subperiod-types.test.ts` | Test | **NEU** | — | 200 | ~35 | +35 |
| 3 | `src/state/__tests__/game-state.p2-period-sequencing.test.ts` | Test | ÄNDERN | 91 | 200 | ~120 | +29 |

### ERWARTETE EXPORTE/SCHLUESSEL

**Keine.** Alle drei Dateien sind Test-Dateien und exportieren nichts.

---

## ERWARTETE AENDERUNGEN (detailliert)

---

### DATEI 1/3: `src/domain/__tests__/types.test.ts` — MINIMAL-FIX (net-zero)

**Problem:** 201 Z (1 über Limit). `satisfies AppState` (Z.108) scheitert an fehlenden `filterSubPeriodP1/P2`.

**Lösung: MANIFEST_FIXTURE inlinen (spart 7 Z) → 2 SubPeriod-Felder einfügen (+2 Z). Net: 201 - 7 + 2 = ~196 Z.**

**Schritt 1 — MANIFEST_FIXTURE entfernen + inlinen (Z.30–37 ENTFERNEN, Z.45 ERSETZEN):**

```ts
// ENTFERNEN (Z.30–37):
const MANIFEST_FIXTURE = {
  rulesetReleaseId: 'adg-v4-standard-200-r1',
  capabilities: {
    'start': 'placeholder',
    'battle.melee': 'placeholder',
  } as const,
};

// Z.45 ERSETZEN:
//   ALT:   manifest: MANIFEST_FIXTURE,
//   NEU:
  manifest: {
    rulesetReleaseId: 'adg-v4-standard-200-r1',
    capabilities: { 'start': 'placeholder', 'battle.melee': 'placeholder' } as const,
  },
```

⚠️ `'start'` und `'battle.melee'` in EINE Zeile komprimiert (spart zusätzlich). Wird von `satisfies CapabilityManifest` akzeptiert — der Runtime-Wert ist identisch.

**Schritt 2 — SubPeriod-Felder einfügen (NACH Z.51 `filterPeriodP2: null`, VOR Z.52 `selectedRosterP1`):**

```ts
    filterPeriodP1: null,       // string | null (G2-V5-A2)
    filterPeriodP2: null,       // string | null (G2-V5-A2)
    filterSubPeriodP1: null,    // NEU G2-V5-A2
    filterSubPeriodP2: null,    // NEU G2-V5-A2
    selectedRosterP1: null,
```

**Schritt 3 — turnNumber-Fix (Z.43):**

```ts
// ALT:
    turnNumber: 1,
// NEU:
    turnNumber: 0,              // Match createInitialState() (game-state.ts Z.55)
```

Kein eigener Test dafür — wird implizit durch `satisfies AppState` (Z.108) validiert.

**Schritt 4 — KEINE neuen Tests in dieser Datei.** Alle G2-V5-A2-spezifischen Assertions → `period-subperiod-types.test.ts`.

**types.test.ts — bestehende Tests (ALLE erhalten):**
- `TROOP_CATEGORIES` (3 Tests)
- `QUALITY_VALUES` (1 Test)
- `CAPABILITY_STATES` (1 Test)
- `GAME_PHASES` (1 Test)
- `UnitInstance` (1 Test)
- `AppState` (1 Test) — `satisfies`-Check MUSS grün sein
- `Action (Discriminated Union)` (4 Tests)
- `Code-Konvention` (1 Test)
- `PrebuiltRoster` (1 Test)
- `RosterOption` (1 Test)
- `EffectiveDate` (1 Test)
- `Action G2-Erweiterung` (1 Test)
- `CAPABILITY_MANIFEST (G2-A)` (1 Test)
- `createInitialState (G2-A)` (1 Test)

---

### DATEI 2/3: `src/domain/__tests__/period-subperiod-types.test.ts` — **NEU** (~35 Z)

**Zweck:** Alle G2-V5-A2-spezifischen Type-/Fixture-Assertions, die nicht in die überfüllte `types.test.ts` passen.

```ts
import { describe, expect, it } from 'vitest';

import { createInitialState } from '../../state/game-state';
import {
  PERIODS,
  SUB_PERIODS,
  ROSTER_PERIOD_MAP,
  type PeriodName,
} from '../../constants/period-model';
import type { Action, AppState } from '../types';

// === G2-V5-A2: SELECT_SUBPERIOD Action ===
describe('Action — SELECT_SUBPERIOD (G2-V5-A2)', () => {
  it('erlaubt SELECT_SUBPERIOD mit subPeriod: string', () => {
    const action: Action = { type: 'SELECT_SUBPERIOD', playerId: 'P1', subPeriod: 'Early Europe' };
    expect(action.type).toBe('SELECT_SUBPERIOD');
    expect(action.playerId).toBe('P1');
    expect(action.subPeriod).toBe('Early Europe');
  });
});

// === G2-V5-A2: AppState.ui — SubPeriod-Felder ===
describe('AppState — SubPeriod-Felder (G2-V5-A2)', () => {
  it('createInitialState liefert filterPeriod + filterSubPeriod = null', () => {
    const state = createInitialState();
    // filterPeriod ist jetzt string|null (G2-V5-A2)
    expect(state.ui.filterPeriodP1).toBeNull();
    expect(state.ui.filterPeriodP2).toBeNull();
    // filterSubPeriod ist NEU in G2-V5-A2
    expect(state.ui.filterSubPeriodP1).toBeNull();
    expect(state.ui.filterSubPeriodP2).toBeNull();
    // selectedRoster unverändert
    expect(state.ui.selectedRosterP1).toBeNull();
  });

  it('AppState-Fixture mit SubPeriod-Feldern erfüllt satisfies', () => {
    const fixture = {
      lifecycle: { phase: 'start' as const, subPhase: 0, activePlayerId: null as string | null, turnNumber: 0 },
      manifest: { rulesetReleaseId: 'adg-v4-standard-200-r1', capabilities: { 'start': 'placeholder' as const } },
      ui: {
        currentScreen: 'foundation-capability-status' as const, readOnly: true, transientMessage: null as string | null,
        filterPeriodP1: null as string | null, filterPeriodP2: null as string | null,
        filterSubPeriodP1: null as string | null, filterSubPeriodP2: null as string | null,
        selectedRosterP1: null as string | null, selectedRosterP2: null as string | null,
        confirmedP1: false, confirmedP2: false,
        armyValidation: { status: 'invalid' as const, diagnostics: [] as readonly string[] },
      },
      players: [] as readonly any[], availableRosters: [] as readonly any[], game: null,
    } satisfies AppState;
    expect(fixture.ui.filterSubPeriodP1).toBeNull();
  });
});

// === G2-V5-A1: Period-Modell (Basis-Daten) ===
describe('Period-Modell (G2-V5-A1)', () => {
  it('PERIODS hat 7 Einträge, erster ist Ancient Period', () => {
    expect(PERIODS).toHaveLength(7);
    expect(PERIODS[0]).toBe('Ancient Period');
  });

  it('SUB_PERIODS[Ancient Period] hat 5 SubPeriods', () => {
    expect(SUB_PERIODS['Ancient Period']).toHaveLength(5);
    expect(SUB_PERIODS['Ancient Period']).toContain('Sumer & Babylon');
  });

  it('ROSTER_PERIOD_MAP mappt Assyrian → Ancient Period / Sumer & Babylon', () => {
    const m = ROSTER_PERIOD_MAP['roster.09-assyrian-empire-sargonid.200'];
    expect(m).toBeDefined();
    expect(m!.period).toBe('Ancient Period');
    expect(m!.subPeriod).toBe('Sumer & Babylon');
  });
});
```

⚠️ **Zeilenziel:** ~35 Z. Der `AppState-Fixture-mit-SubPeriod-Feldern`-Test verwendet kompakte Einzeiler (keine Pretty-Print-Expansion). Alle `as const` / `as string | null`-Castings sind für `satisfies` nötig.

---

### DATEI 3/3: `src/state/__tests__/game-state.p2-period-sequencing.test.ts` — MIGRATION + ERWEITERUNG (91→~120 Z)

**MIGRATIONS-MAPPING (numerisch → benannt):**

| Alter Wert | Neuer Wert | Begründung |
|------------|------------|------------|
| `period: -745` | `period: 'Ancient Period'` | Assyrian's Period (6 Roster) |
| `period: -999` | `period: 'Classical'` | Andere Period für Change-Reset-Tests |
| `filterPeriodP2: -999` | `filterPeriodP2: 'Classical'` | Analog |
| `.toBe(-745)` | `.toBe('Ancient Period')` | Assertion |
| `.toBe(-999)` | `.toBe('Classical')` | Assertion |

**Konkrete Änderungen (exakte Zeilen-Referenzen aus IST-Datei):**

**B1 (Z.18):** `period: -745` → `period: 'Ancient Period'`
```ts
// ALT:
    const next = reduceAppState(base, { type: 'SELECT_PERIOD', playerId: 'P2', period: -745 });
// NEU:
    const next = reduceAppState(base, { type: 'SELECT_PERIOD', playerId: 'P2', period: 'Ancient Period' });
```

**B2 (Z.20):** SubPeriod-Assertion ergänzen
```ts
// ALT:
    expect(next.ui.filterPeriodP2).toBeNull();
// NEU:
    expect(next.ui.filterPeriodP2).toBeNull();       // Identity → bleibt null
    expect(next.ui.filterSubPeriodP2).toBeNull();    // NEU G2-V5-A2
```

**B3 (Z.32–33):** `filterPeriodP2: -999` → `filterPeriodP2: 'Classical'`
```ts
// ALT:
    const withP2Roster = { ...base, ui: { ...base.ui, filterPeriodP2: -999, selectedRosterP2: ROSTER_BEDOUIN } };
// NEU:
    const withP2Roster = { ...base, ui: { ...base.ui, filterPeriodP2: 'Classical', selectedRosterP2: ROSTER_BEDOUIN } };
```

**B4 (Z.43):** `period: -745` → `period: 'Ancient Period'`
```ts
// ALT:
    const next = reduceAppState(confP1, { type: 'SELECT_PERIOD', playerId: 'P2', period: -745 });
// NEU:
    const next = reduceAppState(confP1, { type: 'SELECT_PERIOD', playerId: 'P2', period: 'Ancient Period' });
```

**B5 (Z.45):** `.toBe(-745)` → `.toBe('Ancient Period')`
```ts
// ALT:
    expect(next.ui.filterPeriodP2).toBe(-745);
// NEU:
    expect(next.ui.filterPeriodP2).toBe('Ancient Period');
```

**B6 (Z.52):** `period: -745` → `period: 'Ancient Period'`
```ts
// ALT:
    const withP2Period = reduceAppState(confP1, { type: 'SELECT_PERIOD', playerId: 'P2', period: -745 });
// NEU:
    const withP2Period = reduceAppState(confP1, { type: 'SELECT_PERIOD', playerId: 'P2', period: 'Ancient Period' });
```

**B7 (Z.65):** `period: -999` → `period: 'Classical'`
```ts
// ALT:
    const next = reduceAppState(withRoster, { type: 'SELECT_PERIOD', playerId: 'P1', period: -999 });
// NEU:
    const next = reduceAppState(withRoster, { type: 'SELECT_PERIOD', playerId: 'P1', period: 'Classical' });
```

**B8 (Z.66–68):** SubPeriod-Assertion im Reset-Test ergänzen:
```ts
    expect(next.ui.selectedRosterP1).toBeNull();
    expect(next.ui.confirmedP1).toBe(false);
    expect(next.ui.filterSubPeriodP1).toBeNull();    // NEU — Period-Wechsel setzt SubPeriod zurück
    expect(next.ui.transientMessage).toBe('Auswahl zurückgesetzt — Periode geändert.');
```

**B9 (Z.74):** `period: -745` → `period: 'Ancient Period'`
```ts
// ALT:
    const next = reduceAppState(base, { type: 'SELECT_PERIOD', playerId: 'P1', period: -745 });
// NEU:
    const next = reduceAppState(base, { type: 'SELECT_PERIOD', playerId: 'P1', period: 'Ancient Period' });
```

**B10 (Z.75):** `.toBe(-745)` → `.toBe('Ancient Period')`
```ts
// ALT:
    expect(next.ui.filterPeriodP1).toBe(-745);
// NEU:
    expect(next.ui.filterPeriodP1).toBe('Ancient Period');
```

**B11 (Z.86):** `period: -999` → `period: 'Classical'`
```ts
// ALT:
    const next = reduceAppState(p2sel, { type: 'SELECT_PERIOD', playerId: 'P1', period: -999 });
// NEU:
    const next = reduceAppState(p2sel, { type: 'SELECT_PERIOD', playerId: 'P1', period: 'Classical' });
```

**B12 (Z.88):** `.toBe(-999)` → `.toBe('Classical')`
```ts
// ALT:
    expect(next.ui.filterPeriodP1).toBe(-999);
// NEU:
    expect(next.ui.filterPeriodP1).toBe('Classical');
```

**B13 (Z.89):** SubPeriod-Assertion ergänzen:
```ts
    expect(next.ui.filterPeriodP1).toBe('Classical');
    expect(next.ui.filterSubPeriodP1).toBeNull();    // NEU — Period-Wechsel setzt SubPeriod zurück
    expect(next.ui.transientMessage).toBe('Auswahl zurückgesetzt — Periode geändert.');
```

**B14 — NEU: `SELECT_SUBPERIOD` Test-Suite (NACH Z.91, vor Datei-Ende):**

```ts
describe('SELECT_SUBPERIOD — P2 Guard + Reset (G2-V5-A2)', () => {
  it('SELECT_SUBPERIOD("P2") vor P1-Confirm → Identity', () => {
    const base = stateWithRosters();
    const next = reduceAppState(base, { type: 'SELECT_SUBPERIOD', playerId: 'P2', subPeriod: 'Early Europe' });
    expect(next).toBe(base); // Identity
    expect(next.ui.filterSubPeriodP2).toBeNull();
  });

  it('SELECT_SUBPERIOD NACH Period-Wahl → filterSubPeriod gesetzt, Roster+confirmed gelöscht', () => {
    const base = stateWithRosters();
    const withPeriod = reduceAppState(base, { type: 'SELECT_PERIOD', playerId: 'P1', period: 'Ancient Period' });
    const withRoster = reduceAppState(withPeriod, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
    expect(withRoster.ui.selectedRosterP1).toBe(ROSTER_ASSYRIAN);
    // SubPeriod-Wechsel — Roster wird zurückgesetzt
    const next = reduceAppState(withRoster, { type: 'SELECT_SUBPERIOD', playerId: 'P1', subPeriod: 'Early Europe' });
    expect(next.ui.filterSubPeriodP1).toBe('Early Europe');
    expect(next.ui.selectedRosterP1).toBeNull();
    expect(next.ui.confirmedP1).toBe(false);
    expect(next.ui.transientMessage).toBe('Auswahl zurückgesetzt — Sub-Periode geändert.');
  });
});
```

**B15 — Bestehende Test-Namen: UNVERÄNDERT.** Alle `describe`/`it`-Blöcke behalten ihre Namen. Nur Werte migrieren.

---

### ALLOWLIST (exakt — NUR diese drei Pfade)

```
src/domain/__tests__/types.test.ts
src/domain/__tests__/period-subperiod-types.test.ts
src/state/__tests__/game-state.p2-period-sequencing.test.ts
```

**KEINE weiteren Dateien.** Insbesondere NICHT:
- `src/domain/types.ts` — G2-V5-A2 done, unverändert
- `src/state/game-state.ts` — G2-V5-A2 done, unverändert
- `src/state/army-selection-state.ts` — G2-V5-A2 done, unverändert
- `src/constants/period-model.ts` — G2-V5-A1 done, unverändert
- `src/constants/index.ts` — G2-V5-A1 done, unverändert
- `src/ui/*` — gehört zu G2-V5-B/C
- `src/main.ts` — gehört zu G2-V5-C
- `tests/visual/*` — Playwright E2E, G2-V5-D
- `src/ui/__tests__/*` — Unit-Tests, G2-V5-E1/E2/E3
- `data/prebuilt-armies/*` — Read-only
- `schemas/`, `contracts/`, `specs/` — Spec-Artefakte
- `package.json`, `tsconfig.json`, `vitest.config.ts` — Config

---

## RELEVANTE CHECKS

| # | Check | Wer? | Kriterium |
|---|-------|------|-----------|
| 1 | `npm run typecheck` | @code-reviewer | 0 Fehler (I2). Speziell: KEIN `number`-Leck in SELECT_PERIOD-Calls, KEIN `satisfies AppState`-Fail, `period-subperiod-types.test.ts` typisiert |
| 2 | `npm test` — types.test.ts | @code-reviewer | 100% grün (I3), ALLE 19 bestehenden Tests (keine neuen hier) |
| 3 | `npm test` — period-subperiod-types.test.ts | @code-reviewer | 100% grün (I3), alle 5 neuen Tests (SELECT_SUBPERIOD Action, AppState SubPeriod, Period-Modell) |
| 4 | `npm test` — p2-period-sequencing.test.ts | @code-reviewer | 100% grün (I3), alle 10 Tests (8 migriert + 2 neu SELECT_SUBPERIOD) |
| 5 | `npm test` — Gesamtsuite | @code-reviewer | 100% grün, kein bestehender Test bricht |
| 6 | Dateigrößen | @code-reviewer | types.test.ts ≤200 Z; period-subperiod-types.test.ts ≤200 Z; p2-period-sequencing ≤200 Z |
| 7 | Keine toten Code-Pfade (I6) | @code-reviewer | Keine ungenutzten Imports/Variablen in allen drei Dateien |
| 8 | Immutability | @code-reviewer | Keine State-Mutation in Test-Helfern |
| 9 | git status NUR in ALLOWLIST | @code-reviewer | Nur die drei Test-Dateien geändert/neu; keine Fremddateien |

---

## SELBSTTEST-CHECKLISTE (MUSS @worker VOR „done" prüfen)

**types.test.ts:**
- [ ] MANIFEST_FIXTURE-Konstante (Z.30–37) ist ENTFERNT
- [ ] `manifest:` in APP_STATE_FIXTURE ist inline (`{ rulesetReleaseId: ..., capabilities: { 'start': 'placeholder', 'battle.melee': 'placeholder' } as const }`)
- [ ] `filterSubPeriodP1: null` und `filterSubPeriodP2: null` sind in APP_STATE_FIXTURE.ui vorhanden
- [ ] `turnNumber: 0` (nicht `1`)
- [ ] `satisfies AppState`-Assertion (Z.~104) besteht — kein TS1360
- [ ] Datei ≤200 Zeilen
- [ ] KEINE neuen `describe`/`it`-Blöcke (alle G2-V5-A2-Tests → period-subperiod-types.test.ts)

**period-subperiod-types.test.ts:**
- [ ] Datei existiert unter `src/domain/__tests__/period-subperiod-types.test.ts`
- [ ] `SELECT_SUBPERIOD` Action-Test existiert und ist grün
- [ ] `createInitialState` liefert `filterPeriodP1/P2 = null`, `filterSubPeriodP1/P2 = null`
- [ ] AppState-Fixture mit SubPeriod-Feldern erfüllt `satisfies`
- [ ] PERIODS hat 7 Einträge; SUB_PERIODS['Ancient Period'] hat 5
- [ ] ROSTER_PERIOD_MAP-Assertion korrekt (Assyrian → Ancient Period / Sumer & Babylon)
- [ ] Datei ≤200 Zeilen

**p2-period-sequencing.test.ts:**
- [ ] KEIN `period: -745`, KEIN `period: -999` mehr (nur String-Literale `'Ancient Period'`, `'Classical'`)
- [ ] KEIN `.toBe(-745)`, KEIN `.toBe(-999)` mehr
- [ ] KEIN `filterPeriodP2: -999` mehr (nur `filterPeriodP2: 'Classical'`)
- [ ] `filterSubPeriodP1`/`filterSubPeriodP2`-Assertions in bestehenden Period-Change-Tests vorhanden
- [ ] `SELECT_SUBPERIOD` Guard-Test (P2 vor P1 → Identity) grün
- [ ] `SELECT_SUBPERIOD` Reset-Test (SubPeriod-Wechsel löscht Roster) grün
- [ ] Datei ≤200 Zeilen

**Global:**
- [ ] `npm run typecheck` = 0 Fehler
- [ ] `npm test` = 100% grün (ALLE Suites)
- [ ] `git status` zeigt NUR die drei Dateien in ALLOWLIST als modified/new

---

## REVIEWER-LISTE

| Reviewer | Erforderlich? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ | tsc, tests, Dateigrößen (I2, I3, I6), Immutability, git status |
| @rules-reviewer | ❌ | Keine `@rule factId`-Referenzen; reine Test-Synchronisation |
| @game-designer | ❌ | Kein UI/Canvas-Code |
| @visual-artist | ❌ | Kein DOM/CSS-Code |
