# Wheel Calculation — Spec

> @specId: wheel-calculation
> @source: docs/spec/03-lessons-learned/wheel-calculation.md
> @status: V5
> @purpose: Centralize wheel geometry, budget interaction, and pivot-point logic in a single, pure engine module.

## §mistake — What Went Wrong

The wheel calculation was scattered across multiple files and had subtle bugs:

- Wheel angle > budget → negative remaining distance (budget check missing)
- Wheel 180° → unit rotated wrong direction (pivot side not mirrored)
- Wheel-Back (evade + rotate back) → budget deducted twice
- Wheel end pose outside battlefield → boundary check only after wheel+straight combined, not per step

## §root-cause — Why It Happened

- No single source of truth for wheel geometry. Different files (advance, evade, charge) each computed wheel endpoints independently.
- Budget arithmetic was handled differently in each caller — some checked before, some after, some not at all.
- The constraint that wheel is ONLY around front corners was not enforced in the type system.

## §constraint — V5 Rule

### The Wheel Formula

```js
/**
 * @rule docs/spec/01-regelwerk/movement.md §Wheel
 * @rule Rules_v2 p.33
 *
 * Wheel distance = unit width × angle (in radians)
 *
 * The pivot point is the left or right front corner of the unit.
 * The opposite front corner moves along the circular arc.
 * The distance traveled (wheelDistanceUd) is deducted from the movement budget.
 */
export function getWheelDistanceUdForAngleRadians(unit, angleRadians) {
  return unit.widthUd * angleRadians;
}
```

**Hard constraint:** Wheel is ONLY around front corners. A wheel around rear corners is not permitted by the rulebook. This must be enforced by the type system.

### Pivot Sides

```js
export const PIVOT_SIDES = {
  LEFT: 'left',    // Left front corner = pivot, right moves
  RIGHT: 'right',  // Right front corner = pivot, left moves
};
```

### Wheel End Pose

```js
export function getWheelEndPose(unit, pivotSide, angleRadians) {
  const pivotPoint = pivotSide === PIVOT_SIDES.LEFT
    ? getUnitFrontLeftCorner(unit)
    : getUnitFrontRightCorner(unit);

  const wheelAngleRadians = pivotSide === PIVOT_SIDES.LEFT
    ? angleRadians
    : -angleRadians;

  const newRotationRadians = normalizeAngleRadians(unit.rotationRadians + wheelAngleRadians);

  const newCenter = rotatePointAroundPivot(unit.center, pivotPoint, wheelAngleRadians);

  return {
    xUd: newCenter.x,
    yUd: newCenter.y,
    rotationRadians: newRotationRadians,
  };
}
```

### Budget Interaction

1. **Wheel consumes movement budget.** The distance traveled by the moving front corner is deducted from the allowed movement distance.
2. **After the wheel, the unit can continue straight ahead** — with the remaining budget.
3. **Multiple wheels in one move are possible**, but each wheel consumes budget.

```js
const wheelDistanceUd = getWheelDistanceUdForAngleRadians(unit, Math.PI / 4);
const remainingBudgetUd = totalBudgetUd - wheelDistanceUd;
const endPose = getLinearEndPose(wheelEndPose, wheelEndPose.rotationRadians, remainingBudgetUd);
```

### Edge Cases from V1

| Problem | Cause | V5 Solution |
|---------|-------|-------------|
| Wheel angle > budget → negative remaining distance | Budget check missing | HARD block if `wheelDistanceUd > budgetUd` |
| Wheel 180° → unit rotates wrong way | Pivot side not mirrored | Always: LEFT = positive angle, RIGHT = negative |
| Wheel-Back (evade + rotate back) double-deducted | Budget logic computed twice | Each wheel step individually deducted from remaining budget |
| Wheel end pose outside battlefield | Boundary check only AFTER wheel+straight combined | Boundary check after EACH step (wheel, then straight) |

### Tests

```js
describe('getWheelDistanceUdForAngleRadians', () => {
  it('90° wheel of 1-UD-wide unit = π/2 UD distance', () => {
    const unit = makeTestUnit({ widthUd: 1.0 });
    const distance = getWheelDistanceUdForAngleRadians(unit, Math.PI / 2);
    assert.strictEqual(distance.toFixed(3), (Math.PI / 2).toFixed(3));
  });

  it('Wheel by 0° consumes 0 distance', () => {
    const unit = makeTestUnit({ widthUd: 1.0 });
    assert.strictEqual(getWheelDistanceUdForAngleRadians(unit, 0), 0);
  });
});

describe('getWheelEndPose', () => {
  it('LEFT wheel by 90° rotates unit correctly', () => {
    const unit = makeTestUnit({ xUd: 10, yUd: 10, rotationRadians: 0, widthUd: 1.0 });
    const endPose = getWheelEndPose(unit, PIVOT_SIDES.LEFT, Math.PI / 2);
    assert.ok(Math.abs(endPose.rotationRadians - Math.PI / 2) < 0.001);
  });
});
```

### Scope: Wheel in Movement vs Wheel in Evade

- **Movement-Wheel**: Player-driven, freely chosen angle, budget check
- **Evade-Wheel (Direction Wheel)**: Automatic, angle = difference between charge direction and flee direction
- **Evade-Wheel (Obstacle Wheel)**: Automatic, minimum angle to circumvent an obstacle

**All three use the SAME wheel engine function.** Only the parameters differ.

**@cross-ref:** V5 AGENTS.md §Key Principles — Engine = pure functions. Wheel geometry is pure math: input = unit pose + pivot side + angle, output = new pose + distance consumed. No side effects. V5 must have exactly ONE `getWheelEndPose()` function in `src/engine/movement/wheel.ts`. No other file computes wheel endpoints. The code-reviewer must reject any PR that duplicates wheel geometry.

## §detection — How To Catch It

1. **Unit tests for budget guards:** Wheel angle that consumes more than available budget → throws or returns error. Wheel angle exactly at budget limit → consumes all budget, remaining = 0.
2. **Unit tests for boundary checks:** Wheel end pose outside battlefield → flagged. Wheel end pose inside, but after straight segment ends outside → flagged (per-step check).
3. **CI: Single wheel implementation.** Grep for `wheelDistanceUd` or `wheelEndPose` or `getWheelEndPose` in `src/`. If more than one file contains a wheel endpoint computation, CI warns. The canonical source is `src/engine/movement/wheel.ts`.
4. **Code-review rule:** Any PR that adds a function computing wheel geometry but does not import from `src/engine/movement/wheel.ts` is blocked.
5. **Floating-point test:** Wheel 360° returns unit to original pose within 0.001 UD tolerance. Wheel 180° with zero-width unit (degenerate case) must not produce NaN.
