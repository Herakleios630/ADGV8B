# SPEC_BRIEF — G0: FOUNDATION

@gate: G0 | @version: 1 | @generated: 2026-08-02 | @profile: FOUNDATION

> Jeder Subtask hat eine eigene Sektion mit Quellen, erwarteten Änderungen und Test-Szenarien.
> @worker liest NUR seine Subtask-Sektion + die in SPEC_BRIEF referenzierten Specs/Facts.
> G0=FOUNDATION: KEINE GAME_VISION-§2-Gameplay-Schritte. @source: AGENTS.md §SPEC_TRACE-Profilmatrix FOUNDATION

---

## G0-A: Bootstrap-Konfiguration

### Quellen

| Quelle | § | Inhalt |
|--------|---|--------|
| `specs/03-game-flow/feature-gates.md` | §2, §5 | G0=Bootstrap; Major-Gate-Release-Prozess; `npm run dev` startet |
| `AGENTS.md` | §I1, §G0/G1-Zuordnung, §Constraints #1–#3 | I1: `npm run dev` startet sichtbare Applikation; TypeScript strict; Engine=pure functions |
| `specs/02-architektur/testing-strategie.md` | §19 | Test-Commands: `npm test` (vitest), `npm run test:visual` (Playwright) |
| `specs/02-architektur/module-schema.md` | §1 | Schichtentrennung: Engine/State/UI/Data/Constants |
| `specs/02-architektur/naming-conventions.md` | §1 | Ordner-Struktur: `src/engine/`, `src/state/`, `src/ui/`, `src/data/`, `src/constants/` |
| `FACT_AUDIT_G0.md` | §2.1 | `product.feature-gates.g1-foundation` — Key-Checkpoints: `tsc --noEmit` clean |
| `DATA_BRIEF_G0.md` | §4, §7 | GAP #5: Projekt-Bootstrap fehlt vollständig (erwartet); Fallstrick: Naming-Mismatch g1→G0 |

### Erwartete Änderungen

**`package.json` (NEU):**
```json
{
  "name": "adg-v5",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest",
    "typecheck": "tsc --noEmit",
    "test:visual": "npx playwright test"
  },
  "devDependencies": {
    "@playwright/test": "^1.45.0",
    "@types/node": "^22.0.0",
    "typescript": "^5.5.0",
    "vite": "^5.4.0",
    "vitest": "^2.0.0"
  }
}
```
- `type: "module"` → ES-Module (ADR-konform)
- `vitest` als Test-Runner (AGENTS.md: "vitest ist der aktuelle Test-Runner")
- `test:visual` ruft `npx playwright test` auf (I9)

**`tsconfig.json` (NEU):**
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "outDir": "dist",
    "rootDir": "src",
    "sourceMap": true,
    "declaration": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```
- `strict: true` (Constraint #1)
- `moduleResolution: "bundler"` (Vite-kompatibel)
- `noUnusedLocals` / `noUnusedParameters` (Qualitäts-Gates)

**`index.html` (NEU):**
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ADG V5 — Foundation</title>
</head>
<body>
  <div id="app"></div>
  <script type="module" src="/src/main.ts"></script>
</body>
</html>
```
- `<div id="app">` als Render-Root
- `<script type="module">` für Vite-ESM-Bundling

**`vitest.config.ts` (NEU):**
```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
    globals: true,
  },
});
```
- `environment: 'node'` für Engine-/State-Unit-Tests
- `include` auf `src/**/*.test.ts` beschränkt

### Tests

| # | Test | Methode |
|:--:|------|---------|
| 1 | `npm run typecheck` läuft (nachdem `src/` existiert) | Manuell / CI |
| 2 | `npm run dev` startet Vite-Dev-Server und zeigt `index.html` | Manuell / Playwright |
| 3 | `npm test` führt Vitest aus (auch wenn 0 Tests existieren — Exit-Code 0) | Manuell |
| 4 | `npm run test:visual` ist als Script definiert | `npm run` (Dry-Run) |
| 5 | `npx playwright install` (wenn nötig) | Wird von @worker vor User-Gate ausgeführt |

---

## G0-B: Domain-Typen

### Quellen

