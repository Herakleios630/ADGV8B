@gate: G3a
@subtask: G3a-REWORK-V5-FACT-AUDIT-PRECISION
@version: 1
@generated: 2026-08-05
@profile: STATE_MACHINE
@parent-subtask: G3a (Post-Build [5] CLEANUP)
@reviewers: @code-reviewer, @rules-reviewer
@type: DOCUMENTATION-ONLY — keine Code-Änderungen
@previous-rework: G3a-REWORK-CLEANUP-AUDIT (v3→v4)

> **Auftrag:** FACT_AUDIT_G3a.md v4 gegen historische FACT_MISMATCH_LOG-Sektion
> `[G3a-REWORK-CLEANUP-AUDIT]` (Z.683–763) abgleichen. Präzisionsmängel in §5.5
> und §10 beheben: exakte Unterscheidung zwischen (a) 20 Einträgen in den fünf
> fachlichen G3a-Review-Sektionen und (b) der zusätzlichen historischen
> G3a-REWORK-CLEANUP-AUDIT-Sektion mit zwei Prozess-Allowlist-Findings.
> @source: FACT_MISMATCH_LOG.md Z.616–763 (6 G3a-Sektionen); FACT_AUDIT_G3a.md v4

---

## 1. PROBLEMSTELLUNG

### 1.1 §5.5 — Drei Präzisionsmängel

**Mangel 1: Falscher Header-Count**
- IST (Z.253): `#### 5.5 FACT_MISMATCH_LOG — G3a-Review-Einträge (26 dokumentiert, 0 offene Mismatches)`
- Die Tabelle listet faktisch **20** Einzeleinträge in 5 fachlichen Sektionen (6+3+3+3+5)
- "26" ist ein Überbleibsel aus der vorherigen REWORK-Task-Card, die den Count falsch vorausberechnete

**Mangel 2: Fehlende 6. Sektion**
- Seit FACT_AUDIT_G3a.md v4 (nach G3a-REWORK-CLEANUP-AUDIT-Review) existiert im
  FACT_MISMATCH_LOG die Sektion `[G3a-REWORK-CLEANUP-AUDIT]` (Z.683–763) mit 2 Findings:
  - 🔴 F1: ALLOWLIST-VIOLATION — GOLDEN_ACTIONS_G3a.md unerlaubt modifiziert
  - 🟡 F2: SELBSTCHECK-WIDERSPRUCH — §10 Z.377 vs. §5.5
- Diese sechste Sektion fehlt vollständig in der §5.5-Tabelle
- Sie ist KEIN fachlicher G3a-Subtask-Review, sondern ein **historischer Prozess-Audit-Eintrag**
  (Cleanup-Rework-Violation-Dokumentation)

**Mangel 3: Vages Verdict**
- IST (Z.263): `kein offener Blocker. ✅`
- SOLL: Präzise Unterscheidung zwischen:
  - 0 offene TIER-1-Fact-Mismatches in den 5 fachlichen Sektionen
  - 2 historische Prozess-Allowlist-Findings (dokumentiert, kein Fact-Mismatch)

### 1.2 §10 — Faktisch falscher Selbstcheck

- IST (Z.377):
  ```
  | ☐ FACT_MISMATCH_LOG auf G3a-Relevanz geprüft? | ✅ (0 G3a-Einträge) |
  ```
- Das ist faktisch falsch: §5.5 dokumentiert 20 Einträge in 5 fachlichen Sektionen
  PLUS 2 Einträge in der historischen Sektion
- Gemeint war erkennbar `(0 offene TIER-1-Mismatches)`, aber die Formulierung
  "0 G3a-Einträge" widerspricht dem eigenen §5.5-Inhalt direkt

---

## 2. ZIELZUSTAND

### 2.1 §5.5 — Exakte Trennung (a) fachlich vs. (b) historisch

**Neuer Header:**
```
### 5.5 FACT_MISMATCH_LOG — G3a-Review-Einträge
(20 Einträge in 5 fachlichen Sektionen; 0 offene TIER-1-Fact-Mismatches;
 + 2 historische Prozess-Allowlist-Findings in G3a-REWORK-CLEANUP-AUDIT)
```

**Neue Tabelle (6 Sektionen, klar getrennt):**

Die bestehenden 5 fachlichen Sektionen bleiben unverändert. Eine **sechste Zeile**
wird angehängt, die die G3a-REWORK-CLEANUP-AUDIT-Sektion dokumentiert:

| Sektion | Typ | G3a-Einträge | Offene Mismatches? |
|---------|-----|:---:|:---:|
| G3a-PLAN_REVIEW | @code-reviewer | F01 (rng.ts Grösse), F02 (DATA_BRIEF-Deckung), F02b (game-state.ts Grösse), F03 (Phantom-Referenz), N01 (Abhängigkeits-Doku), CONSTRAINT-11 (Setup-Reducer) | 0 — alle INFO/MINOR |
| G3a-A | @code-reviewer | ALLOWLIST-VIOLATION (FACT_MISMATCH_LOG.md/GENERATED_SPECS.md extra), 80%-WARNUNG types.ts, 80%-WARNUNG setup-types.test.ts | 0 — 1 ALLOWLIST (kein Fact-Mismatch), 2 SIZE-WARNINGS |
| G3a-C | @code-reviewer | 80%-WARNUNG setup.ts, 80%-WARNUNG setup-constants.test.ts, MINOR T7-Testabdeckung (Regionenauswahl) | 0 — SIZE-WARNINGS / MINOR |
| G3a-C-REWORK | @rules-reviewer | RESOLVED F1 (Mountain hills-Key), RESOLVED F2 (Steppes hills-Key), REGRESSION-CHECK bestanden | 0 — beide RESOLVED ✅ |
| G3a-E | @code-reviewer | 80%-WARNUNG setup-reducer.test.ts, 80%-WARNUNG capabilities.ts, ALLOWLIST-EXTRA (domain-context.md), MINOR (never-Exhaustiveness), INFO (8 statt 7 Tests) | 0 — SIZE-WARNINGS / MINOR / INFO |
| **G3a-REWORK-CLEANUP-AUDIT** | @code-reviewer | 🔴 F1 ALLOWLIST-VIOLATION (GOLDEN_ACTIONS_G3a.md unerlaubt modifiziert), 🟡 F2 SELBSTCHECK-WIDERSPRUCH (§10 vs. §5.5) | **N/A — historische Prozess-Allowlist-Findings, keine TIER-1-Fact-Mismatches** |

**Neue Ergebniszeile (ersetzt Z.263):**
```
**Ergebnis: 20 Einträge in den fünf fachlichen G3a-Review-Sektionen (G3a-PLAN_REVIEW,
G3a-A, G3a-C, G3a-C-REWORK, G3a-E). 0 offene TIER-1-Fact-Mismatches — sämtliche
Findings sind SIZE-WARNINGS, MINOR, INFO, RESOLVED oder ALLOWLIST-Extras.
Zusätzlich dokumentiert die historische G3a-REWORK-CLEANUP-AUDIT-Sektion (seit v4)
2 Prozess-Allowlist-Findings (F1: GOLDEN_ACTIONS_G3a.md unerlaubt modifiziert;
F2: Selbstcheck §10 vs. §5.5-Widerspruch). Keine TIER-1-Fact-Mismatches. ✅**
```

**@source-Zeile (Z.265) erweitern:**
```
@source: FACT_MISMATCH_LOG.md Z.616–679 (5 fachliche G3a-Sektionen), Z.683–763 (G3a-REWORK-CLEANUP-AUDIT)
```

### 2.2 §10 — Selbstcheck präzisieren

**IST (Z.377):**
```
| ☐ FACT_MISMATCH_LOG auf G3a-Relevanz geprüft? | ✅ (0 G3a-Einträge) |
```

**SOLL:**
```
| ☐ FACT_MISMATCH_LOG auf G3a-Relevanz geprüft? | ✅ (20 Review-Einträge in 5 fachlichen Sektionen; 0 offene TIER-1-Fact-Mismatches; 2 historische Prozess-Allowlist-Findings in G3a-REWORK-CLEANUP-AUDIT dokumentiert) |
```

### 2.3 @version — auf v5

**IST (Z.4):** `@version: 4`
**SOLL:** `@version: 5`

**IST (Z.5):** `@generated: 2026-08-05`
**SOLL:** `@generated: 2026-08-05` (gleicher Tag, gleicher CLEANUP-Durchlauf)

**IST (Z.9):** `@previous-version: v3 (2026-08-05, REWORK-CLEANUP-AUDIT); v2 (2026-08-05, Pipeline [5] CLEANUP)`
**SOLL:** `@previous-version: v4 (2026-08-05, nach G3a-REWORK-CLEANUP-AUDIT-Review); v3 (2026-08-05, REWORK-CLEANUP-AUDIT); v2 (2026-08-05, Pipeline [5] CLEANUP)`

---

## 3. BETROFFENE DATEIEN

