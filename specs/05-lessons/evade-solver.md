# Evade Solver — Spec

> @specId: evade-solver
> @source: docs/spec/03-lessons-learned/evade-solver.md
> @status: V5
> @purpose: Replace the 2,380-line monolithic evade solver with a pipelined, rulebook-based architecture of max 200-line pure functions.

## §mistake — What Went Wrong

The evade solver (`src/engine/charge/evade-solver.js`) was the most complex file in the entire project — **2,380 lines**. What began as a simple "evade" function grew over weeks into a monster because every bug required a new heuristic.

### Symptoms

1. **Two parallel solvers** in one file:
   - `getPathAvoidanceCandidates()` — recursive, visited-state-tracking
   - `getEvadeWayfindingV2PatternCandidates()` — pattern-based, built around
   - Fallback logic: "Try V2, if nothing found → fallback to V1"

2. **15+ ranking heuristics** without rulebook basis:
   - `shouldPreferDirectionWheelSlideCorridorBypass()`
   - `shouldPreferDirectionWheelSlideRootWheelBack()`
   - `shouldPreferDirectionWheelRealignmentOverLaterSlide()`
   - ...and many more

3. **Empirical magic numbers**:
   ```js
   const EVADE_DIRECTION_WHEEL_CORRIDOR_PRIORITY_THRESHOLD_UD = 0.5;
   const EVADE_DIRECTION_WHEEL_SLIDE_ROOT_WHEEL_BACK_UD_TOLERANCE = 0.5;
   ```
   These values are not derived from the rulebook but from "works well enough."

4. **Inline closures** instead of extracted functions:
   - `evaluateSlidePattern()`, `evaluateWheelPattern()`, `evaluateWheelBackPattern()` all defined inside `getEvadeWayfindingV2PatternCandidates()` → 600+ lines in one function.

5. **Memoization as performance band-aid:**
   - `getMemoizedOverlappingUnitsAtPose()`, `getMemoizedDoesPoseOverlapAnyUnit()`, etc.
   - Added AFTER the performance problem, instead of designing efficient algorithms upfront.

## §root-cause — Why It Happened

1. **No clear solver design before code.** The solver was "organically" expanded.
2. **Every bugfix added a new if-branch** instead of simplifying the logic.
3. **Tests tested through the UI**, not the engine directly. Bugs were found in the browser, not in unit tests.
4. **No clear separation between rule logic and heuristic.** Evade path prioritization mixed rulebook (maximize distance) with empirical optimization.

## §constraint — V5 Rule

### 1. Clear Solver Phases (Pipeline, Not Monolith)

```
Evade Request
    │
    ▼
Phase 1: Eligibility Check
    └─► Can the unit evade? (troop type, ZOC, terrain)
    └─► No → Blocked Evade
    └─► Yes → Continue
    │
    ▼
Phase 2: Reorientation
    └─► Front/Flank/Rear → orientation for evade direction
    │
    ▼
Phase 3: Candidate Generation
    ├─► Straight Path
    ├─► Direction Wheel (if needed)
    ├─► Obstacle Wheel (if obstacle)
    └─► Slide (if blocked)
    │
    ▼
Phase 4: Candidate Ranking
    └─► Rulebook-based prioritization (ONLY from the rulebook)
    │
    ▼
Phase 5: Best Candidate Selection
    └─► Result: one evade path
```

### 2. Each Phase is Its Own File

```
src/engine/evade/
├── eligibility.ts        ← Phase 1
├── eligibility.test.ts
├── reorientation.ts      ← Phase 2
├── reorientation.test.ts
├── candidates/
│   ├── straight.ts       ← Phase 3a
│   ├── direction-wheel.ts ← Phase 3b
│   ├── obstacle-wheel.ts ← Phase 3c
│   └── slide.ts          ← Phase 3d
├── ranking.ts            ← Phase 4
├── ranking.test.ts
├── solver.ts             ← Orchestrates Phase 1–5
└── solver.test.ts
```