| Quelle | § | Inhalt |
|--------|---|--------|
| `specs/01-regelwerk/troop-types.md` | §category, §quality, §protection, §cohesion | 13 Troop-Kategorien (6 foot, 7 mounted), 5 Attribute, Quality (3 Werte) |
| `specs/01-regelwerk/standard-200.md` | §project-default, §profile-fields | 200 Pkt, 3 Corps, 30×20 UD, UD=4cm, 2 Spieler |
| `specs/01-regelwerk/units-and-bases.md` | §roster-schema, §base-profile-schema | UnitInstance, Roster, BaseProfile |
| `specs/01-regelwerk/army-composition.md` | §structure, §budget | 3 Corps, Commander, Camp, 200-Punkt-Budget |
| `specs/04-product/capability-states.md` | §1-3 | Feature-Gate Matrix, CapabilityState (placeholder→playable), Rules |
| `architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md` | §Decision, §Required Capability Manifest | CapabilityEntry, CapabilityManifest, rulesetReleaseId |
| `architecture/adrs/ADR-006-geometry-coordinate-system.md` | §Decision | Position {xUd, yUd}, Pose {xUd, yUd, facingDegrees} |
| `architecture/adrs/ADR-007-canonical-state-and-player-view.md` | §Decision | Trennung State/View |
| `architecture/adrs/ADR-001-canonical-phase-barriers.md` | §Decision | LifecyclePosition, Pending Effects |
| `specs/02-architektur/naming-conventions.md` | §2-3, §5 | camelCase, `as const` statt `enum`, `type` für Union-Types |
| `DATA_BRIEF_G0.md` | §5.1-5.3, §7 | Troop-Types-Attribute, Fallstrick: Type-String ≠ Category-Enum |
| `FACT_AUDIT_G0.md` | §2.3-2.5 | Fact-Referenzen für Troop-Types, Units-and-Bases, Army-Composition |
| `facts/troop-types/operational.troop-types.categories.json` | Fact | 13 Kategorien als Datenreferenz |
| `facts/troop-types/operational.troop-types.quality.json` | Fact | Quality-Werte (elite/ordinary/mediocre) |
| `facts/troop-types/operational.troop-types.attributes.json` | Fact | 5 Attribute-Definition |

### Erwartete Änderungen

**`src/domain/types.ts` (NEU, ≤400 Zeilen):**

Erwartete Exporte (alle als `type`-Aliase oder `as const`-Objekte, KEINE `enum`):

```ts
// === KOORDINATEN & GEOMETRIE ===
/** Position in Unit Distances. @rule operational.geometry.measurement-ud-scale */
export type Position = { readonly xUd: number; readonly yUd: number };

/** Pose = Position + Facing. @rule operational.geometry.orientation */
export type Pose = { readonly xUd: number; readonly yUd: number; readonly facingDegrees: number };

/** Base-Dimensionen in UD. @rule operational.units-and-bases.base-profile-schema */
export type BaseProfile = { readonly widthUd: number; readonly depthUd: number };

// === TROOP TYPES ===
/** 13 Troop-Kategorien als String-Literal-Union. @rule operational.troop-types.categories */
export const TROOP_CATEGORIES = [
  'LI', 'LMI', 'MI', 'HI', 'WWg', 'Art',
  'LH', 'Cv', 'HCh', 'Ct', 'Kn', 'SCh', 'El',
] as const;
export type TroopCategory = (typeof TROOP_CATEGORIES)[number];

/** Qualität. @rule operational.troop-types.quality */
export const QUALITY_VALUES = ['mediocre', 'ordinary', 'elite'] as const;
export type Quality = (typeof QUALITY_VALUES)[number];

/** Protection 0–3. @rule operational.troop-types.protection-table */
export type Protection = 0 | 1 | 2 | 3;

/** Cohesion 1–4. @rule operational.troop-types.cohesion-table */
export type Cohesion = 1 | 2 | 3 | 4;

// === EINHEITEN & ARMEEN ===
export type UnitInstance = {
  readonly id: string;
  readonly category: TroopCategory;
  readonly type: string;           // Anzeige-String (z.B. "Heavy swordsmen")
  readonly quality: Quality;
  readonly protection: Protection;
  readonly cohesion: Cohesion;
  readonly maxCohesion: Cohesion;
  readonly pose: Pose;
  readonly baseProfile: BaseProfile;
  readonly corpsId: string;
};

export type Commander = {
  readonly id: string;
  readonly quality: 'competent' | 'ordinary' | 'brilliant' | 'strategist';
  readonly commandValue: number;
};

export type Camp = {
  readonly id: string;
  readonly type: 'standard' | 'fortified' | 'sacred';
  readonly position: Position;
};

export type Corps = {
  readonly id: string;
  readonly name: string; // 'Left', 'Centre', 'Right'
  readonly commander: Commander;
  readonly units: readonly UnitInstance[];
};

export type Roster = {
  readonly armyId: string;
  readonly armyName: string;
  readonly points: number; // 200
  readonly corps: readonly Corps[];
  readonly camp: Camp;
};

export type Battlefield = {
  readonly widthUd: number;  // 30
  readonly depthUd: number;  // 20
};

// === SPIELZUSTAND ===
export const GAME_PHASES = ['start', 'army-selection', 'setup', 'battle', 'victory'] as const;
export type GamePhase = (typeof GAME_PHASES)[number];

export type LifecyclePosition = {
  readonly phase: GamePhase;
  readonly subPhase: number;
  readonly activePlayerId: string | null;
  readonly turnNumber: number;
};

// === CAPABILITY STATES (ADR-005) ===
export const CAPABILITY_STATES = ['placeholder', 'inspectable', 'available', 'playable'] as const;
export type CapabilityState = (typeof CAPABILITY_STATES)[number];

export type CapabilityEntry = {
  readonly capabilityId: string;
  readonly state: CapabilityState;
  readonly label: string;
  readonly targetGate: string;
};

export type CapabilityManifest = {
  readonly rulesetReleaseId: string;
  readonly capabilities: Record<string, CapabilityState>;
};

// === APP-STATE (ADR-007) ===
export type ScreenId = 'foundation-capability-status' | 'start' | 'army-selection' | 'setup' | 'battle' | 'victory';

export type Player = {
  readonly id: string;
  readonly name: string;
  readonly armyId: string | null;
};

export type AppState = {
  readonly lifecycle: LifecyclePosition;
  readonly manifest: CapabilityManifest;
  readonly ui: {
    readonly currentScreen: ScreenId;
    readonly readOnly: boolean;
    readonly transientMessage: string | null;
  };
  readonly players: readonly Player[];
  readonly game: null; // null bis G2 (Setup)
};

// === ACTIONS (Discriminated Union) ===
export type Action =
  | { readonly type: 'VIEW_CAPABILITY_STATUS' }
  | { readonly type: 'ACTIVATE_CAPABILITY'; readonly capability: string }
  | { readonly type: 'NAVIGATE_TO'; readonly screen: ScreenId }
  | { readonly type: 'DISMISS_TRANSIENT' };

// === ZUKUNFTS-INTERFACES ===
/** Phase-Contract (für G2 Setup-Validierung). @see ADR-001 */
export type PhaseContract = {
  readonly phaseId: string;
  readonly requiredCapability: string;
  readonly transitionGuard: string;
};

/** Basis-Intent (für G2 UseCase-Resolve-Pattern). @see data-flow.md */
export type Intent = {
  readonly type: string;
  readonly payload?: unknown;
};
```

