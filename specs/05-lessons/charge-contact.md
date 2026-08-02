# Charge Contact Detection — Spec

> @specId: charge-contact
> @source: docs/spec/03-lessons-learned/charge-contact.md
> @status: V5
> @purpose: Replace fragile, order-dependent contact classification with deterministic geometric intersection computation.

## §mistake — What Went Wrong

Contact detection (`src/engine/charge/contact.js`) was one of the areas where bugs only appeared in the browser. Unit tests passed, but in the browser there were wrong contact types or missed contacts.

### Symptoms

1. **Corner-only contacts classified as "Front"**, when they are actually "no valid contact"
2. **Parallel units** (same rotation) not recognized as flank contact
3. **"Almost touching"** (0.001 UD gap) → no collision detected
4. **Contact classification depended on check order**, not geometric facts

## §root-cause — Why It Happened

- Contact type determination relied on heuristics and check ordering rather than pure geometric intersection.
- No explicit `CORNER_ONLY` type existed — the classifier only distinguished Front/Flank/Rear, so corners fell into "Front" by default.
- No contact tolerance was defined, so floating-point precision gaps of 0.001 UD caused missed contacts.
- Charge path was only sampled at the end pose, not along the path — a unit could "pass through" another without contact being detected.

## §constraint — V5 Rule

### 1. Contact Types (Geometric, Not Heuristic)

```js
export const CONTACT_TYPES = {
  NONE: 'none',               // No contact
  FRONT_TO_FRONT: 'front',    // Attacker front hits defender front
  FLANK: 'flank',             // Attacker front hits defender flank
  REAR: 'rear',               // Attacker front hits defender rear
  CORNER_ONLY: 'corner',      // Only corners touch → NOT a valid combat contact
};
```

**Corner-only is NOT a valid combat contact.** The rulebook requires the attacker's front to touch the defender's front/flank/rear — not just a corner.

### 2. Contact Detection (Geometric)

```js
/**
 * Detects contact between attacker and defender.
 * Returns contact type and contact points.
 *
 * The attacker moves STRAIGHT AHEAD (its front faces movement direction).
 * The defender stands still.
 *
 * @rule docs/spec/01-regelwerk/charge.md
 */
export function detectContact(attacker, defender) {
  // Step 1: Do rectangles overlap?
  if (!doRectanglesOverlap(attacker, defender)) {
    return { type: CONTACT_TYPES.NONE };
  }

  // Step 2: Which edge of the defender is touched by the attacker's front?
  const attackerFrontEdge = getUnitFrontEdge(attacker);
  const defenderEdges = {
    front: getUnitFrontEdge(defender),
    left: getUnitLeftEdge(defender),
    right: getUnitRightEdge(defender),
    rear: getUnitRearEdge(defender),
  };

  // Step 3: Find intersection between attacker front and defender edges
  const intersections = [];
  for (const [side, edge] of Object.entries(defenderEdges)) {
    const intersection = getLineIntersection(attackerFrontEdge, edge);
    if (intersection && getOverlapLength(intersection) > CONTACT_MIN_OVERLAP_UD) {
      intersections.push({ side, overlap: intersection });
    }
  }

  // Step 4: Determine contact type
  if (intersections.length === 0) {
    return { type: CONTACT_TYPES.CORNER_ONLY };
  }

  // Priority: Rear > Flank > Front (Rear/Flank give higher combat bonuses)
  if (intersections.some(i => i.side === 'rear')) {
    return { type: CONTACT_TYPES.REAR, intersections };
  }
  if (intersections.some(i => i.side === 'left' || i.side === 'right')) {
    return { type: CONTACT_TYPES.FLANK, intersections };
  }

  return { type: CONTACT_TYPES.FRONT_TO_FRONT, intersections };
}
```

### 3. "Almost Touching" — GEOMETRY_EPSILON Approach

```js
/** Minimum overlap that counts as "contact". 0.01 UD ≈ 0.4mm in tabletop scale. */
export const CONTACT_MIN_OVERLAP_UD = 0.01;

/** Tolerance for "almost contact". If distance < TOLERANCE, unit is snapped into contact. */
export const CONTACT_SNAP_TOLERANCE_UD = 0.05;

/** Snaps a unit into contact if it is almost there. Prevents "unit is 0.001 UD from enemy and doesn't fight". */
export function snapToContact(attacker, defender) {
  const distance = getMinDistanceBetweenUnits(attacker, defender);

  if (distance < CONTACT_SNAP_TOLERANCE_UD) {
    return moveUnitForwardUntilContact(attacker, defender);
  }

  return attacker; // No snap needed
}
```

### 4. Path Sampling for Charge Contact

