# Naming Conventions – Einheitliche Benennung im gesamten Projekt

> **Verbindliche Konventionen für Dateinamen, Funktionsnamen, Variablen und Ordner.**
> **Kein `p0-`-Präfix mehr. Keine Abkürzungen ohne Glossar.**

## Ordner-Struktur

```
src/
├── engine/            ← Regel-Logik (pure Funktionen)
│   ├── core/          ← Grundlegende Geometrie/Distanz
│   ├── movement/      ← Bewegung
│   ├── charge/        ← Charge
│   ├── evade/         ← Evade
│   ├── conformation/  ← Konformation
│   ├── shooting/      ← Fernkampf
│   ├── melee/         ← Nahkampf
│   ├── command/       ← Kommandopunkte, Kommandeure
│   ├── zoc/           ← Zone of Control
│   └── phase-protocol/← Phasen-Übergänge
├── state/             ← State-Management (Reducer, Selectors)
├── ui/                ← DOM-Rendering, Event-Handling
├── data/              ← Profile, Szenarien, Tabellen
├── constants/         ← Regel-Konstanten, Enums
└── debug/             ← Debug-Tooling, Logging
```

## Dateinamen

### Schema
```
<bereich>-<funktion>.ts
```

### Beispiele
```
✅ engine/movement/advance.ts
✅ engine/movement/advance.test.ts
✅ state/movement-reducer.ts
✅ state/movement-reducer.test.ts
✅ ui/battlefield.ts
✅ ui/left-panel.ts
✅ data/unit-profiles.ts
✅ constants/rules.ts

❌ p0-state.ts           (altes Präfix-System)
❌ movement_validator.ts  (keine Underscores)
❌ mov.ts                (keine Abkürzungen)
```

### Regeln
- **Kebab-Case** für Dateinamen: `movement-reducer.ts`
- **Kein Präfix** wie `p0-`, `v2-` oder `old-`
- **Keine Abkürzungen** (außer im Glossar definiert)
- **Tests neben Source**: `advance.test.ts` neben `advance.ts`
- **Index-Dateien**: `index.ts` für Barrel-Exports (nur wenn nötig)

## Funktionsnamen

### Schema
```
<verb><Objekt>  →  calculateAdvanceEndPose, validateMove, getEnemyUnits
```

### Verben (nach Schicht)

| Schicht | Erlaubte Verben | Beispiel |
|---------|-----------------|----------|
| Engine | `calculate`, `validate`, `detect`, `classify`, `resolve`, `apply` | `calculateAdvanceEndPose` |
| State | `reduce`, `select`, `get`, `create`, `transform` | `reduceMovement`, `getActiveCorpsUnits` |
| UI | `render`, `handle`, `show`, `hide`, `update` | `renderBattlefield`, `handleUnitClick` |
| Data | `find`, `lookup`, `has` | `findUnitProfile`, `lookupCombatFactor` |

### camelCase für Funktionen
```ts
✅ calculateAdvanceEndPose()
✅ getEnemyUnitsForUnit()
✅ isUnitInActiveCorps()

❌ calculate_advance_end_pose()  (kein snake_case)
❌ get_enemy_units()             (kein snake_case)
❌ CALCULATE_ADVANCE()           (kein SCREAMING_CASE außer Konstanten)
```

## Variablen und Konstanten

### Konstanten (unveränderliche Werte)
```ts
// SCREAMING_CASE – nur für echte Konstante
✅ const MAX_MOVEMENT_UD = 5;
✅ const PHASE_IDS = { MOVEMENT: 'movement', SHOOTING: 'shooting' };

// camelCase – für alles andere
✅ const unit = getUnitById(state, unitId);
✅ const endPose = calculateAdvanceEndPose(startPose, distanceUd);
```

### Boolean-Variablen
```ts
// Präfix is/has/can
✅ const isInCommand = commandStatus === 'in-command';
✅ const hasMoved = movedUnitIds.includes(unitId);
✅ const canCharge = unitProfile.abilities.includes('charge');
```

### Einheiten-Suffix
```ts
// UD = Unit of Distance (immer in UD rechnen, nie in Pixeln)
✅ const distanceUd = 2.5;
✅ const widthUd = 1.0;

// facingDegrees = Winkel (0=rechts, 90=unten, 180=links, 270=oben)
✅ const facingDegrees = 90;
✅ const angleDegrees = 45;

// Pixel (NUR im UI-Code)
✅ const panelWidthPx = 350;
```

## Action-Types

### Schema
```
VERB_OBJEKT  →  SELECT_UNIT, BEGIN_ADVANCE_PREVIEW, CONFIRM_MOVEMENT
```

### Regeln
- **SCREAMING_CASE** für Action-Types
- **Verb zuerst**: SELECT, BEGIN, CONFIRM, CANCEL, END, TOGGLE
- **Kein Präfix**: Kein `PHASE_` oder `ACTION_` vor dem Type

```ts
✅ { type: 'SELECT_UNIT', unitId: 'u5' }
✅ { type: 'BEGIN_ADVANCE_PREVIEW', unitId: 'u5' }
✅ { type: 'CONFIRM_MOVEMENT' }
✅ { type: 'END_SHOOTING' }

❌ { type: 'MOVEMENT_SELECT_UNIT' }  (Phase-Präfix unnötig)
❌ { type: 'selectUnit' }           (kein camelCase)
```

