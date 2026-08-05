# G2-E: Main.ts Integration + Screen-Routing

@gate: G2
@subtask: G2-E
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 ausschließlich Schritt 1 „BEIDE Spieler wählen eine Armee"
@senior-validated: 2026-08-03

> **@source:** GATE_PLAN_G2.md §G2-E; SPEC_BRIEF_G2.md §G2-E; INTERACTION_BRIEF_G2.md

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 2 | ≤2 | ✅ |
| `src/main.ts` IST-Größe | 338 Z | 400 | ✅ |
| `src/main.ts` Addition | +50 Z (→ ~388 Z) | 400 | ✅ |
| Test-Datei (NEU) | ~180 Z | 200 | ✅ |
| Reviewer-Domänen | 2 (@code-reviewer, @game-designer) | ≤3 | ✅ |
| Engine/State/UI atomar | 1 Source-Datei | =1 | ✅ |

---

## ZIEL

`src/main.ts` um Army-Selection-Screen-Routing erweitern. Click-/Key-Handler für G2-Buttons (SELECT_ARMY, CONFIRM_ARMY, START_SETUP, CHANGE, BACK, Details-Toggle). Initiales `LOAD_ROSTERS` beim App-Start dispatch. Transient-Feedback (Toasts) für Army-Selection-Ereignisse. Playwright-Integrationstests.

**KEIN G3-Gameplay.** Keine Terrain-, Initiative-, Deployment-, Battle-Plan-, Ambush- oder Dismounting-Logik. Keine Planner-Änderungen. Keine Canvas-Änderungen außer bestehendem Parchment-Hintergrund.

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Aktion | Zeilen |
|-------|--------|:---:|
| `src/main.ts` | AENDERN | 338 → ~388 Z (+50) |
| `tests/visual/army-selection.spec.ts` | NEU | ~180 Z |

### ERWARTETE EXPORTE/SCHLUESSEL (bestehend — UNVERÄNDERT erhalten)

| Export | Zeile aktuell | Nach G2-E |
|--------|:---:|:---:|
| `renderApp(state: AppState): void` | 141 | ✅ erhalten |
| `handleTransient(action: Action): void` | 214 | ✅ erhalten (erweitert) |
| `dispatch(action: Action): void` | 235 | ✅ erhalten |
| `getAppState(): AppState` | 246 | ✅ erhalten |

### ERLAUBTE NEBENPRODUKTE

- `tests/visual/army-selection.spec.ts` (Playwright-Interaktionstests)

### ERWARTETE AENDERUNGEN

**1. Neue Imports (nach bestehenden, vor `let appState`):**
```ts
import { renderArmySelection } from './ui/army-selection';
```

**2. Screen-Routing in `renderApp()` (nach `currentScreen === 'start'`-Case, vor Foundation-Fallback):**
```ts
if (currentScreen === 'army-selection') {
  ensureParchmentCanvas();
  renderArmySelection(app, state);
  return;
}
```

**3. Event-Delegation — `attachClickHandler()` erweitern (NACH bestehenden btn-new-game/btn-* Handlern):**

| Button `data-testid` | Dispatch |
|----------------------|----------|
| `^="btn-select-roster-"` | rosterId parsen → `dispatch({ type: 'SELECT_ARMY', playerId, rosterId })` — playerId aus `selectActivePlayer(getAppState())` |
| `^="btn-roster-details-"` | rosterId parsen → Details toggeln (UI-Only, kein State-Change; die Details-Logik ist in `renderArmySelection` via DOM-Manipulation) |
| `"btn-confirm-p1"` | `dispatch({ type: 'CONFIRM_ARMY', playerId: 'P1' })` |
| `"btn-confirm-p2"` | `dispatch({ type: 'CONFIRM_ARMY', playerId: 'P2' })` |
| `"btn-start-setup"` | `dispatch({ type: 'START_SETUP' })` |
| `^="btn-change-p1"` | `dispatch({ type: 'SELECT_ARMY', playerId: 'P1', rosterId: state.ui.selectedRosterP1! })` — Re-Enable Edit via erneute SELECT_ARMY |
| `^="btn-change-p2"` | `dispatch({ type: 'SELECT_ARMY', playerId: 'P2', rosterId: state.ui.selectedRosterP2! })` |
| `"btn-back-army-selection"` | `dispatch({ type: 'NAVIGATE_TO', screen: 'start' })` |

