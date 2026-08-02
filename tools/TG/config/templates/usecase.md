# Task {{TASK_NUMBER}}: {{TITLE}}

**Build Task Card — DO NOT IMPLEMENT YET**
**Release:** {{RELEASE}}
**Depends on:** {{DEPENDS_ON}}
**Facts:** {{FACT_IDS_LIST}}
**Scenarios:** {{SCENARIO_IDS_LIST}}

---

## Betroffene Dateien (im zukünftigen V3-Repository)

| Datei | Aktion |
|-------|--------|
| {{USECASE_FILE}} | NEU |
| {{TEST_FILE}} | NEU |

---

## Signatur

### {{USECASE_FILE}}

```ts
{{USECASE_IMPORTS}}

export interface UseCaseResult {
  readonly newState: CanonicalState;
  readonly events: readonly RuleEvent[];
  readonly diagnostics: readonly Diagnostic[];
  readonly projections: readonly PlayerProjection[];
}

/**
 * Full {{FLOW_DESC}}.
 *
 * 1. Calls {{RESOLVER_NAME}}(state, intent)
 * 2. If rejected (events.length === 0): returns original state unchanged
 * 3. If resolved: applies {{REDUCER_NAME}}, computes player projections
 *
 * @rule {{FACT_ID}}: {{FACT_STATEMENT_EXCERPT}}
{{ADDITIONAL_RULES}}
 */
{{USECASE_SIGNATURE}}
```

---

## Flow Description

{{FLOW_DETAIL}}

---

## Test Cases

### `{{TEST_FILE}}`

```ts
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
{{TEST_IMPORTS}}

{{TEST_SETUP_STATE}}

{{TEST_CASES_CODE}}
```

---

## @rule Sources

| Fact ID | Statement |
|---------|-----------|
{{RULE_SOURCES_TABLE}}

---

## Definition of Done

- [ ] `npx tsc --noEmit` — zero errors
- [ ] `node --test {{TEST_FILE}}` — {{TEST_COUNT}} tests green
- [ ] Legal path: events emitted, state transitions, projections produced
- [ ] Rejected path: state unchanged, diagnostic returned
- [ ] Immutability: original state object never modified
- [ ] Replay-deterministic: `deepStrictEqual(r1, r2)`
- [ ] No duplicate logic: resolver + reducer are called, not reimplemented