```js
/**
 * Checks the entire charge path for contact.
 * Returns the FIRST contact (not the one at the end position).
 */
export function findFirstContactAlongPath(attacker, chargePath, defenders) {
  const SAMPLE_STEP_UD = 0.5; // Check every 0.5 UD

  const pathLength = getPathLength(chargePath);
  const sampleCount = Math.ceil(pathLength / SAMPLE_STEP_UD);

  for (let i = 1; i <= sampleCount; i++) {
    const progress = i / sampleCount;
    const pose = getPoseAtProgress(chargePath, progress);
    const posedAttacker = { ...attacker, ...pose };

    for (const defender of defenders) {
      if (defender.id === attacker.id) continue;

      const contact = detectContact(posedAttacker, defender);
      if (contact.type !== CONTACT_TYPES.NONE && contact.type !== CONTACT_TYPES.CORNER_ONLY) {
        return {
          contact,
          defenderId: defender.id,
          contactPose: pose,
          progress,
        };
      }
    }
  }

  return null; // No contact on path
}
```

### 5. Edge Cases from V1

| Edge Case | Problem | V5 Solution |
|-----------|---------|-------------|
| **Parallel units** | Same rotation → flank contact hard to detect | `getUnitLeftEdge()` / `getUnitRightEdge()` explicitly compute flank edges |
| **Unit passes "through" another** | No contact detected (end pose past defender) | Path sampling: check contact ALONG the path, not just at end pose |
| **Corner-to-corner** | Classified as "Front" but no real combat contact | `CORNER_ONLY` explicitly detected and blocked |
| **Multiple defenders** | Attacker hits two units simultaneously → which contact counts? | First contact along path counts (temporally first) |
| **Defender corner in attacker flank** | Wrong contact type (defender "attacks") | Always from attacker perspective: which edge of the DEFENDER is hit? |

### 6. Tests

```js
describe('detectContact', () => {
  it('Front-to-Front: attacker directly in front of defender', () => {
    const attacker = makeTestUnit({ xUd: 10, yUd: 5, rotationRadians: 0 });
    const defender = makeTestUnit({ xUd: 10, yUd: 7.5, rotationRadians: 0 });
    const contact = detectContact(attacker, defender);
    assert.strictEqual(contact.type, CONTACT_TYPES.FRONT_TO_FRONT);
  });

  it('Flank: attacker hits defender from side', () => {
    const attacker = makeTestUnit({ xUd: 5, yUd: 10, rotationRadians: 0 });
    const defender = makeTestUnit({ xUd: 10, yUd: 10, rotationRadians: 0 });
    const contact = detectContact(attacker, defender);
    assert.strictEqual(contact.type, CONTACT_TYPES.FLANK);
  });

  it('Corner-Only: only corners touch → no contact', () => {
    const attacker = makeTestUnit({ xUd: 9.5, yUd: 5, rotationRadians: 0 });
    const defender = makeTestUnit({ xUd: 10, yUd: 7.5, rotationRadians: Math.PI / 4 });
    const contact = detectContact(attacker, defender);
    assert.strictEqual(contact.type, CONTACT_TYPES.CORNER_ONLY);
  });

  it('Almost-contact is snapped', () => {
    const attacker = makeTestUnit({ xUd: 10, yUd: 5, rotationRadians: 0 });
    const defender = makeTestUnit({ xUd: 10, yUd: 7.51, rotationRadians: 0 });
    const snapped = snapToContact(attacker, defender);
    const contact = detectContact(snapped, defender);
    assert.notStrictEqual(contact.type, CONTACT_TYPES.NONE);
  });
});
```

### V1 vs V5

| V1 | V5 |
|-----|-----|
| Contact type depends on check order | Geometric intersection computation |
| Corner-only classified as "Front" | Explicit `CORNER_ONLY` type |
| No path samples (end pose only) | Path sampling: first contact counts |
| No snap tolerance → "almost touching" bugs | `CONTACT_SNAP_TOLERANCE_UD = 0.05` from day one |
| Unclear perspective (who is attacking?) | Always: attacker front hits defender edge |

**@cross-ref:** V5 `contracts/` — Charge contact type must be part of the charge contract. V5 AGENTS.md §Key Principles — Engine = pure functions. Every contact detection function is pure, testable, and deterministic.

## §detection — How To Catch It

1. **Unit tests for contact types at geometry boundaries:** Tests at 0.001 UD from each contact type boundary (e.g., exactly at `CONTACT_MIN_OVERLAP_UD`, exactly at `CONTACT_SNAP_TOLERANCE_UD`).
2. **Scenario test:** A charge that ends 0.001 UD short of the defender must produce a valid contact (snapped). A corner-only approach must produce `CORNER_ONLY`.
3. **Code review:** Any contact classification code using `if` chains based on angle ranges or unit rotation comparisons (rather than geometric edge intersection) is flagged and rejected.
4. **Floating-point audit:** All constants (`CONTACT_MIN_OVERLAP_UD`, `CONTACT_SNAP_TOLERANCE_UD`, `SAMPLE_STEP_UD`) must have `@rule` annotations citing their 300DPI source or a documented design decision.
