# SPEC_BRIEF — G2: ARMY SELECTION (v5: [2.5]-Split — A→A1/A2, D Rewrite, E→E1/E2/E3)

@gate: G2 | @version: 5 | @generated: 2026-08-04
@profile: UI_PRODUCT
@scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler waehlen eine Armee"
@rework: [2.5]-Review fand 4 mechanische Planfehler in v4 + 1 I3-Blocker im Mechanik-Check: (1) G2-V4-A 5 Dateien → gesplittet in A1 (period-model.ts + constants/index.ts, ≤3) und A2 (types.ts + selectors + reducer, ≤3). (2) G2-V4-E 8 Testdateien → gesplittet in E1/E2/E3 mit je ≤3 Dateien. (3) Drei Playwright-Testdateien bei 200 Z mit geplanten Dreistufen-Erweiterungen → bestehende Dateien auf v5-Dreistufen-Selectoren UMgeschrieben (Rewrite, kein Zeilenwachstum); popup.spec.ts nur minimale Selector-Updates. (4) popup-focus.ts IST 71 Z (nicht 49); SubPeriod-Fokus-Gap behoben: popup-focus in V5-B-Allowlist, Prioritaet subperiod-select ergaenzt. (5) 🔴 Mechanik-Check: bestehende 200-Z-Dateien duerfen NICHT unangetastet bleiben — v3-Selectoren brechen nach v5 → I3 rot. Fix: Rewrite (Option A). Alle sechs GOLDEN_ACTIONS, INTERACTION_BRIEF v4 (Dreistufen, 7 Perioden, 5 SubPeriods, Popup-Preservation, kein Army Builder/G3) unveraendert. Praezise Brief-Sektionen: INTERACTION_BRIEF_G2.md §THREE-LEVEL, §ECHTE ROSTER, §POPUP-SPEZIFIKATION (nicht die verkuerzten GOLDEN_ACTIONS-Namen).

> Jeder Subtask bekommt HIER seine minimale, autoritative Kurz-Spec.
> @worker liest NUR diesen SPEC_BRIEF + die Task Card.
> @source GOLDEN_ACTIONS_G2.md (gesperrt nach User-Gate 0.85 — 6 MVP-Aktionen unveraendert); INTERACTION_BRIEF_G2.md v4; SPEC_TRACE_G2.md; DATA_BRIEF_G2.md; DATA_RULES_G2.md; DATA_TRACE_G2.md; FACT_AUDIT_G2.md

---

## G2-V5-A1: Period/SubPeriod-Datenmodell (period-model.ts + constants/index.ts)

### Ziel
Neues `src/constants/period-model.ts` mit offiziellen Period-/SubPeriod-Namen und Roster-Mapping. Re-Export ueber `constants/index.ts`.

### Design-Entscheidungen
- **Period-Modell = reine Konstanten:** `PERIODS`, `SUB_PERIODS`, `ROSTER_PERIOD_MAP` sind konstante Arrays/Maps — keine State-Abhaengigkeit, keine Regel-Logik. Period-Namen folgen INTERACTION_BRIEF_G2.md v4.
- **Keine @rule factIds:** Reines UI-Datenmodell, keine Regel-Autoritaet.
- **PeriodName-Type exportiert:** Wird von A2-Selectors als Parameter-Typ verwendet.

### period-model.ts (NEU, ~65 Z)

```ts
// @source INTERACTION_BRIEF_G2.md §v4-DELTA, §PERIOD- UND SUB-PERIOD-MODELL

export const PERIODS = [
  'Ancient Period', 'Classical', 'Roman', 'Dark Ages', 'Feudal', 'Late Middle', 'America',
] as const;
export type PeriodName = (typeof PERIODS)[number];

export const SUB_PERIODS: Record<PeriodName, readonly string[]> = {
  'Ancient Period': ['Sumer & Babylon', 'Ancient Egypt', 'Middle East', 'Early Europe', 'Early Asia'],
  'Classical': [],
  'Roman': [],
  'Dark Ages': [],
  'Feudal': [],
  'Late Middle': [],
  'America': [],
};

export const ROSTER_PERIOD_MAP: Record<string, { period: PeriodName; subPeriod: string }> = {
  'roster.09-assyrian-empire-sargonid.200':            { period: 'Ancient Period', subPeriod: 'Sumer & Babylon' },
  'roster.17-ancient-bedouin.200':                     { period: 'Ancient Period', subPeriod: 'Middle East' },
  'roster.32-phoenicians-of-cyprus-early.200':         { period: 'Ancient Period', subPeriod: 'Early Europe' },
  'roster.32-phoenicians-of-cyprus-late.200':          { period: 'Ancient Period', subPeriod: 'Early Europe' },
  'roster.32-phoenicians-of-cyprus-middle.200':        { period: 'Ancient Period', subPeriod: 'Early Europe' },
  'roster.34-indus-valley.200':                        { period: 'Ancient Period', subPeriod: 'Early Asia' },
};
```

