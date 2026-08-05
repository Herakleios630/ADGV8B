@gate: G2
@subtask: G2-REWORK-G
@version: 1
@generated: 2026-08-04
@profile: UI_PRODUCT

# Subtask: dateCondition {from,to}-Range menschenlesbar + Tests

## SPEC_BRIEF
@source INTERACTION_BRIEF_G2.md §ROSTER-LISTE/DOM-ATTRIBUTE (data-option-date) | DATA_RULES_G2.md §10 (dateCondition: after exklusiv, from inklusiv, {from,to} = Bereich) | data/prebuilt-armies/32-phoenicians-of-cyprus-*.200pt.json (dateCondition: {from:-800, to:-550}) | src/domain/types.ts Z.202 (RosterOption.dateCondition hat optional `to`) | AGENTS.md I13 (data-testid)

### Problem
`formatDateCondition()` in `src/ui/army-selection.ts` (Z.102–106) behandelt `after` (exklusiv: `ab 899 BC`) und `from` allein (`ab 2500 BC`), aber NICHT den Range-Fall `{from, to}`. Phoenician-Roster haben `{from: -800, to: -550}` → aktuell wird nur `from` genutzt und ergibt fälschlich `ab 800 BC` statt des korrekten `800–550 BC`.

## ERWARTETE AENDERUNGEN

### 1. `formatDateCondition` um {from,to}-Range ergaenzen
- **Datei:** `src/ui/army-selection.ts` Zeilen 102–106
- **Ersatz (exakt gleiche Zeilenzahl — 5 Zeilen, KEINE Zeilen-Addition):**
  ```ts
  function formatDateCondition(dc: NonNullable<RosterOption['dateCondition']>): string {
    if (dc.from !== undefined && dc.to !== undefined) return `${Math.abs(dc.from)}–${Math.abs(dc.to)} BC`;
    if (dc.after !== undefined) return `ab ${Math.abs(dc.after) - 1} BC`;
    return dc.from !== undefined ? `ab ${Math.abs(dc.from)} BC` : '';
  }
  ```
- Formatierungsregeln (@source DATA_RULES_G2.md §10):
  - `{from, to}` → `800–550 BC` (Range, beide Enden inklusiv, EN-Dash)
  - `{after: -900}` → `ab 899 BC` (after exklusiv: Jahr − 1)
  - `{from: -2500}` → `ab 2500 BC` (from allein inklusiv)
  - `null`/`undefined` → `''` (kein Datumstext)

### 2. Keine anderen Aenderungen an army-selection.ts
- **Keine** UI-State/Dispatch-Aenderungen. Nur formatDateCondition-Logik.
- `optionRow()` (Z.109) ruft `formatDateCondition` auf — kein Aenderungsbedarf dort.
- `data-option-date`-Attribut (Z.121) wird weiterhin aus dem Rueckgabewert befuellt.

## ERWARTETE DATEIEN

| Datei | Typ | Aenderung |
|-------|-----|-----------|
| `src/ui/army-selection.ts` | AENDERN | Z.102–106 ersetzen (5 Zeilen) — Datei bleibt bei 198 Zeilen |
| `src/ui/__tests__/army-selection.test.ts` | AENDERN | Test #5 (Z.95–115): Range-Assertion ergaenzen (s.u.) |
| `src/ui/__tests__/army-selection-datecondition.test.ts` | NEU | Unit-Tests fuer formatDateCondition (Range + Edge Cases) |

## ERWARTETE EXPORTE/SCHLUESSEL

- `formatDateCondition` (privat, nicht exportiert) — Rueckgabewerte gemaess Formatierungsregeln
- `renderArmySelection` (exportiert) — unveraendertes Verhalten
- `optionRow` (privat) — `data-option-date`-Attribut erhaelt korrektes Range-Format

## ERLAUBTE NEBENPRODUKTE

- `src/ui/__tests__/army-selection-datecondition.test.ts` (NEU, ~60 Z) — dedizierte Tests fuer dateCondition-Formatierung

