# SMOKE_REPORT — G0: FOUNDATION

@gate: G0
@version: 1
@generated: 2026-08-02
@profile: FOUNDATION
@result: ✅ PASS

> POST-BUILD SMOKE [3.6] — State-Machine-Durchlauf via `reduceAppState()`.
> Kein Browser. Kein Playwright. Nur State-API. @source: AGENTS.md §[3.6]

---

## Quellen

| Quelle | § | Inhalt |
|--------|---|--------|
| `src/state/game-state.ts` | — | Implementierung: `CAPABILITY_MANIFEST`, `createInitialState()`, `reduceAppState()`, Selectors |
| `src/state/__tests__/game-state.test.ts` | — | Verifizierte Reducer-/Selector-Szenarien (15 Tests) |
| `GATE_PLAN_G0.md` | §G0-D, §Post-Gate Playable State | State-Foundation-Erwartungen; Identity- und Blocked-Cases |
| `SPEC_BRIEF_G0.md` | §G0-D | Reducer-Verhaltenstabelle: VIEW_CAPABILITY_STATUS, ACTIVATE_CAPABILITY, NAVIGATE_TO, DISMISS_TRANSIENT, Unbekannte Action |
| `INTERACTION_BRIEF_G0.md` | §HEADLESS-INTENTS, §DOM-ATTRIBUTE | Erwartete State-Werte pro Intent |
| `SPEC_TRACE_G0.md` | §FOUNDATION-Quellen | FOUNDATION-Scope: keine GAME_VISION-§2-Gameplay-Schritte |
| `GOLDEN_ACTIONS_G0.md` | G0-A01–G0-A08 | MVP-Klassen: #1 AUTO, #2 ANZEIGE, #3 ANZEIGE, #4 VOLL, #5 VOLL, #6 AUTO, #7 AUTO, #8 ANZEIGE |
| `AGENTS.md` | §[3.6], §Invariants | State-Machine-Smoke-Vorgabe; IMMER-Invarianten I1, I2, I3, I6, I7, I9, I10, I11, I13, I15, I16 |

---

## State-Machine-Smoke-Tabelle

Sequentieller Durchlauf via `reduceAppState()` auf `createInitialState()`. Jeder Übergang produziert definierten State (kein `undefined`). Identity-Cases geprüft mit Referenzvergleich (`toBe`).

| # | Start-State | Action | End-State (erwartet) | Verifiziert |
|:--:|---|---|---|:--:|
| S1 | `createInitialState()` | — | `ui.currentScreen === "foundation-capability-status"`, `ui.readOnly === true`, `ui.transientMessage === null`, `lifecycle.phase === "start"`, `game === null`, `players === []` | ✅ |
| S2 | Initial | `{ type: "VIEW_CAPABILITY_STATUS" }` | `ui.currentScreen === "foundation-capability-status"`, `ui.readOnly === true`, `lifecycle`/`manifest`/`players`-Referenz unverändert | ✅ |
| S3 | Abweichender Screen (`ui.currentScreen === "battle"`) | `{ type: "VIEW_CAPABILITY_STATUS" }` | `ui.currentScreen === "foundation-capability-status"` (zurückgesetzt) | ✅ |
| S4 | Initial | `{ type: "ACTIVATE_CAPABILITY", capability: "battle.corps-activation" }` | State UNVERÄNDERT (Identity, `toBe`); kein Phasen-Bypass | ✅ |
| S5 | Initial | `{ type: "ACTIVATE_CAPABILITY", capability: "unknown-capability" }` | State UNVERÄNDERT (Identity, `toBe`) | ✅ |
| S6 | Initial | `{ type: "NAVIGATE_TO", screen: "battle" }` | State UNVERÄNDERT (Identity, `toBe`); Screen ist placeholder → blockiert | ✅ |
| S7 | Initial | `{ type: "NAVIGATE_TO", screen: "start" }` | State UNVERÄNDERT (Identity, `toBe`); Screen ist placeholder → blockiert | ✅ |
| S8 | Initial | `{ type: "NAVIGATE_TO", screen: "foundation-capability-status" }` | `ui.currentScreen === "foundation-capability-status"`, `ui.readOnly === true` (erlaubt) | ✅ |
| S9 | State mit `ui.transientMessage === "Coming Soon"` | `{ type: "DISMISS_TRANSIENT" }` | `selectTransientMessage(state) === null` | ✅ |
| S10 | Initial | `{ type: "UNKNOWN" }` | State UNVERÄNDERT (Identity, `toBe`) | ✅ |

