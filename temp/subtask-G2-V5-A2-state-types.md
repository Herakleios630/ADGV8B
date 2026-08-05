@gate: G2
@subtask: G2-V5-A2
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: G2-V5-A1 (Period-Model-Typen + ROSTER_PERIOD_MAP benoetigt)
@reviewers: @code-reviewer

# Task Card: G2-V5-A2 — State-Adaptierung auf Dreistufen-Filter

> **filterPeriod von number auf string umstellen + filterSubPeriod hinzufügen + neue Selectors.**
> BREAKING CHANGE zu v3. State-Only — kein UI, keine Engine. Abhängig von A1 (period-model.ts).

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `src/domain/types.ts` | AENDERN | 249 | 400 | ~265 |
| `src/state/army-selection-state.ts` | AENDERN | 77 | 200 | ~132 |
| `src/state/game-state.ts` | AENDERN | 285 | 300 | ~295 |

## ERWARTETE EXPORTE/SCHLUESSEL

### `src/domain/types.ts` (+16 Z, 249→~265)

**Typwechsel — `AppState.ui`:**
- `readonly filterPeriodP1: string | null;`  (war `number | null`)
- `readonly filterPeriodP2: string | null;`  (war `number | null`)

**NEU (VOR `selectedRosterP1`):**
```ts
readonly filterSubPeriodP1: string | null;
readonly filterSubPeriodP2: string | null;
```

**Action-Union aendern:**
- `SELECT_PERIOD.playerId: string; period: string`  (war `period: number`)
- **NEU Action:**
  ```ts
  | { readonly type: 'SELECT_SUBPERIOD'; readonly playerId: string; readonly subPeriod: string }
  ```

### `src/state/army-selection-state.ts` (+55 Z, 77→~132)

**ENTFERNEN (v3-Code):**
- `selectPeriods(state): number[]` (year-basiert)
- `selectRostersForPeriod(state, period: number)`
- `selectFilterPeriod` (number-basiert)

**NEU (Import `PERIODS`, `ROSTER_PERIOD_MAP`, `SUB_PERIODS`, `PeriodName` aus `../constants/period-model`):**
- **`selectPeriods(state): readonly { name: PeriodName; count: number }[]`** — Alle 7 Perioden mit dynamischer Roster-Anzahl (Ancient Period 6, andere 0). Berechnet über `ROSTER_PERIOD_MAP`.
- **`selectSubPeriods(state, period: PeriodName): readonly { name: string; count: number }[]`** — SubPeriods einer Period mit dynamischer Roster-Anzahl.
- **`selectRostersForSubPeriod(state, period: string, subPeriod: string): readonly PrebuiltRoster[]`** — Roster gefiltert nach Period+SubPeriod (dreifaches AND).
- **`selectFilterPeriod(state, playerId: 'P1' | 'P2'): string | null`** — Liest `filterPeriodP1`/`filterPeriodP2` (jetzt string).
- **`selectFilterSubPeriod(state, playerId: 'P1' | 'P2'): string | null`** — Liest `filterSubPeriodP1`/`filterSubPeriodP2`.

**Bestehende extrahierte Selectors:** `selectCurrentScreen`, `selectActivePlayer`, `selectCapabilityState`, `selectIsReadOnly`, `selectTransientMessage`, `selectAvailableRosters`, `selectArmyValidation`, `selectCanStartSetup` bleiben UNVERAENDERT.

### `src/state/game-state.ts` (+10 Z, 285→~295)

**`createInitialState`:**
```ts
filterPeriodP1: null,       // string | null (war number | null)
filterPeriodP2: null,       // string | null
filterSubPeriodP1: null,    // NEU
filterSubPeriodP2: null,    // NEU
```

**`SELECT_PERIOD` Reducer-Case — ANGEPASST:**
- `action.period` ist `string` (KEIN `parseInt` mehr)
- Setzt zusaetzlich `filterSubPeriod` auf `null` (SubPeriod-Reset bei Period-Wechsel)
- `transientMessage`-Reset-Logik: bestehendes Muster anpassen (Period-Name statt Year in Reset-Message)

**NEU `SELECT_SUBPERIOD` Reducer-Case** (nach `SELECT_PERIOD`, vor `SELECT_ARMY`):
```ts
case 'SELECT_SUBPERIOD': {
  const pi = getPlayerIndex(action.playerId);
  if (pi === -1) return state;
  if (action.playerId === 'P2' && !state.ui.confirmedP1) return state;
  const subField = pi === 0 ? 'filterSubPeriodP1' : 'filterSubPeriodP2';
  const rosterField = pi === 0 ? 'selectedRosterP1' : 'selectedRosterP2';
  const cField = pi === 0 ? 'confirmedP1' : 'confirmedP2';
  const hadPriorSelection = state.ui[rosterField] !== null;
  const players = state.players.map((p, i) => (i === pi ? { ...p, armyId: null } : p));
  const newUi: AppState['ui'] = { ...state.ui, [subField]: action.subPeriod, [rosterField]: null, [cField]: false,
    transientMessage: hadPriorSelection ? 'Auswahl zurückgesetzt — Sub-Periode geändert.' : state.ui.transientMessage };
  return { ...state, players, ui: { ...newUi, armyValidation: validateArmies({ ...state, players, ui: newUi }) } };
}
```

