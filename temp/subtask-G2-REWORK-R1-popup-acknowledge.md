@gate: G2
@subtask: G2-REWORK-R1
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: Keine (neues Modul, berührt nur bestehende Dateien mit minimalen Änderungen)
@reviewers: @code-reviewer, @game-designer

# Task Card: G2-REWORK-R1 — Popup Guidance Acknowledgement (Transient Module State)

> **Blocker #2:** Nach P1/P2 `btn-popup-ok` darf `resolvePopupState` das bereits bestätigte
> Guidance-Popup (`army-selection-p1`/`army-selection-p2`) nicht erneut öffnen.
> Transient module state (`acknowledged: Set<PopupType>`), reset bei neuer Army-Selection/Back.
> Keine Canonical/G3 state. Event handlers rufen `acknowledgeAndClose()` statt `closePopup()`.

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/popup-acknowledge.ts` | **NEU** | — | 200 | ~22 |
| `src/ui/popup-manager.ts` | AENDERN | 197 | 200 | **~199** |
| `src/ui/event-handlers.ts` | AENDERN | 189 | 200 | **~191** |
| `src/main.ts` | AENDERN | 348 | 400 | **~351** |

## ERWARTETE EXPORTE/SCHLUESSEL

### `src/ui/popup-acknowledge.ts` (NEU, ~22 Z)

```ts
// === POPUP-ACKNOWLEDGE (G2-REWORK-R1) ===
// Transienter Modul-State: verfolgt, welche Guidance-Popups der Spieler via btn-popup-ok
// bereits bestätigt hat. Kein Canonical State (kein AppState), kein G3-State.
// Reset bei NAVIGATE_TO start/army-selection (Neue Auswahl oder Zurück).
// @source INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW (Zeilen #2, #6 — btn-popup-ok dismiss)
import type { PopupType } from './popup-manager';

let acknowledged = new Set<PopupType>();

/** Fügt aktuellen Popup-Typ zum acknowledged-Set hinzu und schliesst das Popup.
 *  Wird von event-handlers.ts bei btn-popup-ok aufgerufen (ersetzt closePopup()). */
export function acknowledgeAndClose(): void {
  const { getCurrentPopupType, closePopup } = require('./popup-manager');
  const t = getCurrentPopupType();
  if (t) acknowledged.add(t);
  closePopup();
}

/** Prüft, ob ein Popup-Typ bereits acknowledged wurde (für resolvePopupState). */
export function isAcknowledged(type: PopupType): boolean {
  return acknowledged.has(type);
}

/** Setzt alle Acknowledgements zurück (bei NAVIGATE_TO start/army-selection). */
export function resetPopupAck(): void {
  acknowledged.clear();
}
```

> **Hinweis:** `require()` vermeidet zirkuläre Importe zwischen popup-acknowledge.ts und
> popup-manager.ts. tsc strict toleriert dies, da es sich um einen Laufzeit-Import handelt.

### `src/ui/popup-manager.ts` (197→199 Z, +2 Z)

**Import hinzufügen** (nach `import { restoreFocusAfterPopup } from './popup-focus';`):
```ts
import { isAcknowledged } from './popup-acknowledge';
```

**In `resolvePopupState()` — Guidance-Guards ergänzen:**
```ts
// Zustand 1: Army-Selection frisch geoeffnet → P1-Guidance (nur wenn NICHT acknowledged)
if (!p1Selected && !confirmedP1 && !isAcknowledged('army-selection-p1')) {
  return { type: 'army-selection-p1', title: 'Armee-Auswahl', message: 'Spieler 1, bitte Armee wählen.', buttons: ['ok'] };
}