⚠️ `btn-roster-details-*` ist UI-Only-Toggle (kein State-Dispatch). Der Worker muss prüfen, ob die Toggle-Logik bereits in `renderArmySelection` (G2-D) implementiert ist. Falls ja → main.ts dispatcht NICHTS für Details-Button. Falls nein → main.ts ruft eine Toggle-Funktion aus army-selection.ts auf (kein Reducer-Dispatch).

**4. Keyboard-Handler `attachKeyHandler()` erweitern:**
- Gleiche Buttons wie Click-Handler (Enter/Space).
- `event.preventDefault()` für Space (Scrollen verhindern).
- Gleiche Dispatch-Logik wie Click.

**5. `startApp()` — LOAD_ROSTERS dispatch:**
```ts
function startApp(): void {
  const app = document.getElementById('app');
  if (app) {
    renderApp(appState);
  }
  attachClickHandler();
  attachKeyHandler();
  // G2-E: Roster beim App-Start laden (idempotent — LOAD_ROSTERS Reducer macht Identity wenn bereits geladen)
  dispatch({ type: 'LOAD_ROSTERS' });
}
```
⚠️ `LOAD_ROSTERS` Reducer ist idempotent (prüft `availableRosters.length > 0` → Identity). Kein Re-Load bei Re-Render.

**6. `handleTransient()` erweitern — neue Toast-Cases:**

| Action.type | Toast-Text | Dringlichkeit |
|-------------|-----------|:---:|
| `SELECT_ARMY` | `"[Spieler] wählt [Armee-Name]"` — playerId aus action, armyName via `getAppState().availableRosters` + `players[].armyId` | HINWEIS |
| `CONFIRM_ARMY` (P1) | `"Spieler 1 hat [Armee-Name] gewählt. Spieler 2 ist dran."` | HINWEIS |
| `CONFIRM_ARMY` (P2) | `"Spieler 2 hat [Armee-Name] gewählt."` | HINWEIS |
| `START_SETUP` (valid) | `"Beide Armeen bestätigt. Setup beginnt."` | HINWEIS |
| `START_SETUP` (invalid) | Diagnostik-Text aus `selectArmyValidation(getAppState()).diagnostics.join('; ')` | BLOCKEND |
| `NAVIGATE_TO 'army-selection'` | Entfällt — `handleTransient` prüft aktuell `action.screen !== 'start' && action.screen !== 'foundation-capability-status'` → muss `'army-selection'` als ERLAUBTEN Screen hinzufügen (KEIN Toast mehr) | — |

⚠️ Für `NAVIGATE_TO`: Die aktuelle `handleTransient`-Logik (Zeilen 220–224) zeigt Toast `"Capability noch nicht verfügbar"` für unbekannte Screens. `'army-selection'` MUSS zur erlaubten Liste hinzugefügt werden:
```ts
if (action.screen !== 'start' && action.screen !== 'foundation-capability-status' && action.screen !== 'army-selection') {
  showToast(TOAST_NAVIGATION_BLOCKED_MESSAGE);
}
```

**7. Playwright-Tests (`tests/visual/army-selection.spec.ts` — NEU):**

I10: INTERAKTIONS-Tests (click+expect / keyboard+expect, NICHT nur toBeVisible).
I11: 100% grün.
I13: Alle UI-Elemente mit `data-testid`-Attributen prüfen.

12 Testfälle (strukturiert nach INTERACTION_BRIEF_G2.md):

