@gate: G3a
@subtask: G3a-REWORK-CLEANUP-AUDIT
@version: 1
@generated: 2026-08-05
@profile: STATE_MACHINE
@parent-subtask: G3a (Post-Build [5] CLEANUP)
@reviewers: @code-reviewer, @rules-reviewer
@type: DOCUMENTATION-ONLY — keine Code-Änderungen

> **Auftrag:** FACT_AUDIT_G3a.md v2 gegen Cleanup-Review-Findings korrigieren.
> Drei dokumentarische Findings (F1–F3). KEINE Code-Dateien betroffen.
> @source: FACT_MISMATCH_LOG.md (G3a-bezogene Review-Einträge); fact directory IST-Counts; FACT_AUDIT_G3a.md v2

---

## 1. FINDINGS (F1–F3)

### F1 — §5.5 FACT_MISMATCH_LOG-Claim korrigieren (Z.253–260)

**IST (falsch):**
```
| FACT_MISMATCH_LOG.md | Keine G3a-spezifischen Einträge. Alle dokumentierten Mismatches betreffen G0/G1/G2. |
| G3a-Code (@rules-reviewer) | Keine TIER-1-Mismatches. Keine @rules-reviewer-Findings für G3a-Subtasks. |

**Ergebnis: 0 neue G3a-spezifische Fact-Mismatches im Build. ✅**
```

**SOLL (korrigiert):**
Die Tabelle umbenennen in "FACT_MISMATCH_LOG — G3a-Review-Einträge", die 5 G3a-Sektionen im FACT_MISMATCH_LOG mit Kurzsummary auflisten und den Claim auf die tatsächliche Lage korrigieren:

Es gibt 26 dokumentierte G3a-bezogene Review-Einträge im FACT_MISMATCH_LOG (5 Sektions-Header: G3a-PLAN_REVIEW, G3a-A, G3a-C, G3a-C-REWORK, G3a-E), mit 0 offenen/ungeklärten Tier-1-Fact-Mismatches. Alle Findings sind SIZE-WARNINGS, MINOR, INFO, RESOLVED oder ALLOWLIST-Extras — kein offener Blocker.

**Geforderte Sektion** (ersetzt §5.5 vollständig):

```markdown
### 5.5 FACT_MISMATCH_LOG — G3a-Review-Einträge (26 dokumentiert, 0 offene Mismatches)

| Sektion | Typ | G3a-Einträge | Offene Mismatches? |
|---------|-----|:---:|:---:|
| G3a-PLAN_REVIEW | @code-reviewer | F01 (rng.ts Größe), F02 (DATA_BRIEF-Deckung), F02b (game-state.ts Größe), F03 (Phantom-Referenz), N01 (Abhängigkeits-Doku), CONSTRAINT-11 (Setup-Reducer) | 0 — alle INFO/MINOR |
| G3a-A | @code-reviewer | ALLOWLIST-VIOLATION (FACT_MISMATCH_LOG.md/GENERATED_SPECS.md extra), 80%-WARNUNG types.ts, 80%-WARNUNG setup-types.test.ts | 0 — 1 ALLOWLIST (kein Fact-Mismatch), 2 SIZE-WARNINGS |
| G3a-C | @code-reviewer | 80%-WARNUNG setup.ts, 80%-WARNUNG setup-constants.test.ts, MINOR T7-Testabdeckung (Regionenauswahl) | 0 — SIZE-WARNINGS / MINOR |
| G3a-C-REWORK | @rules-reviewer | RESOLVED F1 (Mountain hills-Key), RESOLVED F2 (Steppes hills-Key), REGRESSION-CHECK bestanden | 0 — beide RESOLVED ✅ |
| G3a-E | @code-reviewer | 80%-WARNUNG setup-reducer.test.ts, 80%-WARNUNG capabilities.ts, ALLOWLIST-EXTRA (domain-context.md), MINOR (never-Exhaustiveness), INFO (8 statt 7 Tests) | 0 — SIZE-WARNINGS / MINOR / INFO |

**Ergebnis: 26 dokumentierte G3a-bezogene Review-Einträge im FACT_MISMATCH_LOG. 0 offene/ungeklärte Tier-1-Fact-Mismatches. Alle Findings sind dokumentarisch, SIZE-WARNINGS oder MINOR — kein offener Blocker. ✅**

@source: FACT_MISMATCH_LOG.md Z.616–679 (G3a-Sektionen)
```

