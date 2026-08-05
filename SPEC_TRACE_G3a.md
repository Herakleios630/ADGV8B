# SPEC_TRACE — G3a: CORE INFRASTRUCTURE (STATE_MACHINE)

@gate: G3a
@version: 1
@generated: 2026-08-05
@profile: STATE_MACHINE
@parent-gate: G3
@step: Pipeline [0.75] SPEC_TRACE — Sub-Gate G3a
@scope: Foundation-/Setup-Handoff-Scope. **KEINE direkten GAME_VISION-§2-Gameplay-Tracezeilen.** Nach SPEC_TRACE-Profilmatrix STATE_MACHINE: NUR konkrete relevante §2-Schritte des Gate-Scope. Der G3a-Scope (aus GATE_PLAN_G3a.md @trace-scope) enthaelt KEINE §2-Gameplay-Schritte — G3a liefert reine Infrastruktur (Typen, Dice-Engine, Konstanten, Roster-Resolver, State-Initialisierung) fuer die Sub-Gates G3b–G3f. Schritt 10 „SPIEL STARTEN" wird NICHT als G3a-Gameplay-Schritt verwendet (Foundation-Handoff-Regel).
@source-scope: GATE_PLAN_G3a.md, DATA_BRIEF_G3a.md, FACT_AUDIT_G3a.md, VISION_DATA_REVIEW_G3a.md, INTERACTION_BRIEF_G3a.md, AGENTS.md (SPEC_TRACE-Profilmatrix STATE_MACHINE), specs/03-game-flow/feature-gates.md, specs/04-product/capability-states.md, architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md, specs/02-architektur/data-flow.md, specs/02-architektur/phase-contracts.md, specs/05-lessons/state-architecture.md

> **Verbindlicher Hinweis [INTERACTION_BRIEF_G3a.md]:** G3a hat KEINE UI-Interaktionen (kein Canvas, keine Spieler-Buttons, keine DOM-Attribute, keine Transient-Events). INTERACTION_BRIEF_G3a.md (@version 1) existiert als Quelle und dokumentiert diese Abwesenheit. Der **Foundation-Handoff** (START_SETUP → `game: GameSetupState`, G3a-E) ist eine STATE-HANDOFF-Transition der State-Machine — **KEINE UI-Interaktion**. Er wird in G3a weder als UI-Flow noch als Transient-Ereignis gefuehrt.

---

## Foundation-Trace (Infrastruktur-Bausteine — KEINE §2-Tracezeilen)

Die folgende Tabelle traciert die G3a-Infrastruktur gegen die Foundation-/Setup-Handoff-Quellen. Die Spalte „Vorbereitete Setup-Phase" nennt NUR zur Orientierung, welche spaetere GAME_VISION-§2-Gameplay-Phase (spielbar ab G3b–G3f) den Baustein konsumiert — es sind **KEINE GAME_VISION-§2-Tracezeilen** dieses Gates (I15).