## Glossar (erlaubte Abkürzungen)

| Abkürzung | Bedeutung | Wo verwendet |
|-----------|-----------|--------------|
| UD | Unit of Distance | engine, state, ui |
| Px | Pixel | NUR ui |
| CP | Command Points | engine, state, ui |
| ZOC | Zone of Control | engine, state, ui |
| LOS | Line of Sight | engine |
| RNG | Random Number Generator | engine |
| CF | Combat Factor | engine/melee |
| ID | Identifier | überall |
| P1, P2 | Player 1, Player 2 | state, ui |

**Keine anderen Abkürzungen erlaubt.** Wenn eine Abkürzung nicht in diesem Glossar steht, muss sie ausgeschrieben werden.

## Beispiele "Alt → Neu"

| Altes Projekt | Neues Projekt |
|---------------|---------------|
| `p0-state.js` | `state/game-state.ts` |
| `p0-movement.js` | `state/movement-reducer.ts` |
| `p0-shooting.js` | `state/shooting-reducer.ts` |
| `p9-melee-v2.js` | `state/melee-reducer.ts` |
| `battlefield-command-panel.js` | `ui/left-panel.ts` |
| `battlefield-side-panel.js` | `ui/right-panel.ts` |
| `evade-solver.js` | `engine/evade/solver.ts` |
| `p0-battlefield.js` | `ui/battlefield.ts` |
| `p0-app.js` | `ui/app.ts` |
| `battlefield-profiles.js` | `data/battlefield-profiles.ts` |

## TypeScript-Konventionen

### Interfaces vs Types

```ts
// ✅ Interfaces für Objekte mit fester Struktur
interface Pose {
  xUd: number;
  yUd: number;
  facingDegrees: number;
}

interface UnitInstance {
  id: string;
  definitionId: string;
  pose: Pose;
  // ...
}

// ✅ Type Aliases für Unions und Primitives
type PhaseId = 'movement' | 'shooting' | 'combat' | 'rout-pursuit' | 'victory';
type PlayerId = 'p1' | 'p2';
type DiagnosticsResult = { legal: boolean; diagnostics: DiagnosticEntry[] };

// ✅ Discriminated Unions für State-Machines
type ChargeState =
  | { status: 'idle' }
  | { status: 'declaring'; targetUnitId: string }
  | { status: 'reacting'; contactEvent: ContactEvent }
  | { status: 'applied' };
```

### Kein `enum` – `as const` Objekte

```ts
// ❌ TypeScript enum (nicht tree-shakeable, generiert JS-Code)
enum Phase {
  Setup = 'setup',
  Movement = 'movement',
}

// ✅ as const Objekt
export const PHASE = {
  MOVEMENT: 'movement',
  SHOOTING: 'shooting',
  COMBAT: 'combat',
  ROUT_PURSUIT: 'rout-pursuit',
  VICTORY: 'victory',
} as const;

export type PhaseId = (typeof PHASE)[keyof typeof PHASE];
```

### Funktionen mit generischen Payloads

```ts
// Action-Types sind Discriminated Unions
type Action =
  | { type: 'SELECT_UNIT'; unitId: string }
  | { type: 'BEGIN_ADVANCE_PREVIEW'; unitId: string }
  | { type: 'CONFIRM_MOVEMENT' }
  | { type: 'SPEND_CP'; amount: number };

// Reducer bekommt spezifischen Payload
function reduceMovement(state: GameState, action: Action): GameState {
  if (action.type === 'BEGIN_ADVANCE_PREVIEW') {
    // action.unitId ist hier typed!
  }
  return state;
}
```

### Standardisierte Typ-Namen

| Typ | Verwendung |
|-----|-----------|
| `Pose` | Position + Rotation (xUd, yUd, facingDegrees) |
| `Point` | 2D-Punkt ohne Rotation (xUd, yUd) |
| `UnitInstance` | Live-Einheit im Spiel |
| `UnitDefinition` | Statische Einheiten-Daten (aus Profilen) |
| `BaseProfile` | Base-Maße (widthUd, depthUd) |
| `ContactEvent` | Charge/Melee-Kontakt |
| `DiagnosticEntry` | Einzelne Regel-Diagnose |
| `DiagnosticsResult` | Ergebnis einer Validation |
| `ActionResult<T>` | `{ ok: true; value: T } \| { ok: false; diagnostics: DiagnosticEntry[] }` |
| `PhaseContract` | Interface für Phase-Contracts |
| `Selector<T>` | `(state: GameState) => T` |
| `Unsubscribe` | `() => void` |

### Readonly für State-Daten

```ts
// State-Arrays sind readonly
interface GameState {
  readonly units: ReadonlyArray<UnitInstance>;
  readonly terrain: ReadonlyArray<TerrainPiece>;
}

// Keine direkte Mutation möglich
state.units.push(newUnit);       // ❌ Compiler-Fehler
state.units[0].pose.xUd = 12;   // ❌ Pose sollte auch readonly sein
```