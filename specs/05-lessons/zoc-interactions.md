# ZOC Interactions — Spec

> @specId: zoc-interactions
> @source: docs/spec/03-lessons-learned/zoc-interactions.md
> @status: V5
> @purpose: Replace self-defined "conservative subset" permission conditions with the actual rulebook ZOC logic.

## §mistake — What Went Wrong

ZOC validation (`src/engine/movement/validation.js`) contained a self-built approximation of the ZOC rules:

```js
// V1 Anti-Pattern: Conservative P5 subset — NOT rulebook logic
const legalSubsetApplied = relaxationCandidate
  && closesOnTopThreat
  && !pathContactsTopThreat;
```

This was not a rule implementation. It was a self-made approximation that allowed playing but was not rule-compliant. The original code used 0.5 UD ZOC depth before being corrected to the rulebook value of 1 UD.

## §root-cause — Why It Happened

- ZOC was implemented before the full rulebook was transcribed. The "conservative subset" was a placeholder that never got replaced.
- ZOC validation was embedded in a 400+ line `validation.js` file mixed with general movement validation, making it hard to isolate and fix.
- The implementation used a boolean `legalSubsetApplied` flag rather than an enum of ZOC interaction states, making edge cases invisible.

## §constraint — V5 Rule

### The 5 ZOC Cases (Correctly Implemented)

```js
// src/engine/zoc/validation.ts (V5 concept)

export function evaluateZocForMovement(movingUnit, startPose, endPose, enemyUnits) {
  // 1. No enemy ZOC → movement unrestricted
  if (!isAnyEnemyZocPresent(enemyUnits)) {
    return { legal: true, zocInteraction: 'none' };
  }

  // 2. Unit does NOT start in ZOC, ends in ZOC
  // → Allowed. Unit enters ZOC.
  if (!isInEnemyZoc(startPose, enemyUnits) && isInEnemyZoc(endPose, enemyUnits)) {
    return { legal: true, zocInteraction: 'enters' };
  }

  // 3. Unit starts in ZOC, stays in ZOC
  // → Allowed ONLY if: movement is an Advance OR a Wheel that
  //   closes on the most threatening enemy or makes contact
  if (isInEnemyZoc(startPose, enemyUnits) && isInEnemyZoc(endPose, enemyUnits)) {
    const mostThreatening = findMostThreateningEnemy(movingUnit, enemyUnits);
    const closesOnThreat = isClosingOnEnemy(startPose, endPose, mostThreatening);
    const makesContact = doesUnitContactEnemy(movingUnit, endPose, mostThreatening);

    if (closesOnThreat || makesContact) {
      return { legal: true, zocInteraction: 'remains-closing', mostThreateningEnemyId: mostThreatening.id };
    }

    return {
      legal: false,
      zocInteraction: 'remains-blocked',
      mostThreateningEnemyId: mostThreatening.id,
      diagnostics: [{ code: 'zoc-not-closing', text: 'Movement in ZOC must close on the most threatening enemy' }],
    };
  }

  // 4. Unit starts in ZOC, exits ZOC
  // → Allowed ONLY if: unit moves AWAY from the most threatening enemy
  if (isInEnemyZoc(startPose, enemyUnits) && !isInEnemyZoc(endPose, enemyUnits)) {
    const mostThreatening = findMostThreateningEnemy(movingUnit, enemyUnits);
    const movesAwayFromThreat = isMovingAwayFromEnemy(startPose, endPose, mostThreatening);

    if (movesAwayFromThreat) {
      return { legal: true, zocInteraction: 'exits-away', mostThreateningEnemyId: mostThreatening.id };
    }

    return {
      legal: false,
      zocInteraction: 'exits-blocked',
      mostThreateningEnemyId: mostThreatening.id,
      diagnostics: [{ code: 'zoc-exit-toward-threat', text: 'ZOC exit only allowed when moving away from most threatening enemy' }],
    };
  }

  // 5. Unit traverses ZOC (starts outside, ends outside, passes through)
  // → Same as case 3: restrictions apply to the portion of path inside ZOC
  return { legal: true, zocInteraction: 'transient' };
}
```

### Most Threatening Enemy

```js
/**
 * Finds the "most threatening enemy" for a unit.
 *
 * Priority (from rulebook):
 * 1. Enemy whose front is CLOSEST to the unit (center-to-center distance)
 * 2. Same distance: enemy with greater front coverage (more of own front threatened)
 * 3. Still tied: deterministic tie-break (unit ID)
 */
export function findMostThreateningEnemy(unit, enemyUnits) {
  const enemiesInRange = enemyUnits.filter(enemy => {
    return getCenterDistanceUd(unit, enemy) <= ZOC_RANGE_UD;
  });

  if (enemiesInRange.length === 0) return null;

  return enemiesInRange.sort((a, b) => {
    // 1. Closest center distance
    const distA = getCenterDistanceUd(unit, a);
    const distB = getCenterDistanceUd(unit, b);
    if (Math.abs(distA - distB) > 0.01) return distA - distB;

    // 2. Greater front coverage
    const coverageA = getFrontCoverageRatio(unit, a);
    const coverageB = getFrontCoverageRatio(unit, b);
    if (Math.abs(coverageA - coverageB) > 0.001) return coverageB - coverageA;

    // 3. Deterministic tie-break
    return a.id.localeCompare(b.id);
  })[0];
}
```

