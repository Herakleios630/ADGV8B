@gate: G1
@version: 3
@generated: 2026-08-02
@profile: UI_PRODUCT
@scope: UI_PRODUCT — NUR START-SCREEN. ARMY-SELECTION/MODE-SELECT, Roster-Daten, `SELECT_ARMY`-Intents und Setup sind G2-HANDOFF (A07–A11). GAME_VISION-§2-Trace: ZERO Gameplay-Zeilen (SPEC_TRACE_G1.md @step-count: 0; Setup Schritt 1 „BEIDE Spieler waehlen eine Armee" → G2). @source: INTERACTION_BRIEF_G1.md §Scope (adjudiziert, @version: 3); SPEC_TRACE_G1.md @scope (adjudiziert, @version: 3); AGENTS.md §SPEC_TRACE-Profilmatrix UI_PRODUCT
@split: KEIN Auto-Split — 5 aktive Kandidaten (1 AUTO / 2 ANZEIGE / 2 VOLL) < 10. @source: AGENTS.md §[2.0] AUTO-SPLIT („WENN GOLDEN_ACTIONS_{GATE}.md ≥10 Aktionen: → HARTER SPLIT"; 8–9 = Empfehlung; „WENN ≤7 Aktionen: Kein Split")
@classes: MVP-Klassen sind VORSCHLAEGE des @game-director (nicht bestaetigt) — Bestaetigung/Aenderung durch User in [0.85]; danach GESPERRT und verbindlich fuer @planner. @source: AGENTS.md §[0.85] („User bestaetigt oder aendert MVP-Klassen"; „GOLDEN_ACTIONS_{GATE}.md ist ab jetzt GESPERRT")

# GOLDEN_ACTIONS_G1 — UI_PRODUCT (START-SCREEN)

> Generiert von @game-director in Schritt [0.8] aus den aktiven Scope-Quellen:
> SPEC_TRACE_G1.md (@version: 3, @step-count: 0), INTERACTION_BRIEF_G1.md (@version: 3, §Scope adjudiziert),
> GAME_VISION.md §4 START-SCREEN, DATA_BRIEF_G1.md, specs/04-product/*, architecture/adrs/ADR-005,
> `src/main.ts` + `src/domain/types.ts` (G0-Patterns).

## Aktionen (5 aktive Kandidaten — Klassen VORSCHLAG, User-Gate [0.85] entscheidet)

| ID | Aktion (VERB + OBJEKT) | MVP-Klasse (Vorschlag) | Quelle(n) |
|----|------------------------|:---:|-----------|
| G1-A01 | App auf START-SCREEN öffnen | AUTO | `GAME_VISION.md §4 START-SCREEN` (initialer Screen = START); `INTERACTION_BRIEF_G1.md §START-SCREEN UI-FLOW #1` (initialer Screen = `start`; G0-Start `foundation-capability-status` wird durch `start` ersetzt — State-Breaking-Change); `DATA_BRIEF_G1.md §5 Pitfall #3`; `DATA_BRIEF_G1.md §4 Implikation #7` (`'start': 'playable'`) |
| G1-A02 | Titel + Untertitel ansehen | ANZEIGE | `GAME_VISION.md §4 START-SCREEN` (Titel „ART DE LA GUERRE", Untertitel „ONLINE V2"); `INTERACTION_BRIEF_G1.md §START-SCREEN UI-FLOW #2–3` (`h1`, `.subtitle`) |
| G1-A03 | „Neues Spiel" aktivieren — sichtbarer G1-Navigations-/Capability-Effekt, OHNE Army Selection zu implementieren oder zu betreten | VOLL | `specs/04-product/screen-flows.md §1` (New Game → SETUP/Armee-Auswahl); `INTERACTION_BRIEF_G1.md §START-SCREEN UI-FLOW #4` (Dispatch NAVIGATE_TO `army-selection`; Ziel in G1 placeholder (G2-Handoff) → Toast „Capability noch nicht verfügbar"; State bleibt `start` (Identity)); `architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §§21–29` (kein Phasen-Bypass); `specs/04-product/capability-states.md §1` (army-selection placeholder bis G2); `src/domain/types.ts §ScreenId` (`'army-selection'` vorhanden) |
| G1-A04 | Platzhalter-Optionen prüfen | ANZEIGE | `specs/04-product/screen-flows.md §2` (6 Buttons — verbindlich, nicht GAME_VISION's 3); `specs/04-product/capability-states.md §2` (placeholder = „Coming Soon", keine Interaktion); `INTERACTION_BRIEF_G1.md §START-SCREEN UI-FLOW #5` (5 deaktivierte Optionen je `aria-disabled="true"`) |
| G1-A05 | Platzhalter-Option aktivieren und Blockierung sehen | VOLL | `specs/04-product/capability-states.md §2 + §3 Regel 1` (placeholder mutiert Canonical State NICHT); `INTERACTION_BRIEF_G1.md §START-SCREEN UI-FLOW #6` (Toast „Coming Soon"; Canonical State unveraendert); `src/main.ts §handleTransient` (G0-Pattern) |

**5 aktive Kandidaten (1 AUTO / 2 ANZEIGE / 2 VOLL) ≤ 7 → KEIN Auto-Split.**
@source: AGENTS.md §[2.0] AUTO-SPLIT („WENN ≤7 Aktionen: Kein Split")

**Klassen-Status:** Alle oben genannten MVP-Klassen sind VORSCHLAEGE des @game-director.
Sie sind NICHT bestaetigt und werden erst durch den User in [0.85] bestaetigt oder geaendert.
Ab [0.85] ist diese Liste GESPERRT und fuer @planner verbindlich.
@source: AGENTS.md §[0.85]

## A06 — Accessibility/Test-Coverage (KEINE Golden Action)

| ID | Zweck | Status | Quelle(n) |
|----|-------|--------|-----------|
| G1-A06 | START-SCREEN per Tastatur bedienen (Enter/Space = Klick-Ident-Dispatch) | Accessibility-/Test-Coverage — KEINE Golden Action im adjudizierten G1-Scope; als Test in `tests/visual/start-screen.spec.ts` abgedeckt (I10) | `specs/04-product/accessibility.md §1.3` (volle Keyboard-Paritaet); `src/main.ts §attachKeyHandler` (G0-Pattern); `INTERACTION_BRIEF_G1.md §START-SCREEN UI-FLOW #7` („Keyboard-Paritaet (Test-/Accessibility-Mechanismus, KEINE Golden Action)"); `INTERACTION_BRIEF_G1.md §Erforderliche Interaktions-Tests #4` |

## G2-HANDOFF — A07–A11 (explizit G2, KEINE aktiven G1-Aktionen, KEINE PASS_2)

Die ehemaligen G1-Aktionen A07–A11 sind aus dem adjudizierten G1-Scope entfernt und
als G2-Aktionen uebergeben. Sie sind weder aktive G1-Kandidaten noch PASS_2-Liste —
sie werden in G2 als aktive Aktionen geplant.

| ID | Aktion (VERB + OBJEKT) | Status | Quelle(n) |
|----|------------------------|:---:|-----------|
| G1-A07 | Roster-Liste ansehen | G2 | `GAME_VISION.md §4 ARMY-SELECTION`; `INTERACTION_BRIEF_G1.md §G2-HANDOFF` (ARMY-SELECTION/MODE-SELECT UI-Flows); `SPEC_TRACE_G1.md §EXPLIZITER G2-HANDOFF` |
| G1-A08 | Einheiten-Kategorie ansehen | G2 | `data/troop-type-category-mapping.json`; `INTERACTION_BRIEF_G1.md §G2-HANDOFF` (Roster-Daten-Anzeige); `SPEC_TRACE_G1.md §EXPLIZITER G2-HANDOFF` |
| G1-A09 | P1-Armee wählen | G2 | `GAME_VISION.md §4 ARMY-SELECTION`; `INTERACTION_BRIEF_G1.md §G2-HANDOFF` (`SELECT_ARMY`-Intents); `GENERATED_SPECS.md §Prebuilt-Roster` (rosterId-Konvention) |
| G1-A10 | P2-Armee wählen | G2 | `facts/standard-200/operational.standard-200.player-count.json` (exakt 2 Spieler); `INTERACTION_BRIEF_G1.md §G2-HANDOFF` (`SELECT_ARMY`-Intents); `GENERATED_SPECS.md §Prebuilt-Roster` |
| G1-A11 | „Start Setup" anfordern | G2 | `GAME_VISION.md §4 ARMY-SELECTION` („Start Setup" aktiv wenn BEIDE gewaehlt); `specs/04-product/capability-states.md §1` (Setup S1-S15 placeholder); `INTERACTION_BRIEF_G1.md §G2-HANDOFF` |

@source: INTERACTION_BRIEF_G1.md §G2-HANDOFF („ARMY-SELECTION / MODE-SELECT UI-Flows (Roster-Liste,
P1/P2-Wahl, „Start Setup") | G2-Aktionen (ehem. G1-A07–A11)"); SPEC_TRACE_G1.md §EXPLIZITER G2-HANDOFF;
AGENTS.md §[0.8] (OUT_OF_SCOPE wird NICHT als MVP-Klasse eingefuehrt; PASS_2 bleibt gueltige
MVP-Klasse — A07–A11 sind aber G2-Handoff, KEINE PASS_2)

## Scope-Abgrenzung (G1 vs G2+)

- G1 = NUR START-SCREEN: A01–A05 als aktive Kandidaten, A06 als Accessibility-/Test-Coverage.
- ARMY-SELECTION/MODE-SELECT, Roster-Daten, `SELECT_ARMY`-Intents, Setup und „Start Setup" = G2 (A07–A11).
- GAME_VISION-§2 Schritte 1–10 (Armee-Wahl, Initiative, Region, Terrain, Camps, Battle Plans, Ambush,
  Deployment, Dismounting, Spiel starten) = G2/G2+ — KEINE G1-Trace-Zeile.
- Keine OUT_OF_SCOPE-Klasse verwendet; keine PASS_2-Liste im adjudizierten G1-Scope.

@source: SPEC_TRACE_G1.md §Scope (ZERO Gameplay-Zeilen; Schritt 1 → G2; Schritte 2–10 → G2/G2+);
SPEC_TRACE_G1.md §EXPLIZITER G2-HANDOFF; AGENTS.md §SPEC_TRACE-Profilmatrix UI_PRODUCT