### Tests

**`src/domain/__tests__/types.test.ts` (NEU, ≤200 Zeilen):**

| # | Test | Kategorie |
|:--:|------|:---:|
| 1 | `TROOP_CATEGORIES` hat Länge 13 | Daten-Integrität |
| 2 | `TROOP_CATEGORIES` enthält 'LI', 'LMI', 'MI', 'HI', 'WWg', 'Art' | Foot-Kategorien |
| 3 | `TROOP_CATEGORIES` enthält 'LH', 'Cv', 'HCh', 'Ct', 'Kn', 'SCh', 'El' | Mounted-Kategorien |
| 4 | `QUALITY_VALUES` hat Länge 3 und enthält 'mediocre', 'ordinary', 'elite' | Daten-Integrität |
| 5 | `CAPABILITY_STATES` hat Länge 4 | Daten-Integrität |
| 6 | `GAME_PHASES` hat Länge 5 | Daten-Integrität |
| 7 | `UnitInstance`-Objekt mit Pflichtfeldern ist konstruierbar | Typ-Prüfung |
| 8 | `AppState`-Objekt mit `game: null` und `readOnly: true` ist konstruierbar | Typ-Prüfung |
| 9 | `Action`-Discriminated-Union erlaubt `VIEW_CAPABILITY_STATUS`, `ACTIVATE_CAPABILITY`, `NAVIGATE_TO`, `DISMISS_TRANSIENT` | Typ-Prüfung |
| 10 | Keine `enum`-Keyword-Verwendung in types.ts (Grep-Check) | Code-Convention |

---

## G0-C1: Engine Geometry (Vector Math + Distance)

### Quellen

| Quelle | § | Inhalt |
|--------|---|--------|
| `architecture/adrs/ADR-006-geometry-coordinate-system.md` | §Decision, §Precision | xUd/yUd, GEOMETRY_TOLERANCE_UD=1e-9, Vector-Typ |
| `specs/02-architektur/module-schema.md` | §1 (Engine) | Engine = pure functions, kein DOM |
| `specs/02-architektur/naming-conventions.md` | §2 | camelCase-Funktionen: `create*`, `add*`, `scale*` |
| `FACT_AUDIT_G0.md` | §2.6 | `operational.geometry.measurement-ud-scale` |
| `DATA_BRIEF_G0.md` | §5.3 | GEOMETRY_TOLERANCE_UD, BATTLEFIELD-Dimensionen |

### Erwartete Änderungen

**`src/engine/core/geometry.ts` (NEU, ≤200 Zeilen):**

Erwartete Exporte:

```ts
// === GEOMETRIE-KONSTANTEN ===
/** @rule operational.geometry.measurement-ud-scale */
export const GEOMETRY_TOLERANCE_UD = 1e-9;

// === VEKTOR-TYP ===
export type Vector = { readonly x: number; readonly y: number };

// === VEKTOR-MATH ===
export function createVector(x: number, y: number): Vector;
export function addVectors(a: Vector, b: Vector): Vector;
export function scaleVector(v: Vector, scalar: number): Vector;
export function vectorLength(v: Vector): number;

// === DISTANZ ===
export function distance(a: { xUd: number; yUd: number }, b: { xUd: number; yUd: number }): number;
```

