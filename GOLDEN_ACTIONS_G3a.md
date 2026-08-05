# GOLDEN_ACTIONS — G3a: CORE INFRASTRUCTURE (STATE_MACHINE)

@gate: G3a
@version: 2
@generated: 2026-08-05
@profile: STATE_MACHINE
@parent-gate: G3
@step: Pipeline [0.8] GOLDEN_ACTIONS — Sub-Gate G3a
@scope: Foundation-/Setup-Handoff-Scope. **Ausschliesslich Foundation-Aktionen** (Setup-State-Schema, Dice-Engine, Setup-Konstanten, Roster→UnitInstances, Setup-State initialisieren). **Keine direkten Initiative-/Terrain-/Deployment-Spielaktionen in G3a** — diese werden erst ab G3b–G3f spielbar.
@actions-active: 5 — alle MVP-Klasse **AUTO** (Infrastruktur-Bereitstellung, kein Spieler-Input, kein sichtbarer Canvas-Effekt).
@implementation: **v2 — alle 5 Aktionen ✅ implementiert** (G3a-A01→G3a-A, G3a-A02→G3a-B, G3a-A03→G3a-C, G3a-A04→G3a-D, G3a-A05→G3a-E). Nachweis: SMOKE_REPORT_G3a.md (PASS, 10/10 State-Uebergaenge) + Code-Artefakte (siehe §Implementierungsstatus). **Keine Gameplay-/PASS_2-Aktionen hinzugefuegt.**
@user-gate: MVP-Klassen (alle AUTO) werden in Schritt [0.85] bestaetigt und sind danach GESPERRT.
@trace-scope: Keine GAME_VISION-§2-Gameplay-Schritte (I15) — Foundation-/Setup-Handoff-Quellen gemaess AGENTS.md SPEC_TRACE-Profilmatrix STATE_MACHINE. Schritt 10 „SPIEL STARTEN" wird NICHT als G3a-Gameplay-Schritt verwendet.
@source-scope: GATE_PLAN_G3a.md, DATA_BRIEF_G3a.md, FACT_AUDIT_G3a.md, VISION_DATA_REVIEW_G3a.md, INTERACTION_BRIEF_G3a.md, AGENTS.md, specs/03-game-flow/feature-gates.md, specs/04-product/capability-states.md, architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md, specs/02-architektur/data-flow.md, specs/02-architektur/phase-contracts.md, specs/05-lessons/state-architecture.md

> **Hinweis [INTERACTION_BRIEF_G3a.md]:** existiert seit @version 1 (Plan-Review N02 geschlossen). G3a hat KEINE UI-Interaktionen. Der Foundation-Handoff (START_SETUP → `game: GameSetupState` mit `phase: 'initiative'`, G3a-A05) ist eine STATE-HANDOFF-Transition der State-Machine — **KEINE UI-Interaktion** und wird NICHT als UI-Flow gefuehrt. Jede Aktion hat eine konkrete @source (I16).

## Aktionen

