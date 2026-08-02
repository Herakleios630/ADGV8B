# GATE_PLAN — G0: FOUNDATION

@gate: G0 | @version: 1 | @generated: 2026-08-02 | @profile: FOUNDATION
@trace-scope: KEINE GAME_VISION-§2-Gameplay-Schritte. Quellen: feature-gates, ADRs, capability-states, INTERACTION_BRIEF_G0.md, AGENTS.md I1. G0-Step 10 wird NICHT als G0-Gameplay-Schritt verwendet.
@source: AGENTS.md §SPEC_TRACE-Profilmatrix FOUNDATION; SPEC_TRACE_G0.md; GOLDEN_ACTIONS_G0.md; PLAYABILITY_REVIEW_G0.md

---

## Relevante Specs

| Spec | § | Inhalt |
|------|---|--------|
| `specs/03-game-flow/feature-gates.md` | §1-2, §5 | Gate-System, Major Gates (G0=Bootstrap), Gate-Release-Prozess |
| `specs/04-product/capability-states.md` | §1-3 | Feature-Gate Matrix, Capability State Definitions (placeholder→playable), Rules |
| `specs/04-product/product-vision.md` | §1-5 | Core Vision, Design-Prinzipien, Architektur-Trennung Rules/Product |
| `specs/01-regelwerk/troop-types.md` | §category, §quality, §protection, §cohesion | 13 Troop-Kategorien (Enum), 5 Attribute, Quality-Enum |
| `specs/01-regelwerk/standard-200.md` | §project-default, §profile-fields | 200 Pkt, 3 Corps, 30×20 UD, UD=4cm |
| `specs/01-regelwerk/units-and-bases.md` | §roster-schema, §base-profile-schema | Base-Dimensionen, Roster-Schema |
| `specs/01-regelwerk/army-composition.md` | §structure, §budget | 3 Corps, Commander, Camp, 200-Punkt-Budget |
| `specs/02-architektur/module-schema.md` | §1 (Schichtentrennung) | 5 Schichten: Engine/State/UI/Data/Constants, Pure Functions, Verbote |
| `specs/02-architektur/data-flow.md` | §1 (Core Sequence) | Intent→Resolver→Reducer→State→UI, Immutable State |
| `specs/02-architektur/naming-conventions.md` | §1-3 | Kebab-Case-Dateinamen, camelCase-Funktionen, Kein Enum (`as const`), Keine Abkürzungen |
| `specs/02-architektur/testing-strategie.md` | §1-2, §19 | Test-Pyramide, Engine-Tests, Test-Commands (`npm test`, `npx playwright test`) |
| `architecture/adrs/ADR-001-canonical-phase-barriers.md` | §Decision | Lifecycle Position, Pending Effects im State-Shape |
| `architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md` | §Decision, §Screen and Phase Model, §Required Capability Manifest | placeholder→playable, Capability Manifest, Phase-Registry |
| `architecture/adrs/ADR-006-geometry-coordinate-system.md` | §Decision, §Precision | xUd/yUd, facingDegrees [0,360), GEOMETRY_TOLERANCE_UD=1e-9, clockwise |
| `architecture/adrs/ADR-007-canonical-state-and-player-view.md` | §Decision | Trennung Canonical State / Player View |
| `architecture/adrs/ADR-010-deterministic-rng-and-replay-identity.md` | §Decision | Seeded RNG, rngSessionId, injiziert, keine global-random |
| `architecture/adrs/ADR-012-foundation-geometry-scenario-profile.md` | §Decision | Observation Request/Result, geometryPolicyId |
| `specs/05-lessons/state-architecture.md` | §mistake | Kein Monster-Reducer (kein 900-Zeilen-Switch), State/UI-Trennung |
| `specs/05-lessons/spec-duplication-dangerous.md` | §constraint | Eine Regel-Domäne = EINE autoritative Spec-Datei |

## IST-Code-Abgleich

| Kategorie | Vorhanden | Status |
|-----------|:---:|--------|
| `package.json` (Root) | ❌ | EXPECTED_BOOTSTRAP_REQUIRED — wird von G0 erstellt |
| `tsconfig.json` | ❌ | EXPECTED_BOOTSTRAP_REQUIRED |
| `index.html` | ❌ | EXPECTED_BOOTSTRAP_REQUIRED |
| `src/` | ❌ | EXPECTED_BOOTSTRAP_REQUIRED |
| `vitest.config.ts` | ❌ | Fehlt — wird von G0 erstellt |
| `src/domain/types.ts` | ❌ | Fehlt — Neue Datei, Ziel ≤400 Zeilen |
| `src/engine/core/` | ❌ | Fehlt — Neue Dateien, Ziel ≤200 Zeilen |
| `src/state/` | ❌ | Fehlt — Neue Datei, Ziel ≤300 Zeilen |
| `src/constants/` | ❌ | Fehlt — Neue Daten-Dateien, beliebig viele |
| `src/main.ts` | ❌ | Fehlt — Neue Datei, Ziel ≤400 Zeilen |
| Tests | ❌ | Fehlen — Werden pro Subtask erstellt |

