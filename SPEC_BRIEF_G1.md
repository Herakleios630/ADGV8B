# SPEC_BRIEF — G1: UI_PRODUCT (START-SCREEN)

@gate: G1 | @version: 3 | @profile: UI_PRODUCT
@generated: 2026-08-02

> Kurz-Spec pro Subtask. Vom @planner erstellt. @worker liest NUR die für den Subtask relevante Sektion.
> Jede Sektion enthält: Ziel, betroffene Dateien, Spec-Referenzen, Facts, Test-Szenarien, verbindliche Constraints.

---

## §G1-A: State-Schicht — START-SCREEN freischalten

### Ziel
`createInitialState()` liefert `currentScreen: 'start'` mit `readOnly: false`. Der `NAVIGATE_TO`-Reducer erlaubt `'start'` (playable) und blockiert `'army-selection'`/`'setup'`/etc. (Identity, G2-Handoff). `CAPABILITY_MANIFEST.capabilities['start']` wird `'playable'`.

### Dateien
- `src/state/game-state.ts` (AENDERN, 116 Z → ~155 Z)
- `src/state/__tests__/game-state.test.ts` (AENDERN, 157 Z → ~185 Z)

### Specs
| Spec | § | Relevanz |
|------|---|----------|
| capability-states.md | §2 | `playable` = volle Interaktion, `readOnly: false` |
| ADR-005 | §§21–29 | `placeholder` → `playable`; kein Phasen-Bypass; Capability-Manifest ist Quelle |
| DATA_BRIEF_G1.md | §4 Implikation #7 | `'start': 'playable'` im Manifest |
| DATA_BRIEF_G1.md | §5 Pitfall #3 | State-Breaking-Change: G0 `foundation-capability-status` → G1 `start` |
| 05-lessons/state-architecture.md | §constraint #1 | Action-Map, kein Switch; Self-Registration erlaubt |
| 05-lessons/dependency-management.md | §constraint #3 | Kein UI-Import in State |

### Facts
- `product.feature-gates.structure` (F01) — @rule auf CAPABILITY_MANIFEST
- `operational.data-flow.core-sequence` (F05) — @rule auf reduceAppState
- `operational.data-flow.immutable-state` (F06) — @rule: Identity-Cases geben `state` zurück, Mutationen via Spread
- `operational.phase-contracts.contract-definition` (F07) — @rule: Capability-Gating

### Verbindliche Constraints
1. **Kein UI-Import.** `game-state.ts` importiert NICHTS aus `src/ui/`.
2. **Immutability.** Reducer gibt bei Identity `state` (gleiche Referenz) zurück; bei Mutation neues Objekt via Spread.
3. **Selector-Reinheit.** Selectors sind pure functions: `(state: AppState, ...) => value`.
4. **Kein Switch-Wachstum.** Neuer Code wird im bestehenden `switch (action.type)` ergänzt — G0 hat nur 4 Cases, G1 fügt Logik hinzu (kein Monster-Reducer, 116→155 Z bleibt weit unter 300).
5. **Manifest unverändert ausser `start`.** 12 andere Capabilities bleiben `'placeholder'`.

### Konkrete Änderungen

**A) CAPABILITY_MANIFEST:**
```ts
// Zeile 14: 'start': 'placeholder' → 'start': 'playable'
'start': 'playable',
```

**B) createInitialState():**
```ts
// Zeile 46: currentScreen: 'foundation-capability-status' → 'start'
currentScreen: 'start',
// Zeile 47: readOnly: true → false
readOnly: false,
```

**C) NAVIGATE_TO Reducer (Zeile 80–88):**
```ts
case 'NAVIGATE_TO':
  if (action.screen === 'start') {
    return {
      ...state,
      ui: { ...state.ui, currentScreen: 'start', readOnly: false },
    };
  }
  if (action.screen === 'foundation-capability-status') {
    return {
      ...state,
      ui: { ...state.ui, currentScreen: 'foundation-capability-status', readOnly: true },
    };
  }
  // 'army-selection', 'setup', 'battle', 'victory' → Identity (G2-Handoff)
  return state;
```

**D) selectIsReadOnly() (Zeile 109–111):**
Dynamisch machen: `false` wenn `start` playable, sonst aus Manifest logik. ODER: einfach `state.ui.readOnly` zurückgeben (wie bisher) — Reducer setzt den korrekten Wert.