| Datei | Typ | Änderungen |
|-------|-----|------------|
| `FACT_AUDIT_G3a.md` | Build-Artefakt (Dokumentation) | §5.5: 6. Sektionszeile ergänzen, Header-Count korrigieren (26→20), Ergebniszeile präzisieren, @source erweitern. §10: Selbstcheck-Zeile präzisieren ((0 G3a-Einträge)→präzise Aufschlüsselung). @version: 4→5. @previous-version erweitern. |

**KEINE Code-Dateien betroffen.** KEINE Änderungen an FACT_MISMATCH_LOG.md. KEINE Änderungen an anderen Build-Artefakten (GATE_PLAN_G3a.md, SPEC_BRIEF_G3.md, GOLDEN_ACTIONS_G3a.md, etc.).

---

## 4. ERWARTETE ÄNDERUNGEN (konkret)

1. **§5.5 Header (Z.253):** `(26 dokumentiert, 0 offene Mismatches)` → `(20 Einträge in 5 fachlichen Sektionen; 0 offene TIER-1-Fact-Mismatches; + 2 historische Prozess-Allowlist-Findings in G3a-REWORK-CLEANUP-AUDIT)`

2. **§5.5 Tabelle (Z.255–261):** Sechste Zeile `G3a-REWORK-CLEANUP-AUDIT` einfügen VOR der Ergebniszeile — mit `N/A` in der "Offene Mismatches?"-Spalte und klarem Hinweis "historische Prozess-Allowlist-Findings, keine TIER-1-Fact-Mismatches"

3. **§5.5 Ergebniszeile (Z.263):** Vollständig ersetzen — präzise Trennung: 20 fachliche Einträge (0 TIER-1) + 2 historische Prozess-Findings. Explizit "0 offene TIER-1-Fact-Mismatches" statt vage "kein offener Blocker"

4. **§5.5 @source (Z.265):** `FACT_MISMATCH_LOG.md Z.616–679 (G3a-Sektionen)` → `FACT_MISMATCH_LOG.md Z.616–679 (5 fachliche G3a-Sektionen), Z.683–763 (G3a-REWORK-CLEANUP-AUDIT)`

5. **§10 Selbstcheck (Z.377):** `✅ (0 G3a-Einträge)` → `✅ (20 Review-Einträge in 5 fachlichen Sektionen; 0 offene TIER-1-Fact-Mismatches; 2 historische Prozess-Allowlist-Findings in G3a-REWORK-CLEANUP-AUDIT dokumentiert)`

6. **Header @version (Z.4):** `4` → `5`

7. **Header @previous-version (Z.9):** `v3 … ; v2 …` → `v4 (2026-08-05, nach G3a-REWORK-CLEANUP-AUDIT-Review); v3 … ; v2 …`

---

## 5. ALLOWLIST

```
FACT_AUDIT_G3a.md   ← EINZIGE Datei, die geändert werden darf
```

**AUSDRÜCKLICH NICHT ERLAUBT:**
- `src/` (beliebige Pfade) — KEINE Code-Änderungen
- `facts/` (beliebige Pfade) — KEINE Fact-Änderungen
- `FACT_MISMATCH_LOG.md` — wird NICHT angetastet (historische Sektion bleibt unverändert)
- `temp/` (andere Task Cards) — unverändert lassen
- `GATE_PLAN_G3a.md`, `SPEC_BRIEF_G3.md`, `GOLDEN_ACTIONS_G3a.md`, `DATA_BRIEF_G3a.md`, `SPEC_TRACE_G3a.md` — unverändert
- `data/` (beliebige Pfade) — unverändert
- `GENERATED_SPECS.md` — unverändert

---

## 6. ERWARTETE EXPORTE/SCHLÜSSEL

Keine Code-Exports betroffen. `FACT_AUDIT_G3a.md` ist ein Build-Artefakt ohne Code-Export.

---

## 7. ERLAUBTE NEBENPRODUKTE

- Diese Task Card selbst (`temp/subtask-G3a-REWORK-V5-fact-audit-precision.md`)
- Kein Test-File (Dokumentations-REWORK, keine Logik)
- Kein neues Fact-File
- Kein neues Schema

---

## 8. ERWARTETE DATEIEN (nach Bearbeitung)

| Datei | Status | Erwartete Zeilen |
|-------|:---:|:---:|
| `FACT_AUDIT_G3a.md` | modified | ~395 Z. (IST 383 Z. + ~12 Z. für neue Sektionszeile + Ergebnis-Präzisierung + @source-Erweiterung) |