**Größenprognose:** Alle Dateien sind NEU. Keine IST-Überschreitung möglich. Limits werden eingehalten (Types≤400, Engine≤200, State≤300, UI/Verdrahtung≤400).

## Benötigte Facts

| # | factId | Verwendung in Subtask |
|:--:|--------|----------------------|
| 1 | `product.feature-gates.g1-foundation` | G0-A, G0-D: Definiert G0-Inhalte, Key-Checkpoints |
| 2 | `product.feature-gates.structure` | G0-D: Sequenzielle Gate-Struktur |
| 3 | `operational.standard-200.battlefield-dimensions` | G0-B, G0-C1, G0-C-K: BATTLEFIELD_WIDTH_UD=30, DEPTH=20, UD_IN_CM=4 |
| 4 | `operational.standard-200.points-per-army` | G0-B: 200-Punkt-Konstante |
| 5 | `operational.standard-200.corps-per-army` | G0-B: 3 Corps |
| 6 | `operational.troop-types.categories` | G0-B, G0-C-K: 13 TroopCategory-Werte |
| 7 | `operational.troop-types.attributes` | G0-B: 5 Attribute (category, type, protection, cohesion, quality) |
| 8 | `operational.troop-types.quality` | G0-B: Quality-Enum (elite/ordinary/mediocre) |
| 9 | `operational.units-and-bases.base-profile-schema` | G0-B: BaseProfile-Typ |
| 10 | `operational.units-and-bases.roster-schema` | G0-B: Roster-Typ |
| 11 | `operational.army-composition.structure` | G0-B: Armee-Struktur |
| 12 | `operational.army-composition.budget` | G0-B: 200-Punkt-Budget |
| 13 | `operational.geometry.measurement-ud-scale` | G0-C1, G0-C-K: GEOMETRY_TOLERANCE_UD=1e-9 |
| 14 | `operational.geometry.orientation` | G0-C2, G0-C-K: Facing-Konvention (0°=rechts, 90°=unten) |
| 15 | `operational.data-flow.core-sequence` | G0-D: Intent→Reducer→State→UI |
| 16 | `operational.data-flow.immutable-state` | G0-D: State Immutability |
| 17 | `operational.module-schema.layer-architecture` | G0-A, G0-C1, G0-C2, G0-C3, G0-D, G0-E, G0-C-K: 5 Schichten |
| 18 | `operational.module-schema.engine-purity` | G0-C1, G0-C2, G0-C3: Engine = pure functions |
| 19 | `operational.module-schema.constants-constraint` | G0-C-K: @rule JSDoc für Konstanten |
| 20 | `operational.naming-conventions.filename-rules` | Alle: Kebab-Case |
| 21 | `operational.naming-conventions.no-enum-use-as-const` | G0-B: `as const` statt Enum |
| 22 | `operational.testing-strategie.test-pyramid` | G0-A, Alle: Test-Infrastruktur |
| 23 | `operational.testing-strategie.seeded-rng-algorithm` | G0-C3: Seeded RNG |
| 24 | `operational.sequence-of-play.game-turn-structure` | G0-D: Lifecycle-Position im State |
| 25 | `operational.phase-contracts.contract-definition` | G0-D: Phase-Contract-Registry |

> **Hinweis:** ~160 weitere Facts aus FACT_AUDIT_G0.md §2 sind für spätere Gates relevant. G0-Constants exportiert initial das G0-relevante Subset (~25–30 Facts aus den primären Domänen). Weitere Facts werden pro Gate ergänzt (FACT_AUDIT_G0.md §GAP-F-03).

## Subtasks

### G0-A: Bootstrap-Konfiguration

- **Dateien:** `package.json` (NEU), `tsconfig.json` (NEU), `index.html` (NEU), `vitest.config.ts` (NEU)
- **Typ:** Config-Dateien — keine Code-Zeilenlimits (Konstanten/Config: beliebig)
- **Worker:** @worker-pro (erster Subtask der Domain)
- **Designer:** NEIN
- **Rules-Reviewer:** NEIN (keine @rule-Referenzen im Code; Config enthält nur Projekt-Metadaten)
- **Abhängigkeiten:** Keine — dies ist der erste Subtask
- **Golden Actions:** Ermöglicht G0-A01 (Foundation-App öffnen) durch Erstellen der Projekt-Struktur

**SPEC_BRIEF:** Siehe SPEC_BRIEF_G0.md §G0-A