**Re-Export aus `army-selection-state.ts` ergaenzen:**
```ts
export {
  selectCurrentScreen, selectActivePlayer, selectCapabilityState,
  selectIsReadOnly, selectTransientMessage, selectAvailableRosters,
  selectArmyValidation, selectCanStartSetup,
  selectPeriods, selectSubPeriods, selectRostersForSubPeriod,
  selectFilterPeriod, selectFilterSubPeriod,
} from './army-selection-state';
```

## ERLAUBTE NEBENPRODUKTE
- Keine (keine neuen Test-Dateien — bestehende `npm test` muss 100% grün bleiben)
- TypeScript-Compiler-Cache-Dateien (.tsbuildinfo) — automatisch

## ERWARTETE AENDERUNGEN
1. **filterPeriod string-basiert + filterSubPeriod neu**: `filterPeriodP1/P2: string | null` (war `number | null`). Neue Felder `filterSubPeriodP1/P2: string | null` im `AppState.ui`.
2. **Neue Selectors + SELECT_SUBPERIOD Action + Reducer-Case**: `selectPeriods`→Named+Count, `selectSubPeriods`, `selectRostersForSubPeriod`, `selectFilterSubPeriod`, `SELECT_SUBPERIOD` Action + Reducer-Case (reset Roster+confirmed). Alter year-basierter Code ENTFERNT.

## ALLOWLIST
```
src/domain/types.ts
src/state/army-selection-state.ts
src/state/game-state.ts
```

## SPEC_BRIEF-Referenzen
- `SPEC_BRIEF_G2.md` §G2-V5-A2 (vollständige Spec + Code-Details)
- `INTERACTION_BRIEF_G2.md` §THREE-LEVEL PERIOD → SUB-PERIOD → ROSTER SELECTION §HEADLESS-INTENTS (Intents #1–#4)
- `INTERACTION_BRIEF_G2.md` §PERIOD- UND SUB-PERIOD-MODELL (v4)
- `DATA_TRACE_G2.md` §§3.1–3.7 — effectiveDate.year je Roster (Hintergrund, nicht mehr primärer Filter)
- `specs/02-architektur/data-flow.md` §1, §3 — dispatch → Reducer → State → UI

## DESIGN-ENTSCHEIDUNGEN (aus SPEC_BRIEF)
- **filterPeriod wird String:** War `number | null` (effectiveDate.year) → jetzt `string | null` (Period-Name). BREAKING CHANGE zu v3.
- **SubPeriod-Filter hinzugefuegt:** Neue Felder `filterSubPeriodP1/P2: string | null` + `SELECT_SUBPERIOD` Action analog zu `SELECT_PERIOD`.
- **Period-Wechsel reset SubPeriod+Roster:** `SELECT_PERIOD` löscht `filterSubPeriod` + `selectedRoster` + `confirmed`. `SELECT_SUBPERIOD` löscht `selectedRoster` + `confirmed`.
- **selectedRosterP1/P2 unveraendert:** resolvePopupState liest weiterhin diese Felder — keine Änderung im Popup-Manager.

## TEST-SZENARIEN
- `npm run typecheck` clean: kein year/number-Leck in State/Selectors
- `npm test`: Alle bestehenden G2-Tests 100% grün (SELECT_PERIOD-String-Anpassung via bestehende Integration)
- `selectPeriods(state)` gibt exakt `[{name:'Ancient Period',count:6},{name:'Classical',count:0},...,{name:'America',count:0}]`
- `selectSubPeriods(state, 'Ancient Period')` gibt 5 SubPeriods mit Counts: Sumer & Babylon(1), Ancient Egypt(0), Middle East(1), Early Europe(3), Early Asia(1)
- `selectRostersForSubPeriod(state, 'Ancient Period', 'Early Europe')` gibt 3 Phoenician-Roster
- `SELECT_PERIOD('Ancient Period')` setzt `filterPeriodP1='Ancient Period'`, löscht `filterSubPeriodP1=null` + `selectedRosterP1=null` + `confirmedP1=false`
- `SELECT_SUBPERIOD('Early Europe')` setzt `filterSubPeriodP1='Early Europe'`, löscht `selectedRosterP1=null` + `confirmedP1=false`

## REVIEWER-BEGRUENDUNG
- **@code-reviewer**: tsc, tests, 200-Zeilen-Limit, keine zirkulären Imports, Immutability
- **@rules-reviewer**: NEIN — keine neuen @rule factIds
- **@game-designer**: NEIN — kein UI/Canvas
- **@visual-artist**: NEIN — kein DOM/CSS

## 24GB-VRAM-CHECK
- Kontext: ~6K Token (SPEC_BRIEF §A2 + INTERACTION_BRIEF §THREE-LEVEL HEADLESS-INTENTS + DATA_TRACE_G2 §3 + types.ts + game-state.ts + army-selection-state.ts lesen)
- Output: ~81 Zeilen (types +16 Z, selectors +55 Z neuer Code, game-state +10 Z) ✅
- Features: 2 (filterPeriod-string + neue Selectors/SubPeriod-Action) — erstmalig Domain, Limit 2 ✅
- Kein Splitting nötig ✅
