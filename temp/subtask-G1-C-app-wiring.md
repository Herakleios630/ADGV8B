# TASK CARD — G1-C: App-Verdrahtung — main.ts integriert START-SCREEN

@gate: G1
@subtask: G1-C
@version: 1
@generated: 2026-08-02
@profile: UI_PRODUCT
@trace-scope: ZERO GAME_VISION-§2-Gameplay-Zeilen — G1 = START-SCREEN UI only (SPEC_TRACE-Profilmatrix UI_PRODUCT)

---

## 1. ZIEL

`main.ts` dispatcht das Rendering: wenn `currentScreen === 'start'` → `renderStartScreen()`,
sonst Legacy-Foundation-Rendering. Click-/Keyboard-Handler erkennen START-SCREEN-Buttons
(`[data-testid^="btn-"]`) und dispatchen korrekt (Toast + State Identity für blockierte Ziele).
Canvas-Hintergrund wird beim ersten START-SCREEN-Render injiziert (I5).

**Aktionen gedeckt:** A03 („Neues Spiel" klicken → Toast), A05 (Platzhalter klicken → Toast),
A06 (Keyboard-Parität — Test-/Accessibility-Mechanismus, Playwright-Interaktionstest).

**npm test MUSS 100% grün sein nach diesem Subtask.** Alle bestehenden Tests +
neue START-SCREEN-Tests müssen passen (I3).

---

## 2. 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | Status |
|-----------|------|:---:|:---:|
| Features | 2 (Screen-Dispatching, Button-Click/Keyboard-Handler) | ≤2 | ✅ |
| Geschätzte Output-Zeilen (netto neu/ändern) | ~+15 Z main.ts, ~+19 Z main.test.ts, ~+8 Z spec | ≤200 | ✅ |
| Reviewer-Domänen | 2 (game-designer + visual-artist; code-reviewer universell) | ≤1? | ⚠️ Siehe §2.1 |
| Logik-Dateien | 1 (`src/main.ts`) — App-Verdrahtung, keine Engine-/State-Logik | — | ✅ |

### 2.1 Reviewer-Domänen-Erklärung

@game-designer (UI-Code: Screen-Dispatching, Capability-Gating) + @visual-artist (DOM/CSS:
Canvas-Injektion, START-SCREEN-Styling-Erweiterung, data-* Attribute) = 2 Domänen.
Fachlich benachbart (visuelle UI-Integration), beide reviewen denselben Code aus
unterschiedlichen Perspektiven. Kein Split-Grund — atomic source file (Constraint #11).

### 2.2 Split-Entscheidung: KEINE SPLITTUNG

| Grund | Detail |
|-------|--------|
| Constraint #11 | 1 App-Verdrahtungs-Datei = 1 Task Card |
| Feature-Count | 2 ≤ 2 ✅ |
| Output | ~42 Z netto in 3 Dateien, alle ≤200 pro File |
| Per-File-Limits | main.ts ~250 ≤ 400 ✅, main.test.ts ~185 ≤ 200 ✅, spec ~45 ✅ |

---

## 3. SPEC-REFERENZEN

| Spec | § | Relevanz |
|------|---|----------|
| SPEC_BRIEF_G1.md | §G1-C | Vollständige Kurz-Spec für diesen Subtask |
| GATE_PLAN_G1.md | §G1-C | Subtask-Definition, Änderungen, Test-Szenarien |
| GOLDEN_ACTIONS_G1.md | A03, A05, A06 | A03 = „Neues Spiel" aktivieren (VOLL), A05 = Platzhalter aktivieren (VOLL), A06 = Keyboard (Test-only) |
| INTERACTION_BRIEF_G1.md | §START-SCREEN UI-FLOW #1, #4, #6 | Initialer Screen = start; „Neues Spiel" → Toast; Platzhalter → Toast |
| INTERACTION_BRIEF_G1.md | §HEADLESS-INTENTS #1–#4 | createInitialState() = start; NAVIGATE_TO start erlaubt; army-selection = Identity |
| INTERACTION_BRIEF_G1.md | §TRANSIENT-EVENTS | Toast „Coming Soon" (3s auto-dismiss); Toast „Capability noch nicht verfügbar" |
| INTERACTION_BRIEF_G1.md | §I4/I5/I12 | Canvas-Injektion; I12 Engine-UI-Verdrahtung |
| capability-states.md | §2 | `placeholder` = keine State-Mutation; `playable` = volle Interaktion |
| capability-states.md | §3 Regel 1 | Kein placeholder mutiert Canonical State |
| ADR-005 | §§21–29 | UI liest nur Manifest; Navigation zu placeholder → Identity + Toast |
| DATA_BRIEF_G1.md | §5 Pitfall #3 | State-Breaking-Change: G0-Tests brechen |
| DATA_BRIEF_G1.md | §3 Gap #7 | Canvas-Hintergrund für I5 |
| visual-direction.md | §1 | Parchment `#d4c5a9` |
| screen-flows.md | §1–§2 | 6 Buttons verbindlich; New Game → SETUP |
| 05-lessons/ui-performance.md | §constraint #2 | Max 4 Parameter |
| 05-lessons/dependency-management.md | §constraint #3 | Kein Engine-Import in UI; State-Import erlaubt |
| accessibility.md | §1.3 | Keyboard-Navigation, Enter/Space = Klick |

---

## 4. BASELINE

### 4.1 ERWARTETE DATEIEN (exakte Liste)

| Datei | Typ | IST-Zeilen | SOLL-Zeilen | Limit (Constraint #5) |
|-------|:---:|:---:|:---:|:---:|
| `src/main.ts` | AENDERN | 260 | ~250 | 400 (App-Verdrahtung) |
| `src/__tests__/main.test.ts` | AENDERN | 166 | ~185 | 200 (Test) |
| `tests/visual/capability-status.spec.ts` | AENDERN | 37 | ~45 | N/A (Playwright) |

> ⚠️ **game-state.test.ts ist NICHT in der ALLOWLIST.** Aktuell 179/200 (90% voll).
> Bei Verletzung → BLOCKED durch Workspace-Verifikation Check 7. **Darf NICHT wachsen.**

> ⚠️ **main.test.ts ist bei 166/200 (83%).** Nach G1-C erwartet ~185/200 (92.5%).
> Sehr eng — Worker muss präzise testen, keine aufgeblähten Tests schreiben.

### 4.2 ERWARTETE EXPORTE / SCHLÜSSEL (verbindlich)

**A) `src/main.ts` — alle bestehenden 4 Exports MÜSSEN erhalten bleiben:**

| Export | Signatur | Anmerkung |
|--------|----------|-----------|
| `renderApp` | `function renderApp(state: AppState): void` | Verhalten geändert: `currentScreen === 'start'` → `renderStartScreen()`; sonst Legacy |
| `dispatch` | `function dispatch(action: Action): void` | Unverändert (dispatcht → reduceAppState → renderApp + handleTransient) |
| `getAppState` | `function getAppState(): AppState` | Unverändert |
| `handleTransient` | `function handleTransient(action: Action): void` | **Geändert:** `NAVIGATE_TO('start')` löst KEINEN Toast mehr aus (ist jetzt valider Screen) |

**B) `src/main.ts` — neue Imports (aus G1-B):**

```ts
import { renderStartScreen } from './ui/start-screen';
```

> `createParchmentCanvas` wird NICHT direkt importiert. main.ts erzeugt den Canvas-Effekt
> eigenständig via `ensureParchmentCanvas()` (Inline-Logik für CSS-Positionierung,
> z-index, fixed — das sind main.ts-Fließarbeit-Details, die nicht in start-screen.ts gehören).

**C) `src/main.ts` — neue interne Funktion (kein Export):**