**Erwartete Änderungen:**
- `package.json`: name `adg-v5`, type `module`, scripts `dev`, `build`, `test`, `typecheck`, `test:visual`; dependencies `vite`, `vitest`, `typescript`, `@playwright/test`
- `tsconfig.json`: `strict: true`, `target: ES2022`, `module: ES2022`, `moduleResolution: bundler`, `outDir: dist`, `rootDir: src`, `include: ["src"]`
- `index.html`: Minimales HTML5 mit `<div id="app">`, `<script type="module" src="/src/main.ts">`
- `vitest.config.ts`: `include: ['src/**/*.test.ts']`, environment `node` (Unit-Tests) + `jsdom` (State-Tests)

**Test-Szenarien:**
1. `npm run typecheck` läuft (nach G0-B, initial mit leerem src/)
2. `npm run dev` startet Vite-Dev-Server (nach G0-E)
3. `npm test` führt Vitest aus (nach G0-C)
4. `npm run test:visual` ist als Script definiert und ruft `npx playwright test` auf

---

### G0-B: Domain-Typen

- **Dateien:** `src/domain/types.ts` (NEU, ≤400 Zeilen), `src/domain/__tests__/types.test.ts` (NEU, ≤200 Zeilen)
- **Worker:** @worker
- **Designer:** NEIN
- **Rules-Reviewer:** NEIN (reine Typ-Definitionen, keine @rule-Referenzen im Code)
- **Abhängigkeiten:** G0-A (tsconfig muss existieren)
- **Golden Actions:** Fundiert G0-A08 (spätere Gameplay-Capabilities als Placeholder) durch Definition aller Domain-Typen

**SPEC_BRIEF:** Siehe SPEC_BRIEF_G0.md §G0-B

**Erwartete Änderungen:**
- `src/domain/types.ts`: Alle Domain-Typen als TypeScript `type`-Aliase und `as const`-Objekte (KEINE `enum`):
  - `TroopCategory` (13 Werte: LI, LMI, MI, HI, WWg, Art, LH, Cv, HCh, Ct, Kn, SCh, El)
  - `Quality` (3 Werte: mediocre, ordinary, elite)
  - `Protection` (0–3)
  - `Cohesion` (1–4)
  - `Position` ({ xUd: number, yUd: number })
  - `Pose` ({ xUd, yUd, facingDegrees })
  - `BaseProfile` ({ widthUd, depthUd })
  - `UnitInstance` ({ id, category, type, quality, protection, cohesion, pose, baseProfile, corpsId })
  - `Corps` ({ id, name, commander, units })
  - `Commander` ({ id, quality, commandValue })
  - `Camp` ({ id, type, position })
  - `Roster` ({ armyId, armyName, points, corps, camp })
  - `Battlefield` ({ widthUd, heightUd })
  - `GamePhase` (enum-ähnlich via `as const`: start, army-selection, setup, battle, victory)
  - `LifecyclePosition` ({ phase, subPhase, activePlayerId, turnNumber })
  - `CapabilityState` (4 Werte: placeholder, inspectable, available, playable)
  - `CapabilityEntry` ({ capabilityId, state, label, targetGate })
  - `CapabilityManifest` ({ rulesetReleaseId, capabilities: Record<string, CapabilityState> })
  - `AppState` ({ lifecycle, manifest, ui: { currentScreen, readOnly }, players: [], game: null })
  - `Action` (Discriminated Union: NAVIGATE_TO, VIEW_CAPABILITY_STATUS, ACTIVATE_CAPABILITY)
- `src/domain/__tests__/types.test.ts`: TypeScript-Kompilierbarkeits-Tests

**Test-Szenarien:**
1. Alle Type-Aliase sind kompilierbar (TypeScript `satisfies`-Check)
2. TroopCategory enthält genau 13 Werte
3. Quality enthält genau 3 Werte
4. CapabilityState hat genau 4 Werte
5. Action-Discriminated-Union deckt 3 Action-Typen ab
6. AppState ist mit Initialwerten konstruierbar
7. Keine `enum`-Deklaration im Code (`as const` wird verwendet)

---

### G0-C1: Engine Geometry (Vector Math + Distance)

- **Dateien:** `src/engine/core/geometry.ts` (NEU, ≤200 Zeilen), `src/engine/core/__tests__/geometry.test.ts` (NEU, ≤200 Zeilen)
- **Worker:** @worker
- **Designer:** NEIN
- **Rules-Reviewer:** JA (@rule: `operational.geometry.measurement-ud-scale`)
- **Abhängigkeiten:** G0-A (tsconfig), G0-B (Types)
- **Golden Actions:** Keine direkte Golden Action — Foundation-Infrastruktur. Wird von G0-C2 (Facing) und allen späteren Gates benötigt.

**SPEC_BRIEF:** Siehe SPEC_BRIEF_G0.md §G0-C1

