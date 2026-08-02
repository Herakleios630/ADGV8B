@gate: G0
@version: 1
@generated: 2026-08-02
@profile: FOUNDATION
@scope: FOUNDATION-Scope — feature-gates, ADRs, capability-states, INTERACTION_BRIEF_G0.md und AGENTS.md I1
@step-count: 0 GAME_VISION-§2-Schritte

# SPEC_TRACE — G0: FOUNDATION

## Scope

Dieser FOUNDATION-Trace enthält keine GAME_VISION-§2-Gameplay-Schritte. @source: AGENTS.md §SPEC_TRACE-Profilmatrix, FOUNDATION

Für FOUNDATION sind ausschließlich Bootstrap-/Capability-Quellen zulässig: feature-gates, ADRs, capability-states, INTERACTION_BRIEF_G0.md und AGENTS.md I1. @source: AGENTS.md §SPEC_TRACE-Profilmatrix, FOUNDATION

G0-Step 10 „Spiel starten“ wird nicht als GAME_VISION-§2-Tracezeile verwendet. @source: AGENTS.md §§225–230; AGENTS.md §SPEC_TRACE-Profilmatrix, FOUNDATION

## SPEC_TRACE

| §2-Schritt | Gelesene Specs | §§ |
|:--:|---|---|
| — | Keine GAME_VISION-§2-Schritte im FOUNDATION-Scope | — |

## FOUNDATION-Quellen außerhalb des GAME_VISION-§2-Traces

| Quelle | Relevante Abschnitte |
|---|---|
| `specs/03-game-flow/feature-gates.md` | §2 „Major Gates“, §5 „Gate-Release-Prozess“ — G0 Bootstrap; `npm run dev` startet |
| `architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md` | §Decision; §Screen and Phase Model; §Required Capability Manifest |
| `specs/04-product/capability-states.md` | §1 „Feature-Gate Matrix“; §2 „Capability State Definitions“; §3 „Rules“ |
| `INTERACTION_BRIEF_G0.md` | §FOUNDATION-CAPABILITY-STATUS: UI-FLOW, HEADLESS-INTENTS, DOM-ATTRIBUTE, TRANSIENT-EVENTS |
| `AGENTS.md` | I1; §G0/G1-Zuordnung; §SPEC_TRACE-Profilmatrix FOUNDATION |

Die FOUNDATION-Interaktion ist auf eine read-only Capability-Statusanzeige begrenzt; Gameplay-Screens und GAME_VISION-§2-Schritte sind ausgeschlossen. @source: INTERACTION_BRIEF_G0.md §Scope

Nicht verfügbare Capabilities bleiben im Zustand `placeholder`, mutieren den Canonical State nicht und umgehen keine Phasen. @source: specs/04-product/capability-states.md §§2–3; architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §Decision
