# GATE_PLAN — G3a: CORE INFRASTRUCTURE (STATE_MACHINE)

@gate: G3a | @version: 1 | @generated: 2026-08-05 | @profile: STATE_MACHINE
@parent-gate: G3 | @trace-scope: Keine direkten GAME_VISION-§2-Schritte — Foundation für die gesamte Setup-State-Machine. Nach SPEC_TRACE-Profilmatrix STATE_MACHINE: NUR konkrete relevante §2-Schritte des Gate-Scope. G3a stellt Typen, Dice-Engine, Konstanten, Roster-Resolver und State-Initialisierung bereit — alle nachfolgenden Sub-Gates (G3b–G3f) konsumieren diese Infrastruktur.
@actions-active: 5 (Infrastruktur-Bündel + A01–A04 State-Skelett). Infrastruktur zählt als 1 Aktion für [2.0]-Split-Zählung, da sie die technische Voraussetzung für alle Golden-Actions A01–A15 ist.
@subtasks: 5 (G3a-A…E)

---

## §Post-Gate Playable State

Nach G3a ist KEIN spielerischer State sichtbar — die Infrastruktur ist engine-ready:
- `GameSetupState`-Type definiert, `AppState.game: GameSetupState | null` kompiliert
- `DiceEngine` Interface + `roll1D6`/`roll2D6`/`rollCustom` in `src/engine/core/dice.ts`
- Setup-Constants (Battlefield, Sektoren, Deployment-Zonen, Command-Ranges) in `src/constants/setup.ts`
- `resolveRosterToUnits()` expandiert PrebuiltRoster → UnitInstance[]
- `START_SETUP` initialisiert `game` von `null` auf `GameSetupState` mit `phase: 'initiative'`
- `game-state.ts` von 299 Z → ≤200 Z (Setup-Reducer extrahiert nach `setup-reducer.ts`)

---

## Relevante Specs (G3a)

| Spec | §§ |
|------|-----|
| `phase-setup.md` | §setup-sequence, §initiative-actions, §deployment-actions, §end-condition, §hidden-info-transition |
| `hidden-info.md` | §core-private-data, §canonical-state-vs-player-view |
| `terrain-and-setup.md` | §sectors, §deployment-zone-standard, §deployment |
| `data-flow.md` | §1–3 (Intent→Reducer→State→UI, Immutability) |
| `standard-200.md` | §battlefield-dimensions |
| `command-and-cp.md` | §command-range-values |
| `units-and-bases.md` | §base-profile |
| `capability-states.md` | §1–3 |
| `AGENTS.md` | Constraint 9 (deterministisches RNG, seeded, injiziert) |

### Daten (Stufe 2)
`data/profile-protection-cohesion-mapping.json`, `data/terrain-region-model.json`, `data/army-list-region-mapping.json`, `data/tables/Table_Page_7.json`, `data/tables/Table_Page_22.json`, `data/prebuilt-armies/*.200pt.json`

---

## Subtasks

### G3a-A: Domain-Types — GameSetupState + Setup-Types
- **Dateien:** `src/domain/types.ts` (ÄNDERN: +~120 Z), `src/domain/__tests__/setup-types.test.ts` (NEU)
- **Worker:** @worker-pro (Domain-Start)
- **Designer:** NEIN | **Rules-Reviewer:** JA (@rule: F48, F49, F50, F52, F53, F54, F55, F110, F111, F112, F126, F127, F128, F135, F25)
- **SPEC_BRIEF:** Siehe SPEC_BRIEF_G3.md §G3a-A
- **Abhängigkeiten:** Keine (first)
- **Features:** 1 (Setup-Types)
- **Tests:** (1) `SetupPhase` Enum; (2) `GameSetupState` mit allen Sub-States; (3) `TerrainPiece`; (4) `BattlePlan`-Exklusivität; (5) `AppState.game` assignable

### G3a-B: Dice-Engine — Gemeinsame Würfel-Infrastruktur
- **Dateien:** `src/engine/core/dice.ts` (NEU: ≤100 Z), `src/engine/core/__tests__/dice.test.ts` (NEU: ≤100 Z)
- **Worker:** @worker-pro (neue Engine-Domain)
- **Designer:** NEIN | **Rules-Reviewer:** NEIN (reine Infrastruktur, keine @rule factIds)
- **SPEC_BRIEF:** Siehe SPEC_BRIEF_G3.md §G3a-B
- **Abhängigkeiten:** G3a-A (Typen für `DiceResult`)
- **Features:** 1 (Dice-Engine)
- **Tests:** (1) `rollInitiativeD6` 1–6; (2) `roll2D6` 2–12; (3) deterministisch; (4) injizierbar