### Tests

**`src/engine/core/__tests__/geometry.test.ts` (NEU, ≤200 Zeilen):**

| # | Test | Kategorie |
|:--:|------|:---:|
| 1 | `addVectors((1,2), (3,4))` → (4, 6) | Vector Math |
| 2 | `scaleVector((2,3), 2)` → (4, 6) | Vector Math |
| 3 | `vectorLength((3,4))` ≈ 5.0 | Vector Math |
| 4 | `distance((0,0), (3,4))` ≈ 5.0 (±1e-9) | Distance |
| 5 | `distance((0,0), (0,0))` = 0 | Distance Edge |

---

## G0-C2: Engine Facing (Orientation + Pose)

### Quellen

| Quelle | § | Inhalt |
|--------|---|--------|
| `architecture/adrs/ADR-006-geometry-coordinate-system.md` | §Decision, §Precision | facingDegrees [0,360), clockwise, forward/right vectors, Pose-Corners |
| `specs/02-architektur/module-schema.md` | §1 (Engine) | Engine = pure functions |
| `specs/02-architektur/naming-conventions.md` | §2 | camelCase: `normalizeAngle`, `forwardVector`, `rightVector`, `calculatePoseCorners` |
| `FACT_AUDIT_G0.md` | §2.6 | `operational.geometry.orientation` |
| `DATA_BRIEF_G0.md` | §5.3 | Facing-Konvention (0°=rechts, 90°=unten) |

### Erwartete Änderungen

**`src/engine/core/facing.ts` (NEU, ≤200 Zeilen):**

Erwartete Exporte:

```ts
import type { Vector } from './geometry';

// === FACING / ORIENTIERUNG (ADR-006) ===
/** @rule operational.geometry.orientation */
export function normalizeAngle(degrees: number): number; // → [0, 360)
export function forwardVector(facingDegrees: number): Vector; // (cos, sin)
export function rightVector(facingDegrees: number): Vector;  // (-sin, cos)

// === POSE-GEOMETRIE ===
export type Corners = {
  readonly frontLeft: Vector;
  readonly frontRight: Vector;
  readonly rearRight: Vector;
  readonly rearLeft: Vector;
};
/** Berechnet die 4 Eckpunkte aus Pose (Zentrum) + BaseProfile. */
export function calculatePoseCorners(
  pose: { xUd: number; yUd: number; facingDegrees: number },
  baseProfile: { widthUd: number; depthUd: number }
): Corners;
```

### Tests

**`src/engine/core/__tests__/facing.test.ts` (NEU, ≤200 Zeilen):**

| # | Test | Kategorie |
|:--:|------|:---:|
| 1 | `normalizeAngle(370)` → 10 | Facing |
| 2 | `normalizeAngle(-90)` → 270 | Facing |
| 3 | `normalizeAngle(0)` → 0 | Facing Identity |
| 4 | `forwardVector(0)` ≈ (1, 0) | Forward |
| 5 | `forwardVector(90)` ≈ (0, 1) | Forward |
| 6 | `forwardVector(180)` ≈ (-1, 0) | Forward |
| 7 | `rightVector(0°)` ≈ (0, 1) | Right |
| 8 | `rightVector(90°)` ≈ (-1, 0) | Right |
| 9 | `calculatePoseCorners((0,0),0°,(2,1))` → 4 korrekte Ecken | Pose |

---

## G0-C3: Engine Utilities (Seeded RNG + Diagnostics)

### Quellen

| Quelle | § | Inhalt |
|--------|---|--------|
| `architecture/adrs/ADR-010-deterministic-rng-and-replay-identity.md` | §Decision | Seeded RNG, rngSessionId, injiziert, deterministisch |
| `specs/02-architektur/module-schema.md` | §1 (Engine), §Diagnostics | Engine = pure functions; DiagnosticsResult; `okResult()` / `failResult()` |
| `specs/05-lessons/state-architecture.md` | §mistake | Keine Exception für erwartete Fehler — DiagnosticsResult |
| `FACT_AUDIT_G0.md` | §2.6 | `operational.testing-strategie.seeded-rng-algorithm` |

### Erwartete Änderungen

**`src/engine/core/rng.ts` (NEU, ≤200 Zeilen):**

Erwartete Exporte:

```ts
// === DETERMINISTIC RNG (ADR-010) ===
/** @rule operational.testing-strategie.seeded-rng-algorithm */
export type SeededRng = {
  readonly seed: string;
  readonly sequence: number;
};
export function createSeededRng(seed: string): SeededRng;
export function nextRandom(rng: SeededRng): { value: number; nextRng: SeededRng }; // [0, 1)
export function rollD6(rng: SeededRng): { result: number; nextRng: SeededRng };     // 1–6

// === DIAGNOSTICS ===
export type DiagnosticsResult = {
  readonly ok: boolean;
  readonly diagnostics: readonly Diagnostic[];
};
export type Diagnostic = {
  readonly severity: 'error' | 'warning' | 'info';
  readonly code: string;
  readonly message: string;
  readonly rule?: string;
};
export function okResult(): DiagnosticsResult;
export function failResult(diagnostics: Diagnostic[]): DiagnosticsResult;
```