**Erwartete Änderungen:**
- `src/engine/core/geometry.ts`: Pure functions:
  - `GEOMETRY_TOLERANCE_UD = 1e-9` (Konstante, @rule `operational.geometry.measurement-ud-scale`)
  - `type Vector = { readonly x: number; readonly y: number }`
  - `createVector(x: number, y: number): Vector` — Vektor-Factory
  - `addVectors(a: Vector, b: Vector): Vector` — Vektor-Addition
  - `scaleVector(v: Vector, s: number): Vector` — Skalarmultiplikation
  - `vectorLength(v: Vector): number` — Euklidische Länge
  - `distance(a: { xUd: number; yUd: number }, b: { xUd: number; yUd: number }): number` — Abstand zwischen zwei Positionen
- `src/engine/core/__tests__/geometry.test.ts`: Unit-Tests

**Test-Szenarien:**
1. `createVector` + `addVectors` + `scaleVector`: Korrekte Arithmetik
2. `vectorLength((3,4))` ≈ 5.0
3. `distance((0,0), (3,4))` = 5.0; `distance((0,0), (0,0))` = 0
4. `npm run typecheck` clean nach G0-C1

---

### G0-C2: Engine Facing (Orientation + Pose)

- **Dateien:** `src/engine/core/facing.ts` (NEU, ≤200 Zeilen), `src/engine/core/__tests__/facing.test.ts` (NEU, ≤200 Zeilen)
- **Worker:** @worker
- **Designer:** NEIN
- **Rules-Reviewer:** JA (@rule: `operational.geometry.orientation`)
- **Abhängigkeiten:** G0-A (tsconfig), G0-B (Types), G0-C1 (Vector-Typ)
- **Golden Actions:** Keine direkte Golden Action — Foundation-Infrastruktur.

**SPEC_BRIEF:** Siehe SPEC_BRIEF_G0.md §G0-C2

**Erwartete Änderungen:**
- `src/engine/core/facing.ts`: Pure functions:
  - `normalizeAngle(degrees: number): number` — Winkel auf [0, 360) normalisieren
  - `forwardVector(facingDegrees: number): Vector` — Einheitsvektor aus Facing (importiert `Vector` aus `./geometry`)
  - `rightVector(facingDegrees: number): Vector` — Rechtwinkliger Einheitsvektor
  - `type Corners = { readonly frontLeft: Vector; readonly frontRight: Vector; readonly rearRight: Vector; readonly rearLeft: Vector }`
  - `calculatePoseCorners(pose: { xUd: number; yUd: number; facingDegrees: number }, baseProfile: { widthUd: number; depthUd: number }): Corners` — 4 Eckpunkte
- `src/engine/core/__tests__/facing.test.ts`: Unit-Tests

**Test-Szenarien:**
1. `normalizeAngle(370°)` → 10°; `normalizeAngle(-90°)` → 270°; `normalizeAngle(0°)` → 0°
2. `forwardVector(0°)` ≈ (1, 0); `forwardVector(90°)` ≈ (0, 1); `forwardVector(180°)` ≈ (-1, 0)
3. `rightVector(0°)` ≈ (0, 1); `rightVector(90°)` ≈ (-1, 0)
4. `calculatePoseCorners((0,0), 0°, (2,1))` → 4 korrekte Ecken (front-left, front-right, rear-right, rear-left)
5. `npm run typecheck` clean nach G0-C2

---

### G0-C3: Engine Utilities (Seeded RNG + Diagnostics)

- **Dateien:** `src/engine/core/rng.ts` (NEU, ≤200 Zeilen), `src/engine/core/__tests__/rng.test.ts` (NEU, ≤200 Zeilen)
- **Worker:** @worker
- **Designer:** NEIN
- **Rules-Reviewer:** JA (@rule: `operational.testing-strategie.seeded-rng-algorithm`)
- **Abhängigkeiten:** G0-A (tsconfig), G0-B (Types)
- **Golden Actions:** Keine direkte Golden Action — Foundation-Infrastruktur.

**SPEC_BRIEF:** Siehe SPEC_BRIEF_G0.md §G0-C3

**Erwartete Änderungen:**
- `src/engine/core/rng.ts`: Pure functions + Typen:
  - `type SeededRng = { readonly seed: string; readonly sequence: number }`
  - `createSeededRng(seed: string): SeededRng` — RNG-Factory (ADR-010, @rule `operational.testing-strategie.seeded-rng-algorithm`)
  - `nextRandom(rng: SeededRng): { value: number; nextRng: SeededRng }` — Nächster deterministischer Wert [0,1), immutable
  - `rollD6(rng: SeededRng): { result: number; nextRng: SeededRng }` — D6-Wurf (1–6)
  - `type DiagnosticsResult = { readonly ok: boolean; readonly diagnostics: readonly Diagnostic[] }`
  - `type Diagnostic = { readonly severity: 'error' | 'warning' | 'info'; readonly code: string; readonly message: string; readonly rule?: string }`
  - `okResult(): DiagnosticsResult` — Erfolgs-Factory
  - `failResult(diagnostics: Diagnostic[]): DiagnosticsResult` — Fehler-Factory
- `src/engine/core/__tests__/rng.test.ts`: Unit-Tests

