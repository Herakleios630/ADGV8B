# Spec Verification Gaps — Spec

> @specId: spec-verification-gaps
> @source: docs/spec/03-lessons-learned/spec-verification-gaps.md
> @status: V5
> @purpose: Prevent per-file verification status from masking incorrect individual numeric values.

## §mistake — What Went Wrong

Several spec files carried the label `verified-against-300dpi` or `scan-confirmed` but contained **incorrect numeric values**:

| Spec | Wrong Value | Correct | Root Cause |
|------|-------------|---------|-------|
| `shooting.md` §4.4 | Javelin=2, Foot Bow=4 | Javelin=1, Foot Bow=2 | Copied from `Rules_v2.md` instead of 300DPI |
| `rout-and-pursuit.md` §5.4 | Variable Commander elimination | Fixed D6 values | Derived from rule logic instead of direct source quote |
| `phase-setup.md` §2.1 | Exceptional=3, Competent=2 | Ordinary=0, Competent=+1 | Commander values taken from wrong context |

## §root-cause — Why It Happened

Verification status was assigned **per file**, not **per numeric value**. A spec was considered "verified" once it had been roughly cross-checked once — individual values were never systematically audited. The `verified-against-300dpi` label gave a false sense of correctness.

## §constraint — V5 Rule

> **Verification status applies per numeric value, not per file. Every table, every number, every formula must carry its own status with an exact 300DPI line reference.**

**Required format for every numeric value in a spec:**
```markdown
| Javelin | **1 UD** | <!-- ✅ 300DPI Z.1214 --> |
```

**Forbidden:**
```markdown
> **Verifikationsstatus:** ✅ verified-against-300dpi
```
(A per-file label is worthless when individual values are wrong.)

**Enforcement:**
- CI check: Any spec file in `specs/` that contains a numeric value without a `<!-- ✅ 300DPI Z.XXXX -->` or equivalent inline annotation triggers a warning.
- A spec file may display a summary verification status, but ONLY if every numeric value within it has been individually verified.
- Task Cards MUST include the inline verification annotation when quoting a numeric value from a spec.

**@cross-ref:** V5 AGENTS.md §Task File Quality Rules requires every Constant to carry a `@rule`-source. This is the spec-level equivalent. Every value in a spec is traceable to its 300DPI source line.

## §detection — How To Catch It

1. **Verification audit script:** Extracts all numeric patterns from spec files (UD distances, modifiers, dice values, counts) and checks that each has an adjacent 300DPI line reference. Outputs a report of unverified values.
2. **Code-review rule:** Reviewer MUST NOT approve a spec change that adds or modifies a numeric value without a 300DPI line reference annotation.
3. **Golden Scenario tests:** For each numeric value in a spec, at least one scenario test must exercise the exact value. This catches cases where the spec says `2 UD` but the engine uses `4 UD` (as happened with `shooting.md`).