### Tests

**`src/engine/core/__tests__/rng.test.ts` (NEU, ≤200 Zeilen):**

| # | Test | Kategorie |
|:--:|------|:---:|
| 1 | `createSeededRng("test")` → deterministisch | RNG |
| 2 | Gleicher Seed = gleiche `nextRandom`-Sequenz (5 Werte) | RNG Determinism |
| 3 | `rollD6` Ergebnisse alle in [1,6] (100 Würfe) | RNG D6 |
| 4 | `rollD6` gleicher Seed = gleiche Sequenz | RNG D6 Determinism |
| 5 | `okResult().ok` = true, `failResult([...]).ok` = false | Diagnostics |
| 6 | `failResult` mit mehreren Diagnostics | Diagnostics |

---

## G0-C-K: Regel-Konstanten

### Quellen

| Quelle | § | Inhalt |
|--------|---|--------|
| `specs/01-regelwerk/standard-200.md` | §project-default | BATTLEFIELD_WIDTH_UD=30, BATTLEFIELD_DEPTH_UD=20, UD_IN_CM=4, POINTS_PER_ARMY=200, CORPS_PER_ARMY=3 |
| `specs/01-regelwerk/troop-types.md` | §category, §protection, §cohesion | 13 Kategorien, Protection, Cohesion als Tabellenwerte |
| `data/tables/Table_Page_7.json` | Base Sizes | Base-Dimensionen pro Kategorie (für Labels) |
| `data/tables/Table_Page_22.json` | Protection | Protection-Werte pro Kategorie |
| `data/tables/Table_Page_24.json` | Cohesion | Max-Cohesion-Werte pro Kategorie |
| `architecture/adrs/ADR-006-geometry-coordinate-system.md` | §Decision | FACING_CONVENTION, GEOMETRY_TOLERANCE_UD-Re-Export |
| `specs/02-architektur/module-schema.md` | §1 (Constants) | @rule JSDoc für Konstanten; reine Daten, keine Logik |
| `specs/02-architektur/naming-conventions.md` | §1 | Kebab-Case-Dateinamen: `standard-200.ts`, `troop-types.ts`, `geometry.ts` |
| `FACT_AUDIT_G0.md` | §2.3, §2.6 | `operational.standard-200.*`, `operational.troop-types.*`, `operational.geometry.*` |
| `DATA_BRIEF_G0.md` | §5.1–5.3 | Troop-Types-Attribute, Fallstrick: Type-String ≠ Category-Enum |

### Erwartete Änderungen

**`src/constants/` (NEU, mehrere Dateien — Daten, keine Zeilenlimits):**

- `src/constants/index.ts` — Barrel: re-exportiert alle Konstanten
- `src/constants/standard-200.ts`:
  ```ts
  /** @rule operational.standard-200.battlefield-dimensions */
  export const BATTLEFIELD_WIDTH_UD = 30;
  /** @rule operational.standard-200.battlefield-dimensions */
  export const BATTLEFIELD_DEPTH_UD = 20;
  /** @rule operational.standard-200.battlefield-dimensions */
  export const UD_IN_CM = 4;
  /** @rule operational.standard-200.points-per-army */
  export const POINTS_PER_ARMY = 200;
  /** @rule operational.standard-200.corps-per-army */
  export const CORPS_PER_ARMY = 3;
  ```
- `src/constants/troop-types.ts`:
  ```ts
  /** @rule operational.troop-types.categories */
  export const TROOP_CATEGORY_LABELS: Record<TroopCategory, string> = { ... };
  /** @rule operational.troop-types.protection-table @source data/tables/Table_Page_22.json */
  export const CATEGORY_PROTECTION: Record<TroopCategory, Protection> = { ... };
  /** @rule operational.troop-types.cohesion-table @source data/tables/Table_Page_24.json */
  export const CATEGORY_COHESION: Record<TroopCategory, Cohesion> = { ... };
  ```
- `src/constants/geometry.ts`:
  ```ts
  /** @rule operational.geometry.measurement-ud-scale */
  export { GEOMETRY_TOLERANCE_UD } from '../engine/core/geometry';
  /** @rule operational.geometry.orientation */
  export const FACING_CONVENTION = 'clockwise-0-right-90-down' as const;
  ```

### Tests

**`src/constants/__tests__/constants.test.ts` (NEU, ≤200 Zeilen):**

