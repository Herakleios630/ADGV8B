@gate: G2
@subtask: G2-V5-C
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: G2-V5-A2 (State-Selectors), G2-V5-B (UI-Elemente mit data-testid: period-select, subperiod-select, army-roster-select)
@reviewers: @code-reviewer, @game-designer

# Task Card: G2-V5-C — Integration: Change-Handler-Extraktion + SubPeriod-Integration + main.ts

> **Change-Handler aus event-handlers.ts in change-handlers.ts extrahieren + subperiod-select-Handler NEU.**
> Transiente Toast-Messages für SubPeriod-Wechsel in main.ts. Popup-Manager unverändert.

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/change-handlers.ts` | NEU | — | 200 | ~40 |
| `src/ui/event-handlers.ts` | AENDERN | 192 | 200 | ~168 |
| `src/main.ts` | AENDERN | 362 | 400 | ~370 |

## ERWARTETE EXPORTE/SCHLUESSEL

### `src/ui/change-handlers.ts` (NEU, ~40 Z)

```ts
// @source INTERACTION_BRIEF_G2.md §THREE-LEVEL UI-FLOW | SPEC_BRIEF_G2.md §G2-V5-C
import type { Action } from '../domain/types';
type DispatchFn = (action: Action) => void;
let attached = false;

function handleSelectChange(select: HTMLSelectElement, dispatch: DispatchFn): void {
  const testId = select.getAttribute('data-testid');
  if (!testId) return;
  if (testId === 'period-select-p1' || testId === 'period-select-p2') {
    const period = select.value;  // string — kein parseInt mehr (v5)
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

**Export:** `export function attachChangeHandler(dispatch: DispatchFn): void` — idempotent (einmalig registriert).

### `src/ui/event-handlers.ts` Aenderungen (-29 +5, 192→~168)

**ENTFERNEN:** Zeilen 151–179 (Change-Handler-Block mit `period-select` + `army-roster-select` dispatch)
**NEU Import:** `import { attachChangeHandler } from './change-handlers';`
**`attachAllEventHandlers` — Aufruf:** `attachChangeHandler(dispatch);` (ruft jetzt den Import auf, identischer Call-Name)
**Bestehende Handler UNVERÄNDERT:** `btn-confirm-p1/p2`, `btn-popup-ok/change/confirm`, `btn-back-army-selection`, `btn-new-game`, `btn-start-new-game`, `btn-change-roster-p1/p2`, Click-/Key-Handler, Popup-OK/Change/Confirm

### `src/main.ts` (+8 Z, 362→~370)

**NEU in `handleTransient()` (nach `SELECT_PERIOD`, vor `SELECT_ARMY`):**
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

**`SELECT_PERIOD`-Message ANPASSEN:**
```ts
// ALT: showToast(`${playerName}: Periode ${Math.abs(action.period)} BC gewählt.`);
// NEU:
showToast(`${playerName}: Periode „${action.period}" gewählt.`);
```

**Bestehende Messages UNVERÄNDERT:** `LOAD_ROSTERS`, `SELECT_ARMY`, `CONFIRM_ARMY`, `EDIT_ARMY`, `START_SETUP`, Popup-Zustände, Validierungs-Feedback.

### `src/ui/popup-manager.ts` — KEINE Änderung (0 Zeilen)
- `resolvePopupState` liest `selectedRosterP1/P2`, `confirmedP1/P2`, `armyValidation` — alle unverändert

## ERLAUBTE NEBENPRODUKTE
- Keine

## ERWARTETE AENDERUNGEN
1. **Dreistufen-Change-Handler + Transient-Messages**: `period-select`→SELECT_PERIOD (string), `subperiod-select`→SELECT_SUBPERIOD (NEU), `army-roster-select`→SELECT_ARMY (unverändert); Toast-Messages für jede Stufe; Popup-Integration unverändert

## ALLOWLIST
```
src/ui/change-handlers.ts
src/ui/event-handlers.ts
src/main.ts
```
> popup-manager.ts ist KEINE Änderung (0 Zeilen) — nicht in Allowlist.

## SPEC_BRIEF-Referenzen
- `SPEC_BRIEF_G2.md` §G2-V5-C (vollständige Spec + Code-Snippets)
- `INTERACTION_BRIEF_G2.md` §THREE-LEVEL PERIOD → SUB-PERIOD → ROSTER SELECTION §UI-FLOW (Dropdown-Auswahl Zeilen #1–#11)
- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW (unverändert)
- `INTERACTION_BRIEF_G2.md` §TRANSIENT-EVENTS (Period/Sub-Period geändert = HINWEIS)
- `specs/02-architektur/data-flow.md` §1, §3 — dispatch → Reducer → State → UI + Popup

## DESIGN-ENTSCHEIDUNGEN (aus SPEC_BRIEF)
- **Change-Handler-Extraktion, nicht Sub-Reducer:** `event-handlers.ts` entlasten (192 Z → 168 Z). Change-Logik in eigener Datei.
- **attachChangeHandler idempotent:** `attached`-Flag verhindert Doppelregistrierung bei Hot-Reload.
- **period-select dispatch mit String:** `select.value` direkt als Period-Name (kein `parseInt` mehr).
- **popup-manager unverändert:** `resolvePopupState` liest `selectedRosterP1/P2`, `confirmedP1/P2`, `armyValidation` — alle unverändert vorhanden.

## TEST-SZENARIEN
- Period-Dropdown-Change dispatched `SELECT_PERIOD` mit Period-Namen-String (nicht Year-Number)
- SubPeriod-Dropdown-Change dispatched `SELECT_SUBPERIOD` → State `filterSubPeriod` gesetzt, Toast erscheint
- Roster-Dropdown-Change dispatched `SELECT_ARMY` (unverändert)
- Toast „Spieler 1: Periode „Ancient Period" gewählt."
- Toast „Spieler 1: Sub-Periode „Early Europe" gewählt."
- Reset-Toast bei SubPeriod-Wechsel mit vorherigem Roster: „Auswahl zurückgesetzt — Sub-Periode geändert."
- `npm run typecheck` clean, `npm test` 100% grün
- Change-Handler idempotent (keine doppelte Registrierung bei Hot-Reload)

## REVIEWER-BEGRUENDUNG
- **@code-reviewer**: tsc, tests, 200-Zeilen-Limit, keine zirkulären Imports, change-Event korrekt registriert, idempotent
- **@game-designer**: JA — gegen `INTERACTION_BRIEF_G2.md` §THREE-LEVEL UI-FLOW + §POPUP-UI-FLOW (Dropdown-Interaktion via Event-Delegation)
- **@visual-artist**: NEIN — kein DOM/CSS-Change (nur Event-Delegation + Toast-Texte)
- **@rules-reviewer**: NEIN — keine @rule factIds

## 24GB-VRAM-CHECK
- Kontext: ~6K Token (SPEC_BRIEF §C + INTERACTION_BRIEF §UI-FLOW + §POPUP + §TRANSIENT + event-handlers.ts + main.ts lesen)
- Output: ~53 Zeilen (change-handlers NEU ~40 Z + event-handlers ~5 Z + main ~8 Z) ✅
- Features: 1 (Dreistufen-Change-Handler + Transient-Messages) — Integration, Limit 2 ✅
- Kein Splitting nötig ✅