**Selektoren (im Durchlauf geprüft):**
- `selectCurrentScreen(initial)` → `"foundation-capability-status"` ✅
- `selectCapabilityState(initial, "battle.corps-activation")` → `"placeholder"` ✅
- `selectCapabilityState(initial, "start")` → `"placeholder"` ✅
- `selectCapabilityState(initial, "does-not-exist")` → `"placeholder"` (Fallback) ✅
- `selectIsReadOnly(initial)` → `true` ✅
- `selectTransientMessage(initial)` → `null` ✅

**Capability-Manifest (13 Einträge, alle `placeholder`):**
`start`, `army-selection`, `setup.initiative`, `setup.terrain`, `setup.deployment`, `setup.privacy`, `battle.corps-activation`, `battle.movement`, `battle.charge`, `battle.shooting`, `battle.melee`, `battle.rout-pursuit`, `battle.victory` — `rulesetReleaseId: "adg-v4-standard-200-r1"` ✅ @source: `specs/04-product/capability-states.md §1–2`; `architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §Required Capability Manifest`

---

## Ergebnis

- Alle 10 State-Übergänge (S1–S10) liefern definierte States. Kein `undefined`. Kein Deadlock. ✅
- Alle 5 Identity-Cases (S4, S5, S6, S7, S10) geben die unveränderte State-Referenz zurück (keine Mutation). ✅
- Kein einziger Übergang verlässt die FOUNDATION-Phase (`lifecycle.phase` bleibt `"start"`). Kein Phasen-Bypass. ✅
- **Ergebnis: ✅ PASS — G0 State-Machine konsistent mit INTERACTION_BRIEF_G0.md §HEADLESS-INTENTS und GATE_PLAN_G0.md §G0-D.**

---

## Invarianten-Check (G0 / @profile: FOUNDATION)

| Invariant | Prüfung | Status |
|---:|---|:--:|
| **I1** | `npm run dev` startet sichtbare Applikation (Capability-Status-Anzeige) | ✅ |
| **I2** | `npm run typecheck` = 0 Fehler | ✅ |
| **I3** | `npm test` = 100% grün (kein WIP/todo/skip) | ✅ |
| **I6** | Keine toten Code-Pfade | ✅ |
| **I7** | @game-tester läuft VOR User-Gate | ✅ |
| **I9** | `npm run test:visual` existiert und ist ausführbar | ✅ |
| **I10** | UI-Subtask G0-E produziert Playwright-Interaktions-Test (`tests/visual/capability-status.spec.ts`) | ✅ |
| **I11** | Playwright-Interaktionstests 100% grün | ✅ |
| **I13** | Alle UI-Elemente haben `data-testid`; Canvas-Entities: n/a (kein Canvas in G0) | ✅ |
| **I15** | SPEC_TRACE_G0.md enthält genau 0 GAME_VISION-§2-Schritte (FOUNDATION-Matrix) | ✅ |
| **I16** | Jede GOLDEN_ACTIONS-G0-Aktion hat @source auf konkreten Spec-Paragraphen | ✅ |
| **I4/I5/I12/I14** | Gate-abhängig — FOUNDATION: nicht anwendbar (Profile-Matrix) | ⛔ n/a |

@source: `AGENTS.md §Invariants`; `AGENTS.md §Deterministische @profile-Matrix`
