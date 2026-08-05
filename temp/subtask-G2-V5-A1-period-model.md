@gate: G2
@subtask: G2-V5-A1
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: NONE (erster v5-Subtask — Dateninfrastruktur vor State/UI)
@reviewers: @code-reviewer

# Task Card: G2-V5-A1 — Period/SubPeriod-Datenmodell

> **Reine Konstanten-Datei für Dreistufen-Auswahl (Period→SubPeriod→Roster).**
> Keine State-Abhängigkeit, keine @rule-Referenzen, keine Engine. Baustein für A2-Selectors und B-UI.

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `src/constants/period-model.ts` | NEU | — | — | ~65 |
| `src/constants/index.ts` | AENDERN | 20 | — | ~22 |

## ERWARTETE EXPORTE/SCHLUESSEL

### `src/constants/period-model.ts` (NEU, ~65 Z)
- **`PERIODS`** — `readonly` Array der 7 offiziellen Period-Namen: `['Ancient Period', 'Classical', 'Roman', 'Dark Ages', 'Feudal', 'Late Middle', 'America'] as const`
- **`PeriodName`** — Typ-Extrakt aus `PERIODS`: `type PeriodName = (typeof PERIODS)[number]`
- **`SUB_PERIODS`** — `Record<PeriodName, readonly string[]>` mit 5 Ancient-SubPeriods (`['Sumer & Babylon', 'Ancient Egypt', 'Middle East', 'Early Europe', 'Early Asia']`) und leeren Listen für die übrigen 6 Perioden
- **`ROSTER_PERIOD_MAP`** — `Record<string, { period: PeriodName; subPeriod: string }>` mit exakt 6 Mappings (Assyrian→Sumer & Babylon, Bedouin→Middle East, 3×Phoenician→Early Europe, Indus→Early Asia)

### `src/constants/index.ts` Aenderung (+2 Z, 20→~22)
- **NEU Re-Export-Zeile:**
  ```ts
  export { PERIODS, SUB_PERIODS, ROSTER_PERIOD_MAP, type PeriodName } from './period-model';
  ```
- Bestehende Exports (`BATTLEFIELD_WIDTH_UD`, `TROOP_CATEGORY_LABELS`, `GEOMETRY_TOLERANCE_UD` etc.) UNVERAENDERT.

## ERLAUBTE NEBENPRODUKTE
- Keine (keine Testdateien — Konstanten werden implizit durch A2-Selectors in E1 getestet)
- TypeScript-Compiler-Cache-Dateien (.tsbuildinfo) — automatisch

## ERWARTETE AENDERUNGEN
1. **Period/SubPeriod-Datenmodell**: `PERIODS`-Array (7 offizielle Namen in kanonischer Reihenfolge), `SUB_PERIODS`-Map (Period→SubPeriod-Namen[]), `ROSTER_PERIOD_MAP` (rosterId→{period, subPeriod}). Reine Konstanten, keine State-Abhängigkeit.

## ALLOWLIST
```
src/constants/period-model.ts
src/constants/index.ts
```

## SPEC_BRIEF-Referenzen
- `SPEC_BRIEF_G2.md` §G2-V5-A1 (vollständige Spec + Code-Snippets)
- `INTERACTION_BRIEF_G2.md` §v4-DELTA — Sieben Perioden, fünf Ancient-SubPeriods, dynamische Counts, Roster-Zuordnung
- `INTERACTION_BRIEF_G2.md` §PERIOD- UND SUB-PERIOD-MODELL (v4) — Tabelle Period/SubPeriod/Roster/Anzahl
- `INTERACTION_BRIEF_G2.md` §ECHTE ROSTER — Roster-ID↔SubPeriod-Mapping (Assyrian/Bedouin/Phoenician×3/Indus)

## DESIGN-ENTSCHEIDUNGEN (aus SPEC_BRIEF)
- **Period-Modell = reine Konstanten:** `PERIODS`, `SUB_PERIODS`, `ROSTER_PERIOD_MAP` sind konstante Arrays/Maps — keine State-Abhängigkeit, keine Regel-Logik. Period-Namen folgen INTERACTION_BRIEF_G2.md v4.
- **Keine @rule factIds:** Reines UI-Datenmodell, keine Regel-Autorität.
- **PeriodName-Type exportiert:** Wird von A2-Selectors als Parameter-Typ verwendet.
- **Nicht-Ancient-Perioden:** Leere SubPeriod-Listen vorbereitet (0 Roster). Defensive Vorbereitung — kein erfundener Inhalt.

## TEST-SZENARIEN
- `npm run typecheck` clean (period-model.ts typisiert, PeriodName-Type korrekt exportiert)
- `npm test`: Alle bestehenden Tests 100% grün (keine bestehenden Imports brechen)
- `PERIODS.length === 7`, `PERIODS[0] === 'Ancient Period'`
- `SUB_PERIODS['Ancient Period'].length === 5`
- `ROSTER_PERIOD_MAP['roster.09-assyrian-empire-sargonid.200'].period === 'Ancient Period'`
- `ROSTER_PERIOD_MAP['roster.09-assyrian-empire-sargonid.200'].subPeriod === 'Sumer & Babylon'`

## REVIEWER-BEGRUENDUNG
- **@code-reviewer**: tsc, tests, 200-Zeilen-Limit (Konstanten = kein Limit, aber ~65 Z), keine zirkulären Imports, Immutability (const + readonly)
- **@rules-reviewer**: NEIN — keine @rule-Referenzen (period-model.ts = Design-Daten, keine Regel-Autorität)
- **@game-designer**: NEIN — kein UI/Canvas
- **@visual-artist**: NEIN — kein DOM/CSS

## 24GB-VRAM-CHECK
- Kontext: ~4K Token (SPEC_BRIEF §A1 + INTERACTION_BRIEF §v4-DELTA + §PERIOD-MODELL + existing constants/index.ts lesen)
- Output: ~67 Zeilen (65 Z neue Datei + 2 Z Aenderung) ✅
- Features: 1 (Period/SubPeriod-Datenmodell) — erstmalig Domain, Limit 2 ✅
- Kein Splitting nötig ✅
