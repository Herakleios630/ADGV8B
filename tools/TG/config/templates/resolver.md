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
| {{RESOLVER_FILE}} | NEU |
| {{TEST_FILE}} | NEU |

---

## Signatur

### {{RESOLVER_FILE}}

```ts
{{RESOLVER_IMPORTS}}

/**
 * {{RESOLVER_DOCSTRING}}
 *
 * @rule {{FACT_ID}}: {{FACT_STATEMENT_EXCERPT}}
{{ADDITIONAL_RULES}}
 */
{{RESOLVER_SIGNATURE}}
```

---

## Resolver Logic

{{RESOLVER_LOGIC_TEXT}}

## Diagnostics

| Code | Severity | Message | Rule |
|------|----------|---------|------|
{{DIAGNOSTICS_TABLE}}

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
- [ ] Resolver is pure: no side effects, no DOM, no state mutation
- [ ] Returns `events` on success, empty `events` + `diagnostics` on rejection
- [ ] Replay-deterministic: identical inputs → deepStrictEqual outputs
- [ ] All @rule docstrings reference source-locked Fact-IDs
