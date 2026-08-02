# Dependency Management — Spec

> @specId: dependency-management
> @source: docs/spec/03-lessons-learned/dependency-management.md
> @status: V5
> @purpose: Prevent the 3 circular dependencies and 8 hub files (>5 importers) that made V1 unrefactorable.

## §mistake — What Went Wrong

### 3 Circular Dependencies

All three cycles involved `p0-state-ui-helpers.js`:

```
p0-advance.js ←→ p0-state-ui-helpers.js
p0-slide.js   ←→ p0-state-ui-helpers.js
p0-wheel.js   ←→ p0-state-ui-helpers.js
```

**Cause:** Movement command modules imported `setActiveCommandMenuBranch` from the UI helper, while the UI helper imported `createInitialXXXState` factories from the movement modules.

**Consequence:** ES modules live-resolve circular bindings, but:
- Increased coupling (modules cannot be tested independently)
- Tree-shaking is hindered
- Refactoring is risky (change in A can break B)

### 8 Hub Files (>5 Importers)

| File | Importers | Problem |
|-------|----------|---------|
| `p0-movement.js` | 12 | Too many importers → every change has broad impact |
| `p0-command-context.js` | 9 | Command context was scattered everywhere |
| `p0-shooting.js` | 8 | — |
| `p0-advance.js` | 8 | — |
| `p0-state-ui-helpers.js` | 7 | UI logic in State — architecture error |

**Consequence:** Changes to hub files required testing 5-12 dependent modules. This was the primary reason V1 was so difficult to refactor.

### 29-File Import in p0-state.js

`p0-state.js` imported from **29 state files** + 9 external files = **38 imports**. The result was a 900-line switch that monolithically bound the entire state system.

## §root-cause — Why It Happened

- No static analysis tooling (no `dependency-cruiser`, no `madge`) was configured in CI.
- Developers were unaware of circular dependencies until runtime bugs appeared.
- No architectural rule forbade state modules from importing UI modules.
- No max-importers limit was enforced — a single file could accumulate 12 dependents without anyone noticing.

## §constraint — V5 Rule

### 1. Circular Dependencies are FORBIDDEN

```bash
# CI check — fails build
npx dependency-cruiser --config .dependency-cruiser.js src/
```

Configured with `no-circular: error` → Build aborts on cycles.

### 2. Max-Importers Rule

**No file may be imported by more than 8 other files.**

```js
// .dependency-cruiser.js
{
  forbidden: [{
    name: 'max-importers',
    severity: 'warn',
    from: { pathNot: '^(src/engine/core|src/constants)' },
    module: {
      dependencyTypes: ['local'],
      numberOfDependentsLessThan: 9, // ≤ 8 importers
    },
  }],
}
```

**Exceptions:**
- `src/engine/core/*` — Core utilities MAY have many importers
- `src/constants/*` — Constants MAY have many importers
- `src/state/selectors.ts` — Selectors MAY have many importers

If exceeded: Refactoring required.

### 3. No UI Imports in State or Engine

```
engine → engine (core only)  ✅
engine → state               ❌ FORBIDDEN
engine → ui                  ❌ FORBIDDEN
state  → engine              ❌ FORBIDDEN (only via dispatch)
state  → ui                  ❌ FORBIDDEN
state  → state (selectors)   ✅
ui     → state (subscribe)   ✅
ui     → engine              ❌ FORBIDDEN
```

### 4. Action-Map instead of Switch

Statt einem 900-line switch:
```ts
type ActionHandler<S, A extends Action> = (state: S, action: A) => S;

const ACTION_HANDLERS: Partial<Record<ActionType, ActionHandler<GameState, any>>> = {
  SELECT_UNIT: reduceSelectUnit,
  BEGIN_ADVANCE_PREVIEW: reduceBeginAdvancePreview,
  CONFIRM_MOVEMENT: reduceConfirmMovement,
};

export function reduceAppState(state: GameState, action: Action): GameState {
  const handler = ACTION_HANDLERS[action.type];
  return handler ? handler(state, action) : state;
}
```

Each handler is a separate function in the responsible reducer file. No monster files.

### 5. Dependency Injection for Cross-Cutting Concerns

```ts
// ❌ V1: p0-advance.js imports p0-state-ui-helpers.js
import { setActiveCommandMenuBranch } from './p0-state-ui-helpers.js';

// ✅ V5: UI subscribed via Pub/Sub to state changes
// Movement reducer sets state.commandMenu.branch = 'advance'
// UI component subscribed via subscribe(selectCommandMenuBranch, renderBranch)
```

### 6. Monolith Detection

**Warning signals that modularization is needed:**
- File > 300 lines
- File imports from > 5 other files
- File has > 8 importers
- File contains both validation and orchestration

If 2+ signals: Refactoring required.

**@cross-ref:** V5 AGENTS.md §Key Principles — No circular dependencies (CI-enforced), Max 300 lines per file. V5 build-manager must run `dependency-cruiser` before every release gate.

## §detection — How To Catch It

1. **CI: `dependency-cruiser`** with `no-circular: error` and `max-importers` rule. Runs on every PR.
2. **CI: Import direction lint.** A custom ESLint rule or `dependency-cruiser` config that enforces the import direction table above. `src/state/` importing from `src/ui/` fails the build.
3. **Pre-commit hook:** Runs `dependency-cruiser` with `--exclude node_modules` and blocks commits that introduce cycles.
4. **Code-review checklist:** Does this file import from >5 other modules? Does it have >8 dependents? Does it mix validation with orchestration?