| # | Test | Kategorie |
|:--:|------|:---:|
| 1 | Alle Konstanten-Exports haben @rule JSDoc | Code-Convention |
| 2 | `BATTLEFIELD_WIDTH_UD === 30`, `BATTLEFIELD_DEPTH_UD === 20` | Daten-Integrität |
| 3 | `POINTS_PER_ARMY === 200`, `CORPS_PER_ARMY === 3` | Daten-Integrität |
| 4 | `TROOP_CATEGORY_LABELS` hat 13 Einträge (Keys entsprechen `TROOP_CATEGORIES`) | Daten-Integrität |
| 5 | `CATEGORY_PROTECTION`: Alle Werte in [0,3] | Daten-Integrität |
| 6 | `CATEGORY_COHESION`: Alle Werte in [1,4] | Daten-Integrität |

---

## G0-D: State-Foundation

### Quellen

| Quelle | § | Inhalt |
|--------|---|--------|
| `architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md` | §Decision, §Required Capability Manifest | Capability-Manifest-Struktur, placeholder→playable, rulesetReleaseId |
| `architecture/adrs/ADR-007-canonical-state-and-player-view.md` | §Decision | Trennung Canonical State / Player View |
| `architecture/adrs/ADR-001-canonical-phase-barriers.md` | §Decision | Lifecycle Position, Pending Effects |
| `specs/04-product/capability-states.md` | §1-3 | Feature-Gate Matrix, placeholder=keine Mutation, kein Phasen-Bypass |
| `specs/02-architektur/data-flow.md` | §1-2 | Intent→Reducer→State→UI; Immutable State; Reducer validiert |
| `specs/02-architektur/module-schema.md` | §State | Reducer = pure; State = serialisierbar; Keine Regel-Logik im State |
| `INTERACTION_BRIEF_G0.md` | §HEADLESS-INTENTS, §DOM-ATTRIBUTE | VIEW_CAPABILITY_STATUS, ACTIVATE_CAPABILITY, NAVIGATE_TO; Erwartete State-Werte |
| `specs/05-lessons/state-architecture.md` | §mistake #1-3 | Kein 900-Zeilen-Switch; Kein State-UI-Mixing; Kein Redux-Boilerplate |
| `GOLDEN_ACTIONS_G0.md` | G0-A04, G0-A05, G0-A07 | Placeholder aktivieren → State UNVERÄNDERT; Navigation blockiert; Status unverändert |
| `FACT_AUDIT_G0.md` | §2.1, §2.7, §2.12 | `product.feature-gates.*`, `operational.data-flow.*`, `operational.phase-contracts.*` |

### Erwartete Änderungen

**`src/state/game-state.ts` (NEU, ≤300 Zeilen):**

Erwartete Exporte:

```ts
import type { AppState, Action, CapabilityManifest, CapabilityState, ScreenId } from '../domain/types';

// === CAPABILITY MANIFEST (ADR-005) ===
/** Read-only Capability-Manifest. Alle Features starten als placeholder. */
export const CAPABILITY_MANIFEST: CapabilityManifest = {
  rulesetReleaseId: 'adg-v4-standard-200-r1',
  capabilities: {
    'start': 'placeholder',
    'army-selection': 'placeholder',
    'setup.initiative': 'placeholder',
    'setup.terrain': 'placeholder',
    'setup.deployment': 'placeholder',
    'setup.privacy': 'placeholder',
    'battle.corps-activation': 'placeholder',
    'battle.movement': 'placeholder',
    'battle.charge': 'placeholder',
    'battle.shooting': 'placeholder',
    'battle.melee': 'placeholder',
    'battle.rout-pursuit': 'placeholder',
    'battle.victory': 'placeholder',
  },
};

// === INITIAL STATE ===
export function createInitialState(): AppState;

// === REDUCER ===
/** Immutable. Keine Seiteneffekte. Kein Monster-Switch. */
export function reduceAppState(state: AppState, action: Action): AppState;

// === SELECTORS ===
export function selectCurrentScreen(state: AppState): ScreenId;
export function selectCapabilityState(state: AppState, capabilityId: string): CapabilityState;
export function selectIsReadOnly(state: AppState): boolean;
export function selectTransientMessage(state: AppState): string | null;
```

Reducer-Verhalten (immutable, deklarativ):

| Action | Bedingung | Effekt |
|--------|-----------|--------|
| `VIEW_CAPABILITY_STATUS` | immer | `currentScreen = "foundation-capability-status"`, sonst unverändert |
| `ACTIVATE_CAPABILITY` | `capability` im Manifest = `placeholder` | State UNVERÄNDERT (Identity). Transient: "Coming Soon" |
| `ACTIVATE_CAPABILITY` | `capability` im Manifest ≠ `placeholder` | State UNVERÄNDERT (noch keine Logik für available/playable in G0) |
| `NAVIGATE_TO` | Ziel-Screen = `"foundation-capability-status"` | `currentScreen = "foundation-capability-status"` (erlaubt) |
| `NAVIGATE_TO` | Ziel-Screen ≠ `"foundation-capability-status"` | State UNVERÄNDERT (alle anderen Screens sind placeholder) |
| `DISMISS_TRANSIENT` | immer | `transientMessage = null` |
| Unbekannte Action | immer | State UNVERÄNDERT (Identity) |

### Tests

