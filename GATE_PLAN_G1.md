# GATE_PLAN — G1: UI_PRODUCT (START-SCREEN)

@gate: G1 | @version: 3 | @profile: UI_PRODUCT
@trace-scope: ZERO GAME_VISION-§2-Gameplay-Zeilen — G1 = START-SCREEN UI only.
  Army Selection (Schritt 1) → G2; Setup-Schritte 2–10 → G2/G2+.
  @source: SPEC_TRACE_G1.md @step-count: 0; INTERACTION_BRIEF_G1.md §Scope (adjudiziert);
  AGENTS.md §SPEC_TRACE-Profilmatrix UI_PRODUCT

## POST-GATE PLAYABLE STATE

Nach G1 öffnet die App **automatisch den START-SCREEN** (kein G0-Foundation-Status mehr).
Der Spieler kann:
- Titel "ART DE LA GUERRE" + Untertitel "ONLINE V2" sehen (A02)
- "Neues Spiel" klicken → Toast "Capability noch nicht verfügbar" (A03 — G2-Handoff blockiert)
- 5 deaktivierte Platzhalter-Optionen sehen (A04)
- Einen deaktivierten Button klicken → Toast "Coming Soon" (A05)

**Canvas:** Parchment-Hintergrund (#d4c5a9) hinter dem START-SCREEN-DOM (I4/I5).

## BEWUSSTER VERZICHT / PASS_2 / HANDOFFS

| Was | Warum | Status |
|-----|-------|:---:|
| ARMY-SELECTION / MODE-SELECT (A07–A11) | Adjudizierter G2-Handoff; Roster-Daten, P1/P2-Wahl, „Start Setup" sind G2 | G2 |
| GAME_VISION-§2 Setup-Schritte 1–10 | Kein Gameplay in G1; Schritt 1 → G2, Schritte 2–10 → G2/G2+ | G2/G2+ |
| Keyboard-Parität (A06) | Accessibility-/Test-Coverage, KEINE Golden Action; als Interaktionstest in Playwright abgedeckt (I10) | Test |
| Foundation-Capability-Status-Screen | Wird durch START-SCREEN ersetzt (State-Breaking-Change); G0-Tests werden aktualisiert | — |
| Army Builder-Facts (20) | Bewusster Ausschluss — Builder = eigener Screen ausserhalb New-Game-Flow | G2+ |

**Keine PASS_2-Liste im adjudizierten G1-Scope.** A07–A11 sind G2-Handoff, keine PASS_2.
@source: GOLDEN_ACTIONS_G1.md @classes; SPEC_TRACE_G1.md §EXPLIZITER G2-HANDOFF

---

## RELEVANTE SPECS

| Spec | § | Inhalt |
|------|---|--------|
| screen-flows.md | §1–§2 | App Flow: START→[New Game]→SETUP; 6 Buttons verbindlich |
| visual-direction.md | §1, §8 | Farbpalette: Panels #1a1a2e, Text #e0d5c0, Grid #c4b599, Parchment #d4c5a9; Font Georgia/serif |
| visual-semantics.md | §1–§2 | Token-Farben (inactive=gray), Placeholder=gray text "Coming Soon" |
| capability-states.md | §1–§3 | Feature-Gate Matrix, placeholder Definition, Regel 1 (kein Canonical-State-Mutation) |
| product-vision.md | §1–§4 | Generalstabs-Tisch, Core Principles (Parchment+Ink, Dark panels) |
| accessibility.md | §1.3 | Keyboard-Navigation (volle Keyboard-Parität, Enter/Space = Klick) |
| ux-ia.md | — | Information Architecture (referenziert durch screen-flows; START = Main Menu-Einstieg) |
| ADR-005 | §§21–29 | Progressive UI Shell: placeholder→playable; kein Phasen-Bypass; UI liest Manifest |
| DATA_BRIEF_G1.md | §3–§5 | Gaps #6 (Navigation blockiert), #7 (I5-Canvas); Pitfalls #3 (State-Breaking-Change), #6 (6 Buttons) |
| 05-lessons/state-architecture.md | §constraint | Action-Map statt Switch; kein Monster-Reducer; Selectors statt State-Destructuring |
| 05-lessons/ui-performance.md | §constraint | Kein innerHTML; 4-Layer-Canvas-Modell; Max-4-Parameter; 60fps-Budget |
| 05-lessons/dependency-management.md | §constraint | Keine zirkulären Imports; Max-8-Importers; Kein UI-Import in State/Engine |

## BENOeTIGTE FACTS

| factId | Verwendung |
|--------|-----------|
| `product.feature-gates.structure` (F01) | Capability-Manifest-Struktur |
| `product.feature-gates.g1-foundation` (F03) | G0-Inhalte (Naming-Artefakt: factId-Name "g1" = V4, V8: Foundation=G0) |
| `operational.data-flow.core-sequence` (F05) | Intent→Reducer→State→UI |
| `operational.data-flow.immutable-state` (F06) | State-Immutability |
| `operational.phase-contracts.contract-definition` (F07) | Capability-Gating, kein Phasen-Bypass |

> **Hinweis:** START-SCREEN benötigt KEINE Roster-/Army-Daten-Facts. Die 30 Facts aus FACT_AUDIT_G1.md §5 sind verfügbar, aber nur F01/F03/F05/F06/F07 werden für G1-Code mit @rule referenziert. Army-Builder-Facts (20) sind bewusst ausgeschlossen.

---

## IST-CODE-ABGLEICH

| Datei | Zeilen | Limit | Status |
|-------|:---:|:---:|--------|
| `src/domain/types.ts` | 142 | 400 | ✅ `ScreenId` enthält `'start'`, `'army-selection'`. Keine Änderung nötig. |
| `src/state/game-state.ts` | 116 | 300 | 🔴 Muss geändert werden: Initial-Screen `'start'`, Manifest `start: playable`, Reducer für `'start'`-Navigation öffnen. Geplant: +~39 Z → ~155 (52%) ✅ |
| `src/main.ts` | 260 | 400 | 🔴 Muss geändert werden: Screen-Dispatching (START vs Foundation), Canvas-Hintergrund, Button-Click-Handler. Geplant: Refactor → ~240 Z (60%) ✅ |
| `src/ui/start-screen.ts` | — | 200 | 🔴 NEU: START-SCREEN-DOM-Komponente. Geplant: ~150 Z (75%) ✅ |
| `src/constants/*` | 122 | beliebig | ✅ Keine Änderung nötig. |
| `src/engine/core/*` | — | 200 | ✅ Keine Änderung nötig. |
| `src/__tests__/main.test.ts` | 148 | 200 | 🔴 Muss aktualisiert werden: G0-Assertions auf G1-State umstellen. Geplant: +~37 Z → ~185 (93%) ⚠️ Eng |
| `src/state/__tests__/game-state.test.ts` | 157 | 200 | 🔴 Muss aktualisiert werden: Neue Initial-State-Werte, neue Reducer-Fälle. Geplant: +~28 Z → ~185 (93%) ⚠️ Eng |
| `src/ui/__tests__/start-screen.test.ts` | — | 200 | 🔴 NEU: Unit-Tests für START-SCREEN-Rendering. Geplant: ~120 Z (60%) ✅ |
| `tests/visual/start-screen.spec.ts` | — | N/A | 🔴 NEU: Playwright-E2E-Interaktionstests (I10). Geplant: ~70 Z ✅ |
| `tests/visual/capability-status.spec.ts` | 46 | N/A | 🟡 G0-Test bricht durch State-Breaking-Change (initialer Screen ≠ `foundation-capability-status`). Wird in G1-C aktualisiert. |

---

## SUBTASKS

### G1-A: State-Schicht — START-SCREEN freischalten

- **Dateien:** `src/state/game-state.ts` (AENDERN, 116→~155 Z), `src/state/__tests__/game-state.test.ts` (AENDERN, 157→~185 Z)
- **Worker:** @worker
- **Designer:** NEIN
- **Rules-Reviewer:** JA (@rule: `product.feature-gates.structure`, `operational.data-flow.core-sequence`, `operational.data-flow.immutable-state`, `operational.phase-contracts.contract-definition`)
- **Abhängigkeiten:** Keine (erster Subtask)
- **SPEC_BRIEF:** Siehe SPEC_BRIEF_G1.md §G1-A

**Änderungen game-state.ts:**
1. `CAPABILITY_MANIFEST.capabilities['start']`: `'placeholder'` → `'playable'` (@source capability-states.md §2)
2. `createInitialState()`: `currentScreen: 'start'` (statt `'foundation-capability-status'`), `readOnly: false` (@source DATA_BRIEF_G1.md §4 Implikation #7; capability-states.md §2)
3. `NAVIGATE_TO` Reducer: `'start'` erlauben (State-Update mit `currentScreen: 'start'`, `readOnly: false`); `'army-selection'`, `'setup'`, `'battle'`, `'victory'` → Identity (placeholder, G2-Handoff) (@source ADR-005 §§21–29; capability-states.md §1)
4. `'foundation-capability-status'` Navigation: weiterhin erlaubt (Legacy-Kompatibilität für G0-Tests; setzt `readOnly: true`)
5. `selectIsReadOnly()`: Dynamisch — `false` wenn `'start'` playable, sonst nach Manifest-Logik

**Test-Updates game-state.test.ts:**
- `createInitialState`-Assertions: `currentScreen === 'start'`, `readOnly === false`
- Neuer Test: `NAVIGATE_TO('start')` → `currentScreen === 'start'`, `readOnly === false`, State-Referenz ≠ Identity
- Neuer Test: `NAVIGATE_TO('army-selection')` → Identity (G2-Handoff)
- Neuer Test: `NAVIGATE_TO('foundation-capability-status')` → erlaubt (Legacy)
- Update bestehender Tests: `'start'` ist nicht mehr placeholder → Identity-Test für NAVIGATE_TO('start') entfällt
- Manifest-Test: `start` = `'playable'`, 12 andere = `'placeholder'`

**Test-Szenarien:**
1. `createInitialState()` startet auf `'start'`, `readOnly === false`
2. `NAVIGATE_TO('start')` aktualisiert State (neue Referenz)
3. `NAVIGATE_TO('army-selection')` → Identity (G2-Handoff)
4. `CAPABILITY_MANIFEST.capabilities['start'] === 'playable'`
5. `selectCapabilityState(state, 'start') === 'playable'`

---

### G1-B: UI-Komponente — start-screen.ts + Canvas-Hintergrund

- **Dateien:** `src/ui/start-screen.ts` (NEU, ~150 Z), `src/ui/__tests__/start-screen.test.ts` (NEU, ~120 Z)
- **Worker:** @worker
- **Designer:** JA (gegen visual-direction.md §1,§8; visual-semantics.md §1–§2; screen-flows.md §2; product-vision.md §4)
- **Rules-Reviewer:** NEIN (keine @rule-Referenzen)
- **Abhängigkeiten:** G1-A (State-Schicht muss `start` als playable liefern)
- **SPEC_BRIEF:** Siehe SPEC_BRIEF_G1.md §G1-B

**Erwartete Exporte:**
```ts
export function renderStartScreen(container: HTMLElement, state: AppState): void;
export function createParchmentCanvas(): HTMLCanvasElement;  // für I5
```

**UI-Struktur (DOM, kein innerHTML — build mit createElement):**
```
[data-testid="start-screen"][data-screen="start"][data-read-only="false"]
  ├── h1                                    → "ART DE LA GUERRE"
  ├── .subtitle                             → "ONLINE V2"
  ├── [data-testid="btn-new-game"]          → "Neues Spiel" (aktiv)
  ├── [data-testid="btn-army-builder"]      → "Army Builder" (aria-disabled="true")
  ├── [data-testid="btn-load"]              → "Szenario laden" (aria-disabled="true")
  ├── [data-testid="btn-replay"]            → "Replay" (aria-disabled="true")
  ├── [data-testid="btn-ai-match"]          → "AI Match" (aria-disabled="true")
  └── [data-testid="btn-options"]           → "Optionen" (aria-disabled="true")
```

**Design-Tokens (verbindlich):**
- Panels: `#1a1a2e` (dark), Text: `#e0d5c0` (light parchment), Grid/Border: `#c4b599`
- Parchment-Canvas: `#d4c5a9` (Hintergrund, hinter DOM-Overlay via z-index)
- Font: `Georgia, "Times New Roman", serif` (System-Serif-Fallback, §8)
- `inactive` = gray, Placeholder-Label = "Coming Soon"
- @source: visual-direction.md §1, §8; visual-semantics.md §1–§2

**Canvas-Hintergrund (I5):**
- `createParchmentCanvas()` erzeugt ein `<canvas>`-Element mit `#d4c5a9` fill
- Canvas wird hinter dem DOM-Overlay positioniert (z-index)
- Sichtbare Canvas-Änderung beim Wechsel Foundation→START (I5 erfüllt)

**Test-Szenarien (jsdom, @vitest-environment jsdom):**
1. `renderStartScreen` erzeugt Container mit `data-testid="start-screen"`, `data-screen="start"`
2. `h1` Text = "ART DE LA GUERRE"
3. `.subtitle` Text = "ONLINE V2"
4. 6 Buttons vorhanden: `btn-new-game` aktiv, 5 mit `aria-disabled="true"`
5. `btn-new-game` hat KEIN `aria-disabled`-Attribut
6. `data-read-only="false"`
7. `createParchmentCanvas()` erzeugt Canvas mit korrekter Background-Farbe

---

### G1-C: App-Verdrahtung — main.ts integriert START-SCREEN

- **Dateien:** `src/main.ts` (AENDERN, 260→~240 Z), `src/__tests__/main.test.ts` (AENDERN, 148→~185 Z)
- **Worker:** @worker
- **Designer:** JA (gegen capability-states.md §2–§3; ADR-005 §§21–29; INTERACTION_BRIEF_G1.md §START-SCREEN UI-FLOW)
- **Rules-Reviewer:** NEIN
- **Abhängigkeiten:** G1-A (State), G1-B (renderStartScreen-Funktion)
- **SPEC_BRIEF:** Siehe SPEC_BRIEF_G1.md §G1-C

**Änderungen main.ts:**
1. Import `renderStartScreen` + `createParchmentCanvas` aus `./ui/start-screen`
2. `renderApp()`: Screen-Dispatching — wenn `currentScreen === 'start'` → `renderStartScreen(container, state)`; sonst Legacy-Rendering (Foundation-Capability-Status)
3. Canvas-Injektion: `createParchmentCanvas()` beim ersten Render, in `#app` einfügen (hinter DOM-Content)
4. Click-Handler: START-SCREEN-Buttons erkennen:
   - `[data-testid="btn-new-game"]` → `dispatch({ type: 'NAVIGATE_TO', screen: 'army-selection' })` → Toast (Transient, State Identity)
   - Alle anderen `btn-*` → `dispatch({ type: 'ACTIVATE_CAPABILITY', capability: ... })` → Toast
5. Keyboard-Handler: `Enter`/`Space` auf fokussierten Buttons → gleicher Dispatch wie Klick
6. Styling: `injectFoundationStyles()` erweitern um START-SCREEN-CSS (oder separates `<style>` für START-SCREEN)
7. G0-Legacy: Foundation-Rendering bleibt als Fallback erhalten (für `foundation-capability-status`-Navigation)
8. Event-Delegation: `data-testid`-basierte Handler (robust gegen Re-Render)

**State-Breaking-Change (Pitfall #3):**
- G0: `createInitialState().ui.currentScreen === 'foundation-capability-status'`
- G1: `createInitialState().ui.currentScreen === 'start'`
- G0-Tests (`main.test.ts`, `game-state.test.ts`) werden MIT aktualisiert

**Test-Updates main.test.ts:**
- "Initialer Render": `data-screen === 'start'` (nicht mehr `foundation-capability-status`)
- "Initialer Render": `data-read-only === 'false'` (nicht mehr `true`)
- Neuer Test: Klick auf `btn-new-game` → Toast "Capability noch nicht verfügbar", State-Identität, Screen bleibt `start`
- Neuer Test: Klick auf `btn-army-builder` → Toast "Coming Soon", State-Identität
- Neuer Test: `Enter` auf `btn-new-game` → Toast, State-Identität (Keyboard-Parität)
- Beibehalten: DISMISS_TRANSIENT, VIEW_CAPABILITY_STATUS, innerHTML-Verbot
- Entfernen/Anpassen: G0-spezifische Foundation-Assertions (Container-Name, Row-Count)
- **Dateigrößen-Warnung:** main.test.ts wächst von 148→~185 (93% des 200-Z-Limits) ⚠️

**Playwright-Test-Update:**
- `tests/visual/capability-status.spec.ts` (46 Z): Dieser G0-Test erwartet `foundation-capability-status` als initialen Screen → wird in G1 brechen
- Lösung: Test aktualisieren auf G1-Realität (START-SCREEN als initialen Screen) ODER Navigation zu `foundation-capability-status` explizit dispatch-en
- Entscheidung: Test wird Teil des G1-C-Scope — Assertions auf START-SCREEN umstellen

**Test-Szenarien:**
1. App-Start → `data-screen="start"`, `h1` "ART DE LA GUERRE"
2. Klick `btn-new-game` → Toast "Capability noch nicht verfügbar", Screen bleibt `start`
3. Klick `btn-army-builder` → Toast "Coming Soon", Screen bleibt `start`
4. `Enter` auf `btn-new-game` → wie Klick (Keyboard-Parität)
5. `DISMISS_TRANSIENT` entfernt Toast
6. Canvas-Element existiert im DOM mit Parchment-Hintergrund

---

### G1-D: Playwright-E2E-Interaktionstests (I10/I11)

- **Dateien:** `tests/visual/start-screen.spec.ts` (NEU, ~70 Z)
- **Worker:** @worker
- **Designer:** JA (gegen INTERACTION_BRIEF_G1.md §START-SCREEN UI-FLOW #1–#4, §Erforderliche Interaktions-Tests #1–#4)
- **Rules-Reviewer:** NEIN
- **Abhängigkeiten:** G1-A, G1-B, G1-C (vollständiger START-SCREEN muss funktionieren)
- **SPEC_BRIEF:** Siehe SPEC_BRIEF_G1.md §G1-D

**4 Playwright-Interaktionstests (click+expect, nicht nur Existenz):**

| # | Test | Selector | Aktion | Erwartung | @source |
|---|------|----------|--------|-----------|---------|
| 1 | START-SCREEN sichtbar mit Titel/Untertitel | `[data-testid="start-screen"]` | `page.goto('/')` | Container sichtbar; `h1` = "ART DE LA GUERRE"; `.subtitle` = "ONLINE V2" | INTERACTION_BRIEF_G1.md §UI-FLOW #1–#3 |
| 2 | "Neues Spiel" klicken → Capability-Blockade | `[data-testid="btn-new-game"]` | `click()` | Toast "Capability noch nicht verfügbar"; `data-screen="start"` unverändert | INTERACTION_BRIEF_G1.md §UI-FLOW #4 |
| 3 | Platzhalter-Button klicken → "Coming Soon" | `[data-testid="btn-army-builder"]` | `click()` | Toast "Coming Soon"; `data-screen="start"` unverändert | INTERACTION_BRIEF_G1.md §UI-FLOW #5–#6 |
| 4 | Keyboard: Enter auf "Neues Spiel" | `[data-testid="btn-new-game"]` | `focus()` + `keyboard.press('Enter')` | Toast wie bei Klick (Ident-Dispatch); Accessibility §1.3 | INTERACTION_BRIEF_G1.md §UI-FLOW #7, §Erforderliche Tests #4 |

**I13-Abdeckung:** Alle interaktiven Elemente haben `data-testid` (`btn-new-game`, `btn-army-builder`, `btn-load`, `btn-replay`, `btn-ai-match`, `btn-options`, `start-screen`, `transient-message`).

**I11:** Alle 4 Tests sind Interaktionstests (click+expect / keyboard+expect, nicht nur `toBeVisible`).

---

## FACT-MISMATCHES

| factId | Issue | Schwere | Aktion |
|--------|-------|:---:|--------|
| `product.feature-gates.g1-foundation` (F03) | factId-Name "g1" ist V4-Naming-Artefakt (V4: G1=Foundation). In V8: Foundation=G0, UI_PRODUCT=G1. Statement-Inhalt beschreibt korrekt G0-V8-Inhalte. | 🟢 Kein Blocker | Dokumentiert in FACT_AUDIT_G1.md §4.3. Keine Korrektur in G1 nötig. |

**Keine neuen Fact-Mismatches aus vorherigen Gates.** FACT_AUDIT_G1.md §6 VERDICT: PASS, 30/30 Facts existieren.

---

## VORZUBEREITENDE INTERFACES

| Interface | Für Gate | Begründung |
|-----------|:---:|-----------|
| `ScreenId` `'army-selection'` | G2 | Bereits in `src/domain/types.ts` vorhanden ✅. G1 blockiert Navigation (Toast), G2 macht playable. |
| `ScreenId` `'setup'` | G2+ | Bereits in `src/domain/types.ts` vorhanden ✅. G1 blockiert Navigation. |
| `Player.armyId` | G2 | Bereits in `src/domain/types.ts` vorhanden ✅ (`readonly armyId: string | null`). G1 nutzt nicht, G2 befüllt. |
| `Intent`-Type | G2 | Bereits in `src/domain/types.ts` vorhanden ✅. G1 nutzt nur `Action`-Discriminated-Union. |

---

## I4 / I5 / I12 — UI_PRODUCT-INVARIANTEN-DECKUNG

| Inv | Anforderung | G1-Deckung | Subtask |
|-----|-------------|-----------|:---:|
| **I4** | Canvas rendert Phasen-Elemente | START ist DOM-basiert; Canvas = Parchment-Hintergrund (#d4c5a9) hinter START-SCREEN-DOM (Minimum-Deckung). @source: visual-direction.md §1; DATA_BRIEF_G1.md Gap #7 | G1-B, G1-C |
| **I5** | Visuelles Gate zeigt Canvas-Änderung | Wechsel Foundation→START: Parchment-Canvas erscheint als Hintergrund (sichtbare Änderung). @source: FACT_AUDIT_G1.md §2.7 | G1-B, G1-C |
| **I12** | Jeder Subtask verdrahtet Engine MIT UI | G1-A: State→UI-Wire (Reducer → `currentScreen`); G1-B: DOM-Rendering; G1-C: Dispatch→State→UI-Integration; G1-D: E2E-Tests. Kein Engine-Only-Subtask. @source: DATA_BRIEF_G1.md §4 | Alle |

---

## SELBSTCHECK (vor Abgabe an [1.5] Plan-Validierung)

```
☐ Cross-File-Type-Conflicts: ScreenId, AppState, Action — alle aus domain/types.ts, kein Duplikat.
☐ Alle @rule factIds gegen facts/ geprüft: F01, F03, F05, F06, F07 — alle in FACT_AUDIT_G1.md ✅
☐ Jeder Subtask ≤3 Dateien: G1-A(2), G1-B(2), G1-C(2+1*), G1-D(1) ✅  (*capability-status.spec.ts update)
☐ SPEC_BRIEF konsistent mit GATE_PLAN: Pro Subtask eine Sektion ✅
☐ DATA_BRIEF-Fallstricke in Subtask-Zielen: Pitfall #3 (State-Breaking-Change) in G1-A/G1-C, Pitfall #6 (6 Buttons) in G1-B, Gap #7 (Canvas) in G1-B/G1-C ✅
☐ INTERACTION_BRIEF-Interaktionen in Subtask-Zielen: UI-FLOW #1–#7 in G1-B/G1-C, HEADLESS-INTENTS in G1-A, DOM-ATTRIBUTE in G1-B, TRANSIENT-EVENTS in G1-C ✅
☐ SPEC-ABDECKUNG: JEDE @source aus GOLDEN_ACTIONS_G1.md gelesen und einer Aktion zugeordnet ✅
☐ FEATURE-COUNT pro Subtask:
   G1-A: 1 Feature (Initial State + Reducer für start) — Routine ✅
   G1-B: 2 Features (START-SCREEN-DOM, Canvas-Hintergrund) — Erstmalig in Domain ✅
   G1-C: 2 Features (Screen-Dispatching, Button-Click-Handler) — Routine ✅
   G1-D: 1 Feature (Playwright-Tests) — Routine ✅
   ≤ Limit (Erstmalig=2, Routine=4) ✅
☐ @profile im GATE_PLAN-Header: UI_PRODUCT (aus erlaubter Menge) ✅
☐ @trace-scope: ZERO GAME_VISION-§2-Gameplay-Zeilen (konsistent mit SPEC_TRACE-Profilmatrix UI_PRODUCT) ✅
☐ NUR VOLL/ANZEIGE/AUTO eingeplant (A01–A05). PASS_2/G2-Handoff A07–A11 NICHT als Subtask ✅
☐ FOUNDATION: N/A (G1 = UI_PRODUCT, kein FOUNDATION-Gate) ✅
```
