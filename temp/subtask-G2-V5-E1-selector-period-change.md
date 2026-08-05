@gate: G2
@subtask: G2-V5-E1
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: G2-V5-A2 (neue Selectors müssen verfügbar sein: selectPeriods, selectSubPeriods, selectRostersForSubPeriod, selectFilterPeriod, selectFilterSubPeriod)
@reviewers: @code-reviewer

# Task Card: G2-V5-E1 — Unit Tests: Selector + Period-Change

> **Selector-Tests auf v5-Dreistufen umstellen. Period/SubPeriod-Change-Reset-Tests.**
> Zwei Testdateien. 100% grün. Keine neuen Dateien.

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/__tests__/army-selection-state.test.ts` | AENDERN | 81 | 200 | ~60 |
| `src/ui/__tests__/army-selection-period-change.test.ts` | AENDERN | 156 | 200 | ~55 |

## ERWARTETE EXPORTE/SCHLUESSEL

### `src/ui/__tests__/army-selection-state.test.ts` (AENDERN, 81→~60 Z)

**ENTFERNEN:** V3-Year-basierte Selector-Tests (`selectPeriods`→number[], `selectRostersForPeriod` mit Year-Parameter)

**NEU/ANGEPSST:**
- **`selectPeriods(state)` → Named-Period-Array:** 7 Einträge, `[{name:'Ancient Period',count:6},{name:'Classical',count:0},...,{name:'America',count:0}]`
- **`selectSubPeriods(state, 'Ancient Period')` → 5 SubPeriods:** `[{name:'Sumer & Babylon',count:1},{name:'Ancient Egypt',count:0},{name:'Middle East',count:1},{name:'Early Europe',count:3},{name:'Early Asia',count:1}]`
- **`selectSubPeriods(state, 'Classical')` → leeres Array:** `[]` (keine Roster)
- **`selectRostersForSubPeriod(state, 'Ancient Period', 'Early Europe')` → 3 Phoenician-Roster**
- **`selectRostersForSubPeriod(state, 'Ancient Period', 'Ancient Egypt')` → `[]`** (leere SubPeriod)
- **`selectRostersForSubPeriod(state, 'Ancient Period', 'Sumer & Babylon')` → 1 Assyrian-Roster**
- **`selectFilterPeriod(state, 'P1')` / `selectFilterPeriod(state, 'P2')` → korrekte string|null-Werte**
- **`selectFilterSubPeriod(state, 'P1')` / `selectFilterSubPeriod(state, 'P2')` → korrekte string|null-Werte**

### `src/ui/__tests__/army-selection-period-change.test.ts` (AENDERN, 156→~55 Z)

**ENTFERNEN:** V3-Year-basierte Period-Change-Tests (Year-Werte, `parseInt`-Logik)

**NEU/ANGEPSST:**
- **Period-Wechsel (Ancient→Classical):** `SELECT_PERIOD('Classical')` → `filterSubPeriodP1=null`, `selectedRosterP1=null`, `confirmedP1=false`, `transientMessage` enthält „Periode"
- **SubPeriod-Wechsel mit vorherigem Roster:** Zustand mit `selectedRosterP1=ASSYRIAN`, dann `SELECT_SUBPERIOD('Early Europe')` → `filterSubPeriodP1='Early Europe'`, `selectedRosterP1=null`, `confirmedP1=false`, `transientMessage='Auswahl zurückgesetzt — Sub-Periode geändert.'`
- **SubPeriod-Wechsel ohne vorheriges Roster:** Zustand ohne Roster, dann `SELECT_SUBPERIOD('Middle East')` → `filterSubPeriodP1='Middle East'`, `transientMessage` nicht überschrieben
- **SELECT_PERIOD setzt filterSubPeriod auf null:** Nach `SELECT_SUBPERIOD('Early Europe')` + `SELECT_PERIOD('Roman')` → `filterSubPeriodP1=null`
- **P2-Blockade:** `SELECT_SUBPERIOD` für P2 wenn `confirmedP1=false` → keine State-Änderung

## ERLAUBTE NEBENPRODUKTE
- Keine

## ERWARTETE AENDERUNGEN
1. **Selector-Tests + Period/SubPeriod-Change-Reset-Tests**: `selectPeriods`→Named-Period-Array mit Counts, `selectSubPeriods`→SubPeriod-Counts, `selectRostersForSubPeriod`→Filter, `selectFilterPeriod`/`selectFilterSubPeriod`→korrekte string|null-Werte; Period-Wechsel→SubPeriod+Roster-Reset; SubPeriod-Wechsel→Roster-Reset; Reset-TransientMessages

## ALLOWLIST
```
src/ui/__tests__/army-selection-state.test.ts
src/ui/__tests__/army-selection-period-change.test.ts
```

## SPEC_BRIEF-Referenzen
- `SPEC_BRIEF_G2.md` §G2-V5-E1 (vollständige Spec + erwartete Test-Assertions)
- `INTERACTION_BRIEF_G2.md` §THREE-LEVEL PERIOD → SUB-PERIOD → ROSTER SELECTION §HEADLESS-INTENTS (Intents #1–#4)
- `INTERACTION_BRIEF_G2.md` §PERIOD- UND SUB-PERIOD-MODELL (v4)

## DESIGN-ENTSCHEIDUNGEN
- **Named-Period-Selectors statt Year-Array:** `selectPeriods` gibt jetzt `{name, count}[]` zurück (nicht `number[]`)
- **SubPeriod-Selectors testen alle 5 Ancient-SubPeriods:** Jede mit korrektem Count
- **selectRostersForSubPeriod testet 4 Szenarien:** Early Europe (3), Ancient Egypt (0), Sumer & Babylon (1), Middle East (1)
- **Reset-Tests decken beide Wechsel ab:** Period-Wechsel + SubPeriod-Wechsel, jeweils mit/ohne vorherige Roster-Auswahl

## TEST-SZENARIEN
```bash
npm run typecheck   # clean
npm test            # 100% grün — beide Testdateien
```
- `state.test.ts`: 5–6 Assertions zu selectPeriods/selectSubPeriods/selectRostersForSubPeriod/selectFilterPeriod/selectFilterSubPeriod
- `period-change.test.ts`: 5 Assertions zu Period-Wechsel-Reset, SubPeriod-Wechsel-Reset, Reset-TransientMessages, filterSubPeriod-Null bei Period-Wechsel, P2-Blockade

## REVIEWER-BEGRUENDUNG
- **@code-reviewer**: tsc, vitest 100% grün, 200-Zeilen-Limit, keine zirkulären Imports
- **@rules-reviewer**: NEIN — keine @rule factIds
- **@game-designer**: NEIN — keine UI-Änderungen (reine State-Tests)
- **@visual-artist**: NEIN — kein DOM/CSS

## 24GB-VRAM-CHECK
- Kontext: ~4K Token (SPEC_BRIEF §E1 + INTERACTION_BRIEF §HEADLESS-INTENTS + §MODELL + bestehende Testdateien lesen)
- Output: ~115 Zeilen (state.test.ts umgeschrieben 81→60 Z + period-change.test.ts umgeschrieben 156→55 Z) — Netto-Reduktion ✅
- Features: 1 (Selector-Validierung + Period/SubPeriod-Reset-Tests) — Test-Konsolidierung, Limit 2 ✅
- Kein Splitting nötig ✅
