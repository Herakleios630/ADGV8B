# G2-REWORK-C: Popup-Flow-Integration (Dispatch-Pipeline + Army-Selection-Trigger)

@gate: G2
@subtask: G2-REWORK-C
@version: 1
@generated: 2026-08-04
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee"
@senior-validated: 2026-08-04
@rework-cause: `resolvePopupState` + `showPopup`/`closePopup` müssen in den Dispatch-Zyklus von main.ts integriert werden. Nach G2-REWORK-A (main.ts ~318 Z) und G2-REWORK-B (popup-manager.ts verfügbar) hat main.ts genug Raum (+45 Z → ~363 Z, unter 400). `army-selection.ts` bleibt UNVERÄNDERT (Popup-Trigger ausschließlich in main.ts).

> **@source:** GATE_PLAN_G2.md §G2-REWORK-C; SPEC_BRIEF_G2.md §G2-REWORK-C; INTERACTION_BRIEF_G2.md §POPUP-ZUSTÄNDE, §POPUP-UI-FLOW, §POPUP-HEADLESS-INTENTS

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 1 (Popup-Trigger in Dispatch/ Render integrieren) | ≤2 | ✅ |
| `src/main.ts` IST (nach A) | ~318 Z | 400 | ✅ |
| `src/main.ts` Addition | +45 Z (→ ~363 Z) | 400 | ✅ |
| `src/ui/army-selection.ts` | 198 Z (0 Änderungen) | 200 | ✅ |
| Reviewer-Domänen | 2 (@code-reviewer, @game-designer) | ≤3 | ✅ |
| Engine/State/UI atomar | 1 UI-Datei (main.ts) — army-selection.ts unverändert | =1 | ✅ |

---

## ZIEL

1. **Popup-Trigger in Dispatch-Pipeline:** `triggerPopupIfNeeded(state)` wird nach JEDEM State-Wechsel (`dispatch`) und nach JEDEM Screen-Render (`renderApp` für army-selection) aufgerufen.
2. **Popup-Deduplizierung:** Nur öffnen wenn `resolvePopupState` ein ANDERES `PopupType` liefert als aktuell offen.
3. **Toast-Z-Index-Korrektur:** Popup-Overlay z-index=99, Dialog z-index=100, Toast z-index von 1000 auf 50 reduzieren (Toasts UNTER Popup, sichtbar NACH Popup-Schließung).
4. **`army-selection.ts` UNVERÄNDERT:** Keine Änderungen an `src/ui/army-selection.ts` (bleibt 198 Z). Popup-Trigger ausschließlich in `main.ts`.
5. **Setup-Handoff (Option B):** `triggerPopupIfNeeded` erfasst NUR `resolvePopupState`-Ergebnisse. `setup-handoff` wird NIE von `resolvePopupState` returned → `triggerPopupIfNeeded` öffnet NIE `setup-handoff`. Der Flow Summary→Confirm→setup-handoff→START_SETUP läuft ausschließlich über `event-handlers.ts` (bereits in A implementiert).

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Aktion | Zeilen (IST → SOLL) |
|-------|--------|:---:|
| `src/main.ts` | AENDERN | ~318 → ~363 (+45 Z) |
| `src/ui/army-selection.ts` | **KEINE Änderung** | 198 → 198 (0 Z) |

### ERWARTETE EXPORTE/SCHLUESSEL

**`src/main.ts` (Exporte UNVERÄNDERT):**

| Export | Status |
|--------|--------|
| `renderApp(state)` | ✅ ERWEITERT (triggerPopupIfNeeded-Aufruf) |
| `dispatch(action)` | ✅ ERWEITERT (triggerPopupIfNeeded-Aufruf) |
| `handleTransient(action)` | ✅ UNVERÄNDERT |
| `getAppState()` | ✅ UNVERÄNDERT |

**`src/ui/army-selection.ts` (Exporte UNVERÄNDERT):**

| Export | Status |
|--------|--------|
| `renderArmySelection(container, state)` | ✅ UNVERÄNDERT — KEINE Popup-Trigger |

### ERLAUBTE NEBENPRODUKTE

Keine neuen Dateien. Bestehende Datei (`src/main.ts`) geändert.

### ERWARTETE AENDERUNGEN

#### 1. `src/main.ts` — NEUER Import (nach bestehenden UI-Imports)

```ts
import { showPopup, closePopup, resolvePopupState, getCurrentPopupType, isPopupOpen } from './ui/popup-manager';
```

#### 2. `src/main.ts` — NEUE Funktion `triggerPopupIfNeeded` (~12 Z)

**Position:** Vor `handleTransient`, nach `getSelectedArmyName`.

