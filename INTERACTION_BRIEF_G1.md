# INTERACTION_BRIEF — G1: UI_PRODUCT (START-SCREEN)

@gate: G1
@version: 3
@generated: 2026-08-02
@corrected: 2026-08-02 — G1-E Same-Run-Korrektur (Button-Coverage-Lücken geschlossen)
@profile: UI_PRODUCT

> Scope (adjudiziert): NUR START-SCREEN. ARMY-SELECTION/MODE-SELECT, Roster-Daten, `SELECT_ARMY`-Intents und Army-Selection-Tests sind G2-HANDOFF (§G2-HANDOFF). Kein GAME_VISION-§2-Trace-Schritt in G1 (Setup Schritt 1 „BEIDE Spieler waehlen eine Armee" → G2). @source: GOLDEN_ACTIONS_G1.md (adjudizierter Scope); AGENTS.md §SPEC_TRACE-Profilmatrix UI_PRODUCT

> Tokens: Panels `#1a1a2e`, Text `#e0d5c0`, Grid/Border `#c4b599`, Parchment (Canvas) `#d4c5a9`, Font `Georgia, "Times New Roman", serif`; disabled = gray „Coming Soon". @source: specs/04-product/visual-direction.md §1, §8; specs/04-product/visual-semantics.md §2

## START-SCREEN

### UI-FLOW (Playwright)
| # | Aktion | Selector | Erwartung |
|---|--------|----------|-----------|
| 1 | App startet (initialer Screen = `start`) | `[data-testid="start-screen"]` | Sichtbar ohne Aktion; G0-Start `foundation-capability-status` wird durch `start` ersetzt (State-Breaking-Change). @source: DATA_BRIEF_G1.md §5 Pitfall #3; GAME_VISION.md §4 START-SCREEN |
| 2 | Titel ansehen | `[data-testid="start-screen"] h1` | „ART DE LA GUERRE". @source: GAME_VISION.md §4 START-SCREEN |
| 3 | Untertitel ansehen | `[data-testid="start-screen"] .subtitle` | „ONLINE V2". @source: GAME_VISION.md §4 START-SCREEN |
| 4 | „Neues Spiel" aktivieren (sichtbarer Navigations-/Capability-Effekt) | `[data-testid="btn-new-game"]` | Dispatch NAVIGATE_TO `army-selection`; Ziel in G1 placeholder (G2-Handoff) → Toast `[data-testid="transient-message"]` „Capability noch nicht verfügbar"; State bleibt `start` (Identity). @source: specs/04-product/screen-flows.md §1 (New Game → SETUP/Armee-Auswahl); architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §§21–29 (kein Bypass); specs/04-product/capability-states.md §1 (army-selection placeholder bis G2) |
| 5 | Deaktivierte Optionen pruefen | `[data-testid="btn-army-builder"]`, `[data-testid="btn-load"]`, `[data-testid="btn-replay"]`, `[data-testid="btn-ai-match"]`, `[data-testid="btn-options"]` | Je `aria-disabled="true"`; kein Navigations-Effekt. @source: specs/04-product/screen-flows.md §2 (6 Buttons — verbindlich, nicht GAME_VISION's 3); specs/04-product/capability-states.md §2 (placeholder) |
| 6a | „Army Builder" klicken | `[data-testid="btn-army-builder"]` | Toast `[data-testid="transient-message"]` „Coming Soon"; Screen bleibt `start`; State-Identität (Canonical State unveraendert). @source: specs/04-product/capability-states.md §2 (placeholder); src/main.ts §attachClickHandler (Catch-All-Dispatch) |
| 6b | „Szenario laden" klicken | `[data-testid="btn-load"]` | Toast `[data-testid="transient-message"]` „Coming Soon"; Screen bleibt `start`; State-Identität (Canonical State unveraendert). @source: specs/04-product/capability-states.md §2 (placeholder); src/main.ts §attachClickHandler (Catch-All-Dispatch) |
| 6c | „Replay" klicken | `[data-testid="btn-replay"]` | Toast `[data-testid="transient-message"]` „Coming Soon"; Screen bleibt `start`; State-Identität (Canonical State unveraendert). @source: specs/04-product/capability-states.md §2 (placeholder); src/main.ts §attachClickHandler (Catch-All-Dispatch) |
| 6d | „AI Match" klicken | `[data-testid="btn-ai-match"]` | Toast `[data-testid="transient-message"]` „Coming Soon"; Screen bleibt `start`; State-Identität (Canonical State unveraendert). @source: specs/04-product/capability-states.md §2 (placeholder); src/main.ts §attachClickHandler (Catch-All-Dispatch) |
| 6e | „Optionen" klicken | `[data-testid="btn-options"]` | Toast `[data-testid="transient-message"]` „Coming Soon"; Screen bleibt `start`; State-Identität (Canonical State unveraendert). @source: specs/04-product/capability-states.md §2 (placeholder); src/main.ts §attachClickHandler (Catch-All-Dispatch) |
| 7 | Keyboard-Paritaet (Test-/Accessibility-Mechanismus, KEINE Golden Action) | `[data-testid="btn-new-game"]` (Enter/Space) | Aktivierung wie Klick (Ident-Dispatch). @source: specs/04-product/accessibility.md §1.3; src/main.ts §attachKeyHandler (G0-Pattern); GOLDEN_ACTIONS_G1.md (Keyboard nicht als Golden Action im adjudizierten Scope) |

### HEADLESS-INTENTS
| # | Intent | Erwarteter State |
|---|--------|-----------------|
| 1 | `createInitialState()` | `currentScreen === "start"`, `readOnly === false` (START playable). @source: DATA_BRIEF_G1.md §4 Implikation #7 (`'start': 'playable'`); specs/04-product/capability-states.md §2 (playable = volle Interaktion) |
| 2 | `dispatch({ type: "NAVIGATE_TO", screen: "start" })` | `currentScreen === "start"` (Reducer-Navigation fuer `start` geoeffnet). @source: DATA_BRIEF_G1.md §3 Gap #6 (Navigation blockiert); src/domain/types.ts §ScreenId (`'start'` vorhanden) |
| 3 | `dispatch({ type: "NAVIGATE_TO", screen: "army-selection" })` | Identity in G1 (army-selection = placeholder, G2-Handoff). @source: specs/04-product/capability-states.md §1; architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §§26–29; GOLDEN_ACTIONS_G1.md §G2-Handoff |
| 4 | `dispatch({ type: "NAVIGATE_TO", screen: "setup" })` | Identity (Setup = G2). @source: specs/04-product/capability-states.md §1 (Setup S1-S15 placeholder); architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §§26–29 |

### DOM-ATTRIBUTE
| Element | Attribut | Nach Intent # | Erwarteter Wert |
|---------|----------|:------------:|-----------------|
| `[data-testid="start-screen"]` | `data-screen` | 1,2 | `start`. @source: src/main.ts §renderApp (G0-Pattern); AGENTS.md I13 |
| `[data-testid="btn-new-game"]` | `data-testid` | 4 | `btn-new-game`. @source: AGENTS.md I13 |
| `[data-testid="btn-army-builder"]` | `aria-disabled` | 4–6 | `true`. @source: specs/04-product/capability-states.md §2 (placeholder); src/main.ts §renderApp (G0-Pattern) |
| `[data-testid="btn-load"]` | `aria-disabled` | 5 | `true`. @source: specs/04-product/capability-states.md §2 (placeholder); src/main.ts §renderApp (G0-Pattern) |
| `[data-testid="btn-replay"]` | `aria-disabled` | 5 | `true`. @source: specs/04-product/capability-states.md §2 (placeholder); src/main.ts §renderApp (G0-Pattern) |
| `[data-testid="btn-ai-match"]` | `aria-disabled` | 5 | `true`. @source: specs/04-product/capability-states.md §2 (placeholder); src/main.ts §renderApp (G0-Pattern) |
| `[data-testid="btn-options"]` | `aria-disabled` | 5 | `true`. @source: specs/04-product/capability-states.md §2 (placeholder); src/main.ts §renderApp (G0-Pattern) |
| `[data-testid="start-screen"]` | `data-read-only` | 1–3 | `false`. @source: specs/04-product/capability-states.md §2 (playable = volle Interaktion) |

### TRANSIENT-EVENTS
| Ereignis | Ausloeser | Inhalt | Dringlichkeit |
|----------|----------|--------|:-------------:|
| Option nicht verfuegbar | Klick/Enter auf placeholder-Button | Toast „Coming Soon"; 3s auto-dismiss; kein State-Change. @source: specs/04-product/capability-states.md §2; src/main.ts §showToast (G0) | HINWEIS |
| Navigation blockiert | NAVIGATE_TO auf nicht-freigegebenen Screen (`army-selection`/`setup`, G2) | Toast „Capability noch nicht verfügbar"; kein Bypass. @source: architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §§21–29; src/main.ts §TOAST_NAVIGATION_BLOCKED_MESSAGE (G0) | HINWEIS |

## I4 / I5 / I12 (UI_PRODUCT-Invarianten)

| Inv | Anforderung | G1-Deckung | @source |
|-----|-------------|-----------|---------|
| I4 | Canvas rendert Phasen-Elemente | START ist DOM-basiert; Canvas = Parchment-Hintergrund (`#d4c5a9`) hinter START-SCREEN. | DATA_BRIEF_G1.md Gap #7; specs/04-product/visual-direction.md §1 (Board background); FACT_AUDIT_G1.md §2.7 |
| I5 | Jedes visuelle Gate zeigt Canvas-Aenderung | Wechsel Foundation→START: Parchment-Canvas erscheint als Hintergrund (sichtbare Canvas-Aenderung). | DATA_BRIEF_G1.md Gap #7; FACT_AUDIT_G1.md §2.7 |
| I12 | Jeder Subtask verdrahtet Engine MIT UI | START-SCREEN-DOM wird mit State-Reducer verdrahtet (`createInitialState` → `start`, NAVIGATE_TO `start`); kein Engine-Only-Subtask. | DATA_BRIEF_G1.md §4 Implikationen #1/#3; facts/data-flow/operational.data-flow.core-sequence.json; AGENTS.md I12 |

## G2-HANDOFF (aus adjudiziertem G1-Scope entfernt)

| Entfernt | Status | @source |
|----------|--------|---------|
| ARMY-SELECTION / MODE-SELECT UI-Flows (Roster-Liste, P1/P2-Wahl, „Start Setup") | G2-Aktionen (ehem. G1-A07–A11) | GAME_VISION.md §4 MODE-SELECT/ARMY-SELECTION; GOLDEN_ACTIONS_G1.md §Aktionen G1-A07–A11; SPEC_TRACE_G1.md (Setup Schritt 1) |
| Roster-Daten-Anzeige (`data/prebuilt-armies/*.200pt.json`, `data/troop-type-category-mapping.json`) | G2 | VISION_DATA_REVIEW_G1.md §2; GENERATED_SPECS.md §Prebuilt-Roster |
| `SELECT_ARMY`-Intents (`players[].armyId`) | G2 | src/domain/types.ts §Player; GENERATED_SPECS.md §Prebuilt-Roster (rosterId-Konvention); GOLDEN_ACTIONS_G1.md G1-A09–A10 |
| Army-Selection-Interaktionstests (`tests/visual/army-selection.spec.ts`) | G2 | GOLDEN_ACTIONS_G1.md §Sub-Gates (G1c); AGENTS.md I10 |

## Erforderliche Interaktions-Tests (I10 — click+expect, nicht nur Existenz)

| # | Datei | Test |
|---|-------|------|
| 1 | `tests/visual/start-screen.spec.ts` | goto `/` → `[data-testid="start-screen"]` sichtbar; `h1` „ART DE LA GUERRE"; `.subtitle` „ONLINE V2"; 6 Buttons (1 aktiv + 5 aria-disabled). @source: AGENTS.md I10 (click+expect); AGENTS.md I11 (100% gruen) |
| 2 | `tests/visual/start-screen.spec.ts` | Klick `btn-new-game` → Toast „Capability noch nicht verfügbar"; `data-screen="start"` unveraendert (G2-Ziel blockiert). @source: AGENTS.md I10 (click+expect); AGENTS.md I11 (100% gruen) |
| 3a | `tests/visual/start-screen.spec.ts` | Klick `btn-army-builder` → Toast „Coming Soon"; `data-screen="start"` unveraendert. @source: AGENTS.md I10 (click+expect); AGENTS.md I11 (100% gruen) |
| 3b | `tests/visual/start-screen.spec.ts` | Klick `btn-load` → Toast „Coming Soon"; `data-screen="start"` unveraendert. @source: AGENTS.md I10 (click+expect); AGENTS.md I11 (100% gruen) |
| 3c | `tests/visual/start-screen.spec.ts` | Klick `btn-replay` → Toast „Coming Soon"; `data-screen="start"` unveraendert. @source: AGENTS.md I10 (click+expect); AGENTS.md I11 (100% gruen) |
| 3d | `tests/visual/start-screen.spec.ts` | Klick `btn-ai-match` → Toast „Coming Soon"; `data-screen="start"` unveraendert. @source: AGENTS.md I10 (click+expect); AGENTS.md I11 (100% gruen) |
| 3e | `tests/visual/start-screen.spec.ts` | Klick `btn-options` → Toast „Coming Soon"; `data-screen="start"` unveraendert. @source: AGENTS.md I10 (click+expect); AGENTS.md I11 (100% gruen) |
| 4 | `tests/visual/start-screen.spec.ts` | Keyboard: Enter auf fokussiertem `btn-new-game` → wie Klick (accessibility.md §1.3; Test-/Accessibility-Mechanismus, keine Golden Action). @source: AGENTS.md I10 (click+expect); AGENTS.md I11 (100% gruen) |
| 5 | `tests/visual/start-screen.spec.ts` | Keyboard: Space auf fokussiertem `btn-new-game` → wie Klick (von capability-status.spec.ts T5 migriert; accessibility.md §1.3). @source: AGENTS.md I10 (click+expect); AGENTS.md I11 (100% gruen) |

> Baseline fuer I13: jedes interaktive Element (`btn-*`) traegt `data-testid`. @source: AGENTS.md I13