| Funktion | Signatur | Zweck |
|----------|----------|-------|
| `ensureParchmentCanvas` | `function ensureParchmentCanvas(): HTMLCanvasElement` | Idempotent: erstellt Canvas EINMAL, füllt mit `#d4c5a9`, fügt als `document.body.firstChild` ein. `position:fixed;top:0;left:0;width:100%;height:100%;z-index:0` |

**D) data-testid-Werte (I13 — START-SCREEN Buttons, vom Event-Handler erkannt):**

| Element | data-testid | Handler-Aktion |
|---------|------------|----------------|
| „Neues Spiel" | `btn-new-game` | `dispatch({ type: 'NAVIGATE_TO', screen: 'army-selection' })` |
| „Army Builder" | `btn-army-builder` | `dispatch({ type: 'ACTIVATE_CAPABILITY', capability: 'btn-army-builder' })` |
| „Szenario laden" | `btn-load` | `dispatch({ type: 'ACTIVATE_CAPABILITY', capability: 'btn-load' })` |
| „Replay" | `btn-replay` | `dispatch({ type: 'ACTIVATE_CAPABILITY', capability: 'btn-replay' })` |
| „AI Match" | `btn-ai-match` | `dispatch({ type: 'ACTIVATE_CAPABILITY', capability: 'btn-ai-match' })` |
| „Optionen" | `btn-options` | `dispatch({ type: 'ACTIVATE_CAPABILITY', capability: 'btn-options' })` |

**E) Semantische Attribute (auf `#app`-Root nach START-SCREEN-Render):**

| Element | Attribut | Erwarteter Wert |
|---------|----------|-----------------|
| START-SCREEN Container | `data-testid` | `start-screen` |
| START-SCREEN Container | `data-screen` | `start` |
| START-SCREEN Container | `data-read-only` | `false` |
| Canvas | `id` | `parchment-bg` |

### 4.3 ERLAUBTE NEBENPRODUKTE

**Keine.** Es dürfen KEINE weiteren Dateien erstellt werden. Nur die 3 Dateien in §4.1.
Kein CSS-Stylesheet, keine zusätzlichen Helper-Module, keine README/Doku-Dateien.

### 4.4 ERWARTETE ÄNDERUNGEN (konkret)

#### A) `src/main.ts` — Import

```ts
// NEU (nach bestehenden Imports aus ./state/game-state):
import { renderStartScreen } from './ui/start-screen';
```

#### B) `src/main.ts` — Canvas-Injektion (neue Funktion `ensureParchmentCanvas`)

**Idempotent** (wird nur beim ersten START-SCREEN-Render erstellt) via Modul-Scope-Variable `let parchmentCanvasInjected = false`.

