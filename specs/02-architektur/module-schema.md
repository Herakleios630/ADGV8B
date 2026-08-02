# Module Schema – Architektur-Trennung

> **Verbindliche Definition der Schichtentrennung für das gesamte Projekt.**
> Jede neue Datei MUSS genau einer dieser Schichten zugeordnet sein.

## Übersicht

| Schicht | Ordner | Darf | Darf NICHT |
|---------|--------|------|------------|
| **Engine** | `src/engine/` | Pure Funktionen, Regel-Logik, Berechnungen | UI importieren, State mutieren, DOM lesen |
| **State** | `src/state/` | Reducer, Selectors, Action Creators | Regel-Logik entscheiden, DOM lesen |
| **UI** | `src/ui/` | DOM-Rendering, Event-Handling, Layout | Regel-Logik, State direkt mutieren |
| **Data** | `src/data/` | Profile, Fixtures, Tabellen, Konstanten | Logik, State, UI |
| **Constants** | `src/constants/` | Regel-Konstanten, Enums, Magic Numbers | – (nur reine Werte) |

## Engine (`src/engine/`)

Pure Funktionen. Keine Seiteneffekte. Jede Funktion bekommt Eingaben und liefert eine Ausgabe.

## Verbindlicher Kontrakt: Diagnostics

Jede Engine-Funktion, die eine Regel-Validierung durchführt, MUSS ein `DiagnosticsResult`-Objekt zurückgeben (nie `boolean` oder `undefined`).

Siehe `docs/spec/02-architektur/logging-schema.md` §1 für die vollständige Spezifikation.

```js
// ✅ RICHTIG – Validierungsfunktion
import { diag, okResult, failResult } from '../core/diagnostics.js';

export function validateAdvance(unit, endPose, enemyUnits) {
  if (isInEnemyZoc(endPose, enemyUnits)) {
    return failResult(diag({
      severity: 'error',
      code: 'zoc-blocked',
      message: 'Zielposition ist in feindlicher ZOC',
      rule: 'docs/spec/01-regelwerk/zoc.md §ZOCBand',
    }));
  }
  return okResult();
}
```

```js
// ❌ FALSCH – boolean-Rückgabe
export function validateAdvance(unit, endPose, enemyUnits) {
  return !isInEnemyZoc(endPose, enemyUnits);  // VERBOTEN
}
```

```js
// ❌ FALSCH – Exception werfen für erwartete Fehler
export function validateAdvance(unit, endPose, enemyUnits) {
  if (isInEnemyZoc(endPose, enemyUnits)) {
    throw new Error('ZOC blocked');  // VERBOTEN – Exceptions nur für Programmfehler
  }
  return true;
}
```

```js
// ✅ RICHTIG
/**
 * @rule docs/spec/01-regelwerk/movement.md §Advance
 */
export function calculateAdvanceEndPose(startPose, distanceUd) {
  const deltaX = distanceUd * Math.cos(startPose.facingDegrees * Math.PI / 180);
  const deltaY = distanceUd * Math.sin(startPose.facingDegrees * Math.PI / 180);
  return {
    xUd: startPose.xUd + deltaX,
    yUd: startPose.yUd + deltaY,
    facingDegrees: startPose.facingDegrees,
  };
}
```

```js
// ❌ FALSCH – Engine importiert UI oder State
import { renderUnit } from '../ui/battlefield.js';  // VERBOTEN
import { gameState } from '../state/game-state.js';  // VERBOTEN
```

**Engine-Module sind pro Regel-Bereich organisiert:**
- `src/engine/core/` – Geometry, Distance, Rectangle, Vector, Dice/RNG, Diagnostics
- `src/engine/movement/` – Advance, Wheel, Slide, Budget
- `src/engine/zoc/` – ZOC Detection, Most Threatening
- `src/engine/charge/` – Declaration, Contact, Path
- `src/engine/evade/` – Eligibility, Solver, Candidate-Ranking
- `src/engine/conformation/` – Candidates, Shifting
- `src/engine/shooting/` – Eligibility, Line-of-Sight, Resolution
- `src/engine/melee/` – Combat-Factors, Modifiers, Resolution
- `src/engine/command/` – CP Calculation, Command-Range
- `src/engine/phase-protocol/` – Phase-Transition-Validierung