| G3a-Baustein | Subtask | Vorbereitete Setup-Phase (spaeter spielbar) | Gelesene Foundation-Quellen | §§ / @fact / @data |
|---|---|---|---|---|
| `SetupPhase`-Enum (11 Werte: initiative → complete), `GameSetupState` (phase, initiative, region, terrainPieces, camps, battlePlans PRIVAT, ambushMarkers PRIVAT, deployment, dismounting, confirmed), `TerrainPiece`, `DeploymentState`, `BattlePlan`, `AmbushMarker`, `SetupAction` | G3a-A | Schritte 2–9 (Initiative → Dismounting) | GATE_PLAN_G3a.md §Subtask G3a-A; DATA_BRIEF_G3a.md §2.8/§3.1; SPEC_BRIEF_G3.md §G3a-A; phase-setup.md §setup-sequence, §initiative-actions, §deployment-actions, §end-condition, §hidden-info-transition; terrain-and-setup.md §sectors, §deployment, §battle-plan, §ambushes; hidden-info.md §core-private-data, §canonical-state-vs-player-view; capability-states.md §1–3; ADR-005 | @fact F48, F49, F50, F52, F53, F54, F55, F110, F111, F112, F126, F127, F128, F135, F25; @source `src/domain/types.ts` (252 Z, `AppState.game: null` Z.130) |
| `DiceEngine`-Interface + `roll1D6`/`roll2D6`/`rollCustom` in `src/engine/core/dice.ts` (seeded & injiziert) | G3a-B | Initiative (Schritt 2); Terrain-Platzierung/Adjustments (Schritt 4); Schnittstelle fuer CP/Shooting/Melee (G4+) | GATE_PLAN_G3a.md §Subtask G3a-B; DATA_BRIEF_G3a.md §2.6/§3.2; SPEC_BRIEF_G3.md §G3a-B; AGENTS.md Constraint 9; data-flow.md §1–3; `src/engine/core/rng.ts` (SeededRng, rollD6, nextRandom) | @source AGENTS.md Constraint 9 (deterministisches RNG, seeded, injiziert); @spec `rng.ts` (rollD6 Z.116–119, nextRandom Z.104–107); @fact KEINE (reine Infrastruktur — FACT_AUDIT_G3a.md §2.2) |
| `BATTLEFIELD` 30×20, `SECTORS` 6×10×10, `DEPLOYMENT_ZONE_STANDARD` (Light ≤7 UD Edge/0 UD Flanke, andere ≤5 UD/≥4 UD Flanke), `COMMAND_RANGES` 4/6/8, `SETUP_PHASE_ORDER`, `SNAP_GRID_UD` 0.1 in `src/constants/setup.ts` | G3a-C | Terrain (Schritt 4), Camps (Schritt 5), Deployment (Schritt 8) | GATE_PLAN_G3a.md §Subtask G3a-C; DATA_BRIEF_G3a.md §2.7/§3.3; SPEC_BRIEF_G3.md §G3a-C; `src/constants/standard-200.ts` (BATTLEFIELD_WIDTH_UD/DEPTH_UD); standard-200.md §battlefield-dimensions; terrain-and-setup.md §sectors, §deployment-zone-standard; command-and-cp.md §command-range-values; phase-setup.md §setup-sequence | @fact F18, F63, F126, F129, F37, F64, F65, F66; @source `standard-200.ts` (referenzieren, nicht duplizieren); `SNAP_GRID_UD = 0.1` = User-Designentscheidung/Testkonstante, KEINE Regelquelle |
| `resolveRosterToUnits()` + Protection/Cohesion-Lookup + BaseProfile-Mapping in `src/engine/setup/roster-resolver.ts` | G3a-D | Deployment (Schritt 8): UnitInstances mit echten Daten (protection/cohesion/baseProfile) | GATE_PLAN_G3a.md §Subtask G3a-D; DATA_BRIEF_G3a.md §2.1/§2.2/§2.3/§3.4/§5; SPEC_BRIEF_G3.md §G3a-D; units-and-bases.md §base-profile; DATA_BRIEF_G3a.md §3 Modellgrenze (Resolver setzt KEINE Positionen) | @fact F41, F47; @data (Stufe 2) `data/prebuilt-armies/*.200pt.json` (6 Roster, Assyrian-Referenz 27 UnitInstances), `data/profile-protection-cohesion-mapping.json` (25 entries, source-locked), `data/tables/Table_Page_7.json` (12 Base Sizes, user-transcribed); @source `src/domain/types.ts` (UnitInstance, PrebuiltRoster) |
| `START_SETUP`-Erweiterung + `createInitialSetupState()` + `reduceSetupState()` in `src/state/setup-reducer.ts` / `src/state/game-state.ts` | G3a-E | Foundation-Handoff: Army-Selection → Setup-State mit `phase: 'initiative'`; Vorbereitung ALLER Setup-Phasen (G3b–G3f) | GATE_PLAN_G3a.md §Subtask G3a-E; DATA_BRIEF_G3a.md §2.8/§3.5; SPEC_BRIEF_G3.md §G3a-E; `src/state/game-state.ts` (START_SETUP-Case Z.220–236, `game: null` Z.130); data-flow.md §1–3 (Intent→Resolver→Reducer→State→UI, Immutability); phase-contracts.md §Phase: Setup (Inputs, Subphasen 1–11, Outputs, End Condition, Hidden Info Regeln); specs/05-lessons/state-architecture.md §constraint (Phasen-State-Shape, Selector-Disziplin, Reducer-Disziplin, keine UI-Entscheidungen im State); capability-states.md §1–3; ADR-005 | @fact F05, F06, F48, F54, F55, F25; @source CAPABILITY_MANIFEST (setup.* = 'placeholder' bis G3f-D) |

---

## Keine GAME_VISION-§2-Tracezeilen — bewusste Abgrenzung (I15)

