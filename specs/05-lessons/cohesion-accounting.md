# Cohesion Accounting — Spec

> @specId: cohesion-accounting
> @source: docs/spec/03-lessons-learned/cohesion-accounting.md
> @status: V5
> @purpose: Separate cohesion events from combat arithmetic via a two-channel system (Combat Result vs Multiple Attack).

## §mistake — What Went Wrong

In the original melee system, cohesion losses and combat modifiers were mixed in the same numerical stew. A "Multiple Attack" event (a new flank attack on an already-engaged unit) was stuffed into combat calculation as a numerical modifier — causing subtle bugs because the order of modifier application changed the result.

```js
// ❌ V1 Anti-Pattern: Cohesion was part of combat modifiers
const totalModifier = baseModifier + flankBonus + multipleAttackCohesionPenalty;
// multipleAttackCohesionPenalty was a numeric value flowed into
// combat calculation. This is RULE-VIOLATING:
// Multiple Attack Cohesion is an EVENT, not a modifier.
```

The fix required 10+ mini-cards to untangle.

## §root-cause — Why It Happened

- Cohesion was modeled as a numeric modifier because "it's just another number to subtract" — conceptually simpler but architecturally wrong.
- The distinction between "what happens during combat arithmetic" vs "what happens as a triggered event" was not recognized during design.
- No cap was enforced for Multiple Attack cohesion losses, so a unit could lose all cohesion from a single sequence of flank attacks — rule-violating.

## §constraint — V5 Rule

### Event-Channel Split

Cohesion changes are managed in **two separate channels:**

```
Channel 1: "Combat Result Cohesion" (arithmetic)
  └─► Loss based on combat result (difference of Final Scores)
  └─► Computed in Stage-Ledger: finalAttacker vs finalDefender
  └─► Applied at END of combat (via Batch-Apply)

Channel 2: "Multiple Attack Cohesion" (event-based)
  └─► Triggered when an already-engaged unit receives a NEW
      qualifying flank/rear attack
  └─► NOT part of combat arithmetic
  └─► Applied IMMEDIATELY on contact, not at combat end
  └─► Cap: Max 1 loss per defender per player sequence
```

### Why the Separation?

| Aspect | Combat Result | Multiple Attack |
|--------|---------------|-----------------|
| **Trigger** | Combat result (difference) | New flank/rear contact |
| **Timing** | End of combat (batch-apply) | Immediately on contact |
| **Computation** | Arithmetic (Stage-Ledger) | Event flag (yes/no) |
| **Cap** | No cap (per combat) | 1 per defender per sequence |

### Cohesion Account (Shared Across All Phases)

```js
/**
 * Cohesion account per unit.
 * Used by Shooting, Melee, and Rout.
 *
 * Separates "pending" (not yet committed) from "committed" (applied).
 */
export function createUnitCohesionAccount(unit, maxCohesion) {
  return {
    maxCohesion,
    remainingCohesion: maxCohesion,
    status: 'good-order',          // good-order | disordered | routed
    pending: {
      shooting: 0,
      meleeCombatResult: 0,
      meleeMultipleAttack: 0,
      rout: 0,
    },
    committed: {
      shooting: 0,
      meleeCombatResult: 0,
      meleeMultipleAttack: 0,
      rout: 0,
    },
    history: [],
  };
}
```

### Stage-Ledger (for Combat Arithmetic)

```js
/**
 * Stage-Ledger: Each component of combat calculation is its own stage.
 * Cohesion events are NOT part of the ledger.
 */
export function buildStageLedger(attacker, defender, context) {
  return {
    attacker: {
      base: getBaseCombatFactor(attacker),
      support: getSupportBonus(attacker, context),
      flankRear: 0,                               // HARD: Flank/Rear is NOT a modifier
      disorder: attacker.isDisordered ? -1 : 0,
      die: rollDie(),
      final: 0,
    },
    defender: {
      base: applyFlankRearToZero(defender, context), // Flank/Rear → Base = 0
      support: getSupportBonus(defender, context),
      flankRear: 0,                               // HARD: No numeric flank bonus
      disorder: defender.isDisordered ? -1 : 0,
      die: rollDie(),
      final: 0,
    },
  };
}
```