**Test-Szenarien:**
1. `createSeededRng("test")` → deterministisch reproduzierbare Sequenz
2. Gleicher Seed = gleiche `nextRandom`-Sequenz (5 Werte)
3. `rollD6()`: Alle Ergebnisse im Bereich 1–6 (100 Würfe)
4. `rollD6` gleicher Seed = gleiche Sequenz
5. `okResult().ok` = true, `failResult([...]).ok` = false
6. `npm run typecheck` clean nach G0-C3

---

### G0-C-K: Regel-Konstanten

- **Dateien:** `src/constants/index.ts` (NEU), `src/constants/standard-200.ts` (NEU), `src/constants/troop-types.ts` (NEU), `src/constants/geometry.ts` (NEU), `src/constants/__tests__/constants.test.ts` (NEU, ≤200 Zeilen)
- **Typ:** Daten-Dateien — keine Code-Zeilenlimits (Konstanten/Config: beliebig)
- **Worker:** @worker
- **Designer:** NEIN
- **Rules-Reviewer:** JA (@rule: `operational.standard-200.*`, `operational.troop-types.*`, `operational.geometry.*`)
- **Abhängigkeiten:** G0-A (tsconfig), G0-B (Types für TroopCategory, Protection, Cohesion), G0-C1 (GEOMETRY_TOLERANCE_UD für Re-Export)
- **Golden Actions:** Keine direkte Golden Action — Foundation-Infrastruktur. Wird von G0-D (State) und allen späteren Gates benötigt.

**SPEC_BRIEF:** Siehe SPEC_BRIEF_G0.md §G0-C-K

**Erwartete Änderungen:**
- `src/constants/index.ts` — Barrel: re-exportiert alle Konstanten
- `src/constants/standard-200.ts`:
  - `BATTLEFIELD_WIDTH_UD = 30` (@rule `operational.standard-200.battlefield-dimensions`)
  - `BATTLEFIELD_DEPTH_UD = 20` (@rule `operational.standard-200.battlefield-dimensions`)
  - `UD_IN_CM = 4` (@rule `operational.standard-200.battlefield-dimensions`)
  - `POINTS_PER_ARMY = 200` (@rule `operational.standard-200.points-per-army`)
  - `CORPS_PER_ARMY = 3` (@rule `operational.standard-200.corps-per-army`)
- `src/constants/troop-types.ts`:
  - `TROOP_CATEGORY_LABELS: Record<TroopCategory, string>` (@rule `operational.troop-types.categories`)
  - `CATEGORY_PROTECTION: Record<TroopCategory, Protection>` (@rule `operational.troop-types.protection-table`, @source `data/tables/Table_Page_22.json`)
  - `CATEGORY_COHESION: Record<TroopCategory, Cohesion>` (@rule `operational.troop-types.cohesion-table`, @source `data/tables/Table_Page_24.json`)
- `src/constants/geometry.ts`:
  - Re-export `GEOMETRY_TOLERANCE_UD` aus `../engine/core/geometry` (@rule `operational.geometry.measurement-ud-scale`)
  - `FACING_CONVENTION = 'clockwise-0-right-90-down' as const` (@rule `operational.geometry.orientation`)
- Jeder Export mit `@rule factId` JSDoc-Kommentar
- `src/constants/__tests__/constants.test.ts`: Verifikationstests für Datenintegrität

**Test-Szenarien:**
1. Alle Konstanten-Exports haben @rule JSDoc
2. `BATTLEFIELD_WIDTH_UD === 30`, `BATTLEFIELD_DEPTH_UD === 20`
3. `POINTS_PER_ARMY === 200`, `CORPS_PER_ARMY === 3`
4. `TROOP_CATEGORY_LABELS` hat 13 Einträge (Keys entsprechen `TROOP_CATEGORIES`)
5. `CATEGORY_PROTECTION`: Alle Werte in [0,3]
6. `CATEGORY_COHESION`: Alle Werte in [1,4]
7. `npm run typecheck` clean nach G0-C-K

---

### G0-D: State-Foundation

- **Dateien:** `src/state/game-state.ts` (NEU, ≤300 Zeilen), `src/state/__tests__/game-state.test.ts` (NEU, ≤200 Zeilen)
- **Worker:** @worker
- **Designer:** NEIN
- **Rules-Reviewer:** JA (@rule: `operational.data-flow.*`, `operational.phase-contracts.*`, `product.feature-gates.*`)
- **Abhängigkeiten:** G0-A (tsconfig), G0-B (Types)
- **Golden Actions:** Ermöglicht G0-A02, G0-A03, G0-A04, G0-A05, G0-A07, G0-A08 (alle State-bezogenen Aktionen)

**SPEC_BRIEF:** Siehe SPEC_BRIEF_G0.md §G0-D