| Kriterium | G3a |
|---|---|
| GAME_VISION-§2-Gameplay-Schritte im Gate-Scope | **0** (keine) |
| Begruendung | G3a ist reine Infrastruktur (STATE_MACHINE-Foundation). Nach SPEC_TRACE-Profilmatrix STATE_MACHINE: NUR konkrete relevante §2-Schritte des Gate-Scope. Der Scope aus GATE_PLAN_G3a.md @trace-scope ist „Keine direkten GAME_VISION-§2-Schritte — Foundation fuer die gesamte Setup-State-Machine". |
| Schritt 10 „SPIEL STARTEN" | NICHT als G3a-Gameplay-Schritt verwendet (Foundation-Handoff-Regel). G3a bereitet nur den Einstieg in die Setup-State-Machine vor (START_SETUP-Handoff, G3a-E). |
| Spielbare Aktionen nach G3a | **0** — „Nach G3a ist KEIN spielerischer State sichtbar — die Infrastruktur ist engine-ready" (GATE_PLAN_G3a.md §Post-Gate Playable State). |
| G3a-Baustein vs. §2-Schritt | Jeder G3a-Baustein traciert gegen Foundation-Quellen (GATE_PLAN/DATA_BRIEF/FACT_AUDIT/VISION_DATA_REVIEW/INTERACTION_BRIEF/AGENTS.md/feature-gates/capability-states/ADR-005/data-flow/phase-contracts/state-architecture), NICHT gegen GAME_VISION-§2 als direkte Tracezeile. |

@source: `AGENTS.md` §SPEC_TRACE-Profilmatrix (STATE_MACHINE); `GATE_PLAN_G3a.md` @trace-scope; `VISION_DATA_REVIEW_G3a.md` §1 („Es gibt KEINEN GAME_VISION-§2-Gameplay-Schritt, den G3a direkt abbildet"); `VISION_DATA_REVIEW_G3a.md` §2 (Abgrenzungstabelle „G3a = INFRASTRUKTUR", Spielbar ab G3b–G3f)

---

## Foundation-/Setup-Handoff-Quellen (Scope-Quellen, I15/I16)

- `GATE_PLAN_G3a.md` (@version 1, @profile STATE_MACHINE) — @trace-scope, §Post-Gate Playable State, §Subtasks G3a-A…E, §Abhaengigkeiten zu anderen Sub-Gates, §Capability-Manifest. @source: GATE_PLAN_G3a.md
- `DATA_BRIEF_G3a.md` (@version 1) — §1 Scope, §2 Daten-Inventar & Eignung, §3 Daten→Code Mapping je Subtask, §4 Gaps, §5 Fallstricke, §7 Quellen, §8 Fazit. @source: DATA_BRIEF_G3a.md
- `FACT_AUDIT_G3a.md` (@version 1) — §2 Fact-Inventar (26 unique factIds, 100% Coverage), §3 Quellen-Konsistenz, §4 Gaps, §5 Coverage-Matrix, §6 VERDICT (0 Blocker). @source: FACT_AUDIT_G3a.md
- `VISION_DATA_REVIEW_G3a.md` (@version 1) — §1 VERDICT APPROVED, §2 Abgrenzung gegen GAME_VISION §2, §3 Daten-Eignung je Subtask, §4 nicht-blockierende Gaps, §5 keine neuen Daten. @source: VISION_DATA_REVIEW_G3a.md
- `INTERACTION_BRIEF_G3a.md` (@version 1) — existiert als Quelle; G3a hat KEINE UI-Interaktionen; der Foundation-Handoff ist eine State-Transition, KEINE UI-Interaktion. @source: INTERACTION_BRIEF_G3a.md
- `AGENTS.md` — §SPEC_TRACE-Profilmatrix (STATE_MACHINE: NUR konkrete relevante §2-Schritte des Gate-Scope, KEINE Vollbelegung), Constraint 9 (deterministisches RNG), I15, I16. @source: AGENTS.md
- `specs/03-game-flow/feature-gates.md` — Gate-System, G3-Setup-Minors P1–P5 (P1: S1–S4 Format+Army+Privacy, P2: S5–S6 Initiative+Attacker/Defender, P3: S7–S9 Region+Terrain, P4: S10–S13 Camps+Plans+Ambush+Flank, P5: S14–S16 Deployment+Dismount+Confirm). @source: specs/03-game-flow/feature-gates.md
- `specs/04-product/capability-states.md` — §1 Feature-Gate-Matrix (placeholder→inspectable→available→playable), §2 State-Definitionen, §3 Regeln (kein Phasen-Bypass). @source: capability-states.md
- `architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md` — placeholder→inspectable→available→playable, Capability Manifest, „The phase registry rejects a transition into a phase whose required capability is unavailable". @source: ADR-005
- `specs/02-architektur/data-flow.md` — §1–3 Intent→Resolver→Reducer→State→UI, Immutability (Spread), Pure Functions. @source: data-flow.md
- `specs/02-architektur/phase-contracts.md` — §Phase: Setup (Ziel, Inputs, Subphasen 1–11 in Reihenfolge, Outputs, End Condition, Hidden Info Regeln, Contract Registry). @source: phase-contracts.md
- `specs/05-lessons/state-architecture.md` — §constraint (Phasen-spezifischer State-Shape, Selectors statt State-Destructuring, keine UI-Entscheidungen im State, Reducer-Disziplin — kein Switch-Monolit). @source: state-architecture.md

