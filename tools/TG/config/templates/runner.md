# Task {{TASK_NUMBER}}: {{TITLE}}

**Build Task Card — DO NOT IMPLEMENT YET**
**Release:** {{RELEASE}}
**Depends on:** {{DEPENDS_ON}}
**Domain:** {{DOMAIN}}
**Task-Type:** runner

---

## Betroffene Dateien (im zukünftigen V3-Repository)

| Datei | Aktion |
|-------|--------|
| {{RUNNER_FILE}} | NEU |
| {{TEST_FILE}} | NEU |

---

## Signatur

### {{RUNNER_FILE}}

```ts
{{RUNNER_IMPORTS}}

/**
 * Executes a Golden Scenario against registered handlers.
 *
 * @param scenarioPath — Path to scenario JSON
 * @returns RunnerReport with passed, actual, expected, diagnostics, diffs
 */
{{RUNNER_SIGNATURE}}
```

---

## Supported Kinds

| contractKind | Handler | Status |
|-------------|---------|:------:|
{{KINDS_TABLE}}

## Runner Report

```ts
interface RunnerReport {
  scenarioId: string;
  contractKind: string;
  passed: boolean;
  actual: Record<string, unknown>;
  expected: Record<string, unknown>;
  diagnostics: Diagnostic[];
  determinismPassed: boolean;
}
```

---

## Test Cases

### `{{TEST_FILE}}`

```ts
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
{{TEST_IMPORTS}}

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
- [ ] All 4 supported contractKinds have registered handlers
- [ ] Legal scenario → passed: true, diffs: []
- [ ] Error scenario → passed: false, diagnostics match
- [ ] Determinism: two runs with same input → deepStrictEqual
- [ ] Unsupported kind → error with UNSUPPORTED_CONTRACT_KIND
- [ ] Missing handler → clear error message
