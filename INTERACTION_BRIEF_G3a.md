# INTERACTION_BRIEF — G3a: CORE INFRASTRUCTURE (STATE_MACHINE)

@gate: G3a
@version: 1
@generated: 2026-08-05
@profile: STATE_MACHINE
@parent-gate: G3
@step: Pipeline [0.7] INTERACTION_BRIEF — Sub-Gate G3a
@scope: Foundation-/Setup-Handoff-Scope. **G3a hat KEINE UI-Interaktionen** — alle 5 Aktionen (G3a-A01…A05) sind MVP-Klasse AUTO (Infrastruktur-Bereitstellung, kein Spieler-Input, kein sichtbarer Canvas-Effekt). Einziger dokumentierter Inhalt: der zuvor bestaetigte Foundation-Handoff (START_SETUP → Setup-Screen mit `game.phase: 'initiative'`) als STATE-HANDOFF-Transition der State-Machine. **Keine neuen Gameplay-UI-Aktionen** — alle Setup-Spielaktionen (Initiative wuerfeln, Region, Terrain, Camps, Battle Plans, Ambush, Deployment, Dismounting) sind ab G3b–G3f spielbar und in INTERACTION_BRIEF_G3.md (Parent) definiert.
@source-scope: GATE_PLAN_G3a.md; DATA_BRIEF_G3a.md; FACT_AUDIT_G3a.md; VISION_DATA_REVIEW_G3a.md; SPEC_TRACE_G3a.md; GOLDEN_ACTIONS_G3a.md; SMOKE_REPORT_G3a.md; INTERACTION_BRIEF_G3.md (Parent); AGENTS.md; src/state/game-state.ts; src/state/setup-reducer.ts; src/domain/types.ts; src/main.ts

