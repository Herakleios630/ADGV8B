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
| {{REDUCER_FILE}} | NEU |
| {{TEST_FILE}} | NEU |

---

## Signatur

### {{REDUCER_FILE}}

```ts
{{REDUCER_IMPORTS}}

/**
 * Applies {{EVENT_TYPE}} event to canonical state.
 * Transition: {{STATE_TRANSITION_DESC}}.
{{STATE_FIELDS_DESC}}
 *
 * @rule {{FACT_ID}}: {{FACT_STATEMENT_EXCERPT}}
{{ADDITIONAL_RULES}}
 *
 * CONTRACT: Called ONLY after {{RESOLVER_NAME}} emitted a valid {{EVENT_TYPE}} event.
 *           Must NOT re-validate or re-roll.
 *
 * @param state — pre-event state
 * @param event — {{EVENT_TYPE}} from {{RESOLVER_NAME}} resolver
 * @returns new CanonicalState with {{STATE_TRANSITION_DESC}} applied
 */
{{REDUCER_SIGNATURE}}
```

---

## State Transition

{{STATE_TRANSITION_DETAIL}}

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

- [ ] `npx tsc --noEmit` — zero TypeScript errors
- [ ] `node --test {{TEST_FILE}}` — {{TEST_COUNT}} tests green
- [ ] Reducer is pure: no side effects, no RNG, no DOM
- [ ] Reducer returns **new** object (not mutated input) — verify with `assert.notStrictEqual`
- [ ] Phase/State transition correct
- [ ] Replay-deterministic: `deepStrictEqual` for identical inputs
