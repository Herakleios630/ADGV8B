# Performance Patterns — Spec

> @specId: performance-patterns
> @source: docs/spec/03-lessons-learned/performance-patterns.md
> @status: V5
> @purpose: Build efficient algorithms from day one instead of retroactively patching with memoization.

## §mistake — What Went Wrong

Performance problems only appeared late (5-10+ units on the field) and were patched with retroactive memoization:

1. **Evade-Solver:** Recursive collision checks with `getOverlappingUnitsAtPose()` for every possible position.
2. **ZOC-Detection:** Every unit checked against EVERY other unit — O(n²).
3. **Preview-Ghosts:** Recalculated on every mouse-move event.

The V1 "solution" was after-the-fact memoization:
```js
// V1 Anti-Pattern: Memoization as a band-aid
function getMemoizedOverlappingUnitsAtPose({ reactingUnit, pose, units, ignoredUnitIds, solverMemo }) {
  const memoKey = getMemoPoseKey(pose, ignoredUnitIds.join(','));
  if (solverMemo.overlappingUnitsAtPose.has(memoKey)) {
    return solverMemo.overlappingUnitsAtPose.get(memoKey);
  }
  // ... slow computation ...
}
```

**Problem:** Memoization is a cache. Caches can become stale (wrong results) and do not solve the fundamental performance problem (too many unnecessary checks).

## §root-cause — Why It Happened

- No performance budget was defined upfront (e.g., "100 units collision-check in <10ms").
- Algorithms were chosen for simplicity (brute-force O(n²)) rather than efficiency (spatial O(n)).
- Performance testing was never part of the CI pipeline — slowness was discovered manually in the browser.
- Memoization was easier to add than redesigning the algorithm, so it became the default pattern.

## §constraint — V5 Rule

### 1. Spatial Filtering BEFORE Exact Checks

```js
// ❌ SLOW (V1): Check every unit individually
for (const unit of allUnits) {
  if (doesUnitOverlap(pose, unit)) { ... }  // Exact check for ALL
}

// ✅ FAST (V5): Filter spatially first, then exact
const nearbyUnits = getUnitsInBoundingBox(pose, allUnits);  // Coarse filter (fast)
for (const unit of nearbyUnits) {
  if (doesUnitOverlap(pose, unit)) { ... }  // Exact check only for nearby
}
```

### 2. Spatial Grid

For 20+ units: A spatial grid partitioning the battlefield into 2×2 UD cells.

```js
export class SpatialGrid {
  constructor(units, cellSizeUd = 2) {
    this.cellSizeUd = cellSizeUd;
    this.grid = new Map(); // "x,y" → [unitIds]

    for (const unit of units) {
      const cellKey = this.getCellKey(unit.xUd, unit.yUd);
      if (!this.grid.has(cellKey)) this.grid.set(cellKey, []);
      this.grid.get(cellKey).push(unit);
    }
  }

  getCellKey(xUd, yUd) {
    const cellX = Math.floor(xUd / this.cellSizeUd);
    const cellY = Math.floor(yUd / this.cellSizeUd);
    return `${cellX},${cellY}`;
  }

  getUnitsNear(xUd, yUd, radiusUd) {
    const nearbyUnitIds = new Set();
    const cellRadius = Math.ceil(radiusUd / this.cellSizeUd);
    const centerCellX = Math.floor(xUd / this.cellSizeUd);
    const centerCellY = Math.floor(yUd / this.cellSizeUd);

    for (let dx = -cellRadius; dx <= cellRadius; dx++) {
      for (let dy = -cellRadius; dy <= cellRadius; dy++) {
        const cellKey = `${centerCellX + dx},${centerCellY + dy}`;
        const cellUnits = this.grid.get(cellKey) || [];
        for (const unit of cellUnits) {
          nearbyUnitIds.add(unit.id);
        }
      }
    }

    return [...nearbyUnitIds];
  }
}
```

**Important:** SpatialGrid is NOT used for <10 units (overhead not worth it). Only auto-activated at 10+ units.

### 3. Bounding-Box Checks Before Exact Collisions

