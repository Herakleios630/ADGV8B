# Task {{TASK_NUMBER}}: {{TITLE}}

**Build Task Card — DO NOT IMPLEMENT YET**
**Release:** {{RELEASE}}
**Depends on:** {{DEPENDS_ON}}
**Domain:** {{DOMAIN}}
**Task-Type:** persistence

---

## Betroffene Dateien (im zukünftigen V3-Repository)

| Datei | Aktion |
|-------|--------|
| {{PERSISTENCE_FILE}} | NEU |
| {{TEST_FILE}} | NEU |

---

## Signatur

### {{PERSISTENCE_FILE}}

```ts
{{PERSISTENCE_IMPORTS}}

/**
 * {{OPERATION_DESC}}
 *
 * @rule {{FACT_ID}}: {{FACT_STATEMENT_EXCERPT}}
{{ADDITIONAL_SOURCES}}
 *
 * @param input — {{INPUT_DESC}}
 * @returns {{RETURN_DESC}}
 */
{{PERSISTENCE_SIGNATURE}}
```

---

## Operations

| Operation | Input | Output | Integrity |
|-----------|-------|--------|-----------|
{{OPERATIONS_TABLE}}

## Diagnostics

| Code | Severity | Trigger |
|------|----------|---------|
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
- [ ] Save → Load Roundtrip: identical Canonical State after restore
- [ ] SHA-256 Hash matches expected after canonical serialization
- [ ] Tampered file rejected with diagnostic
- [ ] Incompatible release/schema version rejected with diagnostic
- [ ] Replay-deterministic: identical input → deepStrictEqual output
- [ ] All sources (@rule / @contract / @adr) documented