**`src/state/__tests__/game-state.test.ts` (NEU, ≤200 Zeilen):**

| # | Test | Kategorie |
|:--:|------|:---:|
| 1 | `createInitialState().ui.currentScreen` = `"foundation-capability-status"` | Initial State |
| 2 | `createInitialState().ui.readOnly` = `true` | Initial State |
| 3 | `createInitialState().game` = `null` | Initial State |
| 4 | `VIEW_CAPABILITY_STATUS`: Screen gesetzt, Rest-Referenz unverändert | Reducer |
| 5 | `ACTIVATE_CAPABILITY` mit placeholder → State UNVERÄNDERT (toBe) | Reducer — Identity |
| 6 | `ACTIVATE_CAPABILITY` mit unbekannter Capability → State UNVERÄNDERT | Reducer — Identity |
| 7 | `NAVIGATE_TO("battle")` → State UNVERÄNDERT (toBe) | Reducer — Blocked |
| 8 | `NAVIGATE_TO("start")` → State UNVERÄNDERT (toBe) | Reducer — Blocked |
| 9 | `NAVIGATE_TO("foundation-capability-status")` → Screen gesetzt | Reducer — Erlaubt |
| 10 | `DISMISS_TRANSIENT` → `transientMessage = null` | Reducer |
| 11 | Unbekannte Action (`{ type: "UNKNOWN" }`) → Identity | Reducer |
| 12 | `selectCapabilityState(state, "battle.corps-activation")` → `"placeholder"` | Selector |
| 13 | `selectCapabilityState(state, "start")` → `"placeholder"` | Selector |
| 14 | `selectIsReadOnly(initialState)` → `true` | Selector |
| 15 | `selectCurrentScreen(initialState)` → `"foundation-capability-status"` | Selector |

---

## G0-E: Capability-Status-Anzeige & App-Verdrahtung

### Quellen

| Quelle | § | Inhalt |
|--------|---|--------|
| `INTERACTION_BRIEF_G0.md` | §UI-FLOW, §HEADLESS-INTENTS, §DOM-ATTRIBUTE, §TRANSIENT-EVENTS | Komplette UI-Spec: Selectors, Erwartungen, Daten-Attribute, Transiente Events |
| `specs/04-product/capability-states.md` | §1-3 | Feature-Gate Matrix: 14 Einträge; State: placeholder="Coming Soon"; Rules: keine Mutation |
| `architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md` | §Decision, §Screen and Phase Model | placeholder→playable; Phase-Registry; Kein Phasen-Bypass |
| `specs/04-product/product-vision.md` | §1-4 | Dark Panels, Parchment+Ink, Dark as Default |
| `specs/02-architektur/data-flow.md` | §1, §3 | Benutzeraktion → dispatch → Reducer → neuer State → UI liest → DOM aktualisiert |
| `specs/02-architektur/module-schema.md` | §1 (UI) | UI = DOM-Rendering, Event-Handling; Keine Regel-Logik |
| `specs/02-architektur/naming-conventions.md` | §2 | `render*`, `handle*` Prefixe; `data-testid`-Attribute (I13) |
| `GOLDEN_ACTIONS_G0.md` | G0-A01–G0-A08 | Alle 8 Golden Actions |
| `PLAYABILITY_REVIEW_G0.md` | §Geprüfte Spieler-Aktionen | Alle 8 Aktionen ✅ |
| `AGENTS.md` | §I1, §I10, §I11, §I13 | I1: Sichtbare App; I10: Playwright-Interaktionstests; I11: Playwright grün; I13: `data-testid` |
| `specs/05-lessons/state-architecture.md` | §mistake #2 | Kein State-UI-Mixing: UI liest nur State, mutiert nie direkt |

### Erwartete Änderungen

**`src/main.ts` (NEU, ≤400 Zeilen):**

Erwartete Exporte (oder IIFE-Startlogik):