```ts
let parchmentCanvasInjected = false;

function ensureParchmentCanvas(): void {
  if (parchmentCanvasInjected) return;
  const canvas = document.createElement('canvas');
  canvas.id = 'parchment-bg';
  canvas.style.cssText =
    'position:fixed;top:0;left:0;width:100%;height:100%;z-index:0;pointer-events:none;';
  const ctx = canvas.getContext('2d');
  if (ctx) {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    ctx.fillStyle = '#d4c5a9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  document.body.insertBefore(canvas, document.body.firstChild);
  parchmentCanvasInjected = true;
}
```

> **Design-Entscheidung:** `createParchmentCanvas()` aus start-screen.ts wird NICHT verwendet,
> weil main.ts die CSS-Positionierung (fixed, z-index, full-viewport) eigenständig setzen muss.
> `createParchmentCanvas()` aus G1-B liefert ein Canvas MIT Füllung, aber OHNE CSS-Styling.
> main.ts kann dieses Canvas nehmen UND das CSS setzen, ODER die Logik inline duplizieren.
> **Entscheidung für Inline:** Klarere Trennung — start-screen.ts liefert NUR DOM-Komponente,
> main.ts managed Layout/Positionierung. Keine hin-und-her-Abhängigkeit.

#### C) `src/main.ts` — `renderApp()` Screen-Dispatching (Zeilen 117–169 umbauen)

**BEFORE (G0-Logik, Zeile 117–169):**
```ts
export function renderApp(state: AppState): void {
  const app = document.getElementById('app');
  if (!app) return;
  injectFoundationStyles();
  app.replaceChildren();

  const container = document.createElement('div');
  container.setAttribute('data-testid', 'foundation-capability-status');
  // ... Foundation-Tabelle ...
  app.appendChild(container);
}
```

**AFTER (G1-Logik — START-SCREEN-Dispatching):**
```ts
export function renderApp(state: AppState): void {
  const app = document.getElementById('app');
  if (!app) return;
  injectFoundationStyles();
  app.replaceChildren();

  const currentScreen = selectCurrentScreen(state);

  // G1: START-SCREEN (playable)
  if (currentScreen === 'start') {
    ensureParchmentCanvas();
    renderStartScreen(app, state);
    // renderStartScreen setzt data-testid="start-screen" etc. — KEIN 
    // foundation-capability-status-Container mehr.
    return;
  }

  // G0-Legacy: Foundation-Capability-Status (unverändert)
  const container = document.createElement('div');
  container.setAttribute('data-testid', 'foundation-capability-status');
  // ... bestehende Foundation-Tabelle (Zeile 123–168 unverändert) ...
  app.appendChild(container);
}
```

