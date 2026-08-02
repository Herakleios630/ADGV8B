# Task {{TASK_NUMBER}}: {{TITLE}}

**Build Task Card — DO NOT IMPLEMENT YET**
**Release:** {{RELEASE}}
**Depends on:** {{DEPENDS_ON}}
**Domain:** {{DOMAIN}}
**Task-Type:** validator

---

## Betroffene Dateien (im zukünftigen V3-Repository)

| Datei | Aktion |
|-------|--------|
| {{VALIDATOR_FILE}} | NEU |
| {{TEST_FILE}} | NEU |

---

## Signatur

### {{VALIDATOR_FILE}}

```ts
{{VALIDATOR_IMPORTS}}

/**
 * Validiert {{WHAT_IT_VALIDATES}}.
 *
 * @rule {{FACT_ID}}: {{FACT_STATEMENT_EXCERPT}}
{{ADDITIONAL_SOURCES}}
 *
 * @param input — {{INPUT_DESC}}
 * @returns {{RETURN_DESC}}
 */
{{VALIDATOR_SIGNATURE}}
```

---

## Validation Rules

{{VALIDATION_RULES_TABLE}}

## Diagnostics

| Code | Severity | Trigger | Rule |
|------|----------|---------|------|
{{DIAGNOSTICS_TABLE}}

---

## Test Cases

### `{{TEST_FILE}}`

```ts
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
{{TEST_IMPORTS}}

// Fixture: {{FIXTURE_DESC}}
{{TEST_SETUP}}

{{TEST_CASES_CODE}}
```

---

## Sources

| Type | ID | Statement |
|------|----|-----------|
{{SOURCES_TABLE}}

---

## Definition of Done

- [ ] `npx tsc --noEmit` — zero TypeScript errors
- [ ] `node --test {{TEST_FILE}}` — {{TEST_COUNT}} tests green
- [ ] Validator is pure: no side effects, no DOM, no state mutation
- [ ] All diagnostic codes registered in `src/constants/diagnostics.ts`
- [ ] Legal input → `{ valid: true, diagnostics: [] }`
- [ ] Error input → `{ valid: false, diagnostics: [{ code, severity, ... }] }`
- [ ] Replay-deterministic: identical input → deepStrictEqual output
- [ ] All sources (@rule / @contract / @adr / @operation) documented
