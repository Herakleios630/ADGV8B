@gate: G3a
@subtask: G3a-REWORK-v4-COUNT-FIX
@version: 1
@generated: 2026-08-05
@profile: STATE_MACHINE
@parent-subtask: G3a (Post-Build [5] CLEANUP — dritter Rework)
@reviewers: @code-reviewer, @rules-reviewer
@type: DOCUMENTATION-ONLY — kein Code
@reason: Vorheriger Rework (G3a-REWORK-CLEANUP-AUDIT, v3) scheiterte an ALLOWLIST-VIOLATION + enthielt falschen §5.5-Count (26 statt 20). Dieser Rework korrigiert NUR FAC-01 (Blocker) ± FAC-02 (Minor).

> **Auftrag:** `FACT_AUDIT_G3a.md` §5.5-Count auf exakt 20 korrigieren (Tabelle + FACT_MISMATCH_LOG belegen 20, Claim behauptet 26).
> Keine Code-Dateien. Keine anderen Build-Artefakte.
> @source: FACT_MISMATCH_LOG.md Z.616–679 (5 G3a-Sektionen, 20 Einträge); FACT_AUDIT_G3a.md v3 §5.5 (Claim 26)

---

## 1. FINDINGS

### 🔴 FAC-01 (BLOCKER): §5.5 Count-Claim 26 ≠ Ist 20

**Befund:** FACT_AUDIT_G3a.md §5.5 (Z.253, Z.263) behauptet „26 dokumentierte G3a-bezogene Review-Einträge". Die Tabelle in §5.5 selbst sowie die 5 G3a-Sektions-Header in FACT_MISMATCH_LOG.md (Z.616–679) belegen jedoch exakt **20** Einträge:

| Sektion | Einträge |
|---------|:---:|
| G3a-PLAN_REVIEW | 6 (F01, F02, F02b, F03, N01, CONSTRAINT-11) |
| G3a-A | 3 (ALLOWLIST-VIOLATION, 80% types.ts, 80% setup-types.test.ts) |
| G3a-C | 3 (80% setup.ts, 80% setup-constants.test.ts, MINOR T7) |
| G3a-C-REWORK | 3 (RESOLVED F1, RESOLVED F2, REGRESSION-CHECK) |
| G3a-E | 5 (80% setup-reducer.test.ts, 80% capabilities.ts, ALLOWLIST-EXTRA, MINOR, INFO) |
| **Summe** | **20** |

→ @source: FACT_MISMATCH_LOG.md Z.616–679; FACT_AUDIT_G3a.md Z.253–265

**Korrektur:**
- Z.253: `### 5.5 FACT_MISMATCH_LOG — G3a-Review-Einträge (26 dokumentiert, 0 offene Mismatches)` → `(20 dokumentiert, 0 offene Mismatches)`
- Z.263: `**Ergebnis: 26 dokumentierte G3a-bezogene Review-Einträge im FACT_MISMATCH_LOG.**` → `**Ergebnis: 20 dokumentierte G3a-bezogene Review-Einträge im FACT_MISMATCH_LOG.**`

Die Tabelle selbst (Z.256–261) ist **korrekt** und bleibt UNVERÄNDERT. Nur die Headline-Claims werden auf 20 korrigiert.

---

### 🟡 FAC-02 (MINOR, optional): §10 Selbstcheck widerspricht §5.5

**Befund:** FACT_AUDIT_G3a.md §10 Z.377:
```
| ☐ FACT_MISMATCH_LOG auf G3a-Relevanz geprüft? | ✅ (0 G3a-Einträge) |
```
Gemeint war: „0 offene Tier-1-Mismatches". Tatsächlich dokumentiert §5.5 aber 20 G3a-Review-Einträge (alle dokumentarisch/SIZE-WARNINGS/MINOR, 0 Blocker). Dies ist ein dokumentarischer Konsistenz-Fehler, kein funktionaler.

→ @source: FACT_AUDIT_G3a.md Z.377 vs. Z.253–265

**Korrektur (wenn gewählt):** Z.377 → `✅ (20 Einträge, 0 offene Mismatches)`
Diese Korrektur ist **OPTIONAL**. Sie ist nicht-blockierend und kann vom Worker weggelassen werden, wenn sie die Allowlist-Risikogrenze überschreitet. Der Kernauftrag ist FAC-01.

---

## 2. BETROFFENE DATEIEN

| Datei | Typ | Änderung |
|-------|-----|----------|
| `FACT_AUDIT_G3a.md` | Build-Artefakt (Dokumentation) | FAC-01: §5.5 Z.253+263, Count 26→20. FAC-02 (optional): §10 Z.377. @version: 3→4. |

