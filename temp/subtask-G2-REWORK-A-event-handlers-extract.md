# G2-REWORK-A: Event-Handler-Extraktion + Option-B-Popup-Button-Sequenz

@gate: G2
@subtask: G2-REWORK-A
@version: 1
@generated: 2026-08-04
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee"
@senior-validated: 2026-08-04
@rework-cause: main.ts bei 399/400 — kein Platz für Popup-Integration (G2-REWORK-C). Event-Handler-Block (Z.299–380, ~82 Z) muss VOR Popup-Integration ausgelagert werden. Zusätzlich: Option-B-Popup-Button-Sequenz als Stubs in event-handlers.ts vorbereiten.

> **@source:** GATE_PLAN_G2.md §G2-REWORK-A; SPEC_BRIEF_G2.md §G2-REWORK-A; INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 1 (Pure Refactor: Extraktion + Popup-Button-Stubs) | ≤2 | ✅ |
| `src/main.ts` IST | 399 Z | 400 | ✅ |
| `src/main.ts` nach Extraktion | ~318 Z (−81 Z) | 400 | ✅ |
| `src/ui/event-handlers.ts` | ~110 Z (NEU) | 200 | ✅ |
| Reviewer-Domänen | 1 (@code-reviewer) | ≤1 | ✅ |
| Engine/State/UI atomar | 1 Engine-Datei (main.ts) + 1 UI-Datei (event-handlers.ts) = App-Verdrahtung vs UI-Logik getrennt | ≤1 Logik-Datei geändert | ✅ |
| Config/Doku gebündelt | — | — | — |

---

## ZIEL

1. **Extraktion:** Event-Handler-Block (`activateButton`, `attachClickHandler`, `attachKeyHandler`, Flag-Variablen) aus `src/main.ts` (Z.299–380, ~82 Z) in neue Datei `src/ui/event-handlers.ts` (~110 Z) auslagern. Reiner Refactor — KEINE Verhaltensänderung gegenüber G2-v1-IST.
2. **Popup-Button-Stubs (Option B, verbindlich):** `activateButton()` in event-handlers.ts um Popup-Button-Handler erweitern, die `showPopup`, `closePopup`, `getCurrentPopupType` aus `popup-manager` aufrufen (Forward-Import — popup-manager.ts wird in G2-REWORK-B erstellt).
3. **main.ts-Entlastung:** Nach Extraktion main.ts ~318 Z. Dadurch Raum für G2-REWORK-C (+45 Z → ~363 Z, unter 400).

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Aktion | Zeilen (IST → SOLL) |
|-------|--------|:---:|
| `src/main.ts` | AENDERN | 399 → ~318 (−81 Z) |
| `src/ui/event-handlers.ts` | NEU | ~110 Z |

### ERWARTETE EXPORTE/SCHLUESSEL

**`src/ui/event-handlers.ts`:**
| Export | Typ | Beschreibung |
|--------|-----|-------------|
| `attachAllEventHandlers(dispatch, getAppState, selectActivePlayer)` | `(dispatch: (action: Action) => void, getAppState: () => AppState, selectActivePlayer: (state: AppState) => PlayerId) => void` | Idempotente Registrierung aller Event-Listener. Ruft intern `attachClickHandler()` und `attachKeyHandler()`. |

**`src/main.ts` (Exporte UNVERÄNDERT):**
| Export | Status |
|--------|--------|
| `renderApp(state)` | ✅ UNVERÄNDERT |
| `dispatch(action)` | ✅ UNVERÄNDERT |
| `handleTransient(action)` | ✅ UNVERÄNDERT |
| `getAppState()` | ✅ UNVERÄNDERT |

### ERLAUBTE NEBENPRODUKTE

Keine neuen Test-Dateien. Verifizierung via bestehende Tests (`npm run typecheck` + `npm test`).

### ERWARTETE AENDERUNGEN

#### 1. `src/main.ts` — ENTFERNEN (Z.299–380)

Folgende Blöcke werden ENTFERNT aus main.ts:
- `let clickHandlerAttached = false;` (Z.300)
- `function activateButton(testId: string): void { ... }` (Z.302–324)
- `function attachClickHandler(): void { ... }` (Z.326–349)
- `let keyHandlerAttached = false;` (Z.352)
- `function attachKeyHandler(): void { ... }` (Z.354–380)