### constants/index.ts Aenderung (+2 Z, 20→~22)

```ts
// Re-Export Period/SubPeriod-Modell (G2-V5-A1)
export { PERIODS, SUB_PERIODS, ROSTER_PERIOD_MAP, type PeriodName } from './period-model';
```

### Quellen (liest @worker)
- `INTERACTION_BRIEF_G2.md` §v4-DELTA — Sieben Perioden, fuenf Ancient-SubPeriods, Roster-Zuordnung
- `INTERACTION_BRIEF_G2.md` §PERIOD- UND SUB-PERIOD-MODELL (v4) — Tabelle Period/SubPeriod/Roster/Anzahl
- `INTERACTION_BRIEF_G2.md` §ECHTE ROSTER — Roster-ID↔SubPeriod-Mapping

### Test-Szenarien
- `npm run typecheck` clean (period-model.ts typisiert, PeriodName-Type exportiert)
- `npm test`: Alle bestehenden Tests 100% gruen (keine Imports brechen)
- `PERIODS.length === 7`, `SUB_PERIODS['Ancient Period'].length === 5`
- `ROSTER_PERIOD_MAP['roster.09-assyrian-empire-sargonid.200'].period === 'Ancient Period'`

---

## G2-V5-A2: State-Adaptierung auf Dreistufen-Filter (types.ts + army-selection-state.ts + game-state.ts)

### Ziel
State-Felder von `number`-basiertem Year-Filter auf `string`-basierte Named-Periods + neue SubPeriod-Felder umstellen. Neue Selectors fuer Dreistufen-Filter.

### Design-Entscheidungen
- **filterPeriod wird String:** War `number | null` (effectiveDate.year) → jetzt `string | null` (Period-Name). BREAKING CHANGE zu v3.
- **SubPeriod-Filter hinzugefuegt:** Neue Felder `filterSubPeriodP1/P2: string | null` + `SELECT_SUBPERIOD` Action analog zu `SELECT_PERIOD`.
- **Period-Wechsel reset SubPeriod+Roster:** `SELECT_PERIOD` loescht `filterSubPeriod` + `selectedRoster` + `confirmed`. `SELECT_SUBPERIOD` loescht `selectedRoster` + `confirmed`.
- **selectedRosterP1/P2 unveraendert:** resolvePopupState liest weiterhin diese Felder — keine Aenderung im Popup-Manager.

### types.ts Aenderungen (+16 Z, 249→~265)

**AppState.ui — `filterPeriodP1/P2` Typwechsel:**
```ts
readonly filterPeriodP1: string | null;   // war: number | null
readonly filterPeriodP2: string | null;   // war: number | null
```

**NEU (VOR `selectedRosterP1`):**
```ts
readonly filterSubPeriodP1: string | null;
readonly filterSubPeriodP2: string | null;
```

**Action-Union: `SELECT_PERIOD` Typwechsel + NEU `SELECT_SUBPERIOD`:**
```ts
| { readonly type: 'SELECT_PERIOD'; readonly playerId: string; readonly period: string }  // war: period: number
| { readonly type: 'SELECT_SUBPERIOD'; readonly playerId: string; readonly subPeriod: string }  // NEU
```

### game-state.ts Aenderungen (+10 Z, 285→~295)

**createInitialState — neue Felder:**
```ts
filterPeriodP1: null,       // string | null
filterPeriodP2: null,       // string | null
filterSubPeriodP1: null,    // NEU
filterSubPeriodP2: null,    // NEU
```

**SELECT_PERIOD Reducer-Case (angepasst):**
- `action.period` ist `string` (kein `parseInt` mehr)
- Setzt zusaetzlich `filterSubPeriod` auf `null` (SubPeriod-Reset bei Period-Wechsel)
- `transientMessage`-Reset-Logik unveraendert

**NEU SELECT_SUBPERIOD Reducer-Case** (nach SELECT_PERIOD, vor SELECT_ARMY):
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

**Re-Export aus army-selection-state.ts ergaenzen:**
```ts
export {
  selectCurrentScreen, selectActivePlayer, selectCapabilityState,
  selectIsReadOnly, selectTransientMessage, selectAvailableRosters,
  selectArmyValidation, selectCanStartSetup,
  selectPeriods, selectSubPeriods, selectRostersForSubPeriod,
  selectFilterPeriod, selectFilterSubPeriod,
} from './army-selection-state';
```