## ALLOWLIST (exakte Pfade)

- `src/ui/army-selection.ts`
- `src/ui/__tests__/army-selection.test.ts`
- `src/ui/__tests__/army-selection-datecondition.test.ts` (NEU)

## TEST-SZENARIEN

### Neue Datei: `army-selection-datecondition.test.ts`

Unit-Tests fuer die formatDateCondition-Logik (via Rendering in optionRow, da formatDateCondition privat ist):

1. `{from: -800, to: -550}` → Text enthaelt `800–550 BC`, data-option-date = `800–550 BC`
2. `{after: -1000}` → Text enthaelt `ab 999 BC` (exklusiv: 1000−1), data-option-date = `ab 999 BC`
3. `{from: -2500}` → Text enthaelt `ab 2500 BC`, data-option-date = `ab 2500 BC`
4. `null` → kein Datumstext, kein data-option-date-Attribut
5. `{from: -1, to: -1}` → `1–1 BC` (Edge: beide Werte gleich)
6. `{from: -1}` allein → `ab 1 BC` (Edge: from=1)

### Update in `army-selection.test.ts` Test #5 (Z.95–115)

Z.100–101: Die bestehende Asssertion prueft Phoenician-Option NICHT auf Range. Hinzufuegen:
```ts
// Nach Z.113 (Option[2]-Asssertion): Pruefe Range-Formatierung der Phoenician-Option
// Option[0] hat dateCondition {from:-800, to:-550} → erwarte "800–550 BC"
// (Option[0] im Test ist die Phoenician-Option mit {from:-800, to:-550})
```

ABER: Der bestehende Test #5 verwendet `OPTION_ROSTER` mit hartcodierten dateConditions:
- Option 0: `dateCondition: { after: -900 }` → `ab 899 BC` ✓
- Option 1: `dateCondition: { from: -2500 }` → `ab 2500 BC` ✓
- Option 2: `dateCondition: null` → kein Datumstext ✓

Es gibt im bestehenden Test KEINE {from,to}-Range-Option. Daher:
- Test #5 UNVERAENDERT lassen (die 3 Optionen testen after/from/null korrekt)
- NEUEN Test in `army-selection-datecondition.test.ts` fuer den Range-Fall

## DATEIGROESSEN-PROGNOSE

| Datei | IST | Aenderung | Neu (Soll) | Limit | Status |
|-------|:---:|:---:|:---:|:---:|:---:|
| `src/ui/army-selection.ts` | 198 | 5 Z ersetzt | **198** | 200 | ✅ Exakt gleich (Code-Kompaktierung) |
| `src/ui/__tests__/army-selection.test.ts` | 199 | **0 Z** | **199** | 200 | ✅ UNVERAENDERT (Tests in separate Datei) |
| `src/ui/__tests__/army-selection-datecondition.test.ts` | — | NEU ~60 Z | **~60** | 200 | ✅ Neu, weit unter Limit |

## FEATURES (1)

1. **dateCondition {from,to}-Range menschenlesbar** — formatDateCondition gibt `800–550 BC` fuer Range-Faelle zurueck; after exklusiv und from-allein unveraendert korrekt; kein anderer UI-State/Dispatch-Code betroffen

## REVIEWER

- @code-reviewer (tsc, tests, 200-Z-Limit, data-testid/I13)
- @game-designer (gegen INTERACTION_BRIEF_G2.md §ROSTER-LISTE/DOM-ATTRIBUTE — data-option-date korrekt formatiert)
- @visual-artist: NEIN (kein DOM/CSS-Aenderung, reiner Text-Inhalt)
- @rules-reviewer: NEIN (kein @rule factId)

## ABHAENGIGKEITEN

- Keine (eigenstaendiges Rework-Target; army-selection.ts bereits vorhanden)
- Kann parallel zu G2-REWORK-F laufen (verschiedene Source-Dateien)