---

## 9. CHECKS (vom Worker auszuführen)

1. **Existenz-Check:** `FACT_AUDIT_G3a.md` existiert nach Änderung (nicht gelöscht, nicht umbenannt)
2. **Nicht-leer-Check:** Datei hat >380 Zeilen (IST 383 Z, SOLL ~395 Z)
3. **Header-Check:** `@gate: G3a`, `@version: 5`, `@generated: 2026-08-05`, `@profile: STATE_MACHINE` vorhanden
4. **F1-Verifikation §5.5 Header:** `Select-String` auf "20 Einträge in 5 fachlichen Sektionen" findet Treffer (nicht mehr "26 dokumentiert")
5. **F2-Verifikation §5.5 6. Sektion:** `Select-String` auf "G3a-REWORK-CLEANUP-AUDIT" findet Treffer in der Tabelle
6. **F3-Verifikation §5.5 Ergebnis:** `Select-String` auf "0 offene TIER-1-Fact-Mismatches" findet Treffer
7. **F4-Verifikation §5.5 Ergebnis:** `Select-String` auf "historische Prozess-Allowlist-Findings" findet Treffer
8. **F5-Verifikation §10 Selbstcheck:** `Select-String` "0 G3a-Einträge" hat KEINE Treffer mehr (entfernt)
9. **F6-Verifikation §10 Selbstcheck:** `Select-String` auf "20 Review-Einträge in 5 fachlichen Sektionen" findet Treffer
10. **F7-Verifikation @source:** `Select-String` auf "Z.683–763 (G3a-REWORK-CLEANUP-AUDIT)" findet Treffer in §5.5
11. **git diff:** NUR `FACT_AUDIT_G3a.md` modified. Keine anderen Dateien.
12. **FACT_MISMATCH_LOG.md explizit NICHT modifiziert:** `git status` zeigt FACT_MISMATCH_LOG.md als unmodified
13. **npm run typecheck:** clean (Dokumentations-Änderung, kein Code betroffen)
14. **npm test:** weiterhin gruen (kein Code geändert)
15. **@version-Konsistenz:** `@version: 5` im Header; `@previous-version` listet v4→v3→v2 chronologisch

---

## 10. REVIEWER-LISTE

| Reviewer | Grund |
|----------|-------|
| **@code-reviewer** | IMMER (AGENTS.md Decision-Tree). Prüft: Dateigröße ≤ Limit, Allowlist (NUR FACT_AUDIT_G3a.md), git diff clean, typecheck clean, Tests unverändert gruen, Header-Korrektheit, Select-String-Verifikation (9 Checks) |
| **@rules-reviewer** | @rule factIds werden referenziert (33 factIds in §3.1, 13 Infrastruktur-FactIds in §3.2, 17 Stichproben in §4). Prüft: Alle genannten factIds existieren unverändert in facts/, keine falschen factId-Referenzen durch die REWORK-Änderungen eingeführt, Quellen-Konsistenz der @source-Referenzen auf FACT_MISMATCH_LOG-Zeilen konsistent mit tatsächlichem Datei-Inhalt. |

---

## 11. DOMAIN-CONTEXT

Keine fachlichen Gameplay-Änderungen. Reines Dokumentations-Präzisions-REWORK im [5] CLEANUP-Schritt nach G3a-A…E + REWORK-CLEANUP-AUDIT-Durchlauf. Betrifft ausschließlich das Build-Artefakt `FACT_AUDIT_G3a.md`. Ziel: Audit-Präzision — exakte Unterscheidung zwischen fachlichen Review-Einträgen und historischen Prozess-Allowlist-Findings. Keine pauschalen Claims ("kein offener Blocker"), sondern granulare TIER-1-Fact-Status-Dokumentation.

Die historische Sektion `[G3a-REWORK-CLEANUP-AUDIT]` (FACT_MISMATCH_LOG Z.683–763) entsteht durch den normalen Reviewer-Prozess: Nach G3a-REWORK-CLEANUP-AUDIT (v3→v4 Task Card) wurde durch @code-reviewer eine ALLOWLIST-VIOLATION festgestellt (GOLDEN_ACTIONS_G3a.md wurde unerlaubt mitmodifiziert). Diese Reviewer-Findings sind KEINE Fact-Mismatches, sondern Prozess-Findings (Allowlist-Verstoß + Selbstcheck-Widerspruch). Sie müssen im Audit transparent dokumentiert, aber klar von TIER-1-Fact-Mismatches getrennt werden.