### army-selection-state.ts Aenderungen (+55 Z, 77→~132)

**ENTFERNEN:**
- `selectPeriods(state): number[]` (year-basiert)
- `selectRostersForPeriod(state, period: number)`
- `selectFilterPeriod` (number-basiert)

**NEU (Import `PERIODS`, `ROSTER_PERIOD_MAP`, `SUB_PERIODS`, `PeriodName` aus `../constants/period-model`):**

```ts
/** Perioden mit dynamischer Roster-Anzahl. @source INTERACTION_BRIEF_G2.md §v4-DELTA */
export function selectPeriods(state: AppState): readonly { name: PeriodName; count: number }[] {
  const counts = new Map<PeriodName, number>();
  for (const r of state.availableRosters) {
    const m = ROSTER_PERIOD_MAP[r.rosterId];
    if (m) counts.set(m.period, (counts.get(m.period) ?? 0) + 1);
  }
  return PERIODS.map(name => ({ name, count: counts.get(name) ?? 0 }));
}

/** SubPeriods einer Period mit dynamischer Roster-Anzahl. */
export function selectSubPeriods(state: AppState, period: PeriodName): readonly { name: string; count: number }[] {
  const subNames = SUB_PERIODS[period] ?? [];
  const counts = new Map<string, number>();
  for (const r of state.availableRosters) {
    const m = ROSTER_PERIOD_MAP[r.rosterId];
    if (m && m.period === period) counts.set(m.subPeriod, (counts.get(m.subPeriod) ?? 0) + 1);
  }
  return subNames.map(name => ({ name, count: counts.get(name) ?? 0 }));
}

/** Roster gefiltert nach Period + SubPeriod. */
export function selectRostersForSubPeriod(state: AppState, period: string, subPeriod: string): readonly PrebuiltRoster[] {
  return state.availableRosters.filter(r => {
    const m = ROSTER_PERIOD_MAP[r.rosterId];
    return m && m.period === period && m.subPeriod === subPeriod;
  });
}

export function selectFilterPeriod(state: AppState, playerId: 'P1' | 'P2'): string | null {
  return playerId === 'P1' ? state.ui.filterPeriodP1 : state.ui.filterPeriodP2;
}

export function selectFilterSubPeriod(state: AppState, playerId: 'P1' | 'P2'): string | null {
  return playerId === 'P1' ? state.ui.filterSubPeriodP1 : state.ui.filterSubPeriodP2;
}
```

**Bestehende extrahierte Selectors (`selectCurrentScreen` etc.): UNVERAENDERT.**