```js
export function doUnitsOverlap(unitA, unitB) {
  // Step 1: Bounding-box check (no rotation, extremely fast)
  if (!doBoundingBoxesOverlap(unitA, unitB)) {
    return false; // 90% of cases eliminated here
  }

  // Step 2: Exact check (with rotation, slower but rarely needed)
  return doRotatedRectanglesOverlap(unitA, unitB);
}

function doBoundingBoxesOverlap(unitA, unitB) {
  const boundsA = getBoundingBox(unitA);
  const boundsB = getBoundingBox(unitB);

  return boundsA.minX <= boundsB.maxX
    && boundsA.maxX >= boundsB.minX
    && boundsA.minY <= boundsB.maxY
    && boundsA.maxY >= boundsB.minY;
}
```

### 4. Caching Only for Immutable Data

```js
// ✅ GOOD: Unit positions do NOT change during Shooting
const shootingTargetCache = new Map(); // Cached for the Shooting phase

// ❌ BAD: Unit positions DO change DURING Movement
const movementCache = new Map(); // Would become stale
```

### 5. Throttling for UI Updates

```js
let lastPreviewUpdate = 0;
const PREVIEW_THROTTLE_MS = 50;

function onMouseMove(event) {
  const now = Date.now();
  if (now - lastPreviewUpdate < PREVIEW_THROTTLE_MS) return;
  lastPreviewUpdate = now;

  const pose = getBattlefieldPoseFromMouse(event);
  const preview = calculateAdvancePreview(selectedUnit, pose);
  renderAdvanceGhost(preview);
}
```

### Performance Rules Summary

| Rule | Rationale |
|-------|-----------|
| Spatial filtering BEFORE exact checks | Saves 90% of expensive computations |
| SpatialGrid at 10+ units | O(n²) → O(n) for collision checks |
| Bounding-box BEFORE rotated collision | Bounding-box is 100x faster |
| Caching only for immutable data | No stale-state risk |
| Throttling for UI updates | Avoids 100+ calculations per second |
| No memoization in engine code | Engine should be pure and fast, not cached |

### Performance Tests

```js
describe('Performance', () => {
  it('100 units collision check in <10ms', () => {
    const units = generateRandomUnits(100);
    const start = performance.now();

    for (const unit of units) {
      getOverlappingUnits(unit, units);
    }

    const duration = performance.now() - start;
    assert.ok(duration < 10, `Took ${duration}ms, expected <10ms`);
  });

  it('SpatialGrid finds neighbors faster than brute-force', () => {
    const units = generateRandomUnits(50);
    const grid = new SpatialGrid(units);

    const bruteForceStart = performance.now();
    for (const unit of units) {
      units.filter(u => getCenterDistanceUd(unit, u) < 5);
    }
    const bruteForceDuration = performance.now() - bruteForceStart;

    const gridStart = performance.now();
    for (const unit of units) {
      const nearbyIds = grid.getUnitsNear(unit.xUd, unit.yUd, 5);
      units.filter(u => nearbyIds.includes(u.id));
    }
    const gridDuration = performance.now() - gridStart;

    assert.ok(gridDuration < bruteForceDuration,
      `Grid (${gridDuration}ms) should be faster than brute-force (${bruteForceDuration}ms)`);
  });
});
```

### V1 vs V5

| V1 | V5 |
|-----|-----|
| Memoization as retroactive band-aid | Efficient algorithms from day one |
| No spatial hashing | SpatialGrid at 10+ units |
| Every collision check = exact + rotated | Bounding-box filter BEFORE exact check |
| Preview updates on EVERY mouse-move | Throttling: max 20 updates/second |
| No performance tests | Performance assertions in unit tests |

**@cross-ref:** V5 AGENTS.md §Key Principles — Max 300 lines per file, Engine = pure functions, no memoization in engine. The code-reviewer agent must flag any brute-force O(n²) loop over `allUnits` in engine code and require spatial filtering.

## §detection — How To Catch It

1. **CI: Performance assertion tests.** Unit tests that assert `duration < threshold` for common operations (e.g., "100 units collision check <10ms", "SpatialGrid faster than brute-force for 50 units").
2. **Code-review pattern:** Any `for (const unit of allUnits)` nested inside another `for (const other of allUnits)` loops = O(n²) pattern → reviewer flags it. Must justify why spatial filtering is not used.
3. **CI: Memoization ban in engine.** ESLint rule or grep scan that flags `Map` or `WeakMap` usage in `src/engine/` as potential memoization. Exceptions require explicit approval.
4. **Runtime guard:** In dev mode, log a warning if any engine function takes >5ms to execute. This catches performance regressions during development.
