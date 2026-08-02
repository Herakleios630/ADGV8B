# SMOKE_REPORT_G1 — POST-BUILD STATE-MACHINE-SMOKE

@gate: G1
@version: 3
@generated: 2026-08-02
@profile: UI_PRODUCT

## Scope
State-API-only smoke via createInitialState() and reduceAppState(previousState, action); no browser and no Playwright. Scope: initial → NAVIGATE_TO start → blocked NAVIGATE_TO army-selection → blocked NAVIGATE_TO setup → placeholder ACTIVATE_CAPABILITY → DISMISS_TRANSIENT. @source: GATE_PLAN_G1.md §POST-GATE PLAYABLE STATE; SPEC_BRIEF_G1.md §G1-A; INTERACTION_BRIEF_G1.md §HEADLESS-INTENTS

## Transition Table
| # | Action | Expected defined state | Identity/mutation | Status | @source |
| 0 | createInitialState() | currentScreen=start, readOnly=false, transientMessage=null | defined initial state | PASS | src/state/game-state.ts §§31–53; src/state/__tests__/game-state.test.ts §§14–37 |
| 1 | NAVIGATE_TO start | currentScreen=start, readOnly=false | new state reference | PASS | src/state/game-state.ts §§81–88; SPEC_BRIEF_G1.md §G1-A tests 1–3 |
| 2 | NAVIGATE_TO army-selection | screen remains start, readOnly=false | identity; G2 handoff blocked | PASS | src/state/game-state.ts §§81–96; INTERACTION_BRIEF_G1.md §HEADLESS-INTENTS #3; src/state/__tests__/game-state.test.ts |
| 3 | NAVIGATE_TO setup | screen remains start, readOnly=false | identity; G2/G2+ blocked | PASS | src/state/game-state.ts §§81–96; INTERACTION_BRIEF_G1.md §HEADLESS-INTENTS #4 |
| 4 | ACTIVATE_CAPABILITY placeholder | canonical state unchanged; screen remains start | identity; no canonical mutation | PASS | src/state/game-state.ts §§78–80; specs/04-product/capability-states.md §§2–3; SPEC_BRIEF_G1.md §G1-A constraints |
| 5 | DISMISS_TRANSIENT | defined state; transientMessage=null | defined reducer transition | PASS | src/state/game-state.ts §§97–98; src/state/__tests__/game-state.test.ts; INTERACTION_BRIEF_G1.md §TRANSIENT-EVENTS |

## A01–A05 Wiring
| Action | State/dispatch effect | Status | @source |
| A01 App auf START-SCREEN öffnen | Initial state starts at start/readOnly=false | PASS | GOLDEN_ACTIONS_G1.md §G1-A01; src/state/game-state.ts §§37–53 |
| A02 Titel + Untertitel ansehen | State supplies start screen; DOM rendering supplies texts | PASS | GOLDEN_ACTIONS_G1.md §G1-A02; src/ui/start-screen.ts; src/main.ts |
| A03 Neues Spiel aktivieren | UI dispatches NAVIGATE_TO army-selection; reducer identity; handleTransient shows capability-block toast; no Army Selection entered | PASS | GOLDEN_ACTIONS_G1.md §G1-A03; src/main.ts; src/state/game-state.ts §§81–96; ADR-005 §§21–29 |
| A04 Platzhalter-Optionen prüfen | Placeholder manifest/UI state remains blocked | PASS | GOLDEN_ACTIONS_G1.md §G1-A04; src/state/game-state.ts §§12–29; INTERACTION_BRIEF_G1.md §START-SCREEN UI-FLOW #5 |
| A05 Platzhalter aktivieren und Blockierung sehen | ACTIVATE_CAPABILITY identity; DOM shows Coming Soon outside canonical state | PASS | GOLDEN_ACTIONS_G1.md §G1-A05; src/main.ts; specs/04-product/capability-states.md §§2–3 |

## Invariants
Every reducer transition in the table returns a defined state; no undefined or deadlock. Blocked navigation and placeholder actions preserve identity; NAVIGATE_TO start creates a new immutable state. Toasts are transient DOM events handled by main.ts, not canonical state. @source: src/state/game-state.ts §§66–123; src/main.ts §§93–243; AGENTS.md I12; INTERACTION_BRIEF_G1.md §TRANSIENT-EVENTS

## Verdict
✅ PASS — all G1 state transitions are defined and deadlock-free; A01–A05 are state-/dispatch-wired; Army Selection remains a G2 handoff. @source: GATE_PLAN_G1.md §§9–31; GOLDEN_ACTIONS_G1.md §§16–24; SPEC_TRACE_G1.md @step-count: 0
