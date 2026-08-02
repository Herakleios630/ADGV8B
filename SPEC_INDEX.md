# SPEC_INDEX.md

> Bootstrap: G1. Wird mit jedem Gate erweitert.

## G1: START SCREEN
- screen-flows.md §1-§2 (App Flow, START Layout)
- visual-direction.md §1 (Dark panels, Farbpalette)
- visual-semantics.md §1-§2 (Token-Farben, Placeholder=gray)
- capability-states.md §1-§3 (Feature-Gate Matrix, placeholder Definition, Regeln)
- product-vision.md §1-§4 (Generalstabs-Tisch, Core Principles)
- accessibility.md §1 (WCAG AA, Keyboard-Navigation)
- ux-ia.md (Information Architecture — referenziert durch screen-flows)
- ADR-005 (Progressive UI Shell, Feature Gates: placeholder→playable)

## G2: ARMY SELECTION
- army-composition.md §structure, §corps-composition, §budget (3 Corps, 1 Commander + ≥1 Unit, 200 Pkt)
- standard-200.md §project-default, §points-per-army (Exakt 200 Pkt, Standard Camp = 0 Pkt)
- command-and-cp.md §army-structure, §command-value (CiC + 2 Sub-Commander, Commander-Values)
- troop-types.md §categories, §quality (13 Kategorien, Elite/Ordinary/Mediocre)
- units-and-bases.md §roster-schema (Roster = Pre-Battle)
- screen-flows.md §1, §3 (App Flow: New Game → ARMY-SELECTION → SETUP)
- army-builder.md §List-Selection, §validation-rules (UI-Verhalten, 10 Validierungsregeln)
- ui-layout.md §Army-Selection (Layout: Karten, Buttons, Spieler-Indikator)
- visual-direction.md §1, §8 (Dark panels, parchment text, System-Serif)
- visual-semantics.md §1-§2 (Token-Farben, P1=rot, P2=blau)
- GENERATED_SPECS.md §Army-Rosters (4 Roster-JSONs + Schema + Facts)
- DATA_RULES.md C1-C14 (Constraints für Roster-Validierung)
- GAME_VISION.md §2, §4 (Setup, Army-Selection — was der Spieler sieht + tut)

## G3: SETUP
_(folgt in G3-Planung)_

## G4-G9
_(folgen)


## 05-lessons — V2-Fehlerwissen (wird von @planner pro Gate ergaenzt)

- Wird beim ersten SPEC_INDEX-Durchlauf automatisch befuellt.
- Pro Gate: relevante Lessons aus specs/05-lessons/ zuweisen.
- z.B. G5 (Charge): evade-solver.md, charge-contact.md