### Quellen (liest @worker)
- `INTERACTION_BRIEF_G2.md` §THREE-LEVEL PERIOD → SUB-PERIOD → ROSTER SELECTION §HEADLESS-INTENTS (#1–#4)
- `INTERACTION_BRIEF_G2.md` §PERIOD- UND SUB-PERIOD-MODELL (v4)
- `INTERACTION_BRIEF_G2.md` §ECHTE ROSTER
- `DATA_TRACE_G2.md` §§3.1–3.7 (Hintergrund)
- `specs/02-architektur/data-flow.md` §1, §3

### Test-Szenarien
- `npm run typecheck` clean: kein year/number-Leck in State/Selectors
- `npm test`: Alle bestehenden G2-Tests 100% gruen (SELECT_PERIOD-String-Anpassung via Integration)
- `selectPeriods(state)` → 7 Named-Periods mit Counts (Ancient Period 6, andere 0)
- `selectSubPeriods(state, 'Ancient Period')` → 5 SubPeriods mit Counts
- `selectRostersForSubPeriod(state, 'Ancient Period', 'Early Europe')` → 3 Phoenician
- `SELECT_PERIOD('Ancient Period')` → filterPeriodP1='Ancient Period', filterSubPeriodP1=null, selectedRosterP1=null, confirmedP1=false
- `SELECT_SUBPERIOD('Early Europe')` → filterSubPeriodP1='Early Europe', selectedRosterP1=null, confirmedP1=false

---

## G2-V5-B: Three-Level Dropdown UI + Popup-Fokus-Erweiterung (army-selection.ts + army-detail-card.ts + popup-focus.ts)

### Ziel
`src/ui/army-selection.ts` von Zweistufen auf Dreistufen umbauen. Neues `createSubPeriodDropdown`. `popup-focus.ts` um `subperiod-select-p1/p2`-Prioritaet erweitern ([2.5]-Fokus-Gap).

### Was ENTFAELLT (v3-Zweistufen)
- `createPeriodDropdown` mit `data-filter-period` + year-basierten Optionen → ERSETZT
- `createRosterDropdown` mit `selectRostersForPeriod(state, period: number)` → ERSETZT

### Was NEU ist (v5-Dreistufen)

**`createPeriodDropdown` — UMGESCHRIEBEN:**
- Werte: Period-Namen als `<option value="Ancient Period">` (Strings)
- Labels: `"Ancient Period (6)"`, `"Classical (0)"` etc.
- `data-testid="period-select-p1/p2"` (unveraendert)
- **ERSETZT** `data-filter-period` → `data-selected-period` = Period-Name oder leer
- **NEU** `data-period-roster-count`

**NEU `createSubPeriodDropdown(playerId, period, state)`:**
- Nur aktiv wenn `period !== null`
- `<select data-testid="subperiod-select-p1/p2">` mit `data-selected-subperiod`, `data-subperiod-roster-count`
- Optionen aus `selectSubPeriods(state, period)`; Labels: `"Sumer & Babylon (1)"` etc.
- `disabled` wenn `p2BlockedByP1` oder confirmed

**`createRosterDropdown` — ANGEPASST:**
- Statt `selectRostersForPeriod(state, period: number)` → `selectRostersForSubPeriod(state, period, subPeriod)`
- Nur aktiv wenn SubPeriod gewaehlt

**`emptyStateReason` — ERWEITERT:**
```ts
function emptyStateReason(playerId, state): string {
  const period = selectFilterPeriod(state, playerId);
  if (period === null) return 'Bitte zuerst eine Periode wählen.';
  const subPeriod = selectFilterSubPeriod(state, playerId);
  if (subPeriod === null) return 'Bitte zuerst eine Sub-Periode wählen.';
  if (state.ui.transientMessage === 'Auswahl zurückgesetzt — Periode geändert.'
      || state.ui.transientMessage === 'Auswahl zurückgesetzt — Sub-Periode geändert.') {
    return 'Auswahl zurückgesetzt — Periode/Sub-Periode geändert.';
  }
  if (selectRostersForSubPeriod(state, period, subPeriod).length === 0) {
    return 'Keine fertigen Roster für diese Sub-Periode.';
  }
  return 'Kein Roster gewählt. Bitte Roster aus der Sub-Periode wählen.';
}
```

**`playerColumn` — ERWEITERT:** Label „Periode:" → `period-select` → Label „Sub-Periode:" → `subperiod-select` → Label „Roster:" → `army-roster-select` → Detailkarte/Empty → Confirm/Change.

### popup-focus.ts Aenderungen (+5 Z, 71→~76) — [2.5]-Fokus-Gap

```ts
// Priorität (Z.8–14 bestehender Code, erweitert):
//   1. period-select-p1/p2 (sichtbar, nicht disabled)
//   2. NEU subperiod-select-p1/p2 (sichtbar, nicht disabled) — G2-V5-B-Fix
//   3. army-roster-select-p1/p2 (sichtbar, nicht disabled)
//   4. btn-select-roster-* (Legacy)
//   5. Container (tabindex=-1)
```
Nach `army-selection-p1`/`army-selection-p2`-Popup-OK: wenn Period bereits gewaehlt und SubPeriod noch nicht → Fokus auf `subperiod-select`.

### Verbindliche DOM-Attribute (I13 — v5)

| Element | data-testid | data-attribute |
|---------|---|---|
| Period-Dropdown | `period-select-p1/p2` | `data-selected-period`, `data-period-roster-count` |
| SubPeriod-Dropdown (NEU) | `subperiod-select-p1/p2` | `data-selected-subperiod`, `data-subperiod-roster-count` |
| Roster-Dropdown | `army-roster-select-p1/p2` | `data-roster-count` |
| Detailkarte | `selected-army-card-p1/p2` | Alle I13-Attribute unveraendert |

### Leere-Zustands-Tabelle (v5)

| Zustand | Ausloeser | `army-empty-state`-Text | Confirm |
|---|---|---|---|
| Keine Period | `filterPeriod === null` | „Bitte zuerst eine Periode wählen." | disabled |
| Keine SubPeriod | Period gewaehlt, `filterSubPeriod === null` | „Bitte zuerst eine Sub-Periode wählen." | disabled |
| Leere SubPeriod | SubPeriod gewaehlt, 0 Roster | „Keine fertigen Roster für diese Sub-Periode." | disabled |
| Kein Roster | SubPeriod gewaehlt, kein Roster | „Kein Roster gewählt. Bitte Roster aus der Sub-Periode wählen." | disabled |
| No-Match | Defensiv | „Kein Roster für diese Auswahl gefunden." | disabled |
| Period/SubPeriod-Change | Wechsel invalidiert | „Auswahl zurückgesetzt — Periode/Sub-Periode geändert." | disabled |

### Unveraendert
- `btn-start-setup` IMMER `disabled`, `aria-disabled="true"`, `opacity: 0.5`
- `data-selection-layout="one-page-period-roster"`
- `army-selection-status` mit `aria-live="polite"`
- `btn-back-army-selection`, `el()`-Factory, Design-Tokens
- Gleiche Roster P1/P2 erlaubt

### Quellen (liest @worker)
- `INTERACTION_BRIEF_G2.md` §THREE-LEVEL PERIOD → SUB-PERIOD → ROSTER SELECTION (UI-FLOW, HEADLESS-INTENTS, DOM-ATTRIBUTE, ZUSTÄNDE, KEYBOARD)
- `INTERACTION_BRIEF_G2.md` §PERIOD- UND SUB-PERIOD-MODELL (v4)
- `INTERACTION_BRIEF_G2.md` §ECHTE ROSTER
- `INTERACTION_BRIEF_G2.md` §DESIGN / ACCESSIBILITY
- `INTERACTION_BRIEF_G2.md` §ARMY-BUILDER-ABGRENZUNG
- `specs/02-architektur/ui-layout.md` §Army-Selection
- `specs/04-product/visual-direction.md` §1, §8
- `specs/04-product/visual-semantics.md` §1–§2
- `specs/04-product/accessibility.md` §1.1–§1.6

### Test-Szenarien
- T1: `data-selection-layout="one-page-period-roster"`; Period-Dropdowns 7 Optionen; SubPeriod/Roster leer
- T2: Period waehlen → `data-selected-period="Ancient Period"`, SubPeriod 5 Optionen
- T3: SubPeriod waehlen → `data-selected-subperiod="Early Europe"`, Roster 3 Phoenician
- T4: Roster waehlen → Detailkarte; Confirm enabled
- T5: Leere SubPeriod (Ancient Egypt) → Empty-State
- T6: Period-Wechsel → SubPeriod+Roster zurueckgesetzt
- T7: P1 bestaetigen → Popup `army-selection-p2`; P1 read-only
- T8: Gleiche-Roster erlaubt
- T9: `btn-start-setup` IMMER disabled
- T10: Nach Popup-OK Fokus auf `subperiod-select` (wenn Period gewaehlt, SubPeriod nicht)
- Kein innerHTML, kein dispatch(), kein addEventListener im UI-Modul

---

## G2-V5-C: Integration — Change-Handler-Extraktion + SubPeriod-Integration + main.ts

### Ziel
Change-Handler aus `event-handlers.ts` (Z.151–179, 29 Z) in neue Datei `change-handlers.ts` extrahieren. `subperiod-select-p1/p2`-Handler hinzufuegen. Transiente Toast-Messages fuer SubPeriod-Wechsel in `main.ts`. Popup-Manager unveraendert.

### change-handlers.ts (NEU, ~40 Z)

```ts
// @source INTERACTION_BRIEF_G2.md §THREE-LEVEL UI-FLOW | SPEC_BRIEF_G2.md §G2-V5-C
import type { Action } from '../domain/types';
type DispatchFn = (action: Action) => void;
let attached = false;

function handleSelectChange(select: HTMLSelectElement, dispatch: DispatchFn): void {
  const testId = select.getAttribute('data-testid');
  if (!testId) return;
  if (testId === 'period-select-p1' || testId === 'period-select-p2') {
    const period = select.value;  // string — kein parseInt (v5)
    if (period) dispatch({ type: 'SELECT_PERIOD', playerId: testId.includes('p1') ? 'P1' : 'P2', period });
    return;
  }
  if (testId === 'subperiod-select-p1' || testId === 'subperiod-select-p2') {
    const subPeriod = select.value;
    if (subPeriod) dispatch({ type: 'SELECT_SUBPERIOD', playerId: testId.includes('p1') ? 'P1' : 'P2', subPeriod });
    return;
  }
  if (testId === 'army-roster-select-p1' || testId === 'army-roster-select-p2') {
    const rosterId = select.value;
    if (rosterId) dispatch({ type: 'SELECT_ARMY', playerId: testId.includes('p1') ? 'P1' : 'P2', rosterId });
    return;
  }
}

export function attachChangeHandler(dispatch: DispatchFn): void {
  if (attached) return;
  document.addEventListener('change', (event) => {
    const select = event.target as HTMLSelectElement | null;
    if (select) handleSelectChange(select, dispatch);
  });
  attached = true;
}
```

### event-handlers.ts Aenderungen (-29 +5, 192→~168)
- **ENTFERNEN:** Zeilen 151–179 (Change-Handler-Block)
- **NEU Import:** `import { attachChangeHandler } from './change-handlers';`
- `attachAllEventHandlers`-Aufruf unveraendert: `attachChangeHandler(dispatch);` (ruft Import auf)

### main.ts Aenderungen (+8 Z, 362→~370)

**NEU in `handleTransient()` (nach SELECT_PERIOD, vor SELECT_ARMY):**
```ts
case 'SELECT_SUBPERIOD': {
  const resetMsg = getAppState().ui.transientMessage;
  if (resetMsg === 'Auswahl zurückgesetzt — Sub-Periode geändert.') {
    showToast(resetMsg);
    break;
  }
  const p = getAppState().players.find(p => p.id === action.playerId);
  const playerName = p?.name ?? action.playerId;
  showToast(`${playerName}: Sub-Periode „${action.subPeriod}" gewählt.`);
  break;
}
```

**`SELECT_PERIOD`-Message anpassen:**
```ts
// ALT: showToast(`${playerName}: Periode ${Math.abs(action.period)} BC gewählt.`);
// NEU:
showToast(`${playerName}: Periode „${action.period}" gewählt.`);
```

### popup-manager.ts — KEINE Aenderung
- `resolvePopupState` liest `selectedRosterP1/P2`, `confirmedP1/P2`, `armyValidation` — alle unveraendert

### Quellen (liest @worker)
- `INTERACTION_BRIEF_G2.md` §THREE-LEVEL UI-FLOW
- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW (unveraendert)
- `INTERACTION_BRIEF_G2.md` §TRANSIENT-EVENTS
- `specs/02-architektur/data-flow.md` §1, §3

### Test-Szenarien
- Period-Dropdown-Change dispatched SELECT_PERIOD mit Period-Namen-String
- SubPeriod-Dropdown-Change dispatched SELECT_SUBPERIOD → State filterSubPeriod gesetzt
- Roster-Dropdown-Change dispatched SELECT_ARMY (unveraendert)
- Toast „Spieler 1: Periode „Ancient Period" gewählt."
- Toast „Spieler 1: Sub-Periode „Early Europe" gewählt."
- Reset-Toast bei SubPeriod-Wechsel mit vorherigem Roster
- `npm run typecheck` clean, `npm test` 100% gruen
- Change-Handler idempotent

---

## G2-V5-D: Playwright E2E Tests (Rewrite bestehender Dateien + Popup-Minimal-Update)

> **[2.5]-Mechanik-Fix (Finding 1):** Die bestehenden 200-Z-Dateien `army-selection.spec.ts` und `army-selection-rework.spec.ts` duerfen NICHT unangetastet bleiben — ihre v3-Selectoren (`data-filter-period`, numerische Jahr-Werte, „BC"-Toasts) brechen nach v5-Dreistufen-Umbau → I3 rot. Option A: Rewrite (v3-Inhalt ENTFERNT, v5-Dreistufen-Inhalt eingefuegt). Keine NEU-Dateien.

### Ziel
Bestehende 200-Z-Playwright-Dateien auf v5-Dreistufen-Selectoren umschreiben (Rewrite). Popup-Spec nur minimale Selector-Updates. I10 (click+expect), I11 (100% gruen), I13 (data-testid). **KEINE `data-filter-period`, KEINE numerischen Jahr-Werte, KEINE „BC"-Toasts.**

### `tests/visual/army-selection.spec.ts` (REWRITE, 200→~195 Z)

V3-Inhalt (data-filter-period, Jahr-Werte, BC-Toasts) VOLLSTAENDIG ENTFERNT. Neue Hilfsfunktionen und Tests:

**Hilfsfunktionen:**
```ts
async function openArmySelection(page: Page) { /* unveraendert */ }
async function selectPeriod(page: Page, player: 'p1' | 'p2', period: string) { ... }   // String-Werte!
async function selectSubPeriod(page: Page, player: 'p1' | 'p2', subPeriod: string) { ... }
async function selectRoster(page: Page, player: 'p1' | 'p2', rosterId: string) { ... }
```

**Testfaelle (KEINE data-filter-period, KEINE Jahr-Werte, KEINE BC-Toasts):**
1. **T1:** openArmySelection → `data-selection-layout="one-page-period-roster"`; Period-Dropdowns 7 Optionen; SubPeriod/Roster leer; Confirm disabled
2. **T2:** `selectPeriod(p1, 'Ancient Period')` → `data-selected-period="Ancient Period"`, `data-period-roster-count="6"`; SubPeriod 5 Optionen
3. **T3:** `selectSubPeriod(p1, 'Early Europe')` → `data-selected-subperiod="Early Europe"`, Roster 3 Phoenician
4. **T4:** `selectRoster(p1, PHOENICIAN_EARLY)` → Detailkarte; `btn-confirm-p1` enabled
5. **T5:** Leere SubPeriod (Ancient Egypt) → Empty-State; Confirm disabled
6. **T6:** `btn-confirm-p1` → Popup `army-selection-p2`; P1 read-only
7. **T7:** P2 Dreistufen (Period→SubPeriod→Roster) → Detailkarte P2; `btn-confirm-p2` enabled
8. **T8:** `btn-start-setup` IMMER disabled
9. **T9:** beide confirmed → Summary → Confirm → setup-handoff → `[data-screen="setup"]`
10. **T10:** Zurueck → `[data-screen="start"]`

### `tests/visual/army-selection-rework.spec.ts` (REWRITE, 200→~195 Z)

V3-Inhalt VOLLSTAENDIG ENTFERNT. Neue Tests:
- **T11** (Spiegelmatch): P1+P2 beide Assyrian via Dreistufen → Summary → OK → setup
- **T12** (Confirm-Pflicht): Nur P1 confirmed → Popup `army-selection-p2` (KEIN Summary)
- **T13** (Change-E2E): Beide confirmed → Summary → Aendern → P1 aendert via Dreistufen
- **T14** (Period-Wechsel-Reset): P1 Period→SubPeriod→Roster, wechselt Period → SubPeriod+Roster reset
- **T15** (SubPeriod-Wechsel-Reset): P1 SubPeriod wechselt → Roster reset
- **T16** (Gleiche-Roster): Beide Phoenician Early → beide Detailkarten → OK

### `tests/visual/army-selection-popup.spec.ts` (Minimal-Updates, 199→~200 Z)
- **NUR Selector-Updates:** `period-select`=String; `subperiod-select-p1/p2` + `page.selectOption()`
- **Entfernt obsolete v2/v3-Selectoren** (z.B. `btn-select-roster-*`) → Platzgewinn
- Popup-Attribute (T17–T26) unveraendert; T24 (Invalid via `window.__popupManager__`) unveraendert

### Quellen (liest @worker)
- `INTERACTION_BRIEF_G2.md` §THREE-LEVEL UI-FLOW
- `INTERACTION_BRIEF_G2.md` §THREE-LEVEL DOM-ATTRIBUTE
- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW
- `INTERACTION_BRIEF_G2.md` §POPUP-DOM-ATTRIBUTE

---

## G2-V5-E1: Unit Tests — Selector + Period-Change (state.test.ts + period-change.test.ts)

### Ziel
Selector-Tests auf v5 umstellen. Period/SubPeriod-Change-Reset-Tests. 100% gruen.

### `army-selection-state.test.ts` (AENDERN, 81→~60 Z)
- `selectPeriods(state)` → Named-Period-Array mit Counts (nicht `number[]`)
- `selectSubPeriods(state, 'Ancient Period')` → 5 SubPeriods mit Counts
- `selectRostersForSubPeriod(state, 'Ancient Period', 'Early Europe')` → 3 Phoenician
- `selectRostersForSubPeriod(state, 'Ancient Period', 'Ancient Egypt')` → []
- `selectFilterPeriod` / `selectFilterSubPeriod` → korrekte string|null-Werte

### `army-selection-period-change.test.ts` (AENDERN, 156→~55 Z)
- Period-Wechsel (Ancient→Classical) → filterSubPeriod=null, selectedRoster=null, confirmed=false
- SubPeriod-Wechsel (Early Europe→Sumer & Babylon) → selectedRoster=null, confirmed=false
- Reset-TransientMessage-Texte

### Quellen
- `INTERACTION_BRIEF_G2.md` §THREE-LEVEL HEADLESS-INTENTS
- `INTERACTION_BRIEF_G2.md` §PERIOD- UND SUB-PERIOD-MODELL

---

## G2-V5-E2: Unit Tests — UI + DateCondition + ARIA (army-selection.test.ts + datecondition.test.ts + aria.test.ts)

### Ziel
UI-Tests auf Dreistufen umstellen. **[2.5]-Korrektur:** `army-selection.test.ts` (200 Z) wird NICHT erweitert — v3-Year-Tests ENTFERNT, durch Dreistufen-Tests ersetzt (gleiche Zeilenzahl). 100% gruen.

### `army-selection.test.ts` (AENDERN, 200→~195 Z)
- Period-Dropdown: 7 Named-Periods mit Counts (nicht 6 Years)
- SubPeriod-Dropdown: 5 Ancient-SubPeriods mit Counts
- `data-selected-period`/`data-selected-subperiod` (nicht `data-filter-period`)
- SubPeriod-Empty-State-Texte
- Dreistufen-Auswahl-Flow (Period→SubPeriod→Roster)
- Gleiche-Roster-Szenario

### `army-selection-datecondition.test.ts` (AENDERN, 87→~80 Z)
- Auswahl ueber `period-select` + `subperiod-select` + `army-roster-select`
- dateCondition-Trace in `selected-army-card-p1/p2`
- Alle data-option-* Assertions erhalten

### `army-selection-aria.test.ts` (AENDERN, 74→~45 Z)
- aria-live meldet Dreistufen-Zustaende („Bitte zuerst eine Periode wählen.", „Bitte zuerst eine Sub-Periode wählen.")

### Quellen
- `INTERACTION_BRIEF_G2.md` §THREE-LEVEL (UI-FLOW, DOM-ATTRIBUTE, ZUSTÄNDE)
- `INTERACTION_BRIEF_G2.md` §DESIGN / ACCESSIBILITY

---

## G2-V5-E3: Unit Tests — Rework + Popup-Unchanged-Verify (rework.test.ts + popup-manager.test.ts + popup-focus.test.ts)

### Ziel
Rework-Tests auf Dreistufen umstellen. Popup-Manager- und Popup-Fokus-Tests UNVERAENDERT bestaetigt. 100% gruen.

### `army-selection-rework.test.ts` (AENDERN, 62→~75 Z)
- Spiegelmatch ueber Dreistufen-Auswahl
- Confirm-Pflicht mit SubPeriod-Step
- Change nach Summary via Dreistufen

### `popup-manager.test.ts` (UNVERAENDERT, 200 Z)
- Alle 16 Tests bleiben gruen. resolvePopupState unveraendert.

### `popup-focus.test.ts` (UNVERAENDERT, 174 Z)
- Screen-agnostisch. Keine Aenderung.

### Quellen
- `INTERACTION_BRIEF_G2.md` §THREE-LEVEL (UI-FLOW, ZUSTÄNDE)
- `INTERACTION_BRIEF_G2.md` §POPUP-SPEZIFIKATION
- Bestehende Testdateien (IST-Code)

---

## Datenbasis (verbindlich — v5)

### Period/SubPeriod-Modell (INTERACTION_BRIEF_G2.md v4 — unveraendert)

| Period | SubPeriod | Roster | Anzahl |
|---|---|---|---|
| Ancient Period | Sumer & Babylon | Assyrian | 1 |
| Ancient Period | Ancient Egypt | — | 0 |
| Ancient Period | Middle East | Bedouin | 1 |
| Ancient Period | Early Europe | Phoenician Early, Phoenician Late, Phoenician Middle | 3 |
| Ancient Period | Early Asia | Indus | 1 |
| Classical | (vorbereitet) | — | 0 |
| Roman | (vorbereitet) | — | 0 |
| Dark Ages | (vorbereitet) | — | 0 |
| Feudal | (vorbereitet) | — | 0 |
| Late Middle | (vorbereitet) | — | 0 |
| America | (vorbereitet) | — | 0 |

### Sechs gueltige Prebuilt-Roster (unveraendert)

| # | Datei | rosterId | effectiveDate.year | SubPeriod | rosterOptions |
|:--:|-------|----------|:---:|------|:---:|
| 1 | `09-assyrian-empire-sargonid.200pt.json` | `roster.09-assyrian-empire-sargonid.200` | -745 | Sumer & Babylon | 14 |
| 2 | `17-ancient-bedouin.200pt.json` | `roster.17-ancient-bedouin.200` | -999 | Middle East | 6 |
| 3 | `32-phoenicians-of-cyprus-early.200pt.json` | `roster.32-phoenicians-of-cyprus-early.200` | -935 | Early Europe | 7 |
| 4 | `32-phoenicians-of-cyprus-late.200pt.json` | `roster.32-phoenicians-of-cyprus-late.200` | -600 | Early Europe | 7 |
| 5 | `32-phoenicians-of-cyprus-middle.200pt.json` | `roster.32-phoenicians-of-cyprus-middle.200` | -334 | Early Europe | 7 |
| 6 | `34-indus-valley.200pt.json` | `roster.34-indus-valley.200` | -2700 | Early Asia | 7 |

### Ausgeschlossen
- `32-phoenicians-of-cyprus.200pt.INVALID.json` — historisch, NICHT laden
- Army-List-Kataloge (`data/army-lists/`) — NICHT als G2-Roster anzeigen (Army Builder = Zukunft)

### Drei Phoenician-Varianten getrennt
Early (-935), Middle (-334), Late (-600) sind EIGENE Roster-Eintraege mit eigener Roster-ID und eigenem SubPeriod — niemals zusammengefasst.

@source: `INTERACTION_BRIEF_G2.md` v4; `DATA_TRACE_G2.md` §3; `DATA_RULES_G2.md` §§7–10; `VISION_DATA_REVIEW_G2.md`