| # | Test-Name | Interaktion | Erwartung |
|:--:|-----------|------------|-----------|
| T1 | Army-Selection öffnet via „Neues Spiel" | `page.click('[data-testid="btn-new-game"]')` | `[data-screen="army-selection"]` sichtbar |
| T2 | 6 Roster-Cards gerendert | `page.goto('/')` → `btn-new-game` → warten | 6× `[data-testid^="roster-card-"]` sichtbar |
| T3 | Erste Card zeigt Metadaten | Card inspizieren | `armyName`, `data-points="200"`, `data-effective-year`, `data-roster-options` |
| T4 | Details-Button expandiert Trace | `page.click('[data-testid="btn-roster-details-roster.09-assyrian-empire-sargonid.200"]')` | Commander-Info + Budget-Trace sichtbar |
| T5 | P1 wählt Roster → Gold-Highlight | `page.click('[data-testid="btn-select-roster-roster.09-assyrian-empire-sargonid.200"]')` | `data-selection-state="selected"`, Toast sichtbar |
| T6 | P1 bestätigt → P2 aktiv | `page.click('[data-testid="btn-confirm-p1"]')` | Toast "Spieler 1 hat …", `data-player="P2"` aktiv |
| T7 | P2 wählt ANDEREN Roster | `page.click('[data-testid="btn-select-roster-roster.17-ancient-bedouin.200"]')` | P2-Indikator, beide ausgewählt |
| T8 | Start-Setup disabled wenn nur P1 gewählt | Vor P2-Auswahl: `[data-testid="btn-start-setup"]` | `disabled`-Attribut vorhanden |
| T9 | Start-Setup enabled wenn beide valide | Nach P1+P2 Confirm | `not([disabled])`, `data-validation-status="valid"` |
| T10 | Start-Setup klicken → Screen wechselt | `page.click('[data-testid="btn-start-setup"]')` | `[data-screen="setup"]` sichtbar |
| T11 | „Zurück" navigiert zu START | `page.click('[data-testid="btn-back-army-selection"]')` | `[data-screen="start"]` sichtbar |
| T12 | Keyboard: Tab durch Cards, Enter auswählen | `page.keyboard.press('Tab')` × N → `page.keyboard.press('Enter')` | Roster ausgewählt, `data-selection-state="selected"` |

⚠️ T10 (`[data-screen="setup"]`) ist G3-Handoff. Der `setup`-Screen existiert zu G2-E noch nicht als vollständiger Screen. Der Test prüft NUR, dass `currentScreen === 'setup'` nach START_SETUP gesetzt wird (State-Change). DOM-Rendering des Setup-Screens ist NICHT Teil dieses Tests.

Pattern: Bestehenden `start-screen.spec.ts` als Vorlage verwenden (gleicher Import, gleiche baseURL).

---

## ALLOWLIST (exakte Pfade — Worker darf NUR diese ändern)

```
src/main.ts
tests/visual/army-selection.spec.ts
```

⚠️ **KEINE anderen Dateien anfassen.** Kein `src/state/`, kein `src/domain/`, kein `src/ui/army-selection.ts`, kein `src/engine/`, kein `package.json`, kein `tsconfig.json`, keine Spec-Artefakte.

---

## QUELLEN (liest @worker — autoritativ)

| Quelle | Relevanz |
|--------|----------|
| `SPEC_BRIEF_G2.md` §G2-E | VOLLSTÄNDIGE Kurz-Spec für diesen Subtask |
| `GATE_PLAN_G2.md` §G2-E | Subtask-Definition, Abhängigkeiten, Test-Szenarien |
| `INTERACTION_BRIEF_G2.md` | UI-FLOW, HEADLESS-INTENTS, DOM-ATTRIBUTE, TRANSIENT-EVENTS |
| `specs/02-architektur/ui-layout.md` §Programm-Flow | Armee wählen P1 → P2 → Setup |
| `specs/04-product/screen-flows.md` §1, §3 | App-Flow: New Game → ARMY-SELECTION → SETUP |
| `specs/02-architektur/data-flow.md` §1, §3 | dispatch → Reducer → State → UI |

