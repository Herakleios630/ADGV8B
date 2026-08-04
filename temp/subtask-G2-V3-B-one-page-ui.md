@gate: G2
@subtask: G2-V3-B
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: G2-V3-A (State-Selectors müssen verfügbar sein)
@reviewers: @code-reviewer, @game-designer, @visual-artist

# Task Card: G2-V3-B — One-Page Army-Selection UI (kompletter Rebuild)

> **Sechs-Karten-Layout → One-Page Period/Roster-Dropdown + eine Detailkarte**
> Kompletter Rebuild von `army-selection.ts`. DOM-only, keine Dispatch-Logik, kein innerHTML.

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/army-selection.ts` | AENDERN (Rebuild) | 199 | 200 | ~195 |
| `src/ui/__tests__/army-selection.test.ts` | AENDERN (Rewrite) | 200 | 200 | ~190 |
| `src/ui/__tests__/army-selection-rework.test.ts` | AENDERN (Rewrite) | 66 | 200 | ~70 |

## ERWARTETE EXPORTE/SCHLUESSEL

### `src/ui/army-selection.ts`
- **Export:** `export function renderArmySelection(container: HTMLElement, state: AppState): void` — Signatur unverändert
- **NEUE interne Funktionen:**
  - `createPeriodDropdown(playerId: 'P1' | 'P2', state: AppState): HTMLSelectElement` — `<select data-testid="period-select-p1/p2">` mit `<option>` für jeden selectPeriods()-Wert + Default „Periode wählen..."
  - `createRosterDropdown(playerId: 'P1' | 'P2', filteredRosters: readonly PrebuiltRoster[], state: AppState): HTMLSelectElement` — `<select data-testid="army-roster-select-p1/p2">` mit gefilterten Roster-Optionen
  - `createDetailCard(roster: PrebuiltRoster): HTMLElement` — Eine Karte `data-testid="selected-army-card-p1/p2"` mit ALLEN Detail-Informationen
  - `createEmptyState(playerId: 'P1' | 'P2', reason: string): HTMLElement` — Statuszeile `[data-testid="army-empty-state"]`
  - `createStatusLine(state: AppState): HTMLElement` — `[data-testid="army-selection-status"]` mit `aria-live="polite"`
  - `renderOnePageLayout(container: HTMLElement, state: AppState): void` — Zwei-Spalten-Flexbox
- **ENTFERNT (v2-Elemente):** `rosterCard()`, `detailsPanel()`, `playerIndicator()`, `actionArea()`, `validationFeedback()`

### `src/ui/__tests__/army-selection.test.ts` (Umschreibung)
- T1: Layout-Attribut `data-selection-layout="one-page-period-roster"`
- T2: Period-Dropdown enthält 6 Optionen mit echten Year-Werten `[-2700, -999, -935, -745, -600, -334]`
- T3: Period wählen → `data-filter-period` gesetzt; Roster-Dropdown gefiltert; `data-roster-count`
- T4: Roster wählen → Detailkarte `selected-army-card-p1` gefüllt, alle data-Attribute
- T5: P1 bestätigen → btn-confirm-p1 versteckt, btn-change-roster-p1 sichtbar
- T6: P2 wählt → analog P1; P1 read-only
- T7: beide confirmed + valid → beide Detailkarten vorhanden
- T8: btn-start-setup IMMER disabled
- T9: Empty-State „Bitte zuerst eine Periode wählen." vor Period-Auswahl
- T10: Period-Change → Roster-Dropdown resettet; „Auswahl zurückgesetzt — Periode geändert."
- T11: Details in Karte: Commander-Zeile (★ CiC), Budget-Trace, effectiveDate, rosterOptions[]-Trace, Unit-Tabellen
- Quellcode-Checks: **kein innerHTML, kein insertAdjacentHTML, kein dispatch(), kein addEventListener('keydown') im UI-Modul**

### `src/ui/__tests__/army-selection-rework.test.ts` (Umschreibung, ~70 Z)
- T13: Spiegelmatch (P1+P2 gleicher Roster → beide Karten sichtbar)
- T14: Confirm-Pflicht (P1 confirmed, P2 nicht → kein Summary; P2 muss confirmen)
- T15: Change-E2E (nach Summary → btn-change-roster-p1 aktiv)

## ERLAUBTE NEBENPRODUKTE
- Keine weiteren Dateien

## ERWARTETE AENDERUNGEN
1. **One-Page-Layout**: `data-selection-layout="one-page-period-roster"`, Zwei-Spalten (P1/P2), Period-Dropdown → Roster-Dropdown → Detailkarte → Confirm/Change, **kein vertikaler Page-Scroll ab 1024px**, alle I13-Attribute
2. **Unit-Test-Rewrite**: Period-Values im Dropdown, Roster-Filterung, Detailkarte, Empty-States, Confirm-disable/Enable

## ALLOWLIST
```
src/ui/army-selection.ts
src/ui/__tests__/army-selection.test.ts
src/ui/__tests__/army-selection-rework.test.ts
```

## VERBINDLICHE DOM-ATTRIBUTE (I13)

**Period-Dropdown:**
- `data-testid="period-select-p1"` / `"period-select-p2"`
- `data-filter-period` = exakter Year-Wert (z.B. `"-745"`) oder leer
- `<option value="">` = Default „Periode wählen..."

**Roster-Dropdown:**
- `data-testid="army-roster-select-p1"` / `"army-roster-select-p2"`
- `data-roster-count` = Anzahl gefilterter Roster
- `<option value="">` = Default „Roster wählen..."

**Detailkarte:**
- `data-testid="selected-army-card-p1"` / `"selected-army-card-p2"`
- `data-roster-id`, `data-points`, `data-effective-year`, `data-region`, `data-command-value`, `data-roster-options`
- Unit-Tabelle: `data-corps-id`, `data-unit-profile`, `data-unit-count`
- Commander: `data-commander-name`, `data-commander-command`
- Options-Trace: `data-option-source-type`, `data-option-target-type`, `data-option-applied`, `data-option-delta`, `data-option-date`, `data-option-max`

**Buttons:**
- `data-testid="btn-confirm-p1"` / `"btn-confirm-p2"` — disabled solange kein Roster gewählt; versteckt wenn confirmed
- `data-testid="btn-change-roster-p1"` / `"btn-change-roster-p2"` — disabled solange nicht confirmed; versteckt wenn nicht confirmed
- `data-testid="btn-start-setup"` — **IMMER disabled**, `aria-disabled="true"`, `opacity: 0.5`, `cursor: not-allowed`
- `data-testid="btn-back-army-selection"` = „← Zurück zum Start"

**Status:**
- `data-testid="army-selection-status"` mit `aria-live="polite"`
- `data-testid="army-empty-state"` — Text je Zustand
- `data-testid="army-validation-feedback"`

## LEERE-ZUSTANDS-TEXTE
| Zustand | `army-empty-state`-Text | Confirm |
|---|---|---|
| Leere Period | „Bitte zuerst eine Periode wählen." | disabled |
| Leeres Roster | „Kein Roster gewählt. Bitte Roster aus der Periode wählen." | disabled |
| No-Match | „Kein Roster für diese Periode gefunden." | disabled |
| Period-Change | „Auswahl zurückgesetzt — Periode geändert." | disabled |

## DESIGN-TOKENS (unverändert)
- Panel: `#1a1a2e`, Text: `#e0d5c0`, Border: `#c4b599`, Button-BG: `#2a2a4e`
- Selection/Gold: `#d4a017`, Invalid/Red: `#c0392b`, Inactive/Gray: `#7f8c8d`
- Font: `Georgia, "Times New Roman", serif`
- **KEIN innerHTML, KEIN insertAdjacentHTML** — ausschliesslich `createElement`

