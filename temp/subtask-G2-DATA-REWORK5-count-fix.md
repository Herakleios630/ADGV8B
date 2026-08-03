# G2-DATA-REWORK5 — GENERATED_SPECS.md rosterOptions-Zähler korrigieren

@gate: G2
@subtask: G2-DATA-REWORK5
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT

> **REWORK-Task:** Rein dokumentarisch. Ausschließlich GENERATED_SPECS.md.
> **Vorgänger:** G2-DATA-REWORK4 (doc-finalize) — dessen Roster-JSON-Erweiterungen (12→14 Assyrian, 5→7 Indus)
> sind in den Roster-Dateien und DATA_RULES_G2.md/DATA_TRACE_G2.md korrekt, aber GENERATED_SPECS.md
> dokumentiert noch die alten Zähler. Dieser Subtask synchronisiert nur die Zähler in GENERATED_SPECS.md.

---

## 1. SPEC_BRIEF — Was ist zu tun?

**Einziges Feature: Zwei Zähler in GENERATED_SPECS.md aktualisieren**

Die Roster-JSONs wurden in G2-DATA-REWORK4 um je 2 `profile-choice`-Einträge erweitert:
- `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json`: `rosterOptions[]` hat **14** Einträge (vorher 12)
- `data/prebuilt-armies/34-indus-valley.200pt.json`: `rosterOptions[]` hat **7** Einträge (vorher 5)

`GENERATED_SPECS.md` dokumentiert in zwei Paragraphen noch die alten Zähler (12 bzw. 5). Diese sind mit
den tatsächlichen Roster-Daten inkonstistent (TIER 2 — dokumentarisch).

**Korrekturen (NUR GENERATED_SPECS.md):**
- **§Assyrian-Option-Trace, Zeile 257:** `(12 Einträge)` → `(14 Einträge)`
- **§Indus-Valley-Option-Trace, Zeile 272:** `(5 Einträge)` → `(7 Einträge)`

---

## 2. ERWARTETE DATEIEN

| # | Datei | Status |
|:--:|-------|:---:|
| 1 | `GENERATED_SPECS.md` | MODIFIED (2 Stellen: Zeile 257, Zeile 272) |

Keine weiteren Dateien.

---

## 3. ERWARTETE EXPORTE/SCHLÜSSEL

Keine Code-Exporte (rein dokumentarische Änderung).
- `GENERATED_SPECS.md` Zeile 257: `(14 Einträge)`
- `GENERATED_SPECS.md` Zeile 272: `(7 Einträge)`

---

## 4. ERLAUBTE NEBENPRODUKTE

Keine. Keine neuen Dateien, keine neuen Tests, keine neuen Fact-Einträge.

---

## 5. ERWARTETE AENDERUNGEN (konkret)

### Änderung 1 — §Assyrian-Option-Trace, Zeile 257

**ALT:**
```
- **Erstellt:** `rosterOptions[]` im Assyrian-Roster (12 Einträge)
```
**NEU:**
```
- **Erstellt:** `rosterOptions[]` im Assyrian-Roster (14 Einträge)
```

### Änderung 2 — §Indus-Valley-Option-Trace, Zeile 272

**ALT:**
```
- **Erstellt:** `rosterOptions[]` im Indus-Valley-Roster (5 Einträge)
```
**NEU:**
```
- **Erstellt:** `rosterOptions[]` im Indus-Valley-Roster (7 Einträge)
```

---

## 6. ALLOWLIST (exakte Pfade, die der Worker ändern darf)

- `GENERATED_SPECS.md`

**NICHT anfassen:**
- `src/` (kein Code)
- `data/` (Roster-JSONs sind bereits korrekt — 14 bzw. 7 Einträge)
- `DATA_RULES_G2.md` (wurde bereits in REWORK4 aktualisiert)
- `DATA_TRACE_G2.md` (wurde bereits in REWORK4 aktualisiert)
- `FACT_MISMATCH_LOG.md` (der REWORK4-Eintrag dort dokumentiert die Korrektur bereits vollständig)
- `FACT_AUDIT_G2.md`
- `schemas/`, `contracts/`, `facts/`, `specs/`
- Alle anderen Markdown-Dateien
- `temp/`

---

## 7. QUELLEN (die der Worker LESEN muss)

| Quelle | Pfad | Warum |
|--------|------|-------|
| GENERATED_SPECS | `GENERATED_SPECS.md` | Datei, die geändert wird |
| Roster Assyrian | `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` | @source für tatsächliche rosterOptions[]-Länge (14) |
| Roster Indus | `data/prebuilt-armies/34-indus-valley.200pt.json` | @source für tatsächliche rosterOptions[]-Länge (7) |

---

## 8. CHECKS (nach Durchführung)

1. `GENERATED_SPECS.md` Zeile 257: `14 Einträge` (nicht 12)
2. `GENERATED_SPECS.md` Zeile 272: `7 Einträge` (nicht 5)
3. `GENERATED_SPECS.md` enthält kein "12 Einträge" und kein "5 Einträge" mehr in den beiden Option-Trace-Paragraphen
4. Keine anderen Zeilen in GENERATED_SPECS.md verändert (`git diff` sollte genau 2 geänderte Zeilen zeigen)
5. `npm run typecheck` clean (keine TypeScript-Änderung, rein dokumentarisch)

---

## 9. REVIEWER

| Reviewer | Grund |
|----------|-------|
| **@code-reviewer** | IMMER (I2, I3, I6) — typecheck, Dateigröße, ALLOWLIST |

**Kein @rules-reviewer:** Keine @rule-factId-Änderungen — die Roster-JSONs (Stufe 2) werden nur als
Referenz gelesen, nicht geändert. Die Zähler-Validierung (14/7 vs. 12/5) wurde bereits vom
@rules-reviewer in G2-DATA-REWORK4 durchgeführt und im FACT_MISMATCH_LOG dokumentiert.

**Kein @game-designer:** Keine UI-Änderung.
**Kein @visual-artist:** Keine DOM/CSS-Änderung.

---

## 10. 24GB-VRAM-CHECK

- Features: 1 ✅ (≤2)
- Geschätzter Output: ~4 Zeilen (2 Änderungen) ✅ (≤200)
- Kontext: ~3K Token (GENERATED_SPECS.md + 2 Roster-JSONs) ✅ (≤32K)
- Reviewer-Domänen: 1 (nur @code-reviewer) ✅
- **Ergebnis: Weit innerhalb 24GB-Limit. Kein Split nötig.**
