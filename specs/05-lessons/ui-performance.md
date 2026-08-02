# UI Performance — Spec

> @specId: ui-performance
> @source: docs/spec/03-lessons-learned/ui-performance.md
> @status: V5
> @purpose: Replace innerHTML-based total DOM rebuilds with Canvas layers, pub/sub partial updates, and generic drag sessions.

## §mistake — What Went Wrong

### 1. innerHTML Destroys the DOM

V1's central render pattern:

```js
// V1 Anti-Pattern: p0-app.js
function renderBattlefieldScreen(container, state, dispatch) {
  const html = generate1500LinesOfHTML(state); // Template literal monster
  captureBattlefieldUiMemory(container);       // Save scroll, <details> open
  container.innerHTML = html;                   // DESTROY everything
  restoreBattlefieldUiMemory(container);        // Restore scroll, <details> open
  attachEventListeners(container);              // Rebind all listeners
}
```

**Consequences:**
- Every click → complete DOM rebuild (1,500+ lines of HTML)
- Scroll positions lost (hence `battlefieldUiMemory`)
- `<details>` open/close state lost (hence `battlefieldUiMemory`)
- Form inputs lost
- CSS animations interrupted
- Event listeners rebound (memory leak risk)

### 2. 70-Parameter Functions

```js
// V1 Anti-Pattern: battlefield-command-panel.js
function renderAdvanceCommandPanel(
  unitId, selectedUnit, advanceActive, wheelActive, slideActive,
  canAdvance, canWheel, canSlide, canCharge, chargeActive,
  advancePreview, wheelPreview, slidePreview, chargePreview,
  advanceDistanceUd, wheelAngleDeg, slideDistanceUd,
  // ... 50+ more parameters
) { ... }
```

And was called TWICE with nearly identical parameters.

### 3. Drag Sessions Duplicated 5x

```js
let battlefieldUnitDragSession = { active, dispatch, surfaceRect, ... };
let battlefieldTerrainDragSession = { active, dispatch, surfaceRect, ... };
let battlefieldSetupObjectDragSession = { active, dispatch, surfaceRect, ... };
let battlefieldAmbushMarkerDragSession = { active, dispatch, surfaceRect, ... };
let battlefieldDebugDragSession = { active, dispatch, surfaceRect, ... };

// Each with own start/stop/move/end functions
function startBattlefieldUnitDrag(...) { ... }
function handleUnitDragMove(...) { ... }
function stopBattlefieldUnitDrag(...) { ... }
// x5
```

**Same structure, 5x copied.** A factory pattern would have saved ~200 lines.

### 4. No Partial Updates

No "only this one unit moved, only redraw that one." Every `dispatch()` → complete DOM rebuild.

## §root-cause — Why It Happened

- `innerHTML` was the simplest rendering approach — no Canvas expertise needed initially.
- Drag sessions were copy-pasted because there was no shared abstraction.
- Function parameters grew organically as features were added; no one stopped to refactor into options objects.
- The rendering model was "one big HTML string" with no concept of diffing or selective updates.

## §constraint — V5 Rule

### 1. Canvas Layers → Selective Updates

```
Layer 1: Background      → Only on zoom/pan
Layer 2: Terrain         → Only in Setup phase
Layer 3: Units           → On state change (via Pub/Sub)
Layer 4: Overlays        → On mouse-move (Preview)
```

**Only Layer 3 is frequently updated, and even there only changed units.**

```ts
// src/ui/battlefield.ts
subscribe(
  (state) => getUnitPoses(state),
  (poses, previousPoses) => {
    const changedIds = findChangedUnitIds(poses, previousPoses);
    clearUnits(ctx, changedIds);
    drawUnits(ctx, changedIds);
  }
);
```

### 2. Options Objects (Max 4 Parameters)

```ts
// ✅ V5
interface AdvancePanelOptions {
  unitId: string;
  previews: { advance: Preview | null; wheel: Preview | null; slide: Preview | null };
  capabilities: { canAdvance: boolean; canWheel: boolean; canSlide: boolean };
  commandContext: { cpAvailable: number; inCommand: boolean };
}

function renderAdvanceCommandPanel(opts: AdvancePanelOptions): void { ... }

// ❌ NEVER
function renderAdvanceCommandPanel(p1, p2, ..., p70) { ... }
```