### Test-Szenarien
1. `createInitialState().ui.currentScreen === 'start'`
2. `createInitialState().ui.readOnly === false`
3. `NAVIGATE_TO('start')` → neue State-Referenz, `currentScreen === 'start'`
4. `NAVIGATE_TO('army-selection')` → Identity (gleiche Referenz)
5. `NAVIGATE_TO('foundation-capability-status')` → `currentScreen === 'foundation-capability-status'`, `readOnly === true`
6. `CAPABILITY_MANIFEST.capabilities['start'] === 'playable'`
7. `selectCapabilityState(state, 'start') === 'playable'`
8. Andere 12 Capabilities bleiben `'placeholder'`
9. `selectIsReadOnly` nach `NAVIGATE_TO('start')` = `false`
10. Bestehende Tests aktualisieren (keine Regression)

---

## §G1-B: UI-Komponente — start-screen.ts + Canvas-Hintergrund

### Ziel
Erstelle `renderStartScreen(container, state)` die den START-SCREEN-DOM baut (Titel, Untertitel, 6 Buttons). Erstelle `createParchmentCanvas()` die ein Canvas-Element mit `#d4c5a9`-Hintergrund für I5 liefert. KEIN `innerHTML`. Alle Elemente per `document.createElement`.

### Dateien
- `src/ui/start-screen.ts` (NEU, ~150 Z)
- `src/ui/__tests__/start-screen.test.ts` (NEU, ~120 Z)

### Specs
| Spec | § | Relevanz |
|------|---|----------|
| screen-flows.md | §1–§2 | 6 Buttons: New Game, Army Builder, Load, Replay, AI Match, Options (verbindlich) |
| visual-direction.md | §1 | Panels `#1a1a2e`, Text `#e0d5c0`, Grid `#c4b599`, Parchment `#d4c5a9` |
| visual-direction.md | §8 | Font: `Georgia, "Times New Roman", serif` |
| visual-semantics.md | §1 | Token `inactive` = gray; Placeholder-Buttons grau |
| visual-semantics.md | §2 | Placeholder = gray text "Coming Soon" |
| product-vision.md | §4 | Core Principles: Parchment+Ink, Dark panels |
| capability-states.md | §2 | `placeholder` = „Coming Soon", keine Interaktion |
| INTERACTION_BRIEF_G1.md | §START-SCREEN | UI-FLOW #2–#3 (Titel/Untertitel), #5 (5 deaktivierte Optionen) |
| INTERACTION_BRIEF_G1.md | §DOM-ATTRIBUTE | `data-testid`, `data-screen`, `aria-disabled`, `data-read-only` |
| INTERACTION_BRIEF_G1.md | §I4/I5/I12 | Parchment-Canvas #d4c5a9 als Hintergrund |
| GAME_VISION.md | §4 START-SCREEN | Titel "ART DE LA GUERRE", Untertitel "ONLINE V2" |
| 05-lessons/ui-performance.md | §constraint #1 | KEIN `innerHTML`; DOM via `createElement` |
| 05-lessons/ui-performance.md | §constraint #2 | Max 4 Parameter (Options-Objekt wenn nötig) |
| accessibility.md | §1.3 | Buttons sind fokussierbar; `role="button"`, `tabindex="0"` |

### Facts
Keine @rule-Referenzen im UI-Code. Kein Rules-Reviewer.

### Verbindliche Constraints
1. **KEIN `innerHTML`.** Alle Elemente via `document.createElement`, `appendChild`, `textContent`.
2. **Alle interaktiven Elemente haben `data-testid`:** `start-screen`, `btn-new-game`, `btn-army-builder`, `btn-load`, `btn-replay`, `btn-ai-match`, `btn-options`.
3. **Semantische Attribute:** `data-screen="start"`, `data-read-only="false"`, `aria-disabled="true"` auf deaktivierten Buttons.
4. **6 Buttons (screen-flows.md §2 ist verbindlich):** New Game, Army Builder, Load, Replay, AI Match, Options. Nicht GAME_VISION's 3.
5. **Button-Reihenfolge:** screen-flows.md §2: New Game, Army Builder, Load, Replay, AI Match, Options.
6. **Design-Tokens exakt:** Panels `#1a1a2e`, Text `#e0d5c0`, Border `#c4b599` (1px solid), Parchment `#d4c5a9`.
7. **Canvas-Hintergrund (I5):** `createParchmentCanvas()` füllt Canvas mit `#d4c5a9`; Canvas wird von `main.ts` hinter dem DOM platziert.
8. **Responsive Ansatz:** Kein `innerHTML`; CSS via `<style>`-Tag oder `style`-Attribut; keine externen Stylesheets.