---

### F2 — v1/v2 Fact-Counts konsistent korrigieren

**Betroffene Stellen und Korrekturen:**

#### 2.1 §2.1 G3a-A Prognose (Z.32–33): "14" → "15"

**IST:** `**PRE-BUILD-Prognose (v1 §2.1):** 14 factIds: F48, F49, F50, F52, F53, F54, F55, F110, F111, F112, F126, F127, F128, F135, F25`

**SOLL:** `**PRE-BUILD-Prognose (v1 §2.1):** 15 factIds: F48, F49, F50, F52, F53, F54, F55, F110, F111, F112, F126, F127, F128, F135, F25`

Grund: Die Aufzählung listet 15 factIds, nicht 14. Davon sind 14 @rule-annotiert (F53 hat keine @rule-Annotation im IST-Code, Z.53).

#### 2.2 §2.1 G3a-A Ergebnis (Z.59–60): Neuberechnung

**IST:**
```
**G3a-A-Ergebnis: 21 factIds im IST-Code. 5 mehr als v1-Prognose: F51, F56, F150, F151, F152.**
Diese 5 waren im Code @rule-annotiert aber in v1 nicht gelistet — der PRE-BUILD-Audit hat nur die Pflicht-Facts aus GATE_PLAN_G3a.md erfasst, nicht die optionalen/@rule-Referenzen die der Worker zusätzlich annotierte. Alle 21 factIds existieren in facts/ ✅.
```

**SOLL:**
```
**G3a-A-Ergebnis: 20 @rule-annotierte factIds im IST-Code (21 Tabelleneinträge inkl. F53 ohne @rule). 6 mehr @rule-annotiert als v1-Prognose: F51, F56, F150, F151, F152, F66.**
V1 listete 15 factIds, davon 14 @rule-annotiert im IST-Code (F53 hat keine @rule-Annotation). Der Worker annotierte 6 zusätzliche factIds, die in v1 nicht gelistet waren. F66 (terrain-and-setup.selection-rules) war in v1 bei G3a-C prognostiziert, erscheint aber auch in types.ts mit @rule. Alle factIds existieren in facts/ ✅.
```

#### 2.3 §6 Coverage-Matrix G3a-A (Z.268): "14" → "15", "21" → "20", Diff erläutern

**IST:**
```
| **G3a-A** (Domain-Types) | 14 | 21 | +7 (F51,F56,F150,F151,F152, F53 @rule fehlt, F66) | — | ✅ Alle existieren |
```

**SOLL:**
```
| **G3a-A** (Domain-Types) | 15 | 20 @rule-annotiert (21 Tabelleneinträge) | +6 @rule vs. v1 (F51,F56,F150,F151,F152,F66); F53 gelistet aber ohne @rule | — | ✅ Alle existieren |
```

#### 2.4 §3.1 Zusammenfassung (Z.176): Counts angleichen

**IST:**
```
**G3a-spezifisch: 33 unique factIds (26 aus v1 + 7 neu identifiziert: F51, F56, F150, F151, F152, standard-200 points-per-army, standard-200 corps-per-army). Alle 33 existieren in facts/ als source-locked JSON-Dateien ✅.**
```

**SOLL:**
```
**G3a-spezifisch: 33 unique factIds (v1: 26 prognostiziert in GATE_PLAN_G3a.md über alle Subtasks; v2: 7 zusätzlich im IST-Code identifiziert: F51, F56, F150, F151, F152, standard-200 points-per-army, standard-200 corps-per-army). Alle 33 existieren in facts/ als source-locked JSON-Dateien ✅.**
```