**Erwartete Änderungen:**
- `src/state/game-state.ts`:
  - `CAPABILITY_MANIFEST` — Read-only Capability-Manifest (ADR-005): alle Phasen mit `placeholder` State, `rulesetReleaseId: "adg-v4-standard-200-r1"`
  - `createInitialState(): AppState` — Factory für initialen State: `currentScreen: "foundation-capability-status"`, `readOnly: true`, Manifest geladen
  - `reduceAppState(state, action): AppState` — Reducer (immutable, kein Monster-Switch!):
    - `VIEW_CAPABILITY_STATUS` → `currentScreen = "foundation-capability-status"`, State sonst unverändert
    - `ACTIVATE_CAPABILITY` → Checkt Manifest: `placeholder` → State UNVERÄNDERT (keine Mutation, kein Phasen-Bypass)
    - `NAVIGATE_TO` → Prüft Ziel-Screen gegen Manifest: nicht verfügbare Capability → State UNVERÄNDERT
    - Unbekannte Action → State UNVERÄNDERT (Identity)
  - `selectCurrentScreen(state): ScreenId` — Selector
  - `selectCapabilityState(state, capabilityId): CapabilityState` — Selector
  - `selectIsReadOnly(state): boolean` — Selector
  - KEINE Regel-Logik, KEINE DOM-Referenzen, KEINE Seiteneffekte
  - Kein 900-Zeilen-Switch (@lesson `specs/05-lessons/state-architecture.md`)
- `src/state/__tests__/game-state.test.ts`: Unit-Tests für State

**Test-Szenarien:**
1. `createInitialState()`: `currentScreen === "foundation-capability-status"`, `readOnly === true`
2. `VIEW_CAPABILITY_STATUS`: Screen gesetzt, Rest unverändert
3. `ACTIVATE_CAPABILITY` mit `placeholder` → State UNVERÄNDERT (Identity-Check mit `toBe()`)
4. `ACTIVATE_CAPABILITY` mit `available` → State UNVERÄNDERT (noch keine Logik, nur Schema)
5. `NAVIGATE_TO` auf nicht verfügbaren Screen → State UNVERÄNDERT
6. `NAVIGATE_TO` auf `start` → State UNVERÄNDERT (placeholder)
7. Unbekannte Action → Identity (State-Referenz gleich)
8. Immutability: Reducer gibt neues Objekt zurück (nicht mutiert)
9. `selectCapabilityState("battle.corps-activation")` → `"placeholder"`
10. Alle Capability-IDs aus Manifest sind abfragbar

---

### G0-E: Capability-Status-Anzeige & App-Verdrahtung

- **Dateien:** `src/main.ts` (NEU, ≤400 Zeilen), `src/__tests__/main.test.ts` (NEU, ≤200 Zeilen), `tests/visual/capability-status.spec.ts` (NEU, ≤200 Zeilen)
- **Worker:** @worker
- **Designer:** JA (gegen `INTERACTION_BRIEF_G0.md §FOUNDATION-CAPABILITY-STATUS`)
- **Rules-Reviewer:** NEIN (keine @rule-Referenzen im UI-Code; `main.ts` enthält DOM-Rendering, keine Regel-Logik)
- **Abhängigkeiten:** G0-A (index.html, package.json), G0-B (Types), G0-D (State)
- **Golden Actions:** Implementiert G0-A01, G0-A02, G0-A03, G0-A04, G0-A05, G0-A06, G0-A08 (alle sichtbaren/UI-bezogenen Aktionen)

**SPEC_BRIEF:** Siehe SPEC_BRIEF_G0.md §G0-E

**Erwartete Änderungen:**
- `src/main.ts`:
  - Importiert `createInitialState`, `reduceAppState`, `selectCurrentScreen`, `selectCapabilityState`, `selectIsReadOnly` aus State
  - Importiert `CAPABILITY_MANIFEST` aus State
  - `renderApp(state)`: Rendert die Capability-Status-Tabelle ins DOM (`#app`)
    - Container: `[data-testid="foundation-capability-status"]` mit `data-read-only="true"`
    - `[data-screen]` mit `data-screen` = aktueller Screen
    - Pro Capability eine Zeile `[data-testid="capability-row"]` mit `data-capability-state` = aktueller State-Wert und `aria-disabled="true"` bei placeholder
    - Platzhalter-Text: Capability-Name + State-Label ("Coming Soon")
    - KEIN `innerHTML` (DOM-API: `createElement`, `textContent`, `setAttribute`)
    - KEINE Regel-Logik, KEINE Engine-Importe
  - `dispatch(action)`: Ruft Reducer auf, rendert neuen State
  - Initialer Render beim DOMContentLoaded
  - Transiente Events: Bei `ACTIVATE_CAPABILITY` auf placeholder → Text-Banner "Coming Soon" (HINWEIS, nicht blockend), nach 3s automatisch ausgeblendet
  - Bei `NAVIGATE_TO` auf gesperrten Screen → Text-Banner "Capability noch nicht verfügbar" (HINWEIS)
  - Alle UI-Elemente haben `data-testid`-Attribute (I13)