### DOM-Struktur (exakt)
```
div[data-testid="start-screen"][data-screen="start"][data-read-only="false"]
  style: background-color: #1a1a2e; color: #e0d5c0; font-family: Georgia, "Times New Roman", serif;
         padding: 32px; max-width: 480px; margin: 60px auto; border: 1px solid #c4b599; border-radius: 6px;
  ├── h1: textContent = "ART DE LA GUERRE"
  │     style: color: #e0d5c0; font-size: 2rem; text-align: center; margin: 0 0 8px;
  ├── div.subtitle: textContent = "ONLINE V2"
  │     style: color: #c4b599; font-size: 1rem; text-align: center; margin: 0 0 32px;
  ├── button[data-testid="btn-new-game"]: textContent = "Neues Spiel"
  │     style: display: block; width: 100%; padding: 12px; margin: 8px 0;
  │            background: #2a2a4e; color: #e0d5c0; border: 1px solid #c4b599;
  │            font-family: inherit; font-size: 1rem; cursor: pointer;
  │     KEIN aria-disabled (aktiv)
  ├── button[data-testid="btn-army-builder"][aria-disabled="true"]: textContent = "Army Builder"
  │     style: ... wie oben + opacity: 0.5; cursor: not-allowed;
  ├── button[data-testid="btn-load"][aria-disabled="true"]: textContent = "Szenario laden"
  ├── button[data-testid="btn-replay"][aria-disabled="true"]: textContent = "Replay"
  ├── button[data-testid="btn-ai-match"][aria-disabled="true"]: textContent = "AI Match"
  └── button[data-testid="btn-options"][aria-disabled="true"]: textContent = "Optionen"
```

### Test-Szenarien (jsdom)
1. `renderStartScreen(container, state)` → `container.querySelector('[data-testid="start-screen"]')` nicht null
2. `data-screen` Attribut = `"start"`, `data-read-only` = `"false"`
3. `h1` Text = `"ART DE LA GUERRE"`
4. `.subtitle` Text = `"ONLINE V2"`
5. `btn-new-game` existiert, hat KEIN `aria-disabled`
6. `btn-army-builder` hat `aria-disabled="true"`
7. Alle 5 deaktivierten Buttons haben `aria-disabled="true"`
8. Insgesamt exakt 6 `button`-Elemente
9. `createParchmentCanvas()` → gibt `HTMLCanvasElement` zurück, `width > 0`, `height > 0`
10. Kein `innerHTML` im Source-Code von `start-screen.ts` (via `readFileSync`-Check)

---

## §G1-C: App-Verdrahtung — main.ts integriert START-SCREEN

### Ziel
`main.ts` dispatcht das Rendering: wenn `currentScreen === 'start'` → `renderStartScreen()`, sonst Legacy-Foundation-Rendering. Click-/Keyboard-Handler erkennen START-SCREEN-Buttons und dispatchen korrekt (Toast + State Identity für Platzhalter). Canvas-Hintergrund wird beim ersten Render injiziert.

### Dateien
- `src/main.ts` (AENDERN, 260 Z → ~240 Z)
- `src/__tests__/main.test.ts` (AENDERN, 148 Z → ~185 Z)
- `tests/visual/capability-status.spec.ts` (AENDERN, 46 Z → Assertions auf G1 umstellen)