> **Verbindliche Abgrenzung (I16):** G3a definiert KEINE neuen Spieler-Interaktionen. Der Foundation-Handoff (START_SETUP → `game: GameSetupState`, G3a-A05) ist eine STATE-HANDOFF-Transition — **KEINE UI-Interaktion**. Er wird deshalb NICHT als UI-Flow, sondern ausschliesslich als HEADLESS-INTENT (State-Verify) gefuehrt. @source: GOLDEN_ACTIONS_G3a.md @actions-active („kein Spieler-Input, kein sichtbarer Canvas-Effekt"); SPEC_TRACE_G3a.md („G3a hat KEINE UI-Interaktionen"); VISION_DATA_REVIEW_G3a.md §1 („G3a liefert ausschliesslich Infrastruktur")

---

## §UI-FLOW (Playwright) — G3a: KEINE neuen UI-Interaktionen

G3a fuegt KEINE Playwright-UI-Flow-Eintraege hinzu. Alle 5 Golden-Actions sind AUTO (Infrastruktur) und haben keinen UI-Selektor und keine Spieler-Aktion.

| Grund | @source |
|---|---|
| Alle 5 Aktionen G3a-A01…A05 sind MVP-Klasse AUTO — „Infrastruktur-Bereitstellung, kein Spieler-Input, kein sichtbarer Canvas-Effekt" | GOLDEN_ACTIONS_G3a.md @actions-active |
| „Nach G3a ist KEIN spielerischer State sichtbar — die Infrastruktur ist engine-ready" | GATE_PLAN_G3a.md §Post-Gate Playable State |
| „G3a hat KEINE UI-Interaktionen (kein Canvas, keine Spieler-Buttons, keine DOM-Attribute, keine Transient-Events)" | SPEC_TRACE_G3a.md (Hinweis-Block) |
| Der Setup-Screen-UI-Flow (Initiativ-Wuerfeln, Region, Terrain, Camps, Battle Plans, Ambush, Deployment, Dismounting, Setup-Abschluss) ist vollstaendig im PARENT definiert und wird erst ab G3b–G3f implementiert | INTERACTION_BRIEF_G3.md (gesamte Datei, §§INITIATIVE…SETUP-ABSCHLUSS); VISION_DATA_REVIEW_G3a.md §2 („Spielbar ab G3b–G3c/G3b/G3c/G3d/G3e") |
| Der einzige vorhandene Spieler-Trigger auf den Handoff ist der bestehende G2-UI-Pfad `btn-popup-confirm` → `btn-popup-ok` → `dispatch({ type: 'START_SETUP' })` — G2-Artefakt, von G3a NICHT veraendert und NICHT neu erfasst | src/ui/event-handlers.ts (btn-popup-confirm/btn-popup-ok, Z.56–82); src/ui/army-selection.ts (btn-start-setup Z.183–187, disabled); INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW |

---

## §HEADLESS-INTENTS (State-Verify) — Foundation-Handoff START_SETUP

Der bestaetigte Foundation-Handoff: Army-Selection (beide Armeen gewaehlt, bestaetigt, valid) → `START_SETUP` → `game: GameSetupState` mit `phase: 'initiative'`, Screen `setup`, Lebenszyklus-Phase `setup`.

| # | Intent | Erwarteter State |
|---|--------|-----------------|
| 1 | `dispatch({ type: 'START_SETUP' })` (beide Roster gewaehlt + bestaetigt + Validation `valid`) | `game != null` mit `phase: 'initiative'`; `currentScreen: 'setup'`; `lifecycle.phase: 'setup'`; `readOnly: false`. Guard `selectCanStartSetup()` = true. @source: SMOKE_REPORT_G3a.md Schritt 7; src/state/game-state.ts START_SETUP-Case (Z.127–138); src/state/setup-reducer.ts createInitialSetupState() (Z.32–57); src/state/army-selection-state.ts selectCanStartSetup() (Z.52–56); src/state/__tests__/setup-reducer.test.ts Test #1; GATE_PLAN_G3a.md §Post-Gate Playable State („START_SETUP initialisiert `game` von `null` auf `GameSetupState` mit `phase: 'initiative'`") |
| 2 | `dispatch({ type: 'START_SETUP' })` (P2 nicht bestaetigt / Validation `invalid`) | Guard `selectCanStartSetup()` → **Identity** (gleiche Referenz); `game` bleibt `null`. @source: SMOKE_REPORT_G3a.md Guards; src/state/game-state.ts Z.128; src/state/army-selection-state.ts selectCanStartSetup(); src/state/__tests__/setup-reducer.test.ts Test #2 |
| 3 | `dispatch({ type: 'START_SETUP' })` (keine Roster geladen) | Guard `!p1Roster \|\| !p2Roster` → **Identity**; `game` bleibt `null`. @source: SMOKE_REPORT_G3a.md Guards; src/state/game-state.ts Z.129–131 |
| 4 | `dispatch({ type: 'SETUP_NOOP' })` (nach `game`-Existenz) | Delegation an `reduceSetupState()` (default-Case); `SETUP_NOOP`-Identity → `game`-Referenz unveraendert (kein neues State-Objekt). @source: SMOKE_REPORT_G3a.md Schritt 8 + §Immutability; src/state/game-state.ts default-Case (Z.149–156); src/state/setup-reducer.ts reduceSetupState() (Z.67–78); src/state/__tests__/setup-reducer.test.ts Test #4/#5 |
| 5 | Unbekannte Setup-Action (`{type:'UNKNOWN'}`) | `isSetupAction()` → false → **keine Delegation**; Identity; kein `undefined`, kein Deadlock. @source: SMOKE_REPORT_G3a.md Schritt 9; src/state/setup-reducer.ts isSetupAction() (Z.20–22); src/state/game-state.ts default-Case (Z.149–156) |
| 6 | `createInitialSetupState(p1Roster, p2Roster)` (durch `START_SETUP` aufgerufen) | `GameSetupState` mit `phase: 'initiative'` und ALLEN Sub-States initial: `initiative`-Payload leer (initiativeP1/P2 0, diceRoll null, winner null, chosenRole null, locked false), `roles: {}`, `region: null`, `terrainPieces: []`, `camps: {}`, `battlePlans: {}` (PRIVAT), `ambushMarkers: []` (PRIVAT), `deployment: { deployedCorps: [], boundingBox: null }`, `dismounting: {}`, `confirmed: {}`. Keine UnitInstances im State (Resolver-Ergebnis wird erst ab G3d konsumiert). @source: src/state/setup-reducer.ts createInitialSetupState() (Z.36–56); src/domain/types.ts GameSetupState (Z.195–208); DATA_BRIEF_G3a.md §3.5 („Erzeugt `GameSetupState` mit `phase: 'initiative'`, leeren Sub-States"); src/state/__tests__/setup-reducer.test.ts createInitialSetupState-Test |

> **Einziger HEADLESS-INTENT dieses Gates ist der Foundation-Handoff (Intent #1/#6).** Die Intents #2–#5 dokumentieren die Guards und die Setup-Action-Delegation (G3a-E) als State-Machine-Verhalten — sie sind KEINE Spieler-Gameplay-Aktionen. Gameplay-Intents (ROLL_INITIATIVE, SELECT_REGION, PLACE_TERRAIN, …) folgen ab G3b–G3f. @source: GOLDEN_ACTIONS_G3a.md §Keine Spieler-Aktionen in G3a; INTERACTION_BRIEF_G3.md §§INITIATIVE…SETUP-ABSCHLUSS

---

## §DOM-ATTRIBUTE (Visual-Verify) — State-Werte des Handoffs

G3a rendert **KEIN** Setup-Screen-DOM (`renderApp` hat fuer `currentScreen === 'setup'` noch keinen eigenen Render-Zweig). Die untenstehenden Werte sind die vom Handoff erzeugten STATE-Werte, die der Parent (G3b+) als Setup-Screen-Grundattribute rendern wird. `[data-screen]`/`[data-setup-phase]` in G3a nur als State-Voraussetzung (G3a-E), nicht als DOM-Behauptung.

| Element (Parent-Vorgabe) | Attribut | Nach Intent # | Erwarteter Wert |
|---------|----------|:------------:|-----------------|
| `[data-screen]` (Root-Screen) | `data-screen` | 1 | `setup`. @source: SMOKE_REPORT_G3a.md Schritt 7 (`currentScreen=setup`); INTERACTION_BRIEF_G3.md §SETUP-SCREEN GRUNDATTRIBUTE (`data-screen` = `setup`); src/state/game-state.ts START_SETUP-Case (Z.135) |
| `[data-testid="setup-phase-indicator"]` | `data-setup-phase` | 1,6 | `initiative` (aus `game.phase`). @source: SMOKE_REPORT_G3a.md Schritt 7 (`phase='initiative'`); INTERACTION_BRIEF_G3.md §SETUP-SCREEN GRUNDATTRIBUTE (Werte-Liste `data-setup-phase` enthaelt `initiative`); src/state/setup-reducer.ts createInitialSetupState() (Z.37) |
| `[data-testid="setup-phase-indicator"]` | `data-setup-status` | 1,6 | `in-progress` (Setup begonnen, `phase: 'initiative'` ≠ `complete`). @source: INTERACTION_BRIEF_G3.md §SETUP-SCREEN GRUNDATTRIBUTE (`data-setup-status` = `in-progress` \| `phase-complete` \| `complete`); src/state/setup-reducer.ts createInitialSetupState() (Z.37, Start-Phase `'initiative'`); GATE_PLAN_G3a.md §Post-Gate Playable State |

> **Klarstellung DOM:** Die Elemente `[data-testid="screen-setup"]`, `[data-testid="setup-phase-indicator"]`, `[data-testid="battlefield-canvas"]`, `data-unit`/`data-x-ud`/`data-y-ud` (I13) werden NICHT in G3a erzeugt — `src/main.ts renderApp()` rendert fuer `currentScreen === 'setup'` nur den G0-Legacy-Fallback (Foundation-Capability-Status). Das Setup-Screen-DOM wird ab G3b gebaut. @source: src/main.ts renderApp() (Z.170–188 kein `setup`-Zweig; Legacy-Fallback Z.189–235); INTERACTION_BRIEF_G3.md §SETUP-SCREEN GRUNDATTRIBUTE (Grundattribute als Ziel fuer G3b+); VISION_DATA_REVIEW_G3a.md §2 („Spielbar ab G3b")

---

## §TRANSIENT-EVENTS

G3a fuegt **KEINE** neuen Transient-Events hinzu (keine Popups/Toasts/Banner durch G3a-Code). Referenz auf den bestehenden G2-Toast am Handoff-Uebergang:

| Ereignis | Ausloeser | Inhalt | Dringlichkeit |
|----------|----------|--------|:------------:|
| (kein neues G3a-Event) | — | G3a liefert keinerlei UI-/Toast-Logik; alle 5 Aktionen sind AUTO-Infrastruktur ohne Spieler-Output | — |
| Toast „Beide Armeen bestaetigt. Setup beginnt." (G2-bestehend, NICHT G3a-neu) | `START_SETUP`-Dispatch bei `validation.status === 'valid'` | HINWEIS-Toast am Uebergang Army-Selection → Setup; rein DOM-basiert, kein Canonical State | HINWEIS |

@source (G2-Toast): src/main.ts handleTransient() START_SETUP-Case (Z.325–330); INTERACTION_BRIEF_G2.md §TRANSIENT-EVENTS; src/ui/event-handlers.ts btn-popup-ok → dispatch START_SETUP (Z.59–61)
@source (kein neues Event): GOLDEN_ACTIONS_G3a.md @actions-active („kein sichtbarer Canvas-Effekt"); SPEC_TRACE_G3a.md („keine Transient-Events"); SMOKE_REPORT_G3a.md (State-Durchlauf ohne UI-Ereignisse)

---

## DESIGN / ACCESSIBILITY — G3a

- G3a beruehrt KEINE UI-/Design-/Accessibility-Schicht: keine Canvas-Layer, keine DOM-Elemente, keine Farb-/Font-Tokens, keine Keyboard-/Fokus-Logik. @source: GATE_PLAN_G3a.md §Subtasks (G3a-A…E sind Types/Engine/Constants/State — kein UI-Subtask); PLAN_REVIEW_G3a.md CHECK 7.3 („G3a hat keine UI-Subtasks"); src/main.ts (kein G3a-Import, unveraendert durch G3a)
- Die Setup-Screen-Design-/Accessibility-Vorgaben (4-Layer-Canvas, Dice-Button, Snapping-QoL, Privacy-Overlay, WCAG-AA) gelten fuer G3b+ und sind im Parent dokumentiert. @source: INTERACTION_BRIEF_G3.md §DESIGN / ACCESSIBILITY

@source (Gesamt): GATE_PLAN_G3a.md; DATA_BRIEF_G3a.md; FACT_AUDIT_G3a.md; VISION_DATA_REVIEW_G3a.md; SPEC_TRACE_G3a.md; GOLDEN_ACTIONS_G3a.md; SMOKE_REPORT_G3a.md; INTERACTION_BRIEF_G3.md; AGENTS.md (I16 — jede Behauptung mit @source); src/state/game-state.ts; src/state/setup-reducer.ts; src/state/army-selection-state.ts; src/domain/types.ts; src/engine/core/dice.ts; src/engine/setup/roster-resolver.ts; src/constants/setup.ts; src/main.ts; src/ui/event-handlers.ts; src/ui/army-selection.ts; src/state/__tests__/setup-reducer.test.ts