## State (`src/state/`)

Reducer und Selectors. Der State ist ein serialisierbares Objekt. Keine direkten DOM-Zugriffe.

```js
// ✅ RICHTIG
export function reduceMovement(state, action) {
  switch (action.type) {
    case 'BEGIN_ADVANCE_PREVIEW':
      return { ...state, preview: action.payload };
    default:
      return state;
  }
}
```

```js
// ❌ FALSCH – State importiert UI oder Engine-Entscheidungen
import { isAdvanceLegal } from '../engine/movement/validation.js'; // VERBOTEN hier
document.getElementById('unit-5'); // VERBOTEN
```

**State-Module sind pro Phase organisiert:**
- `src/state/game-state.js` – Zentraler State (Screen, Player, Phase)
- `src/state/setup-reducer.js` – Setup-Phase
- `src/state/movement-reducer.js` – Movement-Phase
- `src/state/charge-reducer.js` – Charge-Phase
- `src/state/shooting-reducer.js` – Shooting-Phase
- `src/state/melee-reducer.js` – Melee-Phase
- `src/state/selectors.js` – Abgeleitete State-Zugriffe

## UI (`src/ui/`)

DOM-Manipulation und Event-Handling. UI **liest** State über Selectors und **feuert** Actions an den Reducer. UI entscheidet NIE über Regel-Legalität.

```js
// ✅ RICHTIG
function handleAdvanceClick() {
  const state = getState();                    // State lesen
  const action = { type: 'BEGIN_ADVANCE_PREVIEW', unitId: state.selectedUnitId };
  dispatch(action);                            // Action feuern
}
```

```js
// ❌ FALSCH – UI entscheidet über Regeln
if (distance < maxMovement) {  // Regel-Logik gehört in die Engine
  unit.x += 10;                // Direkte State-Mutation verboten
}
```

**UI-Module sind nach Bildschirm-Bereichen organisiert:**
- `src/ui/app.js` – App-Rahmen, Routing
- `src/ui/start-screen.js` – Startbildschirm
- `src/ui/top-bar.js` – Top Bar (Phase, Spieler, Fortschritt)
- `src/ui/left-panel.js` – Linkes Panel (Phasen-Aktionen)
- `src/ui/right-panel.js` – Rechtes Panel (Einheiten-Info, Status)
- `src/ui/battlefield.js` – Spielfeld-Rendering (Canvas oder DOM)
- `src/ui/bottom-bar.js` – Untere Leiste (Log, Hotkeys)
- `src/ui/dialogs.js` – Modals (Reaction, Combat Breakdown)
- `src/ui/overlays.js` – ZOC, Range, Preview-Ghosts

## Data (`src/data/`)

Reine Daten. Keine Logik, keine Berechnungen.

- `src/data/unit-profiles/` – Einheiten-Profile (light-infantry, cavalry, etc.)
- `src/data/rule-tables/` – Kampftabellen, Bewegungsreichweiten, Modifier-Listen
- `src/data/scenarios/` – Szenario-Definitionen (Drills, Testszenarien)
- `src/data/fixtures/` – Standard-Testdaten

## Constants (`src/constants/`)

Regel-Konstanten mit Regel-Referenz. Keine Logik.

```js
// ✅ RICHTIG
/**
 * @rule docs/spec/01-regelwerk/movement.md §MovementAllowance
 */
export const MOVEMENT_UD = {
  HEAVY_INFANTRY: 2,
  MEDIUM_INFANTRY: 3,
  LIGHT_INFANTRY: 4,
  CAVALRY: 5,
};
```

## Tests

