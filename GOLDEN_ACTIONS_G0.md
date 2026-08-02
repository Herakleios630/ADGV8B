@gate: G0
@version: 1
@generated: 2026-08-02
@profile: FOUNDATION
@scope: FOUNDATION-Scope — Root-App-Bootstrap, sichtbare Capability-Statusanzeige und nicht-interaktive Placeholder-States
@gameplay-trace: Keine GAME_VISION-§2-Gameplay-Schritte
@user-gate: bestätigt 2026-08-02 — #1 AUTO, #2 ANZEIGE, #3 ANZEIGE, #4 VOLL, #5 VOLL, #6 AUTO, #7 AUTO, #8 ANZEIGE
@implementiert: 2026-08-02 — Alle 8 Aktionen (G0-A01–G0-A08) in G0-Build umgesetzt und verifiziert

# GOLDEN_ACTIONS_G0 — FOUNDATION

## Aktionen

| ID | Aktion (VERB + OBJEKT) | MVP-Klasse | Quelle(n) | Status |
|---|---|---|:---:|---|
| G0-A01 | Foundation-App öffnen | AUTO | `specs/03-game-flow/feature-gates.md §2`; `AGENTS.md §I1`; `INTERACTION_BRIEF_G0.md §FOUNDATION-CAPABILITY-STATUS, UI-FLOW #1` | ✅ G0-A (Bootstrap), G0-A-visual-config (Playwright-Config), G0-E (UI+App) |
| G0-A02 | Capability-Status ansehen | ANZEIGE | `INTERACTION_BRIEF_G0.md §FOUNDATION-CAPABILITY-STATUS, UI-FLOW #1–2`; `architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §§14–24`; `specs/04-product/capability-states.md §§1–2` | ✅ G0-D (State), G0-E (UI+App) |
| G0-A03 | Placeholder-Capability inspizieren | ANZEIGE | `INTERACTION_BRIEF_G0.md §UI-FLOW #2`; `INTERACTION_BRIEF_G0.md §TRANSIENT-EVENTS`; `specs/04-product/capability-states.md §§2–3` | ✅ G0-D (State), G0-E (UI+App) |
| G0-A04 | Placeholder-Capability aktivieren | VOLL | `INTERACTION_BRIEF_G0.md §UI-FLOW #3`; `INTERACTION_BRIEF_G0.md §HEADLESS-INTENTS #2`; `specs/04-product/capability-states.md §§2–3`; `architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §§20–24` | ✅ G0-D (State), G0-E (UI+App) |
| G0-A05 | Gesperrte Battle-Navigation anfordern | VOLL | `INTERACTION_BRIEF_G0.md §HEADLESS-INTENTS #3`; `INTERACTION_BRIEF_G0.md §TRANSIENT-EVENTS`; `architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §§26–29`; `specs/04-product/capability-states.md §3` | ✅ G0-D (State), G0-E (UI+App) |
| G0-A06 | Placeholder-Status automatisch darstellen | AUTO | `INTERACTION_BRIEF_G0.md §DOM-ATTRIBUTE`; `specs/04-product/capability-states.md §§1–2`; `architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §§14–29` | ✅ G0-E (UI+App) |
| G0-A07 | Foundation-Status unverändert lassen | AUTO | `INTERACTION_BRIEF_G0.md §HEADLESS-INTENTS #1–3`; `specs/04-product/capability-states.md §3`; `architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §§20–29` | ✅ G0-D (State) |
| G0-A08 | Spätere Gameplay-Capabilities als Placeholder anzeigen | ANZEIGE | `specs/04-product/capability-states.md §1`; `SPEC_TRACE_G0.md §§12–16, 24–36`; `AGENTS.md §SPEC_TRACE-Profilmatrix FOUNDATION` | ✅ G0-B (Types), G0-D (State), G0-E (UI+App) |

## Implementierungs-Hinweise (IST-Sync)

- **G0-A01** (AUTO): `npm run dev` startet die Applikation; Playwright-Test (`tests/visual/capability-status.spec.ts`) verifiziert die automatische Öffnung unter `http://localhost:5175`. @source: `temp/subtask-G0-A-bootstrap.md §GOLDEN ACTIONS`; `temp/subtask-G0-A-visual-config.md §GOLDEN ACTIONS`
- **G0-A06** (AUTO): `renderApp` rendert die read-only Statusansicht ohne Spieleraktion (DOMContentLoaded → `startApp`). @source: `temp/subtask-G0-E-ui.md §Golden-Action-Mapping`
- **G0-A07** (AUTO): Alle Reducer-Identity-Cases (`ACTIVATE_CAPABILITY` placeholder/unbekannt, `NAVIGATE_TO` blockiert, unbekannte Action) geben die unveränderte State-Referenz zurück; verifiziert in `SMOKE_REPORT_G0.md` S4–S8, S10. @source: `temp/subtask-G0-D-state.md §TEST-SZENARIEN`

## Bewusster Scope-Ausschluss

Armeen auswählen, Initiative würfeln, Terrain/Camps platzieren, Einheiten deployen, Bewegen, Chargen, Schießen, Kämpfen, Battle starten und Victory erreichen sind keine G0-Aktionen. @source: `SPEC_TRACE_G0.md §§12–16`; `AGENTS.md §SPEC_TRACE-Profilmatrix FOUNDATION`
