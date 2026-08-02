# State Architecture — Spec

> @specId: state-architecture
> @source: docs/spec/03-lessons-learned/state-architecture.md
> @status: V5
> @purpose: Avoid the 900-line switch, 38 state files, and mixed State/UI layer that plagued V1.

## §mistake — What Went Wrong

### 1. Monster Reducer in p0-state.js

`src/state/p0-state.js` was **1,600 lines** long with a **900-line switch**:

```js
// V1 Anti-Pattern: 900-line switch
function reduceAppState(state, action) {
  switch (action.type) {
    case ACTION_TYPES.SELECT_UNIT: return { ...state, game: ... };
    case ACTION_TYPES.BEGIN_ADVANCE_PREVIEW: return { ...state, game: ... };
    case ACTION_TYPES.CONFIRM_MOVEMENT: return { ...state, game: ... };
    // ... 120+ more cases
  }
}
```

**Consequences:**
- Merge conflict on every parallel change
- No tree-shaking: all reducers always loaded
- Action types had to stay synchronized across 3 locations: `ACTION_TYPES` constants, switch cases, and `data-action` HTML attributes

### 2. State-UI Mixing

`p0-state-ui-helpers.js` contained functions like `setActiveCommandMenuBranch()` that set UI menu states in the state. These were called from movement reducers. The separation between "What does the player do?" (state action) and "How does the UI show it?" (render decision) was blurred.

### 3. Redux Boilerplate Without Redux Benefits

V1 had:
- 120+ action type constants
- Manual action creator calls
- Spread operator cascades (`...state, game: { ...state.game, ... }`)
- No middleware (logging, thunks were manual in `main.js`)

But NONE of Redux's advantages:
- No Redux DevTools
- No middleware system
- No `combineReducers`

## §root-cause — Why It Happened

- State architecture was not designed upfront; it grew organically as features were added.
- No file size limit enforced — a 1,600-line reducer was allowed to exist.
- No architectural boundary between "state logic" and "UI logic" — the system had no pub/sub, so movement code reached directly into UI helpers to control menus.

## §constraint — V5 Rule

### 1. Action-Map instead of Switch

```ts
// src/state/reducer.ts
type ReducerFn = (state: GameState, payload: unknown) => GameState;
const REDUCER_MAP: Record<string, ReducerFn> = {};

export function registerReducer(actionType: string, fn: ReducerFn): void {
  if (REDUCER_MAP[actionType]) {
    throw new Error(`Duplicate reducer for action: ${actionType}`);
  }
  REDUCER_MAP[actionType] = fn;
}

export function reduceAppState(state: GameState, action: Action): GameState {
  const fn = REDUCER_MAP[action.type];
  return fn ? fn(state, action.payload) : state;
}
```

Reducers self-register:
```ts
// src/state/movement-reducer.ts
import { registerReducer } from './reducer.ts';

registerReducer('BEGIN_ADVANCE_PREVIEW', (state, payload) => {
  return state;
});

registerReducer('CONFIRM_MOVEMENT', (state, payload) => {
  return state;
});
```

**Benefits:** No central switch, tree-shaking works, no merge conflicts (each reducer in own file), action type only exists in ONE place.

**Enforcement:** CI rule — no file may contain a `switch` statement inside a `reduce*` function. Any monolithic reducer triggers a CI error.

### 2. Phase-Specific State Shape

```ts
interface GameState {
  screen: ScreenId;
  options: OptionsState;
  error: ErrorState | null;

  phase: PhaseId;
  setup: SetupPhaseState | null;
  command: CommandPhaseState | null;
  movement: MovementPhaseState | null;
  shooting: ShootingPhaseState | null;
  melee: MeleePhaseState | null;
  rout: RoutPhaseState | null;

  players: PlayerState[];
  units: UnitInstance[];
  terrain: TerrainPiece[];
  commanders: CommanderState[];
  actionLog: ActionLogEntry[];
}
```

**Rule:** When `phase === 'movement'`, `state.movement` is guaranteed non-null. Other phase states are `null`.

### 3. Selectors instead of State Destructuring

```ts
// Instead of state.game.units.find(...) in 74+ places:
export function findUnitById(state: GameState, unitId: string): UnitInstance | null {
  return state.units.find((u) => u.id === unitId) ?? null;
}

export function getActiveCorpsUnits(state: GameState): UnitInstance[] {
  const corpsId = state.command?.activeCorpsId;
  if (!corpsId) return [];
  return state.units.filter((u) => u.corpsId === corpsId);
}
```

**Enforcement:** CI check — direct access to `state.units.find()` or `state.units.filter()` outside of `src/state/selectors.ts` triggers a warning. All unit queries go through selectors.

### 4. No UI Decisions in State

- State stores **WHAT** happened (e.g., `preview: { type: 'advance', ... }`)
- UI decides **HOW** to display it (e.g., green ghost vs red ghost)
- No `commandMenu.branch = 'advance'` in state — that is pure UI logic

### 5. State is Serializable and Versioned

```ts
interface GameState {
  schemaVersion: number; // Increment on breaking changes
}

function migrateState(raw: unknown): GameState {
  const version = (raw as any)?.schemaVersion ?? 0;
  if (version < CURRENT_SCHEMA_VERSION) {
    return applyMigrations(raw, version, CURRENT_SCHEMA_VERSION);
  }
  return raw as GameState;
}
```

### 6. Immutable Updates via Immer (evaluated in Phase 2)

```ts
import { produce } from 'immer';

registerReducer('CONFIRM_MOVEMENT', (state, payload) => {
  return produce(state, (draft) => {
    const unit = draft.units.find((u) => u.id === payload.unitId);
    if (unit) {
      unit.pose = payload.endPose;
      unit.hasMoved = true;
    }
    draft.movement!.preview = null;
  });
});
```

**@cross-ref:** V5 AGENTS.md §Agent-Pipeline — State (reducers) lives in `src/state/`. Task cards for reducers must implement the self-registration pattern. The code-reviewer agent enforces: no file >300 lines, no switch-based reducer, no UI imports in state.

## §detection — How To Catch It

1. **CI: File size limit.** Any `.ts` file >300 lines fails the build (with explicit exceptions for `selectors.ts` and `types.ts`).
2. **CI: Switch-in-reducer detector.** A regex scan for `switch (action.type)` inside any `reduce*` function blocks the PR.
3. **CI: Import direction check.** `src/state/` may not import from `src/ui/`. `src/engine/` may not import from `src/state/` or `src/ui/`. Enforced via `dependency-cruiser`.
4. **Code-review checklist:** Does the reducer use `registerReducer`? Does the state shape match the phase contract? Are selectors used for all unit queries?
