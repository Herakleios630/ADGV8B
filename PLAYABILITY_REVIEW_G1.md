# PLAYABILITY_REVIEW_G1 — UI_PRODUCT (START-SCREEN)
@gate: G1
@version: 3
@generated: 2026-08-02
@profile: UI_PRODUCT
@scope: UI_PRODUCT — NUR START-SCREEN. ARMY-SELECTION/MODE-SELECT, Roster-Daten, `SELECT_ARMY`-Intents und Setup sind G2-HANDOFF (A07–A11). GAME_VISION-§2-Trace: ZERO Gameplay-Zeilen. @source: INTERACTION_BRIEF_G1.md §Scope (adjudiziert, @version: 3); SPEC_TRACE_G1.md @scope (adjudiziert, @version: 3)
@source-scope: `GOLDEN_ACTIONS_G1.md` (@version: 3), `SPEC_TRACE_G1.md` (@version: 3), `INTERACTION_BRIEF_G1.md` (@version: 3), `DATA_BRIEF_G1.md`, `VISION_DATA_REVIEW_G1.md`, `FACT_AUDIT_G1.md`, `specs/04-product/*`, `architecture/adrs/ADR-005`, `src/`

## DATA-CHECK — Daten-Eignung fuer G1 (START-SCREEN)

| Anforderung (GAME_VISION) | Quelle | Geeignet für G1 | Bewertung |
|---|---|:---:|---|
| Initialer Screen = START | `GAME_VISION.md §4 START-SCREEN`; `DATA_BRIEF_G1.md §4 Implikation #7` (`'start': 'playable'`) | Ja | START ist ein verbindlicher Screen; G0-Start `foundation-capability-status` wird durch `start` ersetzt (State-Breaking-Change). @source: `INTERACTION_BRIEF_G1.md §START-SCREEN UI-FLOW #1`; `DATA_BRIEF_G1.md §5 Pitfall #3` |
| Titel + Untertitel | `GAME_VISION.md §4 START-SCREEN` | Ja | Reine UI-Konstanten („ART DE LA GUERRE", „ONLINE V2"); keine Daten-Lade-Anforderung. @source: `INTERACTION_BRIEF_G1.md §START-SCREEN UI-FLOW #2–3` |
| 6 Buttons (verbindlich) | `specs/04-product/screen-flows.md §2` | Ja | 6-Button-Layout verbindlich (nicht GAME_VISION's 3); „Neues Spiel" aktiv, 5 Platzhalter `aria-disabled="true"`. @source: `INTERACTION_BRIEF_G1.md §START-SCREEN UI-FLOW #5`; `DATA_BRIEF_G1.md §5 Pitfall #6` |
| Platzhalter-Verhalten | `specs/04-product/capability-states.md §2, §3 Regel 1` | Ja | placeholder = „Coming Soon", keine Interaktion, kein Canonical-State-Mutation; Toast als HINWEIS-Transient. @source: `INTERACTION_BRIEF_G1.md §TRANSIENT-EVENTS`; `src/main.ts §handleTransient` (G0) |
| Navigations-/Capability-Effekt fuer „Neues Spiel" | `architecture/adrs/ADR-005 §§21–29` | Ja | Ziel `army-selection` in G1 placeholder (G2-Handoff) → Toast „Capability noch nicht verfügbar"; State bleibt `start` (Identity); kein Bypass. @source: `INTERACTION_BRIEF_G1.md §START-SCREEN UI-FLOW #4`, §HEADLESS-INTENTS #3; `specs/04-product/capability-states.md §1` |
| Facts fuer G1 | `FACT_AUDIT_G1.md §5` | Ja | Fuer START-SCREEN werden KEINE Roster-/Army-Daten benoetigt; vorhandene Facts decken den Scope (kein Gap). @source: `FACT_AUDIT_G1.md §2`; `SPEC_TRACE_G1.md @step-count: 0` |

**Ergebnis: Kein Daten-Gap blockiert G1.** Der START-SCREEN ist DOM-basiert (Canvas = Parchment-Hintergrund
`#d4c5a9` fuer I5); es werden keine Roster-/Army-Daten im G1-Scope angezeigt.
@source: `INTERACTION_BRIEF_G1.md §I4/I5/I12`; `specs/04-product/visual-direction.md §1`

## Per-Action-Playability-Verdict (5 aktive Kandidaten — Klassen VORSCHLAG bis User-Gate [0.85])

| ID | Aktion (VERB + OBJEKT) | MVP-Klasse (Vorschlag) | Regel-/Playability-Urteil | @source |
|----|------------------------|:---:|---------------------------|---------|
| G1-A01 | App auf START-SCREEN öffnen | AUTO | ✅ Regelkonform: START ist verbindlicher Initial-Screen; Uebergang Foundation→START ist UI_SHELL-Arbeit (Bauziel), kein Daten-Gap. | `specs/04-product/screen-flows.md §1`; `GAME_VISION.md §4 START-SCREEN`; `INTERACTION_BRIEF_G1.md §START-SCREEN UI-FLOW #1` |
| G1-A02 | Titel + Untertitel ansehen | ANZEIGE | ✅ Regelkonform: Reine UI-Konstanten; keine Regel-Logik betroffen. | `GAME_VISION.md §4 START-SCREEN`; `INTERACTION_BRIEF_G1.md §START-SCREEN UI-FLOW #2–3` |
| G1-A03 | „Neues Spiel" aktivieren — sichtbarer G1-Navigations-/Capability-Effekt, OHNE Army Selection zu implementieren oder zu betreten | VOLL | ✅ Regelkonform: Implementiert KEINE Army Selection und BETRITT sie nicht. Sichtbarer Effekt in G1 = Toast „Capability noch nicht verfügbar" (NAVIGATE_TO `army-selection` wird durch ADR-005-Feature-Gate blockiert); State bleibt `start` (Identity). Regelkonform, weil die Navigation auf ein nicht-freigegebenes Ziel in G1 korrekt blockiert wird. | `specs/04-product/screen-flows.md §1` (New Game → SETUP/Armee-Auswahl als G2-Ziel); `INTERACTION_BRIEF_G1.md §START-SCREEN UI-FLOW #4`; `architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §§21–29` (kein Bypass); `specs/04-product/capability-states.md §1` (army-selection placeholder bis G2) |
| G1-A04 | Platzhalter-Optionen prüfen | ANZEIGE | ✅ Regelkonform: 6 Buttons verbindlich; Platzhalter „Coming Soon" mit `aria-disabled="true"` ohne Interaktion = gedeckte `placeholder`-Definition. | `specs/04-product/screen-flows.md §2`; `specs/04-product/capability-states.md §2`; `INTERACTION_BRIEF_G1.md §START-SCREEN UI-FLOW #5` |
| G1-A05 | Platzhalter-Option aktivieren und Blockierung sehen | VOLL | ✅ Regelkonform: `placeholder` mutiert Canonical State NICHT (Regel 1); Toast „Coming Soon" ist HINWEIS-Transient, kein State-Change. G0-Pattern existiert (`handleTransient`). | `specs/04-product/capability-states.md §2, §3 Regel 1`; `src/main.ts §handleTransient`; `INTERACTION_BRIEF_G1.md §START-SCREEN UI-FLOW #6` |

**5/5 aktive Kandidaten playable-regelkonform.** Jede Aktion ist eine Spieler-Handlung mit sichtbarem
Effekt (Screen-Anzeige, Navigation-Blockade-Toast, „Coming Soon"-Toast) — keine hartcodierten
Platzhalter-Werte im Spieler-Erlebnis.
@source: `AGENTS.md §Minimum-First-Prinzip`; `INTERACTION_BRIEF_G1.md §START-SCREEN`

## Ausdrueckliche Abgrenzungen

- **A03 implementiert KEINE Army Selection und betritt sie NICHT.** Der sichtbare G1-Effekt ist der
  Capability-Blockade-Toast („Capability noch nicht verfügbar"); `army-selection` ist bis G2 placeholder.
  @source: `INTERACTION_BRIEF_G1.md §START-SCREEN UI-FLOW #4`; `specs/04-product/capability-states.md §1`; `architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §§21–29`
- **A06 ist Test-/Accessibility-Coverage, KEINE Golden Action.** Keyboard-Paritaet (Enter/Space =
  Klick-Ident-Dispatch) wird als Interaktionstest in `tests/visual/start-screen.spec.ts` abgedeckt (I10).
  @source: `specs/04-product/accessibility.md §1.3`; `src/main.ts §attachKeyHandler` (G0); `INTERACTION_BRIEF_G1.md §START-SCREEN UI-FLOW #7`, §Erforderliche Interaktions-Tests #4
- **A07–A11 sind G2-HANDOFF, KEINE aktiven G1-Aktionen und KEINE PASS_2.** Roster-Anzeige,
  Kategorie-Anzeige, P1/P2-Armee-Wahl und „Start Setup" werden in G2 als aktive Aktionen geplant.
  @source: `INTERACTION_BRIEF_G1.md §G2-HANDOFF`; `SPEC_TRACE_G1.md §EXPLIZITER G2-HANDOFF`; `GOLDEN_ACTIONS_G1.md §G2-HANDOFF — A07–A11`

## Playability-Urteil

✅ **APPROVED.** Alle 5 aktiven G1-Kandidaten (A01–A05) sind innerhalb des adjudizierten
UI_PRODUCT-Scope (NUR START-SCREEN) regel- und produktkonform beschrieben und auf sichtbare
Effekte ausfuehrbar. MVP-Klassen sind Vorschlaege und warten auf die User-Entscheidung in [0.85].

**Ausdruecklicher Hinweis — Implementierungs-Luecken sind Bauarbeit, KEINE Daten-Luecken:**
Die aktuellen G1-Implementierungs-Luecken (kein START-SCREEN-DOM, Reducer blockiert Navigation
ausser `foundation-capability-status`, fehlender Parchment-Canvas-Hintergrund) sind G1-Subtask-Arbeit
im Build — nicht fehlende oder ungeeignete Daten. Der START-SCREEN-Scope benoetigt keine Roster-Daten.
@source: `DATA_BRIEF_G1.md §3` (Gaps #6, #7 = Code-Luecken); `FACT_AUDIT_G1.md §4.2` („Code-Luecke"); `INTERACTION_BRIEF_G1.md §I4/I5/I12`

Keine GAME_VISION-§2-Gameplay-Aktion wurde in G1 erfunden; der G1-§2-Trace ist ZERO Zeilen
(@step-count: 0). GAME_VISION-§2 Schritt 1 und Schritte 2–10 sind G2/G2+ zugeordnet.
@source: `SPEC_TRACE_G1.md §Scope` (ZERO Gameplay-Zeilen); `FACT_AUDIT_G1.md §2.1 F04`
