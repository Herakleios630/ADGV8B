@gate: G2
@subtask: G2-V3-A
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: NONE (erster v3-Subtask)
@reviewers: @code-reviewer

# Task Card: G2-V3-A — State-Schicht: Period/Roster-Selection

> **game-state.ts entlasten + neue State-Felder + neue Selector-Datei**
> State-Infrastruktur für das v3 One-Page Period/Roster-Dropdown-Redesign. Kein UI, keine Engine.

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `src/domain/types.ts` | AENDERN | 246 | 400 | ~262 |
| `src/state/game-state.ts` | AENDERN | 298 | 300 | ~270 |
| `src/state/army-selection-state.ts` | NEU | — | 200 | ~80 |

## ERWARTETE EXPORTE/SCHLUESSEL

### `src/domain/types.ts`
- NEU in `AppState.ui`: `readonly filterPeriodP1: number | null;` + `readonly filterPeriodP2: number | null;` (VOR `selectedRosterP1`)
- NEU in `Action`-Union: `| { readonly type: 'SELECT_PERIOD'; readonly playerId: string; readonly period: number }` (nach `LOAD_ROSTERS`, vor `SELECT_ARMY`)
- `createInitialState`: `filterPeriodP1: null, filterPeriodP2: null,`

### `src/state/game-state.ts`
- ENTFERNT: Zeilen 251–298 (Selector-Block: `selectCurrentScreen`, `selectActivePlayer`, `selectCapabilityState`, `selectIsReadOnly`, `selectTransientMessage`, `selectAvailableRosters`, `selectArmyValidation`, `selectCanStartSetup`)
- NEU: Re-Export-Zeile:
  ```ts
  export {
    selectCurrentScreen, selectActivePlayer, selectCapabilityState,
    selectIsReadOnly, selectTransientMessage, selectAvailableRosters,
    selectArmyValidation, selectCanStartSetup,
    selectPeriods, selectRostersForPeriod, selectFilterPeriod,
  } from './army-selection-state';
  ```
- NEU: `SELECT_PERIOD` Reducer-Case (nach `LOAD_ROSTERS`, vor `SELECT_ARMY`) — setzt `filterPeriodP1/P2`, löscht `selectedRoster` + `confirmed`, setzt `armyId=null`, läuft `validateArmies`
- `createInitialState`: `filterPeriodP1: null, filterPeriodP2: null,`

### `src/state/army-selection-state.ts` (NEU)
- **Extrahiert (unverändert):**
  - `selectCurrentScreen(state: AppState): ScreenId`
  - `selectActivePlayer(state: AppState): 'P1' | 'P2'`
  - `selectCapabilityState(state: AppState, capabilityId: string): CapabilityState`
  - `selectIsReadOnly(state: AppState): boolean`
  - `selectTransientMessage(state: AppState): string | null`
  - `selectAvailableRosters(state: AppState): readonly PrebuiltRoster[]`
  - `selectArmyValidation(state: AppState): ArmyValidationStatus`
  - `selectCanStartSetup(state: AppState): boolean`
- **NEU (Period-Selectors):**
  - `selectPeriods(state: AppState): number[]` — unique sortierte `effectiveDate.year`-Werte → `[-2700, -999, -935, -745, -600, -334]`
  - `selectRostersForPeriod(state: AppState, period: number): readonly PrebuiltRoster[]` — Filter nach exaktem Year-Match
  - `selectFilterPeriod(state: AppState, playerId: 'P1' | 'P2'): number | null`

## ERLAUBTE NEBENPRODUKTE
- Keine (keine neuen Test-Dateien — bestehende `npm test` muss 100% grün bleiben)
- TypeScript-Compiler-Cache-Dateien (.tsbuildinfo) — automatisch

## ERWARTETE AENDERUNGEN
1. **Period-Filter-State**: `filterPeriodP1/P2` Felder + `SELECT_PERIOD` Action + Reducer (setzt filterPeriod, löscht selectedRoster/confirmed, setzt armyId=null)
2. **Selector-Extraktion + Period-Selectors**: 8 bestehende Selectors aus game-state.ts in army-selection-state.ts verschieben + 3 neue Period-Selectors

## ALLOWLIST
```
src/domain/types.ts
src/state/game-state.ts
src/state/army-selection-state.ts
```

## SPEC_BRIEF-Referenzen
- `SPEC_BRIEF_G2.md` §G2-V3-A (vollständige Spec)
- `INTERACTION_BRIEF_G2.md` §v3-DELTA — Period-Werte (sechs exakte Years), SELECT_PERIOD/SELECT_ROSTER-Intents
- `INTERACTION_BRIEF_G2.md` §ONE-PAGE PERIOD/ROSTER SELECTION §HEADLESS-INTENTS (Intents #2–#3)
- `DATA_TRACE_G2.md` §§3.1–3.7 — effectiveDate.year je Roster
- `specs/02-architektur/data-flow.md` §1, §3 — dispatch → Reducer → State → UI

## DESIGN-ENTSCHEIDUNGEN (aus SPEC_BRIEF)
- **Selector-Extraktion, nicht Sub-Reducer**: Reducer-Logik bleibt in game-state.ts. Nur pure Selectors in eigene Datei.
- **filterPeriod ist canonical**: Im AppState.ui gespeichert (nicht transient). Ermöglicht korrekten Dropdown-Zustand nach Re-Render.
- **Period-Wechsel = Roster-Reset**: SELECT_PERIOD löscht selectedRoster und confirmed für diesen Spieler.
- **selectedRosterP1/P2 unverändert**: resolvePopupState liest unverändert diese Felder.

## TEST-SZENARIEN
- `npm run typecheck` clean (neue Types/Selectors typisiert)
- `npm test`: Alle bestehenden G2-Tests 100% grün (State-Form unverändert für selektierte Felder)
- `selectPeriods()` gibt exakt `[-2700, -999, -935, -745, -600, -334]` zurück
- `selectRostersForPeriod(state, -745)` gibt nur Assyrian zurück
- `SELECT_PERIOD` setzt filterPeriod, löscht selectedRoster + confirmed, setzt armyId=null

## REVIEWER-BEGRUENDUNG
- **@code-reviewer**: tsc, tests, 200-Zeilen-Limit, keine zirkulären Imports, Immutability
- **@rules-reviewer**: NEIN — keine neuen @rule factIds
- **@game-designer**: NEIN — kein UI/Canvas
- **@visual-artist**: NEIN — kein DOM/CSS

## 24GB-VRAM-CHECK
- Kontext: ~4K Token (Spec-Block + 3 Dateien lesen)
- Output: ~80 Zeilen neue Datei + ~30 Zeilen Änderungen = ~110 Zeilen Output ✅
- Features: 2 (Period-State + Selector-Extraction) ✅
- Kein Splitting nötig ✅