```ts
import { createInitialState, reduceAppState, CAPABILITY_MANIFEST } from './state/game-state';
import { selectCurrentScreen, selectIsReadOnly, selectTransientMessage } from './state/game-state';
import type { AppState, Action, CapabilityState } from './domain/types';

// === STATE ===
let appState: AppState = createInitialState();

// === DISPATCH ===
function dispatch(action: Action): void {
  const nextState = reduceAppState(appState, action);
  if (nextState !== appState) {
    appState = nextState;
    renderApp(appState);
  }
  // Transiente Nachrichten auch bei Identity (ACTIVATE_CAPABILITY auf placeholder)
  handleTransient(action);
}

// === RENDER ===
function renderApp(state: AppState): void {
  const app = document.getElementById('app')!;
  app.innerHTML = ''; // Nur zum Initial-Clear; danach DOM-API
  
  const container = document.createElement('div');
  container.setAttribute('data-testid', 'foundation-capability-status');
  container.setAttribute('data-read-only', String(selectIsReadOnly(state)));
  container.setAttribute('data-screen', selectCurrentScreen(state));
  
  // Titel
  const h1 = document.createElement('h1');
  h1.textContent = 'ADG V5 — Foundation';
  container.appendChild(h1);
  
  // Capability-Tabelle
  const table = document.createElement('table');
  const entries = Object.entries(CAPABILITY_MANIFEST.capabilities);
  for (const [capabilityId, state] of entries) {
    const row = document.createElement('tr');
    row.setAttribute('data-testid', 'capability-row');
    row.setAttribute('data-capability-state', state);
    if (state === 'placeholder') {
      row.setAttribute('aria-disabled', 'true');
    }
    
    const nameCell = document.createElement('td');
    nameCell.textContent = capabilityId;
    const stateCell = document.createElement('td');
    stateCell.textContent = state === 'placeholder' ? 'Coming Soon' : state;
    
    row.appendChild(nameCell);
    row.appendChild(stateCell);
    table.appendChild(row);
  }
  container.appendChild(table);
  
  // Transiente Nachricht
  const msg = selectTransientMessage(state);
  if (msg) {
    const toast = document.createElement('div');
    toast.setAttribute('data-testid', 'transient-message');
    toast.textContent = msg;
    toast.className = 'toast-hint';
    container.appendChild(toast);
  }
  
  app.appendChild(container);
}

// === TRANSIENT ===
function handleTransient(action: Action): void {
  // @see INTERACTION_BRIEF_G0.md §TRANSIENT-EVENTS
  // Implementiert als DOM-Manipulation (Toast), nicht im Canonical State
}

// === START ===
document.addEventListener('DOMContentLoaded', () => {
  renderApp(appState);
});
```

**Wichtige Constraints:**
- KEIN `innerHTML` für dynamischen Content (DOM-API: `createElement`, `textContent`, `setAttribute`)
- KEINE Regel-Logik, KEINE Engine-Importe
- KEINE State-Mutation außerhalb von `reduceAppState()`
- ALLE UI-Elemente haben `data-testid` (I13)
- KEIN Canvas in G0

**`tests/visual/capability-status.spec.ts` (NEU, ≤200 Zeilen):**

Playwright-Browser-Test (I10: Interaktionstests, nicht nur Existenz-Checks):
```ts
import { test, expect } from '@playwright/test';

test('G0: Foundation Capability Status — Vollständiger Flow', async ({ page }) => {
  await page.goto('/');
  
  // G0-A01: App öffnet automatisch
  const container = page.locator('[data-testid="foundation-capability-status"]');
  await expect(container).toBeVisible();
  await expect(container).toHaveAttribute('data-read-only', 'true');
  
  // G0-A02: Capability-Status ist sichtbar
  await expect(container).toHaveAttribute('data-screen', 'foundation-capability-status');
  
  // G0-A03/G0-A08: Alle Capabilities sind placeholder
  const rows = page.locator('[data-testid="capability-row"]');
  const count = await rows.count();
  expect(count).toBeGreaterThanOrEqual(12);
  
  for (let i = 0; i < count; i++) {
    await expect(rows.nth(i)).toHaveAttribute('data-capability-state', 'placeholder');
    await expect(rows.nth(i)).toHaveAttribute('aria-disabled', 'true');
  }
  
  // G0-A06: Platzhalter-Status automatisch dargestellt
  await expect(page.locator('td:has-text("Coming Soon")').first()).toBeVisible();
  
  // G0-A04: Kein interaktiver Klick ändert den State
  // (In G0 gibt es keine interaktiven Buttons — alles ist read-only)
});
```

**`src/__tests__/main.test.ts` (NEU, ≤200 Zeilen):** (optional — Unit-Test für Rendering-Logik)

### Tests

| # | Test | Quelle |
|:--:|------|--------|
| 1 | Playwright: `[data-testid="foundation-capability-status"]` sichtbar | I10, I11 |
| 2 | Playwright: `data-read-only="true"` | INTERACTION_BRIEF_G0.md §DOM-ATTRIBUTE |
| 3 | Playwright: `data-screen="foundation-capability-status"` | INTERACTION_BRIEF_G0.md §DOM-ATTRIBUTE |
| 4 | Playwright: ≥12 `[data-testid="capability-row"]` | INTERACTION_BRIEF_G0.md §UI-FLOW #2 |
| 5 | Playwright: Alle Zeilen `data-capability-state="placeholder"` | INTERACTION_BRIEF_G0.md §UI-FLOW #2 |
| 6 | Playwright: Alle placeholder-Zeilen `aria-disabled="true"` | INTERACTION_BRIEF_G0.md §DOM-ATTRIBUTE |
| 7 | Playwright: "Coming Soon"-Text sichtbar | INTERACTION_BRIEF_G0.md §TRANSIENT-EVENTS |
| 8 | Unit: `dispatch({ type: "VIEW_CAPABILITY_STATUS" })` → Render-Check | INTERACTION_BRIEF_G0.md §HEADLESS-INTENTS #1 |
| 9 | `npm run test:visual` → Exit-Code 0 | I9, I11 |