| ID | Aktion (VERB + OBJEKT) | MVP-Klasse | Status | @source |
|---|---|---|---|---|
| **G3a-A01** | SETUP-STATE-SCHEMA DEFINIEREN — `SetupPhase`-Enum (11 Werte: initiative → complete), `GameSetupState` + Sub-States (initiative, region, terrainPieces, camps, battlePlans PRIVAT, ambushMarkers PRIVAT, deployment, dismounting, confirmed), `TerrainPiece`, `DeploymentState`, `BattlePlan`, `AmbushMarker`, `SetupAction`-Union; `AppState.game: null` → `GameSetupState \| null` in `src/domain/types.ts` | AUTO | ✅ implementiert in G3a-A | @source: `GATE_PLAN_G3a.md` §Subtask G3a-A; `DATA_BRIEF_G3a.md` §2.8 (IST-Types: `AppState.game: null` Z.130), §3.1 (Output-Types); `SPEC_BRIEF_G3.md` §G3a-A; `phase-setup.md` §setup-sequence, §initiative-actions, §deployment-actions, §end-condition, §hidden-info-transition; `terrain-and-setup.md` §sectors, §deployment, §battle-plan, §ambushes; `hidden-info.md` §core-private-data, §canonical-state-vs-player-view; `capability-states.md` §1–3; `ADR-005`; @fact: F48, F49, F50, F52, F53, F54, F55, F110, F111, F112, F126, F127, F128, F135, F25 |
| **G3a-A02** | DICE-ENGINE BEREITSTELLEN — `DiceEngine`-Interface + `roll1D6`/`roll2D6`/`rollCustom` in `src/engine/core/dice.ts` (seeded, injiziert, immutable `(rng) → { result, nextRng }`); wrappt existierendes `SeededRng`/`rollD6`/`nextRandom` aus `rng.ts` | AUTO | ✅ implementiert in G3a-B | @source: `GATE_PLAN_G3a.md` §Subtask G3a-B; `DATA_BRIEF_G3a.md` §2.6 („✅ PERFEKT WRAPPBAR"), §3.2 (Output-Interface); `SPEC_BRIEF_G3.md` §G3a-B; `AGENTS.md` Constraint 9 (deterministisches RNG, seeded, injiziert); `data-flow.md` §1 (Pure Functions); @spec `src/engine/core/rng.ts` (rollD6 Z.116–119, nextRandom Z.104–107); @fact: KEINE (reine Infrastruktur — `FACT_AUDIT_G3a.md` §2.2) |
| **G3a-A03** | SETUP-KONSTANTEN DEFINIEREN — `BATTLEFIELD` {30,20}, `SECTORS` 6×10×10, `DEPLOYMENT_ZONE_STANDARD` (Light ≤7 UD Edge/0 UD Flanke, andere ≤5 UD/≥4 UD Flanke), `COMMAND_RANGES` {ordinary: 4, competent: 6, brilliant: 8}, `SETUP_PHASE_ORDER`, `SNAP_GRID_UD` 0.1 in `src/constants/setup.ts` (referenziert `BATTLEFIELD_WIDTH_UD`/`DEPTH_UD` aus `standard-200.ts`, dupliziert NICHT) | AUTO | ✅ implementiert in G3a-C | @source: `GATE_PLAN_G3a.md` §Subtask G3a-C; `DATA_BRIEF_G3a.md` §3.3 (Werte-Tabelle mit @source je Konstante); `SPEC_BRIEF_G3.md` §G3a-C; `standard-200.md` §battlefield-dimensions; `terrain-and-setup.md` §sectors, §deployment-zone-standard; `command-and-cp.md` §command-range-values; `phase-setup.md` §setup-sequence; `capability-states.md` §1–3; @fact: F18, F63, F126, F129, F37, F64, F65, F66; `SNAP_GRID_UD = 0.1` = User-Designentscheidung/Testkonstante, KEINE Regelquelle (`DATA_BRIEF_G3a.md` §3.3) |
| **G3a-A04** | ROSTER→UNITINSTANCES AUFLOESEN — `resolveRosterToUnits()` in `src/engine/setup/roster-resolver.ts`: expandiert `PrebuiltRoster.corps[].units[].count` → N `UnitInstance` mit stabilen IDs `{corpsId}-{entryName}-{n}`, befuellt `protection`/`cohesion`/`maxCohesion` (=cohesion) aus `profile-protection-cohesion-mapping.json` und `baseProfile` aus `Table_Page_7.json` (internes `TroopCategory`→Table-Zeilen-Mapping, 13 Zeilen); Pose-Default `{0,0,0}`, setzt KEINE Positionen (Modellgrenze) | AUTO | ✅ implementiert in G3a-D | @source: `GATE_PLAN_G3a.md` §Subtask G3a-D; `DATA_BRIEF_G3a.md` §2.1 (Roster-Schema, Assyrian-Referenz 27 UnitInstances), §2.2 (Mapping 25 entries), §2.3 (Table_Page_7 12 Zeilen + Mapping-Tabelle), §3.4 (Expansions-Logik), §5 Fallstricke 1–4, §3 Modellgrenze (KEINE Positionen); `SPEC_BRIEF_G3.md` §G3a-D; `units-and-bases.md` §base-profile; @data (Stufe 2): `data/prebuilt-armies/*.200pt.json` (6 Roster), `data/profile-protection-cohesion-mapping.json` (25, source-locked), `data/tables/Table_Page_7.json` (12, user-transcribed); @fact: F41, F47; @source `src/domain/types.ts` (UnitInstance, PrebuiltRoster) |
| **G3a-A05** | SETUP-STATE INITIALISIEREN — `START_SETUP`-Case erweitert um `createInitialSetupState(p1Roster, p2Roster)`: ruft `resolveRosterToUnits()` fuer beide Roster, setzt `game: GameSetupState` mit `phase: 'initiative'` und leeren Sub-States; `reduceSetupState()` nach `src/state/setup-reducer.ts` extrahiert (immutable Spread-Pattern, `game-state.ts` delegiert Setup-Actions); `game-state.ts` 299 Z → ≤200 Z | AUTO | ✅ implementiert in G3a-E | @source: `GATE_PLAN_G3a.md` §Subtask G3a-E (Foundation-Handoff START_SETUP); `DATA_BRIEF_G3a.md` §2.8 (IST: `START_SETUP` initialisiert kein game), §3.5 (Was G3a-E tun muss), §8 Fallstrick 5 (Private State nicht im UI-State); `SPEC_BRIEF_G3.md` §G3a-E; `data-flow.md` §1–3 (Intent→Reducer→State→UI, Immutability); `phase-contracts.md` §Phase: Setup (Subphasen 1–11, End Condition, Hidden Info Regeln); `specs/05-lessons/state-architecture.md` §constraint (Phasen-State-Shape, Selector-Disziplin, Reducer-Disziplin); `capability-states.md` §1–3; `ADR-005`; @fact: F05, F06, F48, F54, F55, F25; @source `src/state/game-state.ts` (START_SETUP Z.220–236, `game: null` Z.130) |

---

## Implementierungsstatus (v2 — alle 5 Aktionen ✅)

Alle 5 Foundation-AUTO-Aktionen sind in G3a-A…E implementiert. Nachweis je Aktion (Subtask, Implementierungsdateien, Tests, Smoke-Beleg). Es wurden KEINE Gameplay-/PASS_2-Aktionen hinzugefuegt (Scope unveraendert).

| Aktion | Subtask | Implementierungsdateien (IST-Code) | Test-Datei | Smoke-Beleg |
|---|---|---|---|---|
| **G3a-A01** | G3a-A | `src/domain/types.ts` — `SetupPhase`-Enum (Z.134–140), `InitiativeState` (Z.142–151), `TerrainPiece` (Z.153–161), `BattlePlan` (Z.163–168), `AmbushMarker` (Z.170–176), `DeploymentState` (Z.178–187), `DismountingState` (Z.189–193), `GameSetupState` (Z.195–208), `AppState.game: GameSetupState \| null` (Z.130); `SetupAction`-Union in `src/state/setup-reducer.ts` (Z.11–12) | `src/domain/__tests__/setup-types.test.ts` | SMOKE_REPORT_G3a.md §Quellen (`src/domain/types.ts` — Shape Z.196–208, Enum Z.135–140, `game` Z.130) |
| **G3a-A02** | G3a-B | `src/engine/core/dice.ts` — `DiceResult` (Z.11–14), `DiceEngine`-Interface (Z.23–30), `diceEngine` (Z.38–48); wrappt `rollD6`/`nextRandom` aus `src/engine/core/rng.ts` (immutabel `(rng) → { result, nextRng }`) | `src/engine/core/__tests__/dice.test.ts` | SMOKE_REPORT_G3a.md (Dice-Infrastruktur wird von Folgegates konsumiert) |
| **G3a-A03** | G3a-C | `src/constants/setup.ts` — `BATTLEFIELD` (Z.8–11), `SECTORS` (Z.25–32), `DEPLOYMENT_ZONE_STANDARD` (Z.37–40), `COMMAND_RANGE` (Z.53–57), `SNAP_GRID_UD` (Z.137), `SETUP_PHASE_ORDER` (Z.142); referenziert `BATTLEFIELD_WIDTH_UD`/`DEPTH_UD` aus `standard-200.ts` (Z.2, nicht dupliziert) | `src/constants/__tests__/setup-constants.test.ts` | SMOKE_REPORT_G3a.md (Konstanten-Grundlage fuer Setup-State) |
| **G3a-A04** | G3a-D | `src/engine/setup/roster-resolver.ts` — `CATEGORY_TO_BASE_MAP` (Z.24–38, 13 Zeilen), `DEFAULT_POSE` (Z.42, `{0,0,0}`), `resolveRosterToUnits()` (Z.80–131: Expansion `count`→N, stabile IDs, protection/cohesion/baseProfile, `maxCohesion === cohesion`, KEINE Positionen) | `src/engine/setup/__tests__/roster-resolver.test.ts` | SMOKE_REPORT_G3a.md (Resolver-Inputs: 6 valide Roster, Mapping 25, Table_Page_7 12) |
| **G3a-A05** | G3a-E | `src/state/setup-reducer.ts` — `isSetupAction()` (Z.20–22), `createInitialSetupState()` (Z.32–57, `phase: 'initiative'`, alle Sub-States leer), `reduceSetupState()` (Z.67–78, immutable/Identity); `src/state/game-state.ts` — `START_SETUP`-Case (Z.127–138: Guard `selectCanStartSetup`, `createInitialSetupState`, Screen `setup`, `lifecycle.phase: 'setup'`), default-Delegation (Z.149–156); **158 Z ≤ 200 Z** | `src/state/__tests__/setup-reducer.test.ts` | SMOKE_REPORT_G3a.md — PASS, 10/10 Uebergaenge (START_SETUP → `game` mit `phase='initiative'`, Schritt 7); §Immutability |

@source (Implementierungsnachweis): SMOKE_REPORT_G3a.md (Sequenz + Guards + Immutability + Quellen); `src/domain/types.ts`; `src/engine/core/dice.ts`; `src/engine/core/rng.ts`; `src/constants/setup.ts`; `src/constants/standard-200.ts`; `src/engine/setup/roster-resolver.ts`; `src/state/setup-reducer.ts`; `src/state/game-state.ts`; `src/state/army-selection-state.ts` (selectCanStartSetup Z.52–56); Test-Dateien in `src/domain/__tests__/`, `src/engine/core/__tests__/`, `src/constants/__tests__/`, `src/engine/setup/__tests__/`, `src/state/__tests__/`; GATE_PLAN_G3a.md §Subtask-Dateien

---

## Keine Spieler-Aktionen in G3a (bewusste Abgrenzung)

| In G3a AUSGESCHLOSSEN | Spielbar ab | @source |
|---|---|---|
| INITIATIVE berechnen/wuerfeln, ROLLE waehlen, REGION waehlen | G3c-A (Initiative-Engine + Region-Engine) | `GATE_PLAN_G3a.md` §Abhaengigkeiten („G3b–G3f importieren ... Dice-Engine aus G3a-B"); `VISION_DATA_REVIEW_G3a.md` §2 (Spielbar ab G3b–G3c) |
| TERRAIN auswaehlen / platzieren / anpassen | G3b-A (Terrain-Engine), G3b-B/C (Terrain-UI) | `GATE_PLAN_G3a.md` §Abhaengigkeiten; `VISION_DATA_REVIEW_G3a.md` §2 (Spielbar ab G3b) |
| CAMP platzieren | G3b-D (Camp-Engine + Camp-UI) | `GATE_PLAN_G3a.md` §Abhaengigkeiten; `VISION_DATA_REVIEW_G3a.md` §2 (Spielbar ab G3c) |
| BATTLE PLAN deklarieren, AMBUSH-MARKER platzieren, PRIVACY-Handoff | G3c-B (Battle-Plan-Engine + Hidden-Info + Privacy-Engine), G3c-C (UI) | `GATE_PLAN_G3a.md` §Abhaengigkeiten; `VISION_DATA_REVIEW_G3a.md` §2 (Spielbar ab G3d) |
| CORPS deployen, DISMOUNTING entscheiden, CONFIRM_SETUP → BATTLE | G3d-A/B/C (Deployment, Dismounting, Setup-Abschluss) | `GATE_PLAN_G3a.md` §Abhaengigkeiten; `VISION_DATA_REVIEW_G3a.md` §2 (Spielbar ab G3d/G3e) |

@source: `GATE_PLAN_G3a.md` §Post-Gate Playable State („Nach G3a ist KEIN spielerischer State sichtbar — die Infrastruktur ist engine-ready"), §Abhaengigkeiten zu anderen Sub-Gates; `VISION_DATA_REVIEW_G3a.md` §1, §2; `SPEC_TRACE_G3a.md` §Keine GAME_VISION-§2-Tracezeilen; `SPEC_BRIEF_G3.md` (G3b–G3d-Sektionen enthalten die Spielaktionen)

---

## Foundation-/Setup-Handoff-Quellen (Scope-Quellen, I16)

- `GATE_PLAN_G3a.md` (@version 1, @profile STATE_MACHINE) — Subtask-Liste G3a-A…E, §Post-Gate Playable State, §Capability-Manifest (setup.* bleibt 'placeholder' bis G3f-D). @source: GATE_PLAN_G3a.md
- `DATA_BRIEF_G3a.md` (@version 1) — Daten-Inventar + Eignung je Subtask, Gaps (#1–#11), Fallstricke (1–11), Daten→Code-Mapping §3. @source: DATA_BRIEF_G3a.md
- `FACT_AUDIT_G3a.md` (@version 1) — 26/26 factIds vorhanden, 2/2 Daten-Artefakte, 0 Blocker; GAP-01 (Strategist-CV), GAP-02 (Region-Mapping, nicht G3a-blockierend), GAP-03 (Terrain-Groessen). @source: FACT_AUDIT_G3a.md
- `VISION_DATA_REVIEW_G3a.md` (@version 1) — ✅ APPROVED; §2 Abgrenzung G3a = Infrastruktur; §3 Daten-Eignung je Subtask; §4 nicht-blockierende Gaps. @source: VISION_DATA_REVIEW_G3a.md
- `INTERACTION_BRIEF_G3a.md` (@version 1) — existiert als Quelle; G3a hat KEINE UI-Interaktionen; Foundation-Handoff = State-Transition, KEINE UI-Interaktion. @source: INTERACTION_BRIEF_G3a.md
- `AGENTS.md` — SPEC_TRACE-Profilmatrix (STATE_MACHINE), Constraint 9 (seeded RNG), I15 (keine §2-Vollbelegung), I16 (jede Aktion mit @source), Minimum-First-Prinzip. @source: AGENTS.md
- `specs/03-game-flow/feature-gates.md` — G3-Setup-Minors P1–P5 (Feature-Schritte der Setup-State-Machine). @source: feature-gates.md
- `specs/04-product/capability-states.md` — §1 Feature-Gate-Matrix, §2 State-Definitionen, §3 Regeln (kein Phasen-Bypass, kein Placeholder-State mutiert Canonical State). @source: capability-states.md
- `architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md` — placeholder→inspectable→available→playable; Capability Manifest; „The phase registry rejects a transition into a phase whose required capability is unavailable". @source: ADR-005
- `specs/02-architektur/data-flow.md` — Intent→Resolver→Reducer→State→UI; Immutability; Pure Functions. @source: data-flow.md
- `specs/02-architektur/phase-contracts.md` — §Phase: Setup (Ziel, Inputs, Subphasen 1–11, Outputs, End Condition, Hidden Info Regeln). @source: phase-contracts.md
- `specs/05-lessons/state-architecture.md` — §constraint (Phasen-State-Shape, Selectors, Reducer-Disziplin, keine UI-Entscheidungen im State, keine Switch-Monolithen). @source: state-architecture.md

---

## Aktive Datenbasis (G3a)

- 6 valide Prebuilt-Roster `data/prebuilt-armies/*.200pt.json` — Resolver-Input (G3a-A04). Assyrian-Referenz: 3 Corps, 11 profileType-Strings, 27 UnitInstances. @source: DATA_BRIEF_G3a.md §2.1
- `data/profile-protection-cohesion-mapping.json` (25 entries, `status: source-locked`, Fussnoten geparst) — Protection/Cohesion je UnitInstance (G3a-A04). @source: DATA_BRIEF_G3a.md §2.2
- `data/tables/Table_Page_7.json` (12 rows, `status: user-transcribed`) — BaseProfile je UnitInstance (G3a-A04); `TroopCategory`→Table-Zeilen-Mapping wird im Resolver hartcodiert. @source: DATA_BRIEF_G3a.md §2.3
- `src/engine/core/rng.ts` — `SeededRng`, `rollD6`, `nextRandom`; wird von `dice.ts` immutabel gewrappt (G3a-A02). @source: DATA_BRIEF_G3a.md §2.6
- `src/constants/standard-200.ts` — `BATTLEFIELD_WIDTH_UD` (30), `BATTLEFIELD_DEPTH_UD` (20); von G3a-C referenziert (G3a-A03). @source: DATA_BRIEF_G3a.md §2.7
- `src/domain/types.ts` — `UnitInstance`, `PrebuiltRoster` (G3a-A01/A04); `AppState.game: null` → `GameSetupState | null` (G3a-A01/A05). @source: DATA_BRIEF_G3a.md §2.8
- `src/state/game-state.ts` — `START_SETUP`-Case (Z.220–236) und CAPABILITY_MANIFEST (setup.* = 'placeholder'); G3a-A05 erweitert und extrahiert. @source: DATA_BRIEF_G3a.md §3.5
- 26 validierte factIds (F05, F06, F18, F25, F37, F41, F47–F55, F63–F66, F110–F112, F126–F129, F135). @source: FACT_AUDIT_G3a.md §5 Coverage-Matrix