#### 2. `src/main.ts` — ERSETZEN

**Neuer Import (nach bestehenden UI-Imports, Z.21):**
```ts
import { attachAllEventHandlers } from './ui/event-handlers';
```

**`startApp()` (Z.383–392) — ERSETZEN:**
```ts
function startApp(): void {
  const app = document.getElementById('app');
  if (app) {
    renderApp(appState);
  }
  attachAllEventHandlers(dispatch, getAppState, selectActivePlayer);
  dispatch({ type: 'LOAD_ROSTERS' });
}
```

Ersetzt die bisherigen Zeilen:
```ts
  attachClickHandler();
  attachKeyHandler();
```

#### 3. `src/ui/event-handlers.ts` (NEU, ~110 Z)

**Imports:**
```ts
import type { Action, AppState, PlayerId } from '../domain/types';
// Forward-Import: popup-manager.ts wird in G2-REWORK-B erstellt.
// tsc-Check wird nach Abschluss von B erwartet.
import { showPopup, closePopup, getCurrentPopupType } from './popup-manager';
```

**Modul-Idempotenz:**
```ts
let attached = false;
```

**Export:**
```ts
export function attachAllEventHandlers(
  dispatch: (action: Action) => void,
  getAppState: () => AppState,
  selectActivePlayer: (state: AppState) => PlayerId
): void {
  if (attached) return;
  attachClickHandler(dispatch, getAppState, selectActivePlayer);
  attachKeyHandler(dispatch, getAppState, selectActivePlayer);
  attached = true;
}
```

**`activateButton()` — UNVERÄNDERT aus main.ts Z.302–324 PLUS Popup-Button-Stubs:**

Bestehende Button-Handler (UNVERÄNDERT):
- `btn-new-game` → `dispatch({ type: 'NAVIGATE_TO', screen: 'army-selection' })`
- `btn-select-roster-{rosterId}` → `dispatch({ type: 'SELECT_ARMY', playerId: selectActivePlayer(getAppState()), rosterId })`
- `btn-roster-details-{rosterId}` → KEIN Dispatch (UI-Only-Toggle)
- `btn-confirm-p1` → `dispatch({ type: 'CONFIRM_ARMY', playerId: 'P1' })`
- `btn-confirm-p2` → `dispatch({ type: 'CONFIRM_ARMY', playerId: 'P2' })`
- `btn-start-setup` → `dispatch({ type: 'START_SETUP' })`
- `btn-change-p1` → `dispatch({ type: 'EDIT_ARMY', playerId: 'P1' })`
- `btn-change-p2` → `dispatch({ type: 'EDIT_ARMY', playerId: 'P2' })`
- `btn-back-army-selection` → `dispatch({ type: 'NAVIGATE_TO', screen: 'start' })`
- Catch-all → `dispatch({ type: 'ACTIVATE_CAPABILITY', capability: testId })`

**Popup-Button-Stubs (NEU — Option B, verbindlich):**
```ts
// Popup-Buttons (G2-REWORK-B/C — Option B)
if (testId === 'btn-popup-ok') {
  const t = getCurrentPopupType();
  closePopup();
  if (t === 'setup-handoff') dispatch({ type: 'START_SETUP' });
  return;
}
if (testId === 'btn-popup-change') {
  closePopup(); // Aendern = Popup schliessen, Edit ueber re-render nach close
  return;
}
if (testId === 'btn-popup-confirm') {
  closePopup();
  showPopup({
    type: 'setup-handoff',
    title: 'Setup',
    message: 'Armeen bestätigt. Setup beginnt.',
    buttons: ['ok'],
  });
  return;
}
```

Die Popup-Button-Handler werden VOR dem Catch-all (`ACTIVATE_CAPABILITY`) eingefügt, damit sie nicht fälschlich als Capability-Aktivierung behandelt werden.

**`attachClickHandler()` — UNVERÄNDERT aus main.ts Z.326–349:**
- Event-Delegation auf `document` für `[data-testid^="btn-"]`
- G0-Legacy: `[data-testid="capability-row"]` → `ACTIVATE_CAPABILITY`
- Idempotent (Flag-geprüft)