Grund: "26 aus v1 + 7 neu" ist rechnerisch korrekt (26+7=33), aber die Formulierung "26 aus v1" kollidiert mit dem separaten Claim "v1 listete 26 unique factIds" in §1 (Z.20) — das sind zwei verschiedene 26er-Zahlen. Die Neuformulierung unterscheidet klar: v1 prognostizierte 26 über alle Subtasks; IST-Code hat 33.

#### 2.5 §1 Methodik v1 (Z.20): Präzisieren

**IST:** `**v1 (PRE-BUILD):** 26 unique @rule factIds aus den fuenf G3a-Subtask-Spezifikationen`

**SOLL:** `**v1 (PRE-BUILD):** 26 unique @rule factIds aus den fuenf G3a-Subtask-Spezifikationen (GATE_PLAN_G3a.md) — NUR die Pflicht-Facts, nicht die vom Worker zusätzlich annotierten @rule-Referenzen`

---

### F3 — Methodik-/Directory-Counts (§9 Quellen-Verzeichnis) auf IST aktualisieren

**Betroffene Zeilen und Korrekturen:**

| Zeile | IST-Wert | Korrigierter Wert | Grund |
|:---:|:---:|:---:|-------|
| 338 | `Terrain-&-Setup Facts (73)` | `Terrain-&-Setup Facts (77)` | `Get-ChildItem facts/terrain-and-setup/*.json` = 77 |
| 349 | `Testing-Strategie Facts (25)` | `Testing-Strategie Facts (26)` | `Get-ChildItem facts/testing-strategie/*.json` = 26 |

Alle anderen 13 Directory-Counts in §9 sind auf IST korrekt und bleiben unverändert.

---

## 2. BETROFFENE DATEIEN

| Datei | Typ | Änderung |
|-------|-----|----------|
| `FACT_AUDIT_G3a.md` | Build-Artefakt (Dokumentation) | F1: §5.5 ersetzen. F2: §1 Z.20, §2.1 Z.32+59, §3.1 Z.176, §6 Z.268 korrigieren. F3: §9 Z.338+349 korrigieren. |

**KEINE Code-Dateien betroffen.** Dies ist ein reines Dokumentations-REWORK im [5] CLEANUP.

---

## 3. ERWARTETE ÄNDERUNGEN

1. **§5.5** (Z.253–260): Vollständig ersetzen durch neue Sektion "FACT_MISMATCH_LOG — G3a-Review-Einträge (26 dokumentiert, 0 offene Mismatches)" mit Tabelle der 5 Sektionen und Ergebnis-Zeile.

2. **§1 Z.20** (v1-Methodik): "26 unique @rule factIds" präzisieren mit "(GATE_PLAN_G3a.md) — NUR die Pflicht-Facts".

3. **§2.1 Z.32** (v1-Prognose): "14 factIds" → "15 factIds".

4. **§2.1 Z.59–60** (G3a-A-Ergebnis): Komplett überarbeiten — "20 @rule-annotierte factIds im IST-Code", "6 mehr als v1", Auflistung F51, F56, F150, F151, F152, F66.

5. **§3.1 Z.176** (Zusammenfassung): Formulierung präzisieren — "v1: 26 prognostiziert" vs. "v2: 7 zusätzlich", um Verwechslung mit G3a-A-v1-"14/15" zu vermeiden.

6. **§6 Z.268** (Coverage-Matrix G3a-A): "14" → "15", "21" → "20 @rule-annotiert (21 Tabelleneinträge)", Diff-Erklärung aktualisieren.

7. **§9 Z.338** (Terrain-&-Setup): "(73)" → "(77)".

8. **§9 Z.349** (Testing-Strategie): "(25)" → "(26)".

---

## 4. ALLOWLIST

```
FACT_AUDIT_G3a.md   ← EINZIGE Datei, die geändert werden darf
```