```ts
/** Popup-Trigger nach jedem State-Wechsel und Screen-Render.
 *  Dedupliziert: gleichen Popup-Typ nicht erneut öffnen.
 *  setup-handoff wird NIE von resolvePopupState returned (Option B: transient via event-handler).
 *  @source SPEC_BRIEF_G2.md §G2-REWORK-C Z.208–219 */
function triggerPopupIfNeeded(state: AppState): void {
  const config = resolvePopupState(state);
  if (!config) {
    if (isPopupOpen()) closePopup();
    return;
  }
  // Dedup: gleichen Typ nicht erneut oeffnen
  if (getCurrentPopupType() === config.type) return;
  showPopup(config);
}
```

#### 3. `src/main.ts` — Aufruf in `renderApp()` (Z.171–175 ERSETZEN)

**VORHER (Z.171–175):**
```ts
  if (currentScreen === 'army-selection') {
    ensureParchmentCanvas();
    renderArmySelection(app, state);
    return;
  }
```

**NACHHER:**
```ts
  if (currentScreen === 'army-selection') {
    ensureParchmentCanvas();
    renderArmySelection(app, state);
    triggerPopupIfNeeded(state);   // ← REWORK: Popup nach Screen-Render
    return;
  }
```

#### 4. `src/main.ts` — Aufruf in `dispatch()` (Z.284–292 ERSETZEN)

**VORHER (Z.284–292):**
```ts
export function dispatch(action: Action): void {
  const nextState = reduceAppState(appState, action);
  if (nextState !== appState) {
    appState = nextState;
    renderApp(appState);
  }
  handleTransient(action);
}
```

**NACHHER:**
```ts
export function dispatch(action: Action): void {
  const nextState = reduceAppState(appState, action);
  if (nextState !== appState) {
    appState = nextState;
    renderApp(appState);
    triggerPopupIfNeeded(appState);  // ← REWORK: Popup nach State-Wechsel
  }
  handleTransient(action);
}
```

#### 5. `src/main.ts` — Toast z-index von 1000 → 50 (in `injectFoundationStyles()`)

In `injectFoundationStyles()` (Z.43–96), das `.toast-hint` CSS anpassen:
- `z-index` von `1000` auf `50` ändern
- Popup-Overlay (z-index: 99) und Dialog (z-index: 100) liegen dann über dem Toast
- Toast ist sichtbar NACH Popup-Schließung (z-index 50 < 99)

Suche nach: `z-index: 1000` im `.toast-hint`-CSS-Block → ersetzen mit `z-index: 50`.

#### 6. `src/ui/army-selection.ts` — KEINE Änderung

Popup-Integration erfolgt AUSSCHLIESSLICH in `main.ts`. Army-Selection-UI (`renderArmySelection`) bleibt reines Rendering (198 Z, kein Popup-Code). Popup wird außerhalb des Screen-Containers in `#app`/`body` gerendert.

---

### Setup-Handoff-Flow (Option B — Übersicht)

Der vollständige Flow (wichtig für Test-Verständnis):

1. Beide confirmed + valid → `resolvePopupState` gibt `army-selection-summary` zurück → `triggerPopupIfNeeded` öffnet Summary-Popup
2. User klickt `btn-popup-confirm` → **event-handlers.ts** (aus A): `closePopup()` + `showPopup({ type: 'setup-handoff', ... })` — DIREKT, NICHT via resolvePopupState
3. User klickt `btn-popup-ok` im setup-handoff → **event-handlers.ts**: `getCurrentPopupType() === 'setup-handoff'` → `closePopup()` + `dispatch({ type: 'START_SETUP' })`
4. `START_SETUP` Reducer: `currentScreen: 'setup'` → Re-Render → `triggerPopupIfNeeded`: currentScreen≠'army-selection' → `resolvePopupState` → `null` → `closePopup()` (falls noch offen)
5. Popup geschlossen, Screen = Setup (G3-Handoff)

### `triggerPopupIfNeeded()` — Was sie NICHT tut

- Sie ruft NUR `resolvePopupState` auf
- `resolvePopupState` gibt NIE `setup-handoff` zurück
- `triggerPopupIfNeeded` öffnet NIE `setup-handoff`
- setup-handoff ist rein transient, vom event-handler nach Summary-Confirm gesteuert

### ALLOWLIST

| Pfad | Aktion |
|------|--------|
| `src/main.ts` | AENDERN (nur Z.21-Import + Z.171–175 + Z.226-Bereich + Z.284–292 + Z.43–96-z-index betroffen) |
| `src/ui/army-selection.ts` | **KEINE Änderung** (dennoch in Allowlist für git status Prüfung — unverändert erlaubt) |