Tests liegen DIREKT neben der Source-Datei:
- `src/engine/core/vector.test.js` testet `src/engine/core/vector.js`
- `src/state/movement-reducer.test.js` testet `src/state/movement-reducer.js`
- `src/ui/battlefield.test.js` testet `src/ui/battlefield.js`

**Test-Reihenfolge** (in dieser Reihenfolge schreiben):
1. Engine-Tests (pure Funktionen, deterministisch)
2. State-Tests (Reducer mit definierten Eingaben)
3. Integration-Tests (mehrere Phasen im Zusammenspiel)
4. UI-Tests (DOM-Assertions)

## Dateigrößen-Limit

- Jede Datei: **maximal 200 Zeilen**
- Bei Überschreitung: In kleinere Module aufteilen
- Ausnahme: Data-Dateien (reine Daten dürfen länger sein)

## Dependency Constraints (verbindlich)

**Diese Regeln verhindern zirkuläre Abhängigkeiten und Monolithen wie in V1.**

### Erlaubte Import-Richtungen (Matrix)

| Von ↓ / Nach → | `engine/core` | `engine/<domain>` | `state` | `ui` | `data` | `constants` | `debug` |
|----------------|---------------|-------------------|---------|------|--------|-------------|---------|
| **engine/core** | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| **engine/\<domain\>** | ✅ | ✅ (nur core) | ❌ | ❌ | ❌ | ✅ | ❌ |
| **state** | ❌ | ❌ | ✅ (nur selectors) | ❌ | ✅ | ✅ | ❌ |
| **ui** | ❌ | ❌ | ✅ (nur subscribe) | ✅ | ❌ | ✅ | ❌ |
| **data** | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| **constants** | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **debug** | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ | ❌ |

### Spezifische Verbote (aus V1-Analyse)

| Verbot | V1-Problem | Regel |
|--------|-----------|------|
| State importiert UI | `p0-state-ui-helpers.js` im State | **STATE DARF NIE UI IMPORTIEREN** |
| Engine-Domain importiert State | Kam nicht vor, aber dokumentiert | Engine-Domain kennt keinen State |
| Zirkuläre Imports | `p0-advance ↔ p0-state-ui-helpers` (3 Zyklen) | **ZIRKULÄRE IMPORTS SIND VERBOTEN** |
| Hub-Dateien (>10 Importer) | `p0-movement.js` (12 Importer) | Max 8 Dateien dürfen eine einzelne Datei importieren |
| `index.js` Barrel-Reexports | V1: `engine/charge/index.js` re-exported alles | Nur für externe API; intern direkt importieren |

### Dependency-Checker (CI)

```bash
# In CI ausführen – schlägt fehl bei Verstößen
npx dependency-cruiser --config .dependency-cruiser.js src/
```

Konfiguriert mit Regeln:
- `no-circular`: Fehler bei zirkulären Abhängigkeiten
- `not-to-ui`: State/Engine darf nicht UI importieren
- `max-deps`: Max 8 Dateien importieren eine Datei

---

## Anti-Patterns aus V1 (NIE WIEDER)

| Anti-Pattern | V1-Beispiel | V2-Lösung |
|-------------|-------------|-----------|
| **Riesen-Switch** | `p0-state.js`: 900-Zeilen-Switch | Action-Map: `{ [ACTION]: reducerFn }` |
| **70-Parameter-Funktion** | `renderAdvanceCommandPanel(70 params)` | Options-Objekt: `render({ unit, preview, ... })` |
| **innerHTML-Swap** | `container.innerHTML = '...'` zerstört DOM-State | Canvas-Rendering + Pub/Sub für UI-Updates |
| **Utility-Duplizierung** | `cloneSerializable` 7x definiert, `rollD6` pro Gate neu gebaut | `src/engine/core/shared-utils.ts` + `src/engine/core/dice.ts` |
| **Stale Test-Dateien** | `TEST/p9-melee-v2.js` = Kopie von State | Tests NUR neben Source (nie dupliziert) |
| **Spatial-Index erst spät** | Memoization-Pflaster nach Performance-Problemen | Spatial Grid in Phase 1 |
| **@deprecated als Lüge** | V1 melee/ als "deprecated" markiert, aber aktiv genutzt | Ehrliche Deprecation mit Sunset-Date |
| **Inline-Closures >200 Zeilen** | `evaluateSlidePattern` in 600-Zeilen-Funktion | Jede Funktion in eigener Datei |