### Specs
| Spec | § | Relevanz |
|------|---|----------|
| capability-states.md | §2 | `placeholder` = keine State-Mutation |
| capability-states.md | §3 Regel 1 | Kein placeholder mutiert Canonical State |
| ADR-005 | §§21–29 | UI liest nur Manifest; Navigation zu placeholder → Identity |
| INTERACTION_BRIEF_G1.md | §UI-FLOW #1, #4, #6 | Initialer Screen = `start`; "Neues Spiel" → Toast; Platzhalter → Toast |
| INTERACTION_BRIEF_G1.md | §HEADLESS-INTENTS #1–#4 | `createInitialState()` = `start`; NAVIGATE_TO `start` erlaubt; `army-selection` = Identity |
| INTERACTION_BRIEF_G1.md | §TRANSIENT-EVENTS | Toast "Coming Soon" (3s auto-dismiss); Toast "Capability noch nicht verfügbar" |
| INTERACTION_BRIEF_G1.md | §I4/I5/I12 | Canvas-Injektion; I12 Engine-UI-Verdrahtung |
| DATA_BRIEF_G1.md | §5 Pitfall #3 | State-Breaking-Change: G0-Tests brechen |
| DATA_BRIEF_G1.md | §3 Gap #7 | Canvas-Hintergrund für I5 |
| visual-direction.md | §1 | Parchment `#d4c5a9` |
| 05-lessons/ui-performance.md | §constraint #2 | Max 4 Parameter |
| 05-lessons/dependency-management.md | §constraint #3 | Kein Engine-Import in UI; State-Import erlaubt |

### Facts
Keine neuen @rule-Referenzen in main.ts-Änderungen (bestehende @rules bleiben).

### Verbindliche Constraints
1. **Screen-Dispatching:** `renderApp()` prüft `selectCurrentScreen(state)` und ruft die entsprechende Render-Funktion auf.
2. **Event-Delegation:** Click/Keyboard-Handler bleiben auf `document` (robust gegen Re-Render). Neue Handler erkennen `[data-testid="btn-*"]`-Elemente.
3. **Platzhalter-Dispatch:** Klick/Enter auf deaktivierte Buttons → KEIN State-Change (Identity im Reducer), Toast via `handleTransient`.
4. **"Neues Spiel"-Dispatch:** Klick/Enter auf `btn-new-game` → `dispatch({ type: 'NAVIGATE_TO', screen: 'army-selection' })` → Reducer: Identity → `handleTransient`: Toast "Capability noch nicht verfügbar".
5. **Canvas-Injektion:** Beim ersten `renderApp()`-Aufruf (wenn `state.ui.currentScreen === 'start'`): `<canvas>`-Element mit Parchment-Füllung hinter `#app`-Inhalt einfügen. Canvas nur EINMAL erstellen (nicht bei jedem Render).
6. **Kein innerHTML.** Alle DOM-Manipulationen via `createElement`/`appendChild`/`replaceChildren`.
7. **Toast-System unverändert.** `showToast()`, `removeActiveToast()`, `handleTransient()` bleiben bestehen.
8. **Keyboard-Parität.** `Enter`/`Space` auf fokussierten Buttons dispatchen denselben Action-Typ wie Klick.

### Konkrete Änderungen in main.ts

**A) Import:**
```ts
import { renderStartScreen } from './ui/start-screen';
```

**B) Canvas-Injektion (neue Funktion `ensureParchmentCanvas`):**
```ts
let parchmentCanvas: HTMLCanvasElement | null = null;

function ensureParchmentCanvas(): HTMLCanvasElement {
  if (!parchmentCanvas) {
    parchmentCanvas = document.createElement('canvas');
    parchmentCanvas.id = 'parchment-bg';
    parchmentCanvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;z-index:0;';
    const ctx = parchmentCanvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#d4c5a9';
      ctx.fillRect(0, 0, parchmentCanvas.width, parchmentCanvas.height);
    }
    document.body.insertBefore(parchmentCanvas, document.body.firstChild);
  }
  return parchmentCanvas;
}
```

**C) renderApp() Screen-Dispatching (Zeile 117–169 umbauen):**
```ts
export function renderApp(state: AppState): void {
  const app = document.getElementById('app');
  if (!app) return;
  injectFoundationStyles(); // Toast-Styling bleibt
  app.replaceChildren();

  const currentScreen = selectCurrentScreen(state);
  if (currentScreen === 'start') {
    ensureParchmentCanvas();
    renderStartScreen(app, state);
    return;
  }
  // Legacy: Foundation-Capability-Status (G0-Fallback)
  // ... bestehender Code ...
}
```

