@gate: G1
@version: 3
@generated: 2026-08-02
@profile: UI_PRODUCT
@scope: UI_PRODUCT — NUR START-SCREEN UI. GAME_VISION-§2-Trace enthaelt ZERO Gameplay-Zeilen (G1 hat KEINEN §2-Gameplay-Schritt; Army Selection = G2). GAME_VISION-§4 + SPEC_INDEX-G1-Produktspecs sind UI-KONTEXT, KEINE §2-Trace-Zeilen. Expliziter G2-HANDOFF: ARMY-SELECTION/MODE-SELECT, §2 Schritt 1, Roster/P1-P2-Auswahl, Start Setup. @source: INTERACTION_BRIEF_G1.md §Scope (adjudiziert, @version: 3); AGENTS.md §SPEC_TRACE-Profilmatrix UI_PRODUCT
@step-count: 0

# SPEC_TRACE — G1: UI_PRODUCT (START-SCREEN)

## Scope

Der adjudizierte G1-Scope ist **NUR START-SCREEN UI**. Army Selection ist G2.
Daraus folgt fuer den GAME_VISION-§2-Trace: **ZERO Gameplay-Zeilen**. G1 hat
KEINEN GAME_VISION-§2-Spielzug — weder Schritt 1 (Armee-Wahl, → G2) noch die
Setup-Schritte 2–10 (→ G2/G2+).
@source: INTERACTION_BRIEF_G1.md §Scope („Scope (adjudiziert): NUR START-SCREEN.
ARMY-SELECTION/MODE-SELECT ... sind G2-HANDOFF. Kein GAME_VISION-§2-Trace-Schritt in G1");
AGENTS.md §SPEC_TRACE-Profilmatrix UI_PRODUCT (UI_PRODUCT belegt NUR die im GATE_PLAN-Scope
relevanten §2-Schritte; UI-Sicht kommt aus INTERACTION_BRIEF + GAME_VISION §4 und wird NICHT
als §2-Tracezeile gezaehlt)

## SPEC_TRACE (GAME_VISION §2) — ZERO GAMEPLAY-ZEILEN

| §2-Schritt | Status in G1 | Begruendung | Zugeordnet zu | @source |
|:--:|---:|---|---|---|
| **KEINE (NONE)** — G1 enthaelt ZERO GAME_VISION-§2-Gameplay-Zeilen | ❌ KEINE Trace-Zeile | G1 = START-SCREEN-UI. Army Selection (Schritt 1) ist G2; Setup-Schritte 2–10 sind G2/G2+. | G2 / G2+ | `INTERACTION_BRIEF_G1.md` §Scope („Kein GAME_VISION-§2-Trace-Schritt in G1"); `GAME_VISION.md` §2 Schritt 1 („BEIDE Spieler waehlen eine Armee"); `FACT_AUDIT_G1.md` §2.1 F04 (g2-setup: G2 enthaelt S1-S16 State-Machine, Army-Listen, Deployment); `AGENTS.md` §SPEC_TRACE-Profilmatrix UI_PRODUCT |

**Explizite Feststellung:** Der GAME_VISION-§2-Trace fuer G1 ist **LEER** (ZERO Zeilen).
Kein §2-Schritt — insbesondere NICHT Setup Schritt 1 „BEIDE Spieler waehlen eine Armee" —
wird als G1-Trace-Zeile gefuehrt. Schritt 1 ist G2 (Army Selection), die Schritte 2–10
bleiben G2/G2+ (Setup-Flow).
@source: INTERACTION_BRIEF_G1.md §Scope; `GAME_VISION.md` §2 (Schritte 1–10);
`FACT_AUDIT_G1.md` §2.1 F04 (`product.feature-gates.g2-setup` — „G2 enthaelt S1-S16
State-Machine, Army-Listen, Deployment"); `AGENTS.md` §SPEC_TRACE-Profilmatrix UI_PRODUCT

## UI-KONTEXT (separat — KEINE §2-Trace-Zeilen)

UI-Sicht des START-SCREEN aus GAME_VISION §4 und den SPEC_INDEX-G1-Produktspecs.
NUR Informations- und Abgrenzungsbasis fuer INTERACTION_BRIEF_G1.md — zaehlt NICHT
als §2-Tracezeile.
@source: AGENTS.md §SPEC_TRACE-Profilmatrix UI_PRODUCT („GAME_VISION §4 wird NICHT
kuenstlich als §2-Tracezeile gezaehlt"); `SPEC_INDEX.md` §G1

| Quelle | Relevante Abschnitte |
|---|---|
| `GAME_VISION.md` | §4 START-SCREEN (Titel „ART DE LA GUERRE", Untertitel „ONLINE V2", Buttons „Neues Spiel"/„Szenario laden"/„Optionen", Letzte Szenarien max 5) |
| `INTERACTION_BRIEF_G1.md` | §START-SCREEN (UI-FLOW 1–7, HEADLESS-INTENTS 1–4, DOM-ATTRIBUTE, TRANSIENT-EVENTS); §I4/I5/I12-Deckung (START DOM-basiert, Parchment-Canvas `#d4c5a9` als Hintergrund fuer I5) |
| `specs/04-product/screen-flows.md` | §1 App Flow (START → [New Game] → SETUP; [Army Builder], [Load Game], [Replay], [AI Match], [Options], [Quit]); §2 START Screen (6 Buttons — verbindlich, nicht GAME_VISION's 3) |
| `specs/04-product/visual-direction.md` | §1 Ancient War Map Style (Panels `#1a1a2e`, Text `#e0d5c0`, Grid `#c4b599`, Board/Parchment `#d4c5a9`); §8 Fonts (lokale Serif, Fallback `Georgia`/`Times New Roman`) |
| `specs/04-product/visual-semantics.md` | §1 Color Semantics (Tokens, `inactive` = gray); §2 State Semantics (Placeholder (Stub) = gray text „Coming Soon") |
| `specs/04-product/capability-states.md` | §1 Feature-Gate Matrix (START read-only; Army Builder/Load/Replay/Setup S1-S15 placeholder); §2 Definitions (placeholder = „Coming Soon", keine Interaktion, kein Canonical-State-Mutation; playable = volle Interaktion); §3 Regel 1 (kein placeholder mutiert Canonical State) |
| `specs/04-product/product-vision.md` | §1 Core Vision (praezises Command-Interface, Ancient-Field-Map-Atmosphaere); §4 Core Principles (Parchment+Ink, Dark panels, Replaceable) |
| `specs/04-product/accessibility.md` | §1 Minimum Requirements; §1.3 Keyboard Navigation (volle Keyboard-Paritaet, kein reines Maus-Control); §1.2 Contrast (WCAG AA) |
| `specs/04-product/ux-ia.md` | Information Architecture — referenziert durch screen-flows (START = Main Menu-Einstieg; Panel-/Hierarchie-Kontext) |
| `architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md` | Decision (placeholder→inspectable→available→playable; kein Phasen-Bypass); Required Capability Manifest („start": „playable"); UI liest nur das Manifest |
| `DATA_BRIEF_G1.md` | §5 Pitfall #3 (State-Breaking-Change: G0-`foundation-capability-status` wird durch `start` ersetzt); §3 Gap #6 (Reducer blockiert Navigation ausser `foundation-capability-status`); §4 Implikation #7 (`'start': 'playable'`) |

Beide Handoff-Punkte (START → New Game Ziel `army-selection`, `setup`) sind in G1
placeholder — das Ziel wird NICHT navigiert (Toast, State bleibt `start`).
@source: INTERACTION_BRIEF_G1.md §START-SCREEN UI-FLOW #4 („Ziel in G1 placeholder (G2-Handoff)
→ Toast; State bleibt `start` (Identity)"), §HEADLESS-INTENTS #3–#4; `specs/04-product/
capability-states.md` §1 (army-selection placeholder bis G2); `architecture/adrs/
ADR-005-progressive-ui-shell-and-feature-gates.md` §§21–29 (kein Bypass)

## EXPLIZITER G2-HANDOFF (aus adjudiziertem G1-Scope entfernt)

| Entfernt | Status | @source |
|----------|--------|---------|
| ARMY-SELECTION / MODE-SELECT UI-Flows (Roster-Liste, P1/P2-Wahl, „Start Setup") | G2 | `INTERACTION_BRIEF_G1.md` §G2-HANDOFF; `GAME_VISION.md` §4 MODE-SELECT/ARMY-SELECTION; `GOLDEN_ACTIONS_G1.md` §Aktionen G1-A07–A11 |
| GAME_VISION-§2 Setup Schritt 1 „BEIDE Spieler waehlen eine Armee" | G2 | `INTERACTION_BRIEF_G1.md` §Scope („Setup Schritt 1 → G2"); `GAME_VISION.md` §2 Schritt 1 |
| Roster-Daten-Anzeige (`data/prebuilt-armies/*.200pt.json`, `data/troop-type-category-mapping.json`) | G2 | `INTERACTION_BRIEF_G1.md` §G2-HANDOFF; `VISION_DATA_REVIEW_G1.md` §2; `GENERATED_SPECS.md` §Prebuilt-Roster |
| `SELECT_ARMY`-Intents (`players[].armyId`) | G2 | `INTERACTION_BRIEF_G1.md` §G2-HANDOFF; `GENERATED_SPECS.md` §Prebuilt-Roster (rosterId-Konvention); `GOLDEN_ACTIONS_G1.md` G1-A09–A10 |
| Army-Selection-Interaktionstests (`tests/visual/army-selection.spec.ts`) | G2 | `INTERACTION_BRIEF_G1.md` §G2-HANDOFF; `GOLDEN_ACTIONS_G1.md` §Sub-Gates (G1c); `AGENTS.md` I10 |
| GAME_VISION-§2 Schritte 2–10 (Initiative, Region, Terrain, Camps, Battle Plans, Ambush, Deployment, Dismounting, Spiel starten) | G2/G2+ | `GAME_VISION.md` §2 Schritte 2–10; `FACT_AUDIT_G1.md` §2.1 F04 (G2 enthaelt S1-S16 State-Machine) |
