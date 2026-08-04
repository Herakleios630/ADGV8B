@gate: G2
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@scope: Nur aktive Spieleraktionen innerhalb GAME_VISION.md §2 Schritt 1.

# GOLDEN_ACTIONS — G2: ARMY SELECTION

> MVP-Klassen sind Vorschläge für User-Gate 0.85. `OUT_OF_SCOPE` wird nicht verwendet.

| ID | Aktion (VERB + OBJEKT) | MVP-Klasse (Vorschlag) | @source |
|---|---|:---:|---|
| G2-A1 | ROSTER-LISTE ANSEHEN | ANZEIGE | @source: GAME_VISION.md §4; specs/02-architektur/ui-layout.md §Army-Selection; INTERACTION_BRIEF_G2.md §ROSTER-LISTE; DATA_TRACE_G2.md §3. |
| G2-A2 | ROSTER-METADATEN UND EINHEITENÜBERSICHT ANSEHEN | VOLL | @source: GAME_VISION.md §4; specs/01-regelwerk/units-and-bases.md §roster; army-composition.md §structure, §corps-composition, §commander-in-chief, §budget; DATA_RULES_G2.md §§2–5; DATA_TRACE_G2.md §§2–4; INTERACTION_BRIEF_G2.md §ROSTER-LISTE / EINHEITENÜBERSICHT. |
| G2-A3 | P1-ARMEE WÄHLEN | VOLL | @source: GAME_VISION.md §2 Schritt 1; army-composition.md §player-agency; screen-flows.md §1; INTERACTION_BRIEF_G2.md §P1-/P2-FLOW; DATA_RULES_G2.md §1.1; die sechs gültigen Roster in `data/prebuilt-armies/`. |
| G2-A4 | P2-ARMEE WÄHLEN | VOLL | @source: GAME_VISION.md §2 Schritt 1; army-composition.md §player-agency; screen-flows.md §1; INTERACTION_BRIEF_G2.md §P1-/P2-FLOW; DATA_RULES_G2.md §1.1; die sechs gültigen Roster in `data/prebuilt-armies/`. |
| G2-A5 | ARMEEAUSWAHL VALIDIEREN | AUTO | @source: GAME_VISION.md §3; standard-200.md §project-default; army-composition.md §structure, §corps-composition, §commander-in-chief, §budget; command-and-cp.md §army-structure; army-builder.md §5.2, §6; DATA_RULES_G2.md §§1–5, 7–10; DATA_TRACE_G2.md §4. |
| G2-A6 | SETUP STARTEN | VOLL | @source: GAME_VISION.md §4 Army-Selection „Start Setup“; screen-flows.md §1, §3; INTERACTION_BRIEF_G2.md §P2-AUSWAHL / VALIDIERUNG / START SETUP; DATA_RULES_G2.md §1.1; DATA_TRACE_G2.md §3. |

## Aktive Datenbasis
- Sechs gültige, konkrete 200-Punkt-Roster: Assyrian, Bedouin, Phoenician Early/Middle/Late, Indus Valley.
- Jeder Roster hat feste Counts, 3 Corps, CiC, Camp, `pointBreakdown.total: 200`, `effectiveDate` und `rosterOptions[]`-Trace. @source: DATA_TRACE_G2.md §§3.1–3.7; DATA_RULES_G2.md §§7–10.

## Bewusste Abgrenzung
- Kein PASS_2 in den sechs aktiven G2-Aktionen.
- Nicht aktiv: Army Builder, Terrain, Initiative, Region, Camps platzieren, Battle Plans, Ambush, Deployment, Dismounting und Battle. @source: GAME_VISION.md §2; SPEC_INDEX.md §G2; INTERACTION_BRIEF_G2.md @scope.