**AUSDRÜCKLICH NICHT ERLAUBT:**
- `src/` (beliebige Pfade) — KEINE Code-Änderungen
- `facts/` (beliebige Pfade) — KEINE Fact-Änderungen
- `FACT_MISMATCH_LOG.md` — wird nicht angetastet
- `temp/` (andere Task Cards) — unverändert lassen
- `GATE_PLAN_G3a.md`, `SPEC_BRIEF_G3.md`, `GOLDEN_ACTIONS_G3a.md` — unverändert
- `data/` (beliebige Pfade)

---

## 5. ERWARTETE EXPORTE/SCHLÜSSEL (keine — reine Dokumentation)

Keine Code-Exports betroffen. Die Datei `FACT_AUDIT_G3a.md` hat keinen Code-Export.

---

## 6. ERLAUBTE NEBENPRODUKTE

- Diese Task Card selbst (`temp/subtask-G3a-REWORK-CLEANUP-fact-audit-doc.md`)
- Kein Test-File nötig (Dokumentations-REWORK, keine Logik)
- Kein neues Fact-File
- Kein neues Schema

---

## 7. CHECKS (vom Worker auszuführen)

1. **Existenz-Check:** `FACT_AUDIT_G3a.md` existiert nach Änderung unverändert (nicht gelöscht, nicht umbenannt)
2. **Nicht-leer-Check:** Datei hat >300 Zeilen (IST 378 Z, nach REWORK ~390 Z)
3. **Header-Check:** `@gate: G3a`, `@version: 3` (von 2 auf 3 inkrementiert), `@generated: 2026-08-05`, `@profile: STATE_MACHINE` vorhanden
4. **F1-Verifikation:** `Select-String` auf "26 dokumentierte G3a-bezogene Review-Einträge" findet Treffer in §5.5
5. **F2-Verifikation:** `Select-String` auf "15 factIds" in §2.1 Z.32 (nicht mehr "14")
6. **F2-Verifikation:** `Select-String` auf "20 @rule-annotierte factIds" in §2.1 Z.59
7. **F3-Verifikation:** `Select-String` auf "(77)" in §9 Terrain-&-Setup-Zeile
8. **F3-Verifikation:** `Select-String` auf "(26)" in §9 Testing-Strategie-Zeile
9. **git diff:** NUR `FACT_AUDIT_G3a.md` modified. Keine anderen Dateien.
10. **npm run typecheck:** weiterhin clean (Dokumentations-Änderung, kein Code betroffen)
11. **npm test:** weiterhin 343/343 gruen (kein Code geändert)
12. **@version-Selbstkonsistenz:** §5.5-Tabelle referenziert korrekt "FACT_MISMATCH_LOG.md Z.616–679" (G3a-Sektionen)
13. **FACT_MISMATCH_LOG.md NICHT modifiziert:** `git status` zeigt FACT_MISMATCH_LOG.md als unmodified

---

## 8. REVIEWER-LISTE

| Reviewer | Grund |
|----------|-------|
| **@code-reviewer** | IMMER (AGENTS.md Decision-Tree). Prüft: Dateigröße, Allowlist, git diff, typecheck, Tests unverändert gruen, Header-Korrektheit |
| **@rules-reviewer** | @rule factIds werden referenziert (33 factIds in §3.1, 13 Infrastruktur-FactIds in §3.2). Prüft: Alle genannten factIds existieren in facts/, keine falschen factId-Referenzen durch die REWORK-Änderungen eingeführt. |

---

## 9. @VERSION-UPDATE

`@version: 2` → `@version: 3` im Datei-Header (Z.4). `@generated: 2026-08-05` bleibt (gleicher Tag). `@previous-version`-Zeile (Z.9) aktualisieren auf Verweis auf v2.

---

## 10. DOMAIN-CONTEXT

Keine fachlichen Gameplay-Änderungen. Reines Dokumentations-Cleanup im [5] CLEANUP-Schritt nach abgeschlossenem G3a-A…E-Implementierungsdurchlauf. Betrifft ausschließlich Build-Artefakte, nicht den Spielcode.