> **State-Breaking-Change (Pitfall #3):** `createInitialState().ui.currentScreen === 'start'`
> (G1-A) → erster Render geht in den START-SCREEN-Zweig, NICHT mehr in den Foundation-Zweig.
> Foundation-Rendering bleibt als Fallback erhalten (für `VIEW_CAPABILITY_STATUS`-Tests und
> manuelle `NAVIGATE_TO('foundation-capability-status')`).

#### D) `src/main.ts` — `handleTransient()` anpassen (Zeilen 172–189)

**BEFORE (Zeile 178–181):**
```ts
case 'NAVIGATE_TO':
  // Nur der Foundation-Status-Screen ist erlaubt; alle anderen sind placeholder.
  if (action.screen !== 'foundation-capability-status') {
    showToast(TOAST_NAVIGATION_BLOCKED_MESSAGE);
  }
  break;
```

**AFTER:**
```ts
case 'NAVIGATE_TO':
  // Erlaubte Screens (Reducer mutiert State): 'start', 'foundation-capability-status'.
  // Alle anderen Screens sind placeholder (G2-Handoff) → Identity im Reducer → Toast.
  if (action.screen !== 'start' && action.screen !== 'foundation-capability-status') {
    showToast(TOAST_NAVIGATION_BLOCKED_MESSAGE);
  }
  break;
```

> **Warum diese Änderung:** G1-A hat `NAVIGATE_TO('start')` als validen State-Mutation-Case
> implementiert (Reducer gibt neue Referenz zurück, `currentScreen: 'start'`, `readOnly: false`).
> Der alte `handleTransient`-Code würde auch bei `NAVIGATE_TO('start')` fälschlich einen
> Toast auslösen. `start` muss wie `foundation-capability-status` vom Toast ausgeschlossen werden.

> **„Neues Spiel"-Toast:** Der Klick auf `btn-new-game` dispatcht `NAVIGATE_TO('army-selection')`
> — NICHT `NAVIGATE_TO('start')`. `army-selection` ist placeholder → Reducer Identity →
> Toast „Capability noch nicht verfügbar". Korrekt.

#### E) `src/main.ts` — Click-Handler erweitern (Zeilen 210–223)

**BEFORE (nur `capability-row`):**
```ts
function attachClickHandler(): void {
  if (clickHandlerAttached) return;
  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    const row = target?.closest('[data-testid="capability-row"]');
    if (row) {
      const capabilityId = row.getAttribute('data-capability-id');
      if (capabilityId) {
        dispatch({ type: 'ACTIVATE_CAPABILITY', capability: capabilityId });
      }
    }
  });
  clickHandlerAttached = true;
}
```

**AFTER (erkennt zusätzlich START-SCREEN `[data-testid^="btn-"]`):**
```ts
function attachClickHandler(): void {
  if (clickHandlerAttached) return;
  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;

    // G1: START-SCREEN Buttons
    const btn = target?.closest('[data-testid^="btn-"]');
    if (btn) {
      const testId = btn.getAttribute('data-testid');
      if (testId === 'btn-new-game') {
        // „Neues Spiel" → Navigation zu army-selection (G2-Handoff, blockiert)
        dispatch({ type: 'NAVIGATE_TO', screen: 'army-selection' });
        return;
      }
      if (testId && testId.startsWith('btn-')) {
        // Alle anderen START-SCREEN Buttons → Capability-Aktivierung (placeholder)
        dispatch({ type: 'ACTIVATE_CAPABILITY', capability: testId });
        return;
      }
    }

    // G0-Legacy: Capability-Row
    const row = target?.closest('[data-testid="capability-row"]');
    if (row) {
      const capabilityId = row.getAttribute('data-capability-id');
      if (capabilityId) {
        dispatch({ type: 'ACTIVATE_CAPABILITY', capability: capabilityId });
      }
    }
  });
  clickHandlerAttached = true;
}
```

> **Event-Delegation:** Handler bleibt auf `document` (robust gegen Re-Render).
> `[data-testid^="btn-"]`-Präfix-Matching erkennt alle 6 START-SCREEN Buttons.
> `btn-new-game` hat Spezialbehandlung (NAVIGATE_TO statt ACTIVATE_CAPABILITY).

> **Toast-Verhalten:** `dispatch()` ruft IMMER `handleTransient()` auf (auch bei Identity).
> `ACTIVATE_CAPABILITY` auf beliebigen capability-String → Toast „Coming Soon".
> `NAVIGATE_TO('army-selection')` → Reducer Identity → Toast „Capability noch nicht verfügbar".
> Kein zusätzlicher Toast-Code nötig — das bestehende dispatch/handleTransient-Pattern
> deckt alles ab.

#### F) `src/main.ts` — Keyboard-Handler erweitern (Zeilen 228–243)

**BEFORE (nur `capability-row`):**
```ts
function attachKeyHandler(): void {
  if (keyHandlerAttached) return;
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const target = event.target as HTMLElement | null;
    const row = target?.closest('[data-testid="capability-row"]');
    if (row) {
      const capabilityId = row.getAttribute('data-capability-id');
      if (capabilityId) {
        event.preventDefault();
        dispatch({ type: 'ACTIVATE_CAPABILITY', capability: capabilityId });
      }
    }
  });
  keyHandlerAttached = true;
}
```

**AFTER (erkennt zusätzlich START-SCREEN `[data-testid^="btn-"]`):**
```ts
function attachKeyHandler(): void {
  if (keyHandlerAttached) return;
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const target = event.target as HTMLElement | null;

    // G1: START-SCREEN Buttons (gleiche Dispatch-Logik wie Click-Handler)
    const btn = target?.closest('[data-testid^="btn-"]');
    if (btn) {
      const testId = btn.getAttribute('data-testid');
      event.preventDefault(); // Space: Scrollen verhindern
      if (testId === 'btn-new-game') {
        dispatch({ type: 'NAVIGATE_TO', screen: 'army-selection' });
        return;
      }
      if (testId && testId.startsWith('btn-')) {
        dispatch({ type: 'ACTIVATE_CAPABILITY', capability: testId });
        return;
      }
    }

    // G0-Legacy: Capability-Row
    const row = target?.closest('[data-testid="capability-row"]');
    if (row) {
      const capabilityId = row.getAttribute('data-capability-id');
      if (capabilityId) {
        event.preventDefault();
        dispatch({ type: 'ACTIVATE_CAPABILITY', capability: capabilityId });
      }
    }
  });
  keyHandlerAttached = true;
}
```

> **Keyboard-Parität (A06):** Enter/Space auf fokussierten START-SCREEN Buttons dispatchen
> denselben Action-Typ wie Klick. Dies ist ein Test-/Accessibility-Mechanismus (A06),
> KEINE Golden Action.

#### G) `src/main.ts` — Styling-Erweiterung (injectFoundationStyles)

Es MUSS ein START-SCREEN-CSS-Block zu `injectFoundationStyles()` hinzugefügt werden.
Der `start-screen`-Container und Buttons benötigen CSS-Styling. Optionen:

**Option A (empfohlen):** START-SCREEN-CSS in `injectFoundationStyles()` als zusätzliche
CSS-Regeln anhängen (`.toast-hint`-Block erweitern). ~10 CSS-Zeilen.

**Option B:** Inline-Styles in `renderStartScreen()` (bereits in G1-B umgesetzt über
`style`-Attribute). Dann ist hier KEINE CSS-Erweiterung nötig.

> **Entscheidung:** Da G1-B bereits Inline-Styles auf allen START-SCREEN-Elementen setzt
> (SPEC_BRIEF_G1.md §G1-B DOM-Struktur), ist Option B bereits erfüllt. `injectFoundationStyles()`
> MUSS jedoch um das START-SCREEN-Container-Styling erweitert werden, falls G1-B KEIN
> Container-Styling per `style`-Attribut setzt. Worker prüft IST-Stand von `start-screen.ts`
> und ergänzt CSS NUR wenn nötig.
>
> **Minimal nötig:** Canvas `#parchment-bg` bekommt KEIN separates CSS (wird per
> `canvas.style.cssText` in `ensureParchmentCanvas()` gesetzt). Kein CSS für
> `[data-testid="start-screen"]` wenn G1-B Inline-Styles verwendet.

#### H) `src/__tests__/main.test.ts` — Tests aktualisieren & erweitern

> ⚠️ **BRÜCKENFIX-HANDOFF VON G1-A:** G1-A hat 3 Tests in main.test.ts auf G1-Realität
> aktualisiert (rendert `data-screen="start"`, `data-read-only="false"`, start-Zeile playable).
> Diese Tests testen aktuell das G0-Foundation-Tabellen-Rendering MIT G1-State-Daten.
> G1-C ersetzt das Foundation-Rendering auf dem START-SCREEN komplett durch
> `renderStartScreen()`. Die G1-A-Brückenfix-Tests werden dadurch obsolet und MÜSSEN
> durch START-SCREEN-spezifische Tests ersetzt werden.

**Zu entfernende/anzupassende Tests (G1-A-Brückenfix — jetzt obsolet):**

| Test (main.test.ts) | Aktion |
|---------------------|--------|
| „rendert Container mit data-testid, read-only=false und data-screen=start (G1)" (Z.30–35) | **ERSETZEN:** `data-testid="start-screen"` statt `"foundation-capability-status"` |
| „rendert eine Zeile pro Capability aus CAPABILITY_MANIFEST (>= 12)" (Z.37–42) | **ENTFERNEN:** START-SCREEN hat keine Capability-Tabelle |
| „alle Zeilen ausser start sind placeholder mit aria-disabled=true" (Z.44–54) | **ENTFERNEN:** Keine Tabelle im START-SCREEN |
| „start-Zeile ist playable ohne aria-disabled" (Z.56–61) | **ENTFERNEN:** Keine Tabelle im START-SCREEN |
| „mindestens eine td-Zelle zeigt den Text 'Coming Soon'" (Z.63–66) | **ENTFERNEN:** Keine Tabelle |
| „VIEW_CAPABILITY_STATUS: neue State-Referenz + Screen aktualisiert" (Z.95–101) | **BEIBEHALTEN:** Testet Foundation-Fallback (Legacy-Pfad) |
| „alle interaktiven Elemente haben data-testid" (Z.110–119) | **ANPASSEN:** START-SCREEN-Container + Buttons prüfen |
| Capability-Row Keyboard-Tests (Z.122–165) | **ANPASSEN:** START-SCREEN-Buttons statt Rows |

**Neue Tests (müssen hinzugefügt werden):**

| # | Testname | Assertion |
|---|----------|-----------|
| T1 | App-Start rendert START-SCREEN | `document.querySelector('[data-testid="start-screen"]')` nicht null; `data-screen="start"`; `data-read-only="false"` |
| T2 | START-SCREEN zeigt Titel und Untertitel | `h1` text = "ART DE LA GUERRE"; `.subtitle` text = "ONLINE V2" |
| T3 | 6 Buttons vorhanden | `btn-new-game` aktiv (kein `aria-disabled`); 5× `aria-disabled="true"` |
| T4 | Klick btn-new-game → Toast „Capability noch nicht verfügbar" | Toast sichtbar; Text = „Capability noch nicht verfügbar"; `data-screen="start"` unverändert; State-Identität (`getAppState()` vorher === nachher) |
| T5 | Klick btn-army-builder → Toast „Coming Soon" | Toast sichtbar; Text = „Coming Soon"; `data-screen="start"` unverändert; State-Identität |
| T6 | Enter auf btn-new-game → Toast wie Klick (Keyboard-Parität) | `btn-new-game` per `dispatchEvent(new KeyboardEvent('keydown', {key:'Enter',bubbles:true}))` → Toast; State-Identität |
| T7 | DISMISS_TRANSIENT entfernt Toast | Nach Toast + DISMISS → `[data-testid="transient-message"]` ist null |
| T8 | Canvas #parchment-bg existiert | `document.getElementById('parchment-bg')` nicht null; `tagName === 'CANVAS'` |
| T9 | Kein innerHTML in main.ts | `readFileSync`-Check wie bestehender Test (Zeile 105–108) |
| T10 | data-testid auf allen interaktiven Elementen (I13) | `start-screen`, 6× `btn-*`, `transient-message` — alle vorhanden |

**Zu BEHALTENDE Tests (unverändert aus G0/G1-A):**

| Test | Grund |
|------|-------|
| „ACTIVATE_CAPABILITY auf placeholder: State-Identität + Toast 'Coming Soon'" (Z.70–77) | Testet dispatch/handleTransient — funktioniert auch mit START-SCREEN |
| „NAVIGATE_TO('battle'): State-Identität + Toast" (Z.79–86) | Testet G2-Handoff-Blockade |
| „DISMISS_TRANSIENT entfernt den aktiven Toast" (Z.88–93) | Toast-Management unverändert |
| „VIEW_CAPABILITY_STATUS: neue State-Referenz + Screen aktualisiert" (Z.95–101) | Foundation-Fallback-Pfad |
| „src/main.ts enthält kein innerHTML" (Z.105–108) | Code-Konvention |
| Keyboard-Parität für Capability-Rows (Z.122–165) | G0-Legacy-Pfad — bleibt für Foundation-Fallback |

> **Netto-Änderung main.test.ts:** ~5 Tests entfernt/ersetzt, ~6 Tests neu, ~4 Tests
> beibehalten. Geschätzte Größe nach Änderung: ~185 Zeilen (92.5% des 200-Zeilen-Limits).
> ⚠️ **KEIN Spielraum für aufgeblähte Tests.** Jeder Test kompakt halten (≤8 Zeilen).

#### I) `tests/visual/capability-status.spec.ts` — auf G1-Realität aktualisieren

**Aktueller Zustand (37 Zeilen):** G0-Test erwartet `foundation-capability-status` als
initialen Screen → bricht in G1 (initialer Screen = `start`).

**Änderung:**
- `page.goto('/')` → erwarte `data-screen="start"` (nicht `foundation-capability-status`)
- `data-read-only="false"` (nicht `true`)
- G0-Capability-Row-Assertions durch START-SCREEN-Assertions ersetzen ODER
  Navigation zu `foundation-capability-status` explizit dispatch-en (Legacy-Pfad-Test)

**Empfehlung:** Test auf G1-Realität umstellen — START-SCREEN als initialen Screen
erwarten. Die vollständigen START-SCREEN-Interaktionstests kommen in G1-D
(`tests/visual/start-screen.spec.ts`). Dieser Test prüft NUR den initialen Render.

**Erwartete Größe:** ~45 Zeilen (von 37).

### 4.5 ALLOWLIST (exakte Pfade, die der Worker ändern darf)

```
src/main.ts
src/__tests__/main.test.ts
tests/visual/capability-status.spec.ts
```

**NUR diese drei Dateien.** Keine weiteren Dateien erstellen, löschen oder ändern.
Insbesondere:

| Datei | Status | Grund |
|-------|:---:|-------|
| `src/state/game-state.ts` | ❌ NICHT ÄNDERN | G1-A abgeschlossen |
| `src/state/__tests__/game-state.test.ts` | ❌ NICHT ÄNDERN | 179/200 (90%) — würde Limit sprengen |
| `src/ui/start-screen.ts` | ❌ NICHT ÄNDERN | G1-B abgeschlossen |
| `src/ui/__tests__/start-screen.test.ts` | ❌ NICHT ÄNDERN | G1-B abgeschlossen |
| `src/domain/types.ts` | ❌ NICHT ÄNDERN | Keine Typ-Änderung nötig |
| `src/constants/` | ❌ NICHT ÄNDERN | Keine neuen Konstanten |
| `package.json`, `tsconfig.json`, `index.html` | ❌ NICHT ÄNDERN | Config unverändert |
| `tests/visual/start-screen.spec.ts` | ❌ NICHT ERSTELLEN | Gehört zu G1-D |

---

## 5. VERBINDLICHE CONSTRAINTS

| # | Constraint | Prüfung |
|---|-----------|---------|
| C1 | **Screen-Dispatching.** `renderApp()` prüft `selectCurrentScreen(state)` und ruft `renderStartScreen()` für `'start'`, sonst Legacy-Foundation-Rendering. | code-reviewer + game-designer |
| C2 | **Event-Delegation.** Click/Keyboard-Handler bleiben auf `document`. Neue Handler erkennen `[data-testid^="btn-"]`-Elemente via `closest()`. | code-reviewer |
| C3 | **Platzhalter-Dispatch.** Klick/Enter auf deaktivierte Buttons → KEIN State-Change (Identity im Reducer), Toast via `handleTransient`. | code-reviewer |
| C4 | **„Neues Spiel"-Dispatch.** Klick/Enter auf `btn-new-game` → `dispatch({ type: 'NAVIGATE_TO', screen: 'army-selection' })` → Reducer Identity → Toast „Capability noch nicht verfügbar". | code-reviewer + game-designer |
| C5 | **Canvas-Injektion (I5).** Beim ersten START-SCREEN-Render: `<canvas id="parchment-bg">` mit `#d4c5a9`-Füllung hinter DOM-Inhalt einfügen (`position:fixed`, `z-index:0`). Idempotent (nur EINMAL). | visual-artist |
| C6 | **Kein innerHTML.** Alle DOM-Manipulationen via `createElement`/`appendChild`/`replaceChildren`. Bestehender `innerHTML`-Test muss grün bleiben. | code-reviewer |
| C7 | **Toast-System unverändert.** `showToast()`, `removeActiveToast()`, `handleTransient()` bleiben bestehen. Nur `handleTransient`-NAVIGATE_TO-Case wird um `start`-Ausschluss erweitert. | code-reviewer |
| C8 | **Keyboard-Parität (A06).** `Enter`/`Space` auf fokussierten START-SCREEN-Buttons dispatchen denselben Action-Typ wie Klick. `event.preventDefault()` für Space. | code-reviewer + visual-artist |
| C9 | **G0-Legacy erhalten.** Foundation-Capability-Status-Rendering bleibt als Fallback (für `VIEW_CAPABILITY_STATUS`-Tests und manuelle `NAVIGATE_TO('foundation-capability-status')`). | code-reviewer |
| C10 | **State-Breaking-Change behandelt.** G0-Tests (`capability-status.spec.ts`) auf G1-Realität aktualisiert. `npm test` = 100% grün. | code-reviewer |
| C11 | **Kein game-state.test.ts-Wachstum.** Diese Datei ist bei 179/200 (90%) und NICHT in der ALLOWLIST. | Workspace-Verifikation Check 7 |
| C12 | **main.test.ts ≤ 200 Zeilen.** Bei ~185 erwartet — kein Spielraum für Bloat. | Workspace-Verifikation Check 6 |
| C13 | **data-testid auf allen interaktiven Elementen (I13).** START-SCREEN Buttons: `btn-new-game`, `btn-army-builder`, `btn-load`, `btn-replay`, `btn-ai-match`, `btn-options`. | visual-artist |

---

## 6. CHECKS (vor „done")

| # | Check | Befehl / Methode |
|---|-------|-----------------|
| ☐ 1 | TypeScript 0 Fehler | `npm run typecheck` |
| ☐ 2 | Alle Tests grün (100%) | `npm test` (vitest) |
| ☐ 3 | `main.ts` ≤ 400 Zeilen | `Get-Content src/main.ts \| Measure-Object -Line` |
| ☐ 4 | `main.test.ts` ≤ 200 Zeilen | `Get-Content src/__tests__/main.test.ts \| Measure-Object -Line` |
| ☐ 5 | `game-state.test.ts` unverändert (179 Z) | `git diff src/state/__tests__/game-state.test.ts` → muss LEER sein |
| ☐ 6 | `start-screen.ts` unverändert | `git diff src/ui/start-screen.ts` → muss LEER sein |
| ☐ 7 | Kein `innerHTML` in `src/main.ts` | `Select-String -Path src/main.ts -Pattern 'innerHTML'` → 0 Matches |
| ☐ 8 | Kein `innerHTML` in `start-screen.ts` (Check bleibt grün) | `Select-String -Path src/ui/start-screen.ts -Pattern 'innerHTML'` → 0 Matches |
| ☐ 9 | Screen-Dispatching: START-SCREEN als initialer Render | Test T1 (data-testid="start-screen") |
| ☐ 10 | btn-new-game Klick → Toast „Capability noch nicht verfügbar" | Test T4 |
| ☐ 11 | Platzhalter-Button Klick → Toast „Coming Soon" | Test T5 |
| ☐ 12 | Keyboard Enter → gleicher Dispatch wie Klick | Test T6 |
| ☐ 13 | Canvas `#parchment-bg` existiert | Test T8 |
| ☐ 14 | Foundation-Fallback (VIEW_CAPABILITY_STATUS) funktioniert | Bestehender Test (main.test.ts Z.95–101) |
| ☐ 15 | DISMISS_TRANSIENT entfernt Toast | Test T7 |
| ☐ 16 | `NAVIGATE_TO('start')` löst KEINEN Toast aus (valider Screen) | dispatch NAVIGATE_TO('start') → kein Toast-Element |
| ☐ 17 | git status NUR in ALLOWLIST (3 Dateien) | `git status --short` → nur `src/main.ts`, `src/__tests__/main.test.ts`, `tests/visual/capability-status.spec.ts` |

---

## 7. DATEI-GRÖSSEN-LIMITS

| Datei | Kategorie | Max | IST | Erwartet nach G1-C | Auslastung | Status |
|-------|-----------|:---:|:---:|:---:|:---:|:---:|
| `src/main.ts` | App-Verdrahtung | 400 | 260 | ~250 | 62.5% | ✅ |
| `src/__tests__/main.test.ts` | Test | 200 | 166 | ~185 | 92.5% | ⚠️ Eng |
| `tests/visual/capability-status.spec.ts` | Playwright | N/A | 37 | ~45 | N/A | ✅ |

**⚠️ KRITISCHE GRENZEN (Workspace-Verifikation Check 6):**

| Datei | Limit | Erwartet | Puffer |
|-------|:---:|:---:|:---:|
| `src/__tests__/main.test.ts` | **200** | ~185 | **15 Zeilen** |
| `src/state/__tests__/game-state.test.ts` | **200** | 179 (UNVERÄNDERT) | 21 Zeilen (darf NICHT wachsen) |

> **game-state.test.ts-Sperre:** Diese Datei darf unter KEINEN Umständen wachsen.
> 179/200 = 89.5%. Schon ein einziger zusätzlicher Test würde das Limit reißen.
> Der Git-Diff-Check (§6 Check 5) blockt jede Änderung.

---

## 8. REVIEWER

| Reviewer | Aktiv? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ IMMER | tsc, Tests, Constraints C1–C13, Datei-Größen, Imports, kein innerHTML, Immutability, Identity-Checks, game-state.test.ts-Unverändertheit |
| **@rules-reviewer** | ❌ NEIN | Keine neuen `@rule factId`-Referenzen in main.ts-Änderungen (bestehende @rules auf `CAPABILITY_MANIFEST`, `reduceAppState` bleiben in game-state.ts — unverändert) |
| **@game-designer** | ✅ JA | UI-Code: Screen-Dispatching (capability-states.md §2–§3), Capability-Gating (ADR-005 §§21–29), Toast-Verhalten (INTERACTION_BRIEF_G1.md §TRANSIENT-EVENTS), Button-Dispatch (screen-flows.md §1) |
| **@visual-artist** | ✅ JA | DOM/CSS-Code: Canvas-Injektion (#d4c5a9, z-index, fixed), START-SCREEN-Styling (Farb-Tokens), data-* Attribute (I13), aria-disabled-Logik, kein innerHTML |

**Review-Reihenfolge:** @code-reviewer zuerst (tsc, Tests, Constraints) → @game-designer + @visual-artist parallel (unterschiedliche Domänen).

---

## 9. ABHÄNGIGKEITEN

- **Vorgänger:** G1-A (State-Schicht) UND G1-B (start-screen.ts) MÜSSEN completed sein.
  - G1-A: `createInitialState().ui.currentScreen === 'start'`, `readOnly === false`,
    `NAVIGATE_TO('start')` erlaubt, `NAVIGATE_TO('army-selection')` → Identity.
  - G1-B: `renderStartScreen(container, state)` exportiert aus `./ui/start-screen`;
    START-SCREEN-DOM-Elemente mit korrekten `data-testid`-Attributen vorhanden.
- **Nachfolger:** G1-D (Playwright-E2E-Tests) benötigt vollständigen START-SCREEN
  inklusive Event-Handler (G1-C muss VOR G1-D completed sein).
- **NICHT parallel ausführbar:** G1-C hängt von G1-B ab (import `renderStartScreen`).

---

## 10. G1 SCOPE-GRENZEN (vom User bestätigt)

| Scope | Status |
|-------|:---:|
| A01–A05 (START-SCREEN-Interaktionen) | ✅ In G1-C |
| A06 (Keyboard-Parität) | ✅ Test-only — in G1-C verdrahtet, Playwright-Test in G1-D |
| A07–A11 (Army-Selection, Roster, Mode-Select) | ❌ G2-Handoff — KEIN Code in G1-C |
| game-state.test.ts (179/200) | ❌ NICHT ANFASSEN — kein Wachstum |
| main.test.ts (166→~185/200) | ⚠️ Maximal 19 neue Zeilen |
| Foundation-Fallback (G0-Legacy) | ✅ Erhalten für Tests + manuelle Navigation |

---

## 11. SENIOR-VALIDIERUNG

```
☐ Features: 2 — ≤2 (Routine in Domain) ✅
☐ Output: ~+42 Z netto (main.ts + main.test.ts + spec) — ≤200 ✅
☐ Per-File-Limits: main.ts ~250 ≤ 400 ✅, main.test.ts ~185 ≤ 200 ✅, spec ~45 ✅
☐ Reviewer-Domänen: 2 (game-designer + visual-artist) — fachlich benachbart, akzeptabel ✅
☐ SPEC_BRIEF-Referenz: SPEC_BRIEF_G1.md §G1-C ✅
☐ Test-Szenarien: 10 Tests definiert (T1–T10) + 4 beibehalten ✅
☐ @profile: UI_PRODUCT (aus erlaubter Menge) ✅
☐ Trace-Scope: ZERO GAME_VISION-§2 (konsistent mit SPEC_TRACE-Profilmatrix UI_PRODUCT) ✅
☐ Kein FOUNDATION-Gate → FOUNDATION-Gameplay-Check N/A ✅
☐ Engine/State/UI atomar: 1 App-Verdrahtungs-Datei = 1 Task Card ✅
☐ Baseline komplett: ERWARTETE DATEIEN / EXPORTE / NEBENPRODUKTE / ÄNDERUNGEN / ALLOWLIST ✅
☐ A06-Test-only-Status: Keyboard-Handling ist Mechanismus, keine Golden Action ✅
☐ A07–A11 G2-Handoff: Keine Army-Selection/Mode-Selection/Roster-Logik ✅
☐ G1 START-SCREEN-only Scope: NUR Screen-Dispatching + Button-Handler + Canvas ✅
☐ game-state.test.ts-Sperre: NICHT in ALLOWLIST, Git-Diff-Check blockt Änderungen ✅
☐ main.test.ts-Engpass: 166→~185, nur 15 Zeilen Puffer, Worker gewarnt ✅
☐ handleTransient-NAVIGATE_TO-Fix: `start` vom Toast ausgeschlossen ✅
☐ Canvas-I5: Idempotente Injektion, fixed+full-viewport+z-index:0 ✅
```

**KEINE SPLITTUNG — Task ist innerhalb aller Limits.**
2 Features (Screen-Dispatching + Button-Handler), 1 Source-Datei (Constraint #11),
~42 Zeilen Netto-Output, alle Per-File-Limits eingehalten.
Hauptrisiko: main.test.ts bei 92.5% — Worker muss kompakt testen.