### 3. Generic Drag Session

```ts
// src/ui/drag-session.ts

interface DragSessionConfig<T> {
  onStart: (target: T, worldPos: Point) => void;
  onMove: (target: T, worldPos: Point, delta: Point) => void;
  onEnd: (target: T, worldPos: Point) => void;
  hitTest: (worldPos: Point) => T | null;
  cursor?: string;
}

export function createDragSession<T>(config: DragSessionConfig<T>) {
  let target: T | null = null;
  let lastPos: Point | null = null;

  return {
    start(worldPos: Point) {
      target = config.hitTest(worldPos);
      if (target) {
        lastPos = worldPos;
        config.onStart(target, worldPos);
      }
    },
    move(worldPos: Point) {
      if (target && lastPos) {
        config.onMove(target, worldPos, { x: worldPos.x - lastPos.x, y: worldPos.y - lastPos.y });
        lastPos = worldPos;
      }
    },
    end(worldPos: Point) {
      if (target) {
        config.onEnd(target, worldPos);
      }
      target = null;
      lastPos = null;
    },
  };
}

// Usage
const unitDrag = createDragSession({
  hitTest: (pos) => hitTestUnits(pos, spatialGrid),
  onStart: (unit, pos) => dispatch({ type: 'BEGIN_UNIT_DRAG', unitId: unit.id, startPos: pos }),
  onMove: (unit, pos, delta) => dispatch({ type: 'UPDATE_UNIT_DRAG', unitId: unit.id, pos, delta }),
  onEnd: (unit, pos) => dispatch({ type: 'END_UNIT_DRAG', unitId: unit.id, endPos: pos }),
});
```

**One factory, 5x reusable.**

### 4. 60fps Throttle for Mouse-Move

```ts
let rafId: number | null = null;

function throttledMouseMove(worldPos: Point) {
  if (rafId !== null) return; // Last RAF not yet executed
  rafId = requestAnimationFrame(() => {
    updatePreview(worldPos);
    rafId = null;
  });
}
```

### 5. Dirty Flag for Static Layers

```ts
let backgroundDirty = true;
let terrainDirty = true;

function renderBackground() {
  if (!backgroundDirty) return;
  // ... render ...
  backgroundDirty = false;
}

function onZoomChange(newZoom: number) {
  viewport.zoom = newZoom;
  backgroundDirty = true; // Only background re-renders
  terraceDirty = true;    // Not units!
  scheduleRender();
}
```

### Performance Budget (60fps = 16.67ms per Frame)

| Operation | Budget | Measure |
|-----------|--------|---------|
| State-Update (dispatch) | < 2ms | Action-Map O(1), no switch |
| Subscriber-Notification | < 1ms | Only changed selectors fire |
| Canvas-Clear (Units) | < 2ms | Only changed units cleared |
| Canvas-Draw (Units) | < 5ms | NATO symbols are simple to draw |
| Canvas-Draw (Overlays) | < 3ms | Spatial Grid for fast queries |
| Rest | < 3ms | Reserve for GC, browser overhead |

**Total: < 16ms at 200 units.**

**@cross-ref:** V5 AGENTS.md §Tech Stack — Vanilla JS, 4-layer Canvas. V5 UI architecture MUST use Canvas layers, not innerHTML. The game-tester agent verifies 60fps at 200 units. V5 `src/ui/` contains `drag-session.ts` as the single drag abstraction — no per-type drag sessions allowed.

## §detection — How To Catch It

1. **CI: innerHTML ban.** ESLint or grep rule that flags `innerHTML` usage in `src/ui/`. Any `innerHTML` assignment outside of one-time initialization fails the build.
2. **CI: Max parameters.** ESLint rule `max-params: 4` enforced project-wide. Functions with >4 parameters must use an options object.
3. **CI: Duplicate drag detection.** If more than one file in `src/ui/` defines a drag session with `start`, `move`, `end` methods without importing from `drag-session.ts`, the PR is blocked.
4. **Performance test:** A render benchmark that places 200 units, dispatches 10 state updates, and asserts total frame time <16ms.
5. **Code-review checklist:** Does this component use Canvas or innerHTML? Are partial updates used, or does it redraw everything? Are parameters bundled into an options object?