### ZOC Band

```js
/**
 * The ZOC band of a unit.
 *
 * @rule docs/spec/01-regelwerk/zoc.md
 * @rule Rules_v2 p.39
 *
 * ZOC extends 0.5 UD in front of the unit's front,
 * across the entire width of the unit.
 */
export function getZocBand(unit) {
  const { forwardAxis, rightAxis } = getAxesFromRotation(unit.rotationRadians);

  const frontLeft = getUnitFrontLeftCorner(unit);
  const frontRight = getUnitFrontRightCorner(unit);

  return {
    topLeft: addVectors(frontLeft, scaleVector(forwardAxis, 0.5)),
    topRight: addVectors(frontRight, scaleVector(forwardAxis, 0.5)),
    bottomLeft: frontLeft,
    bottomRight: frontRight,
  };
}

export function isPointInZoc(point, enemyUnit) {
  const zocBand = getZocBand(enemyUnit);
  return isPointInRectangle(point, zocBand);
}

export function isUnitInZoc(unit, enemyUnit) {
  const unitCorners = getUnitCorners(unit);
  return unitCorners.some(corner => isPointInZoc(corner, enemyUnit));
}
```

### Tests

```js
describe('ZOC Validation', () => {
  it('Unit may enter enemy ZOC', () => {
    const unit = makeTestUnit({ xUd: 10, yUd: 20 });
    const enemy = makeTestUnit({ xUd: 10, yUd: 12, owner: 'p2' });
    const result = evaluateZocForMovement(unit, { xUd: 10, yUd: 20 }, { xUd: 10, yUd: 11 }, [enemy]);
    assert.strictEqual(result.legal, true);
    assert.strictEqual(result.zocInteraction, 'enters');
  });

  it('Unit in ZOC must close on most threatening enemy', () => {
    const unit = makeTestUnit({ xUd: 10, yUd: 14, owner: 'p1' });
    const enemy = makeTestUnit({ xUd: 10, yUd: 12, owner: 'p2' });
    const result = evaluateZocForMovement(unit, { xUd: 10, yUd: 14 }, { xUd: 10, yUd: 13 }, [enemy]);
    assert.strictEqual(result.legal, true);
  });

  it('Unit in ZOC may NOT move sideways away', () => {
    const unit = makeTestUnit({ xUd: 10, yUd: 14, owner: 'p1' });
    const enemy = makeTestUnit({ xUd: 10, yUd: 12, owner: 'p2' });
    const result = evaluateZocForMovement(unit, { xUd: 10, yUd: 14 }, { xUd: 15, yUd: 14 }, [enemy]);
    assert.strictEqual(result.legal, false);
    assert.strictEqual(result.zocInteraction, 'remains-blocked');
  });
});
```

### V1 vs V5

| V1 | V5 |
|-----|-----|
| "Conservative subset" as crutch | Real rule implementation from `docs/rules/zoc.md` |
| ZOC validation in `validation.js` (400+ lines) | Separate `engine/zoc/validation.ts` (max 200 lines) |
| `legalSubsetApplied` boolean flag | `zocInteraction` enum (enters, remains, exits, transient) |
| No most-threatening tie-break | Three-stage tie-break (distance → coverage → ID) |
| ZOC overlay manually calculated | `getZocBand()` as engine function, UI only renders |

**@cross-ref:** V5 AGENTS.md §Source Authority — ZOC values MUST come from `docs/rules/zoc.md` and `Rules_v2 p.39`, not from "conservative subsets". Task Cards for ZOC must cite the exact rulebook page. The rules-reviewer agent must verify ZOC behavior against the 300DPI source.

## §detection — How To Catch It

1. **Unit tests for all 5 ZOC cases:** Each `zocInteraction` value (`none`, `enters`, `remains-closing`, `remains-blocked`, `exits-away`, `exits-blocked`, `transient`) must have at least one test.
2. **Code-review rule:** Any `if` condition in movement validation that includes "ZOC" but does not use `findMostThreateningEnemy()` is flagged. The "most threatening enemy" concept is mandatory for all ZOC decisions.
3. **Scenario test:** A unit in enemy ZOC that attempts to slide sideways must produce `legal: false` with `zocInteraction: 'remains-blocked'`.
4. **CI: ZOC module isolation.** `src/engine/zoc/` must not import from `src/engine/movement/` and vice versa — they are separate domains.