### Multiple-Attack Precondition

```js
/**
 * Checks if a Multiple-Attack Cohesion event is triggered.
 *
 * Preconditions:
 * 1. Defender is ALREADY in combat (melee) OR in melee support
 * 2. A NEW qualifying enemy attacks flank/rear
 * 3. The new attacker is NOT light
 * 4. The new attacker is FULLY conformed
 */
export function shouldTriggerMultipleAttackCohesion(defender, newAttacker, existingContacts) {
  const defenderAlreadyInMelee = existingContacts.some(
    contact => contact.defenderId === defender.id
  );

  if (!defenderAlreadyInMelee) return false;

  const isFlankOrRearContact = newAttacker.contactType === 'flank' || newAttacker.contactType === 'rear';
  if (!isFlankOrRearContact) return false;

  const isNonLight = !newAttacker.profile.isLight;
  if (!isNonLight) return false;

  const isFullyConformed = newAttacker.isFullyConformed;
  if (!isFullyConformed) return false;

  return true;
}
```

### Cap Enforcement

```js
/**
 * Applies a cohesion loss, with cap check.
 */
export function applyCohesionLoss(account, channel, amount = 1) {
  // Cap check for Multiple-Attack
  if (channel === 'meleeMultipleAttack') {
    const alreadyAppliedThisSequence = account.committed.meleeMultipleAttack >= 1;
    if (alreadyAppliedThisSequence) {
      return {
        account,
        capped: true,
        diagnostic: 'multiple-attack-cap-reached: max 1 per defender per sequence',
      };
    }
  }

  const newRemaining = Math.max(0, account.remainingCohesion - amount);
  const newStatus = newRemaining <= 0 ? 'routed' : account.status;

  return {
    account: {
      ...account,
      remainingCohesion: newRemaining,
      status: newStatus,
      pending: {
        ...account.pending,
        [channel]: account.pending[channel] + amount,
      },
    },
    capped: false,
    diagnostic: null,
  };
}
```

### File Structure for V5

```
src/engine/cohesion/
├── account.ts          ← Cohesion account structure + operations
├── account.test.ts
├── channels.ts         ← Combat Result vs Multiple Attack separation
├── channels.test.ts
├── preconditions.ts    ← Multiple-Attack precondition checks
├── preconditions.test.ts
└── apply.ts            ← Commit logic (Pending → Committed)
```

All files are pure functions, no UI imports.

### V1 vs V5

| V1 | V5 |
|-----|-----|
| Cohesion as numeric modifier in combat | Cohesion as **event** with own channel |
| No cap for Multiple-Attack | Explicit cap: 1 per defender per sequence |
| Cohesion was melee-local | Shared cohesion account (Shooting + Melee + Rout) |
| "Committed" and "Pending" not separated | Clear separation: Pending → Committed only at batch-apply |
| Preconditions implicit | Explicit precondition checks (already in combat? not light? fully conformed?) |

**@cross-ref:** V5 `contracts/` — The combat contract must define cohesion channels. V5 AGENTS.md §Key Principles — Engine = pure functions. `src/engine/cohesion/` must not import from `src/state/` or `src/ui/`. The game-tester agent must verify that Multiple-Attack cohesion events are applied immediately (not at combat end) and capped at 1 per defender per sequence.

## §detection — How To Catch It

1. **Unit tests per channel:** Test that Combat Result cohesion is NOT applied when a Multiple Attack contact is registered (they are separate channels). Test that Multiple Attack cohesion IS applied immediately on contact.
2. **Cap test:** Two flank attacks on the same defender in one sequence → only 1 cohesion loss from Multiple Attack (not 2).
3. **Code-review rule:** Any code that adds a cohesion penalty as a numeric argument to a combat modifier function (e.g., `calculateCombatModifier(..., cohesionPenalty)`) is REJECTED. Cohesion loss is always `applyCohesionLoss(account, channel)`, never a parameter to modifier calculation.
4. **Architecture check:** `src/engine/cohesion/` must not import from `src/engine/melee/` or `src/engine/shooting/` — cohesion is the shared account; combat modules call into it, not the reverse.
