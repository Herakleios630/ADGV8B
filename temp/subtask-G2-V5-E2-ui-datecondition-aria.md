@gate: G2
@subtask: G2-V5-E2
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: G2-V5-B (neues UI-Layout — Dreistufen-Dropdowns), G2-V5-C (Integration — Change-Handler wired)
@reviewers: @code-reviewer

# Task Card: G2-V5-E2 — Unit Tests: UI + DateCondition + ARIA

> **UI-Tests, DateCondition-Tests und ARIA-Tests auf Dreistufen umstellen.**
> **[2.5]-Korrektur:** `army-selection.test.ts` (200 Z) wird NICHT erweitert — v3-Year-Tests ENTFERNT, durch Dreistufen-Tests ersetzt (gleiche Zeilenzahl). 100% grün.

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/__tests__/army-selection.test.ts` | AENDERN | 200 | 200 | ~195 |
| `src/ui/__tests__/army-selection-datecondition.test.ts` | AENDERN | 87 | 200 | ~80 |
| `src/ui/__tests__/army-selection-aria.test.ts` | AENDERN | 74 | 200 | ~45 |

## ERWARTETE EXPORTE/SCHLUESSEL

### `src/ui/__tests__/army-selection.test.ts` (AENDERN, 200→~195 Z)

**[2.5]-Korrektur: KEINE Zeilen-Erweiterung.** V3-Year-Tests ENTFERNT; Dreistufen-Tests integriert.

**ENTFERNEN:**
- Alle Tests mit `data-filter-period`-Attributen
- Alle Tests mit numerischen Year-Werten (`-745`, `parseInt`)
- Alle Tests mit „BC"-Toast-Referenzen
- V3-Zweistufen-Flow-Tests (Period→Roster ohne SubPeriod)

**NEU/ANGEPSST (Dreistufen):**
- **Period-Dropdown:** 7 Named-Period-Optionen (`'Ancient Period'`, `'Classical'`, ...) mit dynamischen Counts in Labels (z.B. `'Ancient Period (6)'`)
- **SubPeriod-Dropdown:** 5 Ancient-SubPeriods (`'Sumer & Babylon'`, ...) mit Counts; nur sichtbar/aktiv wenn Period gewählt
- **Roster-Dropdown:** Nur aktiv wenn SubPeriod gewählt; gefiltert nach Period+SubPeriod
- **`data-selected-period`** (String, nicht `data-filter-period` number)
- **`data-selected-subperiod`** (String, NEU)
- **`data-period-roster-count`**, **`data-subperiod-roster-count`** (dynamisch)
- **Dreistufen-Auswahl-Flow:** Period→SubPeriod→Roster nacheinander wählen, Assertions nach jedem Schritt
- **SubPeriod-Empty-State:** 'Ancient Egypt' gewählt → `army-empty-state` = „Keine fertigen Roster für diese Sub-Periode."; Confirm disabled
- **6 Leer-Zustands-Texte** (siehe ZUSTÄNDE-Tabelle)
- **Gleiche-Roster-Szenario:** P1+P2 wählen beide Assyrian → beide Detailkarten sichtbar
- **`btn-start-setup`** IMMER disabled

### `src/ui/__tests__/army-selection-datecondition.test.ts` (AENDERN, 87→~80 Z)

**ENTFERNEN:** V3 `btn-select-roster-{id}`-basierte Auswahl, Year-basierte Period-Filter

**NEU/ANGEPSST:**
- **Auswahl über Dreistufen-Dropdowns:** `period-select-p1` → `subperiod-select-p1` → `army-roster-select-p1`
- **dateCondition-Trace in `selected-army-card-p1`:** Prüfen der Options-Attribute (`data-option-source-type`, `data-option-target-type`, `data-option-applied`, `data-option-delta`, `data-option-date`, `data-option-max`) nach Dreistufen-Auswahl
- Alle vorhandenen `data-option-*` Assertions erhalten — nur Selektions-Methode ändert sich von Button-Klick zu Dropdown-Select

### `src/ui/__tests__/army-selection-aria.test.ts` (AENDERN, 74→~45 Z)

**ENTFERNEN:** V3-Year-basierte aria-live-Texte, „BC"-Referenzen

**NEU/ANGEPSST:**
- **`aria-live="polite"` meldet Dreistufen-Zustände:**
  - „Bitte zuerst eine Periode wählen." (kein `data-selected-period`)
  - „Bitte zuerst eine Sub-Periode wählen." (Period gewählt, kein `data-selected-subperiod`)
  - „Keine fertigen Roster für diese Sub-Periode." (leere SubPeriod)
  - „Kein Roster gewählt. Bitte Roster aus der Sub-Periode wählen." (SubPeriod gewählt, kein Roster)
- **`army-selection-status`** Element mit `aria-live="polite"` prüfen
- Reduzierte Zeilenzahl da v3-Year-Texte entfallen (~74→~45 Z)

## ERLAUBTE NEBENPRODUKTE
- Keine

## ERWARTETE AENDERUNGEN
1. **UI-Tests Dreistufen + DateCondition + ARIA**: Named-Period-Optionen (7), SubPeriod-Dropdowns (5), `data-selected-period`/`data-selected-subperiod` (Strings), Empty-States (6 Texte), dateCondition-Trace über neue `selected-army-card-p1`, aria-live Dreistufen-Zustände. V3-Year-Code vollständig entfernt. **KEINE Zeilen-Erweiterung der 200-Z-Datei** (v3-Tests weichen v5-Tests im gleichen Dateiumfang).

## ALLOWLIST
```
src/ui/__tests__/army-selection.test.ts
src/ui/__tests__/army-selection-datecondition.test.ts
src/ui/__tests__/army-selection-aria.test.ts
```

## SPEC_BRIEF-Referenzen
- `SPEC_BRIEF_G2.md` §G2-V5-E2 (vollständige Spec + Test-Updates)
- `INTERACTION_BRIEF_G2.md` §THREE-LEVEL PERIOD → SUB-PERIOD → ROSTER SELECTION (UI-FLOW, DOM-ATTRIBUTE, ZUSTÄNDE)
- `INTERACTION_BRIEF_G2.md` §DESIGN / ACCESSIBILITY

## LEERE-ZUSTANDS-TEXTE (für Test-Assertions)

| Zustand | `army-empty-state`-Text |
|---|---|
| Keine Period | „Bitte zuerst eine Periode wählen." |
| Keine SubPeriod | „Bitte zuerst eine Sub-Periode wählen." |
| Leere SubPeriod | „Keine fertigen Roster für diese Sub-Periode." |
| Kein Roster | „Kein Roster gewählt. Bitte Roster aus der Sub-Periode wählen." |
| No-Match | „Kein Roster für diese Auswahl gefunden." |
| Period/SubPeriod-Change | „Auswahl zurückgesetzt — Periode/Sub-Periode geändert." |

## TEST-SZENARIEN
```bash
npm run typecheck   # clean
npm test            # 100% grün — alle 3 Testdateien
```
- `army-selection.test.ts`: ~8–10 Dreistufen-Tests; `data-selected-period`/`data-selected-subperiod` String-Werte; Empty-States; Gleiche-Roster
- `army-selection-datecondition.test.ts`: ~3–4 Tests mit Dreistufen-Auswahl + dateCondition-Attribute
- `army-selection-aria.test.ts`: ~3 Tests mit aria-live Dreistufen-Zuständen

## REVIEWER-BEGRUENDUNG
- **@code-reviewer**: tsc, vitest 100% grün, 200-Zeilen-Limit (army-selection.test.ts bei 200 Z → ~195 Z), keine zirkulären Imports, I13 data-testid
- **@rules-reviewer**: NEIN — keine @rule factIds
- **@game-designer**: NEIN — reine Test-Updates (kein neuer UI-Code)
- **@visual-artist**: NEIN — kein DOM/CSS-Change

## 24GB-VRAM-CHECK
- Kontext: ~6K Token (SPEC_BRIEF §E2 + INTERACTION_BRIEF §THREE-LEVEL UI-FLOW/DOM-ATTRIBUTE/ZUSTÄNDE + §ACCESSIBILITY + bestehende Testdateien lesen)
- Output: ~320 Z total über 3 Dateien (army-selection.test.ts ~195 Z Rewrite, datecondition ~80 Z, aria ~45 Z). **ABER: army-selection.test.ts REWRITE ersetzt v3-Inhalt durch v5-Inhalt — kein Netto-Wachstum (200→195 Z).** Der Worker muss die Datei neu schreiben, aber der Output ist strukturell gleich. ✅
- Features: 1 (UI-Test-Dreistufen-Konsolidierung) — Test-Konsolidierung, Limit 2 ✅
- Kein Splitting nötig ✅