- `src/__tests__/main.test.ts`: Unit-Tests für Rendering und Dispatch
- `tests/visual/capability-status.spec.ts`: Playwright-Browser-Test (I10: Interaktionstests, nicht nur Existenz-Checks)

**Test-Szenarien:**
1. Initialer Render: `[data-testid="foundation-capability-status"]` sichtbar, `data-read-only="true"`
2. `data-screen === "foundation-capability-status"` nach initialem Render
3. Anzahl `[data-testid="capability-row"]` entspricht Anzahl Einträge im Manifest (≥12)
4. Jede Capability-Zeile hat `data-capability-state="placeholder"`
5. Placeholder-Zeilen haben `aria-disabled="true"`
6. `dispatch({ type: "ACTIVATE_CAPABILITY", capability: "battle.corps-activation" })` → State unverändert, "Coming Soon"-Toast erscheint
7. `dispatch({ type: "NAVIGATE_TO", screen: "battle" })` → State unverändert, Blockierungsmeldung erscheint
8. Playwright: Seite öffnen → Status sichtbar → Zeilen anklickbar aber deaktiviert → Toast bei Aktivierungsversuch
9. Keine Verwendung von `innerHTML` im Code
10. Alle interaktiven Elemente haben `data-testid`

---

## Golden-Action → Subtask Mapping

| Golden Action | Klasse | Subtask(s) |
|:---|:---:|---|
| G0-A01: Foundation-App öffnen | AUTO | G0-A, G0-E |
| G0-A02: Capability-Status ansehen | ANZEIGE | G0-D, G0-E |
| G0-A03: Placeholder-Capability inspizieren | ANZEIGE | G0-D, G0-E |
| G0-A04: Placeholder-Capability aktivieren | VOLL | G0-D, G0-E |
| G0-A05: Gesperrte Battle-Navigation anfordern | VOLL | G0-D, G0-E |
| G0-A06: Placeholder-Status automatisch darstellen | AUTO | G0-E |
| G0-A07: Foundation-Status unverändert lassen | AUTO | G0-D |
| G0-A08: Spätere Gameplay-Capabilities als Placeholder anzeigen | ANZEIGE | G0-B, G0-D, G0-E |

## Fact-Mismatches

Keine Fact-Mismatches aus vorherigen Gates (G0 ist das erste Gate). FACT_AUDIT_G0.md identifiziert 3 dokumentierte Gaps, die G0 NICHT blockieren:

| Gap | Problem | Behandlung |
|-----|---------|-----------|
| GAP-F-01 | Type-String → Category-Enum Mapping fehlt als dedizierter Fact | Mapping wird aus Tabelle 7 + Spec abgeleitet in `src/constants/troop-types.ts`. Wird in FACT_MISMATCH_LOG.md dokumentiert. |
| GAP-F-02 | Keine konkreten 200-Punkt-Roster | Kein G0-Gap. G0 definiert nur Schema. Konkrete Roster → G2. |
| GAP-F-03 | "497 Rule Facts" nicht enumeriert | ~25–30 G0-relevante Facts reichen für Start. Weitere Facts pro Gate ergänzt. |

## Vorzubereitende Interfaces

| Interface | Benötigt von Gate | JETZT vorsehen in |
|-----------|:---:|---|
| `screenId`-Registry (alle Screen-IDs) | G1 (START-SCREEN) | `src/domain/types.ts`: `ScreenId` als Union-Type (`"foundation-capability-status"` als erster Wert), erweiterbar |
| `PhaseContract`-Interface | G2 (Setup-Validierung) | `src/domain/types.ts`: Leeres Interface mit `phaseId`, `requiredCapability`, `transitionGuard` |
| `Player`-Interface | G1 (Spieler-Info) | `src/domain/types.ts`: `Player { id, name, armyId }` als Platzhalter |
| `Intent`-Interface | G2 (UseCase-Resolve-Pattern) | `src/domain/types.ts`: `Intent { type, payload }` als Basis-Interface |
| `pubsub`-Dispatch-Funktion | G2 (Event-System) | Noch nicht in G0 — wird in G2 eingeführt |

## §Post-Gate Playable State

**Was der Spieler nach G0 TUN kann:**

1. `npm run dev` im Terminal ausführen → Browser öffnet automatisch `localhost:5173`
2. Die App zeigt eine read-only **Capability-Status-Tabelle** mit allen geplanten Gameplay-Features
3. Jedes Feature zeigt den Status `placeholder` ("Coming Soon") — grau, nicht interaktiv, deaktiviert
4. Klick auf eine deaktivierte Capability → Toast-Meldung "Coming Soon", **keine** Zustandsänderung
5. Klick auf einen gesperrten Navigations-Button → Toast "Capability noch nicht verfügbar", **keine** Navigation
6. Der Canonical State bleibt bei allen Interaktionen **unverändert**
7. `npm test` → alle Unit-Tests grün (≥10 Tests)
8. `npm run typecheck` → clean (0 Fehler)
9. `npm run test:visual` → Playwright-Test grün

