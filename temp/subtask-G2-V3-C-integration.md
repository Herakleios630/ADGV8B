@gate: G2
@subtask: G2-V3-C
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: G2-V3-A (State-Selectors), G2-V3-B (UI-Elemente mit data-testid)
@reviewers: @code-reviewer, @game-designer

# Task Card: G2-V3-C — Integration: Event-Handler, main.ts, Popup-Manager-Sync

> **Dropdown-Change-Events + Transiente Toast-Messages + Popup-Kompatibilität**
> Verbindet One-Page-UI mit State. Popup-Manager bleibt unverändert.

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/event-handlers.ts` | AENDERN | 156 | 200 | ~181 |
| `src/main.ts` | AENDERN | 341 | 400 | ~356 |
| `src/ui/popup-manager.ts` | **KEINE ÄNDERUNG** | 197 | 200 | 197 |

## ERWARTETE EXPORTE/SCHLUESSEL

### `src/ui/event-handlers.ts` (+25 Z)
- **NEU: `changeHandlerAttached` Flag** (wie bestehendes `clickHandlerAttached`/`keyHandlerAttached`)
- **NEU: `attachChangeHandler()` Funktion** — registriert `document.addEventListener('change', ...)`:
  ```ts
  document.addEventListener('change', (event) => {
    const select = event.target as HTMLSelectElement | null;
    if (!select) return;
    const testId = select.getAttribute('data-testid');
    if (testId === 'period-select-p1' || testId === 'period-select-p2') {
      const period = parseInt(select.value, 10);
      if (!isNaN(period)) {
        dispatch({ type: 'SELECT_PERIOD', playerId: testId.includes('p1') ? 'P1' : 'P2', period });
      }
      return;
    }
    if (testId === 'army-roster-select-p1' || testId === 'army-roster-select-p2') {
      const rosterId = select.value;
      if (rosterId) {
        dispatch({ type: 'SELECT_ARMY', playerId: testId.includes('p1') ? 'P1' : 'P2', rosterId });
      }
      return;
    }
  });
  ```
- **NEU in `attachAllEventHandlers()`**: `attachChangeHandler(...)` aufrufen (nach Key-Handler, vor `attached = true`)
- **NEU in `activateButton()`**: `btn-change-roster-p1/p2` Aliase:
  ```ts
  if (testId === 'btn-change-p1' || testId === 'btn-change-roster-p1') { dispatch({ type: 'EDIT_ARMY', playerId: 'P1' }); return; }
  if (testId === 'btn-change-p2' || testId === 'btn-change-roster-p2') { dispatch({ type: 'EDIT_ARMY', playerId: 'P2' }); return; }
  ```
- **Bestehende Handler UNVERÄNDERT:** `btn-confirm-p1/p2`, `btn-popup-ok/change/confirm`, `btn-back-army-selection`, `btn-new-game`

### `src/main.ts` (+15 Z)
- **NEU in `handleTransient()`** (nach `SELECT_ARMY`, vor `CONFIRM_ARMY`):
  ```ts
  case 'SELECT_PERIOD': {
    const p = getAppState().players.find(p => p.id === action.playerId);
    const playerName = p?.name ?? action.playerId;
    showToast(`${playerName}: Periode ${Math.abs(action.period)} BC gewählt.`);
    break;
  }
  ```
- **Update in `startApp()`**: KEINE Änderung — `attached`-Flag in event-handlers.ts schützt vor Doppelregistrierung

### `src/ui/popup-manager.ts` — KEINE Änderung (0 Zeilen)
- `resolvePopupState(state)` liest `state.ui.selectedRosterP1/P2`, `confirmedP1/P2`, `currentScreen`, `armyValidation` — alle Felder im v3-State unverändert vorhanden.
- SELECT_ARMY-Reducer setzt `selectedRosterP1/P2` wie bisher (aus Roster-Dropdown statt Card-Klick).
- Popup-Typen (`army-selection-p1`, `army-selection-p2`, `army-selection-summary`, `army-validation-error`, `setup-handoff`) unverändert.
- Setup-Handoff-Flow (Option B: event-handler öffnet setup-handoff transient nach Summary-Confirm) unverändert.

## ERLAUBTE NEBENPRODUKTE
- Keine

## ERWARTETE AENDERUNGEN
1. **Dropdown-Change-Handler + Transient-Messages + Popup-Sync**: Period/Roster-Dropdowns dispatch korrekt; SELECT_PERIOD löst Toast aus; resolvePopupState bleibt mit bestehenden State-Feldern kompatibel

## ALLOWLIST
```
src/ui/event-handlers.ts
src/main.ts
src/ui/popup-manager.ts
```
> popup-manager.ts ist KEINE Änderung (0 Zeilen) — in Allowlist nur für den Fall dass der Worker einen Import-Pfad anpassen muss.

## SPEC_BRIEF-Referenzen
- `SPEC_BRIEF_G2.md` §G2-V3-C (vollständige Spec)
- `INTERACTION_BRIEF_G2.md` §ONE-PAGE PERIOD/ROSTER SELECTION §UI-FLOW (Dropdown-Auswahl Zeilen #1–#11)
- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW (Zeilen #1–#15 — unverändert, Popups blocken weiterhin)
- `INTERACTION_BRIEF_G2.md` §TRANSIENT-EVENTS (Period geändert = HINWEIS)
- `specs/02-architektur/data-flow.md` §1, §3 — dispatch → Reducer → State → UI + Popup

## TEST-SZENARIEN
- `npm run typecheck` clean
- Period-Dropdown-Change dispatched SELECT_PERIOD → State filterPeriod gesetzt, Toast erscheint
- Roster-Dropdown-Change dispatched SELECT_ARMY → State selectedRoster gesetzt, Toast erscheint
- Nach P1-Confirm → Popup army-selection-p2 blockiert (resolvePopupState checkt confirmedP1=true, confirmedP2=false)
- Setup-Handoff via Summary → Popup setup-handoff → OK dispatches START_SETUP (unverändert)
- `npm test` 100% grün (bestehende Tests + neue Handler)

## REVIEWER-BEGRUENDUNG
- **@code-reviewer**: tsc, tests, 200-Zeilen-Limit, keine zirkulären Imports, change-Event korrekt registriert
- **@game-designer**: Ja — gegen INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW + §ONE-PAGE UI-FLOW (Dropdown-Interaktion muss via Event-Delegation funktionieren)
- **@visual-artist**: NEIN — kein DOM/CSS-Change (nur Event-Delegation)
- **@rules-reviewer**: NEIN — keine neuen @rule factIds

## 24GB-VRAM-CHECK
- Kontext: ~6K Token (event-handlers.ts + main.ts + Specs lesen)
- Output: ~40 Zeilen Änderungen (event-handlers.ts +25, main.ts +15) ✅
- Features: 1 (Dropdown-Handler + Transient Messages + Popup-Sync) ✅
- Kein Splitting nötig ✅
