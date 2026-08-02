# Spec Duplication is Dangerous — Spec

> @specId: spec-duplication-dangerous
> @source: docs/spec/03-lessons-learned/spec-duplication-dangerous.md
> @status: V5
> @purpose: Prevent contradictory rule values from coexisting in separate spec files for the same domain.

## §mistake — What Went Wrong

Two spec files for the same rule domain contained contradictory values:

| Topic | File A (authoritative) | File B (obsolete) | Conflict |
|-------|---------------------|-------------------|----------|
| Command | `command-and-cp.md` ✅ | `phase-command.md` ❌ | Quality ranks, Order costs, Range blockers |
| Setup | `sequence-of-play.md` + `terrain-and-setup.md` ✅ | `phase-setup.md` ⚠️ | Initiative formula, Commander values |

`phase-command.md` and `phase-setup.md` were created as **flow documents** but contained their own rule values instead of referencing the authoritative specs. Over time, the authoritative specs evolved while the flow documents stagnated.

## §root-cause — Why It Happened

- Flow documents (`phase-*.md`) mixed prose (sequence diagrams, state transitions) with hardcoded rule data.
- No automated cross-check between files covering the same domain.
- The `verified-against-300dpi` label was applied per-file, not per-value, so contradictory values went undetected.

## §constraint — V5 Rule

> **One rule domain = ONE authoritative spec file.** Flow/sequence documents MUST only reference authoritative specs and MUST NOT contain their own rule values.

**Enforcement:**
- `phase-command.md` → DEPRECATED (2026-07-11). Redirects to `command-and-cp.md`.
- `phase-setup.md` → Initiative formula corrected, Commander values reference `command-and-cp.md` §1.2.
- Flow descriptions (sequence diagrams, state transitions) belong in `sequence-of-play.md` or `phase-contracts.md`.
- CI check: any `*.md` in `specs/` that contains a numeric rule value (e.g., `2 UD`, `+1`, `D6`) MUST have a single authoritative source declared via `@authoritative` frontmatter. Duplicate `@rule:` annotations across files for the same domain = CI error.

**@cross-ref:** AGENTS.md §Source Authority Pyramid — 300DPI is the highest authority, followed by Table_Page files. Specs are NOT authority, they are derived. If two specs disagree, the 300DPI wins. V5 must have a single canonical spec per domain.

## §detection — How To Catch It

1. **CI script** scans all `specs/` markdown files, extracts `@rule:` or numeric values with 300DPI line references, and builds a cross-reference index. Any value claimed by two different files triggers a CI warning.
2. **Code-review checklist:** Every Task Card that references a spec MUST cite the EXACT spec file. If a reviewer sees two different spec files cited for the same domain in a single PR, the PR is blocked.
3. **Spec audit:** Before each release, run a script that maps all numeric values in specs to their 300DPI source lines. Values without a source reference or with conflicting references are flagged.