**Was der Spieler NICHT kann (bewusster Verzicht):**
- Keine Armee-Auswahl, kein Setup, kein Battle, kein Victory — ALLES `placeholder`
- Keine Spieler-Interaktion die den State verändert
- Keine Canvas, keine Einheiten, kein Spielfeld
- Kein Routing zwischen Screens (alle Navigationen sind blockiert)

## §Bewusster Verzicht

| Feature | Weggelassen | Grund | Kommt in |
|---------|:---:|------|:---:|
| START-SCREEN mit Buttons ("Neues Spiel", etc.) | ✅ | G0=FOUNDATION. UI ist read-only Statusanzeige. | G1 (UI_PRODUCT) |
| Canvas/Spielfeld | ✅ | Keine Gameplay-Phase. | G2 (Setup) |
| Army-List-Loader | ✅ | Nur Kataloge vorhanden, keine Roster. Typen reichen. | G2 (Army Selection) |
| useCase/Resolver-Pattern | ✅ | Keine Intents mit Gameplay-Logik. | G2 |
| 497 vollständige Rule Facts | ✅ | ~25–30 Facts reichen für G0-Start. Inkremenell ergänzt. | G1–G5 |
| Privacy-Screen | ✅ | Setup-Feature. | G3 |
| Transiente Events als Popup | ✅ | Toast/Banner reicht für G0. Popup-Design → @game-designer in G1. | G1 |
| `pubsub`-Event-System | ✅ | Nur direkter `dispatch`-Aufruf in G0. | G2 |
| Multi-Turn State-Machine | ✅ | Nur Lifecycle-Position im State-Shape vorgehalten. | G3 |
| Playwright-Vollsuite | ✅ | 1 Playwright-Test für Capability-Status. | Pro Gate erweitert |
| point-costs.ts mit Einheitenkosten | ✅ | G0 definiert nur das Kosten-Schema in Types (`Protection` 0–3, `Cohesion` 1–4). Konkrete Punktkosten-Tabellen und `point-costs.ts` kommen in G2 (Army Selection). | G2 |

## §Trace-Scope (I15-Basis)

```
KEINE GAME_VISION-§2-Gameplay-Schritte im FOUNDATION-Scope.
@source: AGENTS.md §SPEC_TRACE-Profilmatrix FOUNDATION

Stattdessen — FOUNDATION-Quellen:
  1. feature-gates.md §2: G0=Bootstrap, npm run dev startet
  2. ADR-005: Progressive UI Shell, Capability Manifest (placeholder→playable)
  3. capability-states.md §1–3: Feature-Gate Matrix, State-Definitionen, Rules
  4. INTERACTION_BRIEF_G0.md: Read-only Capability-Status-Anzeige
  5. AGENTS.md I1: Sichtbare Applikation nach Bootstrap

G0-Step 10 ("Spiel starten") wird NICHT als G0-Gameplay-Schritt verwendet.
@source: AGENTS.md §SPEC_TRACE-Profilmatrix FOUNDATION
```

## Visuelle Checkliste (vor User-Gate [4])

```
☐ npm run dev startet ohne Fehler
☐ Browser zeigt [data-testid="foundation-capability-status"] mit data-read-only="true"
☐ data-screen === "foundation-capability-status"
☐ Alle Capability-Zeilen haben data-capability-state="placeholder"
☐ Alle Placeholder-Zeilen haben aria-disabled="true"
☐ Toast "Coming Soon" erscheint bei Aktivierungsversuch und verschwindet nach 3s
☐ Toast "Capability noch nicht verfügbar" erscheint bei Navigationsversuch
☐ npm run typecheck = 0 Fehler
☐ npm test = 100% grün (alle Unit-Tests)
☐ npm run test:visual = 100% grün (Playwright)
☐ Kein innerHTML im Code (git grep innerHTML)
☐ Keine zirkulären Imports (npm run typecheck prüft)
```

## Subtask-Reihenfolge

```
G0-A (Bootstrap) → G0-B (Types) → G0-C1 (Geometry) → G0-C2 (Facing) → G0-C3 (RNG) → G0-C-K (Constants) → G0-D (State) → G0-E (UI+App)
```

G0-C1, G0-C3 und G0-C-K können theoretisch parallel nach G0-B erfolgen (nur Types-Abhängigkeit).
G0-C2 benötigt G0-C1 (Vector-Typ). G0-C-K benötigt G0-C1 (GEOMETRY_TOLERANCE_UD-Re-Export).
G0-D und G0-E haben keine Engine-Abhängigkeiten — benötigen nur G0-A und G0-B.
Die Pipeline ist sequentiell; die obige Reihenfolge ist nominal.