**D) Click-Handler erweitern (Zeile 210–223):**
```ts
function attachClickHandler(): void {
  if (clickHandlerAttached) return;
  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;

    // START-SCREEN Buttons
    const button = target?.closest('[data-testid^="btn-"]');
    if (button) {
      const testId = button.getAttribute('data-testid');
      if (testId === 'btn-new-game') {
        dispatch({ type: 'NAVIGATE_TO', screen: 'army-selection' });
        return;
      }
      if (testId && testId.startsWith('btn-')) {
        dispatch({ type: 'ACTIVATE_CAPABILITY', capability: testId });
        return;
      }
    }

    // Legacy: Capability-Row (G0)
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

**E) Keyboard-Handler erweitern (Zeile 228–242):**
Analog zu Click-Handler: Enter/Space auf `[data-testid^="btn-"]` dispatchen denselben Action-Typ.

**F) handleTransient (Zeile 172–189):**
Bleibt unverändert — `NAVIGATE_TO` auf nicht-`start`/nicht-`foundation-capability-status` erzeugt bereits Toast "Capability noch nicht verfügbar". `ACTIVATE_CAPABILITY` auf placeholder erzeugt bereits Toast "Coming Soon".

### Test-Szenarien

**Unit-Tests (main.test.ts):**
1. App-Start → `data-screen="start"`, `data-read-only="false"`
2. `h1` = "ART DE LA GUERRE", `.subtitle` = "ONLINE V2"
3. Klick `btn-new-game` → Toast "Capability noch nicht verfügbar", `data-screen="start"` unverändert, State-Identität
4. Klick `btn-army-builder` → Toast "Coming Soon", `data-screen="start"` unverändert, State-Identität
5. `Enter` auf fokussiertem `btn-new-game` → Toast wie Klick (Keyboard-Parität)
6. `DISMISS_TRANSIENT` entfernt Toast
7. Canvas-Element `#parchment-bg` existiert im DOM
8. Kein `innerHTML` in `src/main.ts`
9. `data-testid` auf allen interaktiven Elementen (I13)

**Playwright-Test-Update (capability-status.spec.ts):**
- G0-Test erwartet `foundation-capability-status` als initialen Screen → bricht in G1
- Update: Start-URL → Screen ist `start` mit `data-read-only="false"`
- Oder: `page.goto('/')` → `data-screen="start"` (G1-Realität)
- G0-Capability-Row-Tests werden durch START-SCREEN-Tests in G1-D ersetzt

---

## §G1-D: Playwright-E2E-Interaktionstests (I10/I11)

### Ziel
4 Playwright-Interaktionstests (click+expect / keyboard+expect) die den vollständigen START-SCREEN-Flow im echten Browser verifizieren. Keine reinen Existenz-Checks (I10). Alle Tests müssen `click()`/`press()` + `expect()` enthalten.

### Dateien
- `tests/visual/start-screen.spec.ts` (NEU, ~70 Z)

### Specs
| Spec | § | Relevanz |
|------|---|----------|
| INTERACTION_BRIEF_G1.md | §START-SCREEN UI-FLOW #1–#4 | Test-Skripte: START-SCREEN sichtbar, "Neues Spiel" klicken → Toast |
| INTERACTION_BRIEF_G1.md | §START-SCREEN UI-FLOW #5–#7 | Platzhalter-Klick → "Coming Soon"; Keyboard-Enter |
| INTERACTION_BRIEF_G1.md | §Erforderliche Interaktions-Tests #1–#4 | Exakte 4 Tests |
| INTERACTION_BRIEF_G1.md | §DOM-ATTRIBUTE | `data-screen`, `data-testid`, `aria-disabled` |
| GAME_VISION.md | §4 START-SCREEN | Titel/Untertitel-Inhalte |
| accessibility.md | §1.3 | Keyboard-Navigation |
| AGENTS.md | I10, I11, I13 | Interaktionstests (click+expect), 100% grün, data-testid |

### Facts
Keine.