// Zustand 2: P1 confirmed, P2 noch nicht gewaehlt → P2-Guidance (nur wenn NICHT acknowledged)
if (confirmedP1 && !confirmedP2 && !p2Selected && !isAcknowledged('army-selection-p2')) {
  return { type: 'army-selection-p2', title: 'Armee-Auswahl', message: 'Spieler 2, bitte Armee wählen.', buttons: ['ok'] };
}
```

### `src/ui/event-handlers.ts` (189→191 Z, +2 Z)

**Import hinzufügen:**
```ts
import { acknowledgeAndClose } from './popup-acknowledge';
```

**In `activateButton()` — `btn-popup-ok` Handler ändern** (ersetzt `closePopup()` durch `acknowledgeAndClose()`):

Vorher:
```ts
if (testId === 'btn-popup-ok') {
    const t = getCurrentPopupType();
    closePopup();
    if (t === 'setup-handoff') { dispatch({ type: 'START_SETUP' }); focusCurrentScreen(); }
    return;
}
```

Nachher:
```ts
if (testId === 'btn-popup-ok') {
    const t = getCurrentPopupType();
    acknowledgeAndClose();  // ← Fügt guidance-Typen zum acknowledged-Set hinzu
    if (t === 'setup-handoff') { dispatch({ type: 'START_SETUP' }); focusCurrentScreen(); }
    return;
}
```

### `src/main.ts` (348→351 Z, +3 Z)

**Import hinzufügen:**
```ts
import { resetPopupAck } from './ui/popup-acknowledge';
```

**In `NAVIGATE_TO` Reducer-Case (game-state.ts) ODER in der Event-Handler-Dispatch-Pipeline:**
`resetPopupAck()` muss aufgerufen werden, wenn der Spieler:
- Auf "← Zurück zum Start" klickt (NAVIGATE_TO start)
- Auf "Neues Spiel" klickt (NAVIGATE_TO army-selection)

**Da game-state.ts nicht in der Allowlist ist**, wird `resetPopupAck()` in **main.ts** aufgerufen:

In `handleTransient()`, `case 'NAVIGATE_TO'`:
```ts
case 'NAVIGATE_TO':
  resetPopupAck();  // ← Bei JEDER Navigation Acknowledgements resetten (defensiv)
  if (action.screen !== 'start' && ...) { showToast(...); }
  break;
```

> Alternativ direkt in `dispatch()` vor oder nach `renderApp()` — Hauptsache, der Reset
> erfolgt VOR dem nächsten `triggerPopupIfNeeded()`-Aufruf. Die `NAVIGATE_TO`-Transient-Route
> ist der einfachste, minimal-invasive Ort.

## ERLAUBTE NEBENPRODUKTE

- Keine

## ERWARTETE AENDERUNGEN

1. **Popup-Acknowledgment:** Guidance-Popups (`army-selection-p1`/`army-selection-p2`) werden
   nach einmaligem `btn-popup-ok` NICHT erneut geöffnet. Der transient module state
   (`acknowledged: Set<PopupType>`) verhindert resolvePopupState-Re-Open.
   Reset bei jeder Navigation (Zurück/Neues Spiel). Keine Änderung an Canonical/AppState.

## ALLOWLIST

```
src/ui/popup-acknowledge.ts
src/ui/popup-manager.ts
src/ui/event-handlers.ts
src/main.ts
```

## SPEC_BRIEF-Referenzen

- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW (Zeilen #2, #6 — btn-popup-ok dismiss)
- `INTERACTION_BRIEF_G2.md` §POPUP-ZUSTÄNDE (Zustand #1, #2 — Guidance-Popups)
- `SPEC_BRIEF_G2.md` §G2-V3-C (resolvePopupState-Sync)
- `GATE_PLAN_G2.md` §G2-V3-C (Popup-Manager-Sync)

## TEST-SZENARIEN

- `npm run typecheck` clean (keine zirkulären Imports, `require()` in popup-acknowledge.ts)
- `npm test` 100% grün (bestehende Unit-Tests unverändert — resolvePopupState wird in Tests gemockt oder via Integration getestet)
- Manuell: Army-Selection öffnen → P1-Guidance per btn-popup-ok dismissen → Period wählen → KEIN erneutes P1-Guidance-Popup
- Manuell: Nach P1-Confirm → P2-Guidance per btn-popup-ok dismissen → P2-Period wählen → KEIN erneutes P2-Guidance-Popup
- Manuell: Zurück zum Start → erneut Army-Selection öffnen → P1-Guidance erscheint WIEDER (Reset)

## REVIEWER-BEGRUENDUNG

- **@code-reviewer**: tsc, tests, 200-Zeilen-Limits, keine zirkulären Imports, `require()`-Pattern korrekt
- **@game-designer**: JA — Popup-Flow gegen INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW (Guidance darf NICHT re-open)
- **@visual-artist**: NEIN — kein DOM/CSS-Change
- **@rules-reviewer**: NEIN — keine @rule factIds

## 24GB-VRAM-CHECK

- Kontext: ~6K Token (popup-manager.ts + event-handlers.ts + main.ts + INTERACTION_BRIEF lesen)
- Output: ~22 Z (NEU) + ~2 Z + ~2 Z + ~3 Z = ~29 Z Änderungen ✅
- Features: 1 (Popup-Acknowledgment) ✅
- Kein Splitting nötig ✅