## SPEC_BRIEF-Referenzen
- `SPEC_BRIEF_G2.md` §G2-V3-B (vollständige Spec)
- `INTERACTION_BRIEF_G2.md` §ONE-PAGE PERIOD/ROSTER SELECTION (gesamte Sektion — UI-FLOW, HEADLESS-INTENTS, DOM-ATTRIBUTE, ZUSTÄNDE, TRANSIENT-EVENTS, KEYBOARD)
- `INTERACTION_BRIEF_G2.md` §ECHTE ROSTER — Period-Werte
- `INTERACTION_BRIEF_G2.md` §DESIGN / ACCESSIBILITY
- `specs/02-architektur/ui-layout.md` §Army-Selection (One-Page ohne Page-Scroll ab 1024px)
- `specs/04-product/visual-direction.md` §1, §8
- `specs/04-product/visual-semantics.md` §1–§2
- `specs/04-product/accessibility.md` §1.1–§1.6

## REVIEWER-BEGRUENDUNG
- **@code-reviewer**: tsc, tests, 200-Zeilen-Limit, data-testid (I13), kein innerHTML/insertAdjacentHTML
- **@game-designer**: Ja — gegen INTERACTION_BRIEF_G2.md §ONE-PAGE + ui-layout.md §Army-Selection
- **@visual-artist**: Ja — DOM/CSS, Dropdowns, Dark-Theme-Tokens, Parchment, kein Page-Scroll ab 1024px
- **@rules-reviewer**: NEIN — keine neuen @rule factIds

## 24GB-VRAM-CHECK
- Kontext: ~8K Token (INTERACTION_BRIEF + Specs + existierende Dateien lesen)
- Output: ~195 Z army-selection.ts + ~190 Z test + ~70 Z test = ~455 Z total, aber der Worker schreibt primär die Hauptdatei (~195 Z); Tests sind separate Denkarbeit ✅
- Features: 2 (One-Page-Layout + Unit-Test-Rewrite) ✅
- Kein Splitting nötig ✅