### Verbindliche Constraints
1. **I10: Interaktionstests.** Jeder Test enthält `page.click()` oder `page.keyboard.press()` + `expect()`. KEINE reinen `toBeVisible`-Tests.
2. **I11: 100% grün.** Alle 4 Tests müssen passen.
3. **I13: data-testid.** Alle Selektoren verwenden `data-testid` (nicht Klassen, nicht Tag-Namen, nicht Text).
4. **Playwright-Test-Struktur:** `test('...', async ({ page }) => { ... })`; `page.goto('/')` am Start.

### Test-Details

**Test 1: START-SCREEN sichtbar mit Titel und Untertitel**
```ts
test('G1: START-SCREEN — Titel und Untertitel sichtbar', async ({ page }) => {
  await page.goto('/');
  const screen = page.locator('[data-testid="start-screen"]');
  await expect(screen).toBeVisible();
  await expect(screen).toHaveAttribute('data-screen', 'start');
  await expect(screen).toHaveAttribute('data-read-only', 'false');
  await expect(screen.locator('h1')).toHaveText('ART DE LA GUERRE');
  await expect(screen.locator('.subtitle')).toHaveText('ONLINE V2');
});
```

**Test 2: "Neues Spiel" klicken → Capability-Blockade (INTERAKTION)**
```ts
test('G1: "Neues Spiel" klicken → Toast "Capability noch nicht verfügbar"', async ({ page }) => {
  await page.goto('/');
  await page.click('[data-testid="btn-new-game"]');
  const toast = page.locator('[data-testid="transient-message"]');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('Capability noch nicht verfügbar');
  // Screen bleibt start (G2-Handoff blockiert)
  await expect(page.locator('[data-testid="start-screen"]')).toHaveAttribute('data-screen', 'start');
});
```

**Test 3: Platzhalter-Button klicken → "Coming Soon" (INTERAKTION)**
```ts
test('G1: Platzhalter-Button klicken → Toast "Coming Soon"', async ({ page }) => {
  await page.goto('/');
  await page.click('[data-testid="btn-army-builder"]');
  const toast = page.locator('[data-testid="transient-message"]');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('Coming Soon');
  // Screen bleibt start
  await expect(page.locator('[data-testid="start-screen"]')).toHaveAttribute('data-screen', 'start');
});
```

**Test 4: Keyboard-Enter auf "Neues Spiel" → Ident-Dispatch (INTERAKTION)**
```ts
test('G1: Keyboard-Enter auf "Neues Spiel" → wie Klick', async ({ page }) => {
  await page.goto('/');
  await page.focus('[data-testid="btn-new-game"]');
  await page.keyboard.press('Enter');
  const toast = page.locator('[data-testid="transient-message"]');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('Capability noch nicht verfügbar');
  // Screen bleibt start
  await expect(page.locator('[data-testid="start-screen"]')).toHaveAttribute('data-screen', 'start');
});
```

### I4/I5-Ergänzung
- Test 1 prüft NICHT direkt den Canvas (I4: Canvas rendert Phasenelemente — START ist DOM-basiert, Canvas = Hintergrund).
- Canvas-Existenz kann optional via `page.locator('#parchment-bg')` getestet werden, ist aber für G1 kein harter Playwright-Fail (I5 ist visuell — Parchment-Hintergrund erscheint, aber Playwright testet DOM, nicht Canvas-Pixel).

---

## VISUAL-CHECKLISTE (für [3.5] Pre-User-Gate)

```
☐ npm run typecheck = 0 Fehler (I2)
☐ npm test = 100% grün (I3)
☐ npm run test:visual = 4/4 Playwright-Tests grün (I11)
☐ Dev-Server läuft auf localhost:5175
☐ START-SCREEN zeigt Titel "ART DE LA GUERRE" + Untertitel "ONLINE V2" (A02)
☐ 6 Buttons sichtbar: "Neues Spiel" aktiv, 5 deaktiviert (A04)
☐ "Neues Spiel" klicken → Toast "Capability noch nicht verfügbar" (A03)
☐ Platzhalter-Button klicken → Toast "Coming Soon" (A05)
☐ Parchment-Canvas-Hintergrund sichtbar (#d4c5a9) (I5)
☐ Keyboard: Tab zu "Neues Spiel", Enter → Toast wie Klick (A06)
☐ data-testid auf allen interaktiven Elementen (I13)
☐ Kein innerHTML in src/ui/ und src/main.ts (05-lessons)
```