**Every file max 200 lines.** No more 600-line monsters.

### 3. Ranking ONLY from the Rulebook

The rulebook says:
- The evader must maximize distance from the charger
- The evader must flee in the same direction as the charge (Direction Wheel)
- Obstacles must be circumvented (Obstacle Wheel, Slide)

**No more empirical heuristics.** The ranking logic:

```js
export function rankEvadeCandidates(candidates, chargerPose) {
  return candidates.sort((a, b) => {
    // 1. Maximum distance from charger (rulebook)
    const distA = getDistance(a.endPose, chargerPose);
    const distB = getDistance(b.endPose, chargerPose);
    if (Math.abs(distA - distB) > 0.01) return distB - distA;

    // 2. Fewer maneuvers is better (simpler path)
    const stepsA = a.steps.length;
    const stepsB = b.steps.length;
    if (stepsA !== stepsB) return stepsA - stepsB;

    // 3. Straight before wheel (rulebook: Direction Wheel only if needed)
    if (a.hasDirectionWheel !== b.hasDirectionWheel) return a.hasDirectionWheel ? 1 : -1;

    // 4. Deterministic tie-break (always same result)
    return a.id.localeCompare(b.id);
  });
}
```

### 4. No Memoization in First Design

Instead of retroactively adding memoization, design efficiently from the start:

```js
function getOverlappingUnitsAtPose(pose, units) {
  // Step 1: Bounding-box filter (fast)
  const nearbyUnits = units.filter(u => isInBoundingBox(u, pose));

  // Step 2: Exact check (only for nearby)
  return nearbyUnits.filter(u => doesOverlapExact(u, pose));
}
```

### 5. Every Candidate Function is Pure and Testable

```js
// ✅ Testable: input → output, no global state
export function generateStraightCandidate(unit, startPose, distanceUd, battlefield, units) {
  const endPose = calculateAdvanceEndPose(startPose, distanceUd);
  const legal = isPoseInsideBattlefield(endPose, battlefield) && !doesPoseOverlap(endPose, units);

  return {
    id: 'straight',
    steps: [{ type: 'straight', startPose, endPose, distanceUd }],
    endPose,
    distanceUd,
    legal,
  };
}
```

### 6. Logging for Debug, Not Production

Instead of passing `decisionTrace` arrays everywhere:
- **Normal mode:** No logging in the solver
- **Debug mode** (`?debug=1`): Every candidate generation step is logged
- **Log format:** JSONL, filterable by `evade`

### Concrete Rules Summary

| Rule | Rationale |
|-------|-----------|
| Each solver phase is its own file | No more 600-line closures |
| Max 200 lines per file | Enforced modularity |
| Ranking ONLY from rulebook | No empirical magic numbers |
| No memoization in first pass | Design efficiently, then optimize |
| Pure functions, no closures | Testable, reusable |
| Spatial hashing from day one | Performance by design, not band-aid |
| Debug mode for logging | No log arrays in production code |

**@cross-ref:** V5 AGENTS.md §Key Principles — Max 300 lines per file, Engine = pure functions, no memoization in engine code. The V5 build-manager must split large solver tasks into subtasks (one per phase). The code-reviewer must reject any evade candidate ranking function that contains a constant not traceable to the rulebook.

## §detection — How To Catch It

1. **CI: File size limit.** Any file in `src/engine/evade/` >200 lines fails the build.
2. **Code-review rule:** Any ranking function that uses a constant with "THRESHOLD", "TOLERANCE", or "PRIORITY" in its name without a `@rule` annotation citing a rulebook page is rejected.
3. **Unit tests:** Each candidate generator function is tested in isolation. No integration test needed for candidate validity — pure function tests are sufficient.
4. **Performance test:** "100 units evade path generation <50ms" as a CI-bound assertion.
5. **Architecture check:** `src/engine/evade/` must not contain a single file with two distinct solver implementations. The pipeline (`solver.ts`) orchestrates phases; phases do not call each other.