**`attachKeyHandler()` — UNVERÄNDERT aus main.ts Z.354–380:**
- Enter/Space auf Buttons und Capability-Rows
- `event.preventDefault()` für Space (Scrollen verhindern)
- Idempotent (Flag-geprüft)

### ALLOWLIST

| Pfad | Aktion |
|------|--------|
| `src/main.ts` | AENDERN (nur Z.21 + Z.299–380 + Z.383–392 betroffen) |
| `src/ui/event-handlers.ts` | NEU |

**NICHT ANFASSEN:**
- `src/state/game-state.ts` (298 Z, unverändert)
- `src/ui/army-selection.ts` (198 Z, unverändert)
- `src/domain/types.ts` (246 Z, unverändert)
- `src/ui/__tests__/army-selection.test.ts` (199 Z, unverändert)
- `src/ui/__tests__/army-selection-rework.test.ts` (66 Z, unverändert)
- ALLE `tests/visual/*.spec.ts`-Dateien
- ALLE Spec-Artefakte (`*_G2.md`)

---

## SPEC_BRIEF-REFERENZEN (liest @worker)

- `specs/02-architektur/data-flow.md` §1, §3 — dispatch → Reducer → State → UI (Event-Delegation auf document, keine Änderung am Flow)
- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW — Popup-Buttons (btn-popup-ok, btn-popup-change, btn-popup-confirm) müssen via Event-Delegation erreichbar sein
- `src/main.ts` (bestehender Code Z.299–380 — Extraktionsvorlage)

---

## TEST-SZENARIEN (Verifikation)

### Mechanische Checks (PFLICHT vor "done")
1. `npm run typecheck` — **HINWEIS: tsc wird temporär FAIL wegen Forward-Import aus popup-manager.ts (erstellt in G2-REWORK-B).** tsc-Check wird nach Abschluss von B erwartet. Worker MUSS dennoch den Code korrekt schreiben.
2. `npm test` — alle bestehenden G2-Tests 100% grün (Verhaltensidentität):
   - `army-selection.test.ts`: 181 Z, alle Tests grün
   - `army-selection-rework.test.ts`: 59 Z, alle Tests grün
   - `main.test.ts`: alle Tests grün

### Verhaltens-Checks (keine Regression)
- Click auf `[data-testid="btn-new-game"]` navigiert zu army-selection
- Keyboard Enter auf Buttons dispatcht korrekt
- Click auf `[data-testid="btn-confirm-p1"]` löst `CONFIRM_ARMY` aus
- `startApp()` wird bei `DOMContentLoaded` und `document.readyState !== 'loading'` korrekt aufgerufen
- Keine doppelte Event-Registrierung bei Hot-Reload (Idempotenz via `attached`-Flag)

---

## REVIEWER

| Reviewer | Benötigt? | Prüft |
|----------|:---:|-------|
| @code-reviewer | ✅ PFLICHT | tsc, tests, 200-Zeilen-Limit, Immutability, keine toten Code-Pfade |
| @rules-reviewer | ❌ | Keine @rule factIds |
| @game-designer | ❌ | Kein UI-Änderung (reiner Refactor) |
| @visual-artist | ❌ | Kein DOM/CSS |

---

## ABHÄNGIGKEITEN

- **Vorgänger:** Keine (erster Rework-Subtask)
- **Nachfolger:** G2-REWORK-B (popup-manager.ts — stellt `showPopup`/`closePopup`/`getCurrentPopupType` bereit, die A importiert)
- **Forward-Dependency:** `event-handlers.ts` importiert `showPopup`, `closePopup`, `getCurrentPopupType` aus `./popup-manager`. Diese Exports werden in G2-REWORK-B bereitgestellt. tsc-Check ist erst nach B vollständig.

---

## GRÖSSENWARNUNGEN

| Datei | IST | Nach REWORK-A | Limit | Status |
|-------|:---:|:---:|:---:|:---:|
| `src/main.ts` | 399 | ~318 | 400 | ✅ 79.5% |
| `src/ui/event-handlers.ts` | — | ~110 | 200 | ✅ 55% |
| `src/state/game-state.ts` | 298 | 298 (UNVERÄNDERT) | 300 | ⚠️ 99.3% |
| `src/ui/army-selection.ts` | 198 | 198 (UNVERÄNDERT) | 200 | ✅ 99% |