**KEINE weiteren Dateien.** Dies ist ein reines Zählfehler-Korrektur-REWORK.

---

## 3. ERWARTETE ÄNDERUNGEN (Verbindlich)

1. **§5.5 Z.253:** `26 dokumentiert` → `20 dokumentiert`
2. **§5.5 Z.263:** `26 dokumentierte G3a-bezogene Review-Einträge` → `20 dokumentierte G3a-bezogene Review-Einträge`
3. **@version (Z.4):** `3` → `4`; `@generated` auf `2026-08-05` belassen
4. **@previous-version (Z.9):** Verweis auf v3/REWORK-CLEANUP-AUDIT ergänzen
5. **FAC-02 (OPTIONAL):** §10 Z.377 `(0 G3a-Einträge)` → `(20 Einträge, 0 offene Mismatches)`

**AUSDRÜCKLICH NICHT:** Tabelle in §5.5 ändern (ist korrekt mit 20 Einträgen). Keine übrigen Sektionen (§1–§4, §6–§9) anfassen. Keine Code-Dateien.

---

## 4. ALLOWLIST

```
FACT_AUDIT_G3a.md   ← EINZIGE Datei
```

**VERBOTEN:**
- `src/` (alle Pfade)
- `facts/` (alle Pfade)
- `FACT_MISMATCH_LOG.md`
- `GOLDEN_ACTIONS_G3a.md`
- `GATE_PLAN_G3a.md`
- `SPEC_BRIEF_G3.md`
- `temp/` (andere Task Cards, inkl. `subtask-G3a-REWORK-CLEANUP-fact-audit-doc.md`)
- `data/` (alle Pfade)
- `package.json` / `tsconfig.json` / `vitest.config.ts` / `playwright.config.ts`
- `GENERATED_SPECS.md`

---

## 5. ERWARTETE EXPORTE/SCHLÜSSEL

Keine — reine Markdown-Dokumentation, keine Code-Exports.

---

## 6. ERLAUBTE NEBENPRODUKTE

- Diese Task Card selbst (`temp/subtask-G3a-REWORK-v4-fact-audit-count.md`) — Singleton, kein zweites File
- Kein Test-File (Dokumentations-REWORK)
- Kein neues Fact-/Schema-/Spec-File

---

## 7. CHECKS (vom Worker auszuführen)

1. **Existenz:** `FACT_AUDIT_G3a.md` existiert nach Änderung
2. **Nicht-leer:** Datei >350 Zeilen, §5.5 intakt
3. **FAC-01-Verifikation:** `Select-String -LiteralPath FACT_AUDIT_G3a.md -Pattern "20 dokumentierte"` findet 2 Treffer (Z.253 + Z.263), 0 Treffer für "26 dokumentierte"
4. **FAC-02-Verifikation (falls umgesetzt):** §10 Z.377 enthält `20 Einträge` oder mindestens nicht mehr `0 G3a-Einträge`
5. **@version:** Header zeigt `@version: 4`
6. **git diff --name-only:** AUSSCHLIESSLICH `FACT_AUDIT_G3a.md` — keine andere Datei modified/added/deleted
7. **npm run typecheck:** weiterhin clean (kein Code betroffen)
8. **npm test:** weiterhin alle gruen (kein Code betroffen)
9. **FACT_MISMATCH_LOG.md UNMODIFIED:** `git status` zeigt FACT_MISMATCH_LOG.md als unmodified
10. **GOLDEN_ACTIONS_G3a.md UNMODIFIED:** `git status` zeigt GOLDEN_ACTIONS_G3a.md als unmodified

---

## 8. REVIEWER-LISTE

| Reviewer | Grund |
|----------|-------|
| **@code-reviewer** | IMMER (AGENTS.md Decision-Tree). Prüft: Dateigröße, Allowlist, git diff, typecheck, Tests gruen, Header-Korrektheit |
| **@rules-reviewer** | Task Card referenziert @rule factIds (33 factIds in FACT_AUDIT_G3a.md §3.1 + 13 Infrastruktur-Erbe in §3.2). Prüft: Alle genannten factIds existieren in facts/, keine falschen factId-Referenzen durch die REWORK-Änderungen eingeführt, §5.5-Count stimmt mit benannten G3a-FACT_MISMATCH_LOG-Sektionen überein. |

---

## 9. DOMAIN-CONTEXT

Keine fachlichen Gameplay-Änderungen. Reines Dokumentations-Cleanup im [5] CLEANUP-Schritt. Korrigiert einen Zählfehler, der seit v2 im §5.5-Header besteht (Tabelle war immer korrekt, nur der Summensatz falsch).
