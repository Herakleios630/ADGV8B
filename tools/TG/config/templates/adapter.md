# Task {{TASK_NUMBER}}: {{TITLE}}

**Build Task Card — DO NOT IMPLEMENT YET**
**Release:** {{RELEASE}}
**Depends on:** {{DEPENDS_ON}}
**Domain:** {{DOMAIN}}
**Task-Type:** adapter

---

## Betroffene Dateien (im zukünftigen V3-Repository)

| Datei | Aktion |
|-------|--------|
| {{ADAPTER_FILE}} | NEU |
| {{TEST_FILE}} | NEU |

---

## Signatur

### {{ADAPTER_FILE}}

```ts
{{ADAPTER_IMPORTS}}

/**
 * {{ADAPTER_DESC}}
 *
 * @contract {{CONTRACT_ID}}
{{ADDITIONAL_SOURCES}}
 *
 * @param input — {{INPUT_DESC}}
 * @returns {{RETURN_DESC}}
 */
{{ADAPTER_SIGNATURE}}
```

---

## Adapter Rules

| Input | Output | Privacy |
|-------|--------|---------|
{{ADAPTER_RULES_TABLE}}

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
- [ ] Adapter is pure: no side effects, no DOM, no state mutation
- [ ] Correct hiding of owner-only fields (S11 Battle Plan, S12 Ambush)
- [ ] All public fields visible to both players
- [ ] Spectator receives only projections, no intent rights
- [ ] Diagnostics never leak private data
- [ ] Replay-deterministic: identical input → deepStrictEqual output