---

## Scope-relevante Datenquellen (Stufe 2 / Code-IST)

- `data/prebuilt-armies/*.200pt.json` — 6 valide 200-Punkt-Roster; Assyrian-Referenz: 3 Corps, 11 profileType-Strings, 27 UnitInstances nach Expansion. @source: DATA_BRIEF_G3a.md §2.1
- `data/profile-protection-cohesion-mapping.json` — 25 entries, `status: source-locked`, Fussnoten bereits geparst (parseRule Z.12); deckt alle 11 Assyrian-Strings ab. @source: DATA_BRIEF_G3a.md §2.2
- `data/tables/Table_Page_7.json` — 12 Zeilen Kategorie → `baseWidthUd` (alle 1.0 UD) / `baseDepthUd` (0.5/0.75/1.0/2.0), `status: user-transcribed`; Mapping `TroopCategory`→Table-Zeile wird im Resolver hartcodiert (13-Zeilen-Record). @source: DATA_BRIEF_G3a.md §2.3, §4 GAP-NB-1
- `src/engine/core/rng.ts` — `SeededRng`, `rollD6`, `nextRandom` (Dice-Engine wrappt diese immutabel). @source: DATA_BRIEF_G3a.md §2.6
- `src/constants/standard-200.ts` — `BATTLEFIELD_WIDTH_UD` (30), `BATTLEFIELD_DEPTH_UD` (20); G3a-C referenziert, nicht dupliziert. @source: DATA_BRIEF_G3a.md §2.7
- `src/domain/types.ts` — `UnitInstance`, `PrebuiltRoster`, `PrebuiltUnit`, `GamePhase` ('setup' bereits im Union); `AppState.game: null` (Z.130) → muss `GameSetupState | null` werden. @source: DATA_BRIEF_G3a.md §2.8
- `src/state/game-state.ts` — `START_SETUP`-Case (Z.220–236) wechselt Screen, initialisiert `game` NICHT (G3a-E); CAPABILITY_MANIFEST (Z.23–39) mit `setup.*` = 'placeholder'. @source: DATA_BRIEF_G3a.md §3.5; GATE_PLAN_G3a.md §Capability-Manifest
- Facts: 26 unique factIds (F05, F06, F18, F25, F37, F41, F47–F55, F63–F66, F110–F112, F126–F129, F135) aus `facts/setup/`, `facts/terrain-and-setup/`, `facts/standard-200/`, `facts/command-and-cp/`, `facts/data-flow/`, `facts/prebuilt-armies/`, `facts/troop-types/`. @source: FACT_AUDIT_G3a.md §5 Coverage-Matrix

---

@source: GATE_PLAN_G3a.md; DATA_BRIEF_G3a.md; FACT_AUDIT_G3a.md; VISION_DATA_REVIEW_G3a.md; INTERACTION_BRIEF_G3a.md; AGENTS.md (SPEC_TRACE-Profilmatrix STATE_MACHINE, Constraint 9, I15, I16); specs/03-game-flow/feature-gates.md; specs/04-product/capability-states.md; architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md; specs/02-architektur/data-flow.md; specs/02-architektur/phase-contracts.md; specs/05-lessons/state-architecture.md; alle genannten Daten-/Fact-/IST-Code-Quellen.