**NICHT ANFASSEN:**
- `src/state/game-state.ts` (298 Z, unverändert)
- `src/domain/types.ts` (246 Z, unverändert)
- `src/ui/event-handlers.ts` (aus A)
- `src/ui/popup-manager.ts` (aus B)
- `src/ui/__tests__/army-selection.test.ts`
- `src/ui/__tests__/army-selection-rework.test.ts`
- ALLE `tests/visual/*.spec.ts`-Dateien

---

## SPEC_BRIEF-REFERENZEN (liest @worker)

- `INTERACTION_BRIEF_G2.md` §POPUP-ZUSTÄNDE (Zustandstabelle #1–#5: army-selection-p1 → p2 → summary/invalid → handoff)
- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW (Zeilen #1–#12: vollständiger Playwright-Flow mit Popups)
- `INTERACTION_BRIEF_G2.md` §POPUP-HEADLESS-INTENTS (Intents #1–#6: OPEN_ARMY_SELECTION → CONFIRM_ARMY → VALIDATE → START_SETUP)
- `specs/04-product/screen-flows.md` §1, §3 (App-Flow: ARMY-SELECTION → SETUP)
- `specs/02-architektur/data-flow.md` §1, §3 (dispatch → Reducer → State → UI + Popup)

---

## TEST-SZENARIEN (Verifikation)

### Mechanische Checks (PFLICHT vor "done")
1. `npm run typecheck` — 0 Fehler
2. `npm test` — 100% grün (ALLE bestehenden Tests: army-selection.test.ts, army-selection-rework.test.ts, main.test.ts, popup-manager.test.ts)
3. `src/main.ts` ≤400 Z (SOLL: ~363)
4. `src/ui/army-selection.ts` UNVERÄNDERT bei 198 Z

### Verhaltens-Checks
- Nach `NAVIGATE_TO army-selection`: `triggerPopupIfNeeded` → Popup `army-selection-p1` erscheint
- Nach `CONFIRM_ARMY P1`: `triggerPopupIfNeeded` → Popup `army-selection-p2` erscheint
- Nach beiden confirmed + valid: Popup `army-selection-summary` mit echten Namen
- Nach `START_SETUP` (currentScreen='setup'): `triggerPopupIfNeeded` → `resolvePopupState` return null → Popup geschlossen
- Toast (z-index: 50) UNTER Popup (z-index: 99/100), NACH Popup-Schließung sichtbar
- Kein doppeltes Popup (Dedup via `getCurrentPopupType`)

### Entkopplungs-Check
- `renderArmySelection` wird NICHT modifiziert
- `army-selection.ts` hat KEINE neuen Imports
- Popup-Code ausschließlich in main.ts + popup-manager.ts + event-handlers.ts

---

## REVIEWER

| Reviewer | Benötigt? | Prüft |
|----------|:---:|-------|
| @code-reviewer | ✅ PFLICHT | tsc, tests, 400-Zeilen-Limit (main.ts), Immutability, keine toten Code-Pfade |
| @rules-reviewer | ❌ | Keine @rule factIds |
| @game-designer | ✅ PFLICHT | Gegen `INTERACTION_BRIEF_G2.md` §POPUP-ZUSTÄNDE + §POPUP-UI-FLOW: Popup-Trigger-State-Machine, Setup-Handoff-Flow, Deduplizierung, Toast < Popup |
| @visual-artist | ❌ | Nur Logik-Integration, kein DOM/CSS |

---

## ABHÄNGIGKEITEN

- **Vorgänger:**
  - G2-REWORK-A (event-handlers.ts entlastet main.ts auf ~318 Z — OHNE diese Entlastung wäre main.ts bei 399+45=444 Z → BLOCKED)
  - G2-REWORK-B (popup-manager.ts stellt `showPopup`, `closePopup`, `resolvePopupState`, `getCurrentPopupType`, `isPopupOpen` bereit)
- **Nachfolger:** G2-REWORK-D (Playwright Popup-Tests — benötigen vollständig integrierten Popup-Flow)

---

## GRÖSSENWARNUNGEN

| Datei | IST (nach A+B) | Nach REWORK-C | Limit | Status |
|-------|:---:|:---:|:---:|:---:|
| `src/main.ts` | ~318 | ~363 | 400 | ✅ 90.8% |
| `src/ui/army-selection.ts` | 198 | 198 (UNVERÄNDERT) | 200 | ✅ 99% |
| `src/state/game-state.ts` | 298 | 298 (UNVERÄNDERT) | 300 | ⚠️ 99.3% — G3 muss SELECTORS auslagern |