---

## Shared Utilities (`src/engine/core/shared-utils.ts` + `src/engine/core/dice.ts`)

Diese Funktionen waren in V1 4-74x dupliziert und werden EINMAL zentral definiert:

```typescript
// src/engine/core/shared-utils.ts

/** Deep-Clone für serialisierbare Objekte */
export function cloneSerializable<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** Seeded RNG — EINMAL definiert, von ALLEN Gates verwendet */
export interface SeededRNG {
  next(): number;        // 0..1
  rollD6(): number;      // 1..6
  roll2D6(): [number, number]; // zwei D6
  getState(): { seed: number; drawCount: number }; // für Replay
}

export function createSeededRNG(seed: number): SeededRNG { /* ... */ }

/** Einheit im State finden (in V1 74x dupliziert!) */
export function findUnitById(
  units: ReadonlyArray<UnitInstance>,
  unitId: string
): UnitInstance | null {
  return units.find((u) => u.id === unitId) ?? null;
}

/** Corps-ID normalisieren (in V1 4x dupliziert) */
export function toCorpsSlotId(corpsId: string | null | undefined): string | null {
  const raw = String(corpsId ?? '').toLowerCase();
  if (!raw) return null;
  const normalized = raw.replaceAll('_', '-');
  const match = normalized.match(/corps-(\d+)/);
  return match ? `corps-${match[1]}` : null;
}
```

---

## Typisierung (TypeScript-spezifisch)

### Verbindliche Regeln

1. **Alles in `.ts` / `.tsx`** – Keine `.js`-Dateien nach Phase 0
2. **`strict: true`** in `tsconfig.json` – Kein `any` ohne expliziten Kommentar
3. **Interfaces für Datenmodelle** – `Pose`, `UnitInstance`, `GameState`, `Action<T>`
4. **`ReadonlyArray<T>`** für State-Arrays – Keine Mutation
5. **Discriminated Unions** für Status – `{ status: 'idle' } | { status: 'active', ... }`
6. **Kein `enum`** – `as const` Objekte statt TypeScript-Enums (besseres Tree-Shaking)

### Beispiel

```typescript
// ✅ RICHTIG
interface Pose {
  xUd: number;
  yUd: number;
  facingDegrees: number;
}

type ActionType = 
  | { type: 'SELECT_UNIT'; unitId: string }
  | { type: 'BEGIN_ADVANCE_PREVIEW'; unitId: string }
  | { type: 'CONFIRM_MOVEMENT' };

// ✅ RICHTIG – Discriminated Union
type ConformationStatus =
  | { status: 'idle' }
  | { status: 'pending'; candidates: ConformationCandidate[] }
  | { status: 'applied'; plan: ConformationPlan };

// ❌ FALSCH
type ConformationStatus = 'idle' | 'pending' | 'applied'; // Keine Payload-Daten
```

## Max-4-Parameter-Regel

**Keine Funktion mit mehr als 4 Parametern.** Bei mehr Parametern wird ein Options-Objekt verwendet.

```typescript
// ❌ FALSCH (V1-Stil)
function renderAdvanceCommandPanel(
  unitId: string, advanceActive: boolean, wheelActive: boolean, slideActive: boolean,
  canAdvance: boolean, canWheel: boolean, canSlide: boolean,
  advancePreview: Preview | null, wheelPreview: Preview | null,
  // ... 60 weitere Parameter
): string { ... }

// ✅ RICHTIG
function renderAdvanceCommandPanel(options: {
  unitId: string;
  previews: { advance: Preview | null; wheel: Preview | null; slide: Preview | null };
  capabilities: { canAdvance: boolean; canWheel: boolean; canSlide: boolean };
  // ...
}): string { ... }
```