---

## ABHÄNGIGKEITEN

- **G2-A** (Domain Types): `SELECT_ARMY`, `CONFIRM_ARMY`, `START_SETUP`, `LOAD_ROSTERS` Actions existieren in Action-Union ✅
- **G2-B** (Engine Loader): `LOAD_ROSTERS` Reducer befüllt `availableRosters` ✅
- **G2-C-A** (State Selection): `SELECT_ARMY`, `CONFIRM_ARMY` Reducer + `selectActivePlayer` Selector ✅
- **G2-C-B** (Validation): `START_SETUP` Reducer, `selectCanStartSetup`, `selectArmyValidation` ✅
- **G2-D** (Army-Selection UI): `renderArmySelection(container, state)` exportiert ✅

---

## SIZE-CHECKS (vor Build)

| Datei | IST | +Addition | Ziel | Limit | OK? |
|-------|:---:|:---:|:---:|:---:|:---:|
| `src/main.ts` | 338 Z | +50 Z | ~388 Z | 400 Z (App-Verdrahtung) | ✅ |
| `tests/visual/army-selection.spec.ts` | 0 Z | +180 Z | ~180 Z | 200 Z (Tests) | ✅ |

---

## REVIEWER

| Reviewer | Benötigt? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ | tsc, tests, 200-Z-Limit, data-testid (I13), Immutability, tote Code-Pfade (I6), kein Fremd-Datei-Zugriff |
| **@rules-reviewer** | ❌ | Keine @rule factIds im Code |
| **@game-designer** | ✅ | Screen-Routing gegen `INTERACTION_BRIEF_G2.md` (UI-FLOW, DOM-ATTRIBUTE, TRANSIENT-EVENTS), `specs/02-architektur/ui-layout.md` §Programm-Flow |
| **@visual-artist** | ❌ | Kein neues DOM/CSS in main.ts — nur Routing/Event-Delegation. Toast verwendet bestehende `showToast()`-Infrastruktur (`.toast-hint` CSS existiert bereits). Army-Selection-DOM/Styling ist in G2-D's `army-selection.ts` gekapselt. |

---

## ⚠️ WAS DIESER SUBTASK NICHT DARF

- ❌ Keine Änderungen an `src/ui/army-selection.ts` (G2-D)
- ❌ Keine Änderungen an `src/state/game-state.ts` (G2-A/B/C)
- ❌ Keine Änderungen an `src/domain/types.ts` (G2-A)
- ❌ Keine Änderungen an `src/engine/` (G2-B)
- ❌ Keine neuen Canvas-Operationen (nur `ensureParchmentCanvas()` wiederverwenden)
- ❌ Keine neuen CSS-Klassen oder `<style>`-Injektionen
- ❌ Kein G3-Gameplay (Setup-Screen, Terrain, Initiative, Deployment)
- ❌ Kein Army Builder
- ❌ Keine Planner-Änderungen
- ❌ KEINEN @worker starten (das macht der @build-manager)

---

## POST-G2-E VERIFIKATION (nach Worker-Report)

- [ ] `npm run typecheck` = 0 Fehler
- [ ] `npm test` = 100% grün
- [ ] `npx playwright test tests/visual/army-selection.spec.ts` = 12/12 grün
- [ ] `src/main.ts` ≤ 400 Zeilen
- [ ] `git diff --stat` NUR `src/main.ts` + `tests/visual/army-selection.spec.ts`
- [ ] „Neues Spiel" klicken → Army-Selection-Screen erscheint (kein Toast mehr)
- [ ] P1 wählen → bestätigen → P2 wählen → Start-Setup → `currentScreen === 'setup'`
- [ ] „Zurück" → START-Screen