### G3a-C: Setup-Constants — Terrain, Sektoren, Deployment-Zonen
- **Dateien:** `src/constants/setup.ts` (NEU: ≤150 Z), `src/constants/__tests__/setup-constants.test.ts` (NEU: ≤80 Z)
- **Worker:** @worker
- **Designer:** NEIN | **Rules-Reviewer:** JA (@rule: F18, F63, F64, F65, F66, F126, F129, F37)
- **SPEC_BRIEF:** Siehe SPEC_BRIEF_G3.md §G3a-C
- **Abhängigkeiten:** G3a-A (Typen)
- **Features:** 1 (Setup-Constants)
- **Tests:** (1) BATTLEFIELD 30×20; (2) SECTORS 6×10×10; (3) DEPLOYMENT_ZONE_STANDARD; (4) COMMAND_RANGES; (5) SETUP_PHASE_ORDER

### G3a-D: Roster→UnitInstance-Resolver + Protection/Cohesion-Loader
- **Dateien:** `src/engine/setup/roster-resolver.ts` (NEU: ≤150 Z), `src/engine/setup/__tests__/roster-resolver.test.ts` (NEU: ≤150 Z)
- **Worker:** @worker-pro (neue Engine-Domain)
- **Designer:** NEIN | **Rules-Reviewer:** JA (@rule: F41, F47, `data/profile-protection-cohesion-mapping.json` Stufe 2, `data/tables/Table_Page_7.json`)
- **SPEC_BRIEF:** Siehe SPEC_BRIEF_G3.md §G3a-D
- **Abhängigkeiten:** G3a-A (UnitInstance-Type), G3a-C (BaseProfile)
- **Features:** 1 (Roster-Resolver)
- **Tests:** (1) 27 UnitInstances (Assyrian); (2) stabile IDs; (3) Protection/Cohesion korrekt; (4) BaseProfile korrekt; (5) maxCohesion===cohesion

### G3a-E: Setup-State-Initialisierung + Reducer-Extraktion + START_SETUP-Erweiterung
- **Dateien:** `src/state/setup-reducer.ts` (NEU: ≤250 Z), `src/state/game-state.ts` (ÄNDERN: −~180 Z Extraktion → ~160 Z), `src/state/__tests__/setup-reducer.test.ts` (NEU: ≤150 Z)
- **Worker:** @worker-pro (State-Refactoring)
- **Designer:** NEIN | **Rules-Reviewer:** JA (@rule: F05, F06, F48, F54, F55, F25)
- **SPEC_BRIEF:** Siehe SPEC_BRIEF_G3.md §G3a-E
- **Abhängigkeiten:** G3a-A (Types), G3a-D (Roster-Resolver)
- **Features:** 1 (State-Init + Reducer-Extraktion)
- **Tests:** (1) START_SETUP initialisiert game; (2) Roster-Resolver-Integration; (3) Immutability; (4) Delegation an setup-reducer; (5) game-state.ts ≤200 Z

---

## Abhängigkeiten zu anderen Sub-Gates

G3a MUSS ZUERST gebaut werden. Alle nachfolgenden Sub-Gates (G3b–G3f) importieren:
- Types aus G3a-A
- Dice-Engine aus G3a-B
- Constants aus G3a-C
- UnitInstances via G3a-D (Roster-Resolver)
- State/Reducer aus G3a-E

G3a hat KEINE Abhängigkeiten zu anderen Sub-Gates.

---

## Capability-Manifest (nach G3a)

`setup.initiative`, `setup.terrain`, `setup.deployment`, `setup.privacy` bleiben vorerst `'placeholder'`. Werden in G3f-D auf `'playable'` gesetzt.

---

## SELBSTCHECK

| Check | Ergebnis |
|-------|:---:|
| ☐ ≤5 aktive Aktionen? | ✅ 5 (Infra + A01–A04 Skelett) |
| ☐ ≤5 Subtasks? | ✅ 5 |
| ☐ @profile gesetzt? | ✅ STATE_MACHINE |
| ☐ Trace-Scope konsistent mit Profilmatrix? | ✅ Foundation-Scope, keine Gameplay-Schritte |
| ☐ Jeder Subtask ≤3 Dateien? | ✅ Max 3 (G3a-E) |
| ☐ Kein PASS_2? | ✅ |
| ☐ Gemeinsame Infrastruktur VOR Verbrauchern? | ✅ Dice-Engine, Types, Constants, Resolver VOR allen G3b–G3f-Subtasks |
