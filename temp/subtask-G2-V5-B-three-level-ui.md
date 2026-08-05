@gate: G2
@subtask: G2-V5-B
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: G2-V5-A2 (State-Selectors müssen verfügbar sein: selectPeriods, selectSubPeriods, selectRostersForSubPeriod, selectFilterPeriod, selectFilterSubPeriod)
@reviewers: @code-reviewer, @game-designer, @visual-artist

# Task Card: G2-V5-B — Three-Level Dropdown UI + Popup-Fokus-Erweiterung

> **Zweistufen-UI (Period→Roster) zu Dreistufen (Period→SubPeriod→Roster) umbauen.**
> `createSubPeriodDropdown` NEU. `popup-focus.ts` um `subperiod-select`-Priorität erweitern ([2.5]-Fokus-Gap).
> Kein innerHTML, kein dispatch(), kein addEventListener im UI-Modul.

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/army-selection.ts` | AENDERN | 176 | 200 | ~198 |
| `src/ui/army-detail-card.ts` | AENDERN | 97 | 200 | ~100 |
| `src/ui/popup-focus.ts` | AENDERN | 71 | 200 | ~76 |

## ERWARTETE EXPORTE/SCHLUESSEL

### `src/ui/army-selection.ts` (+22 Z, 176→~198)

**Was ENTFAELLT (v3):**
- `createPeriodDropdown` mit `data-filter-period` + year-basierten Optionen → ERSETZT
- `createRosterDropdown` mit `selectRostersForPeriod(state, period: number)` → ERSETZT

**Was NEU ist (v5-Dreistufen):**

**`createPeriodDropdown` — UMGESCHRIEBEN:**
- Import: `selectPeriods`, `selectFilterPeriod` aus `../state/army-selection-state`
- Werte: Period-Namen als Strings (`<option value="Ancient Period">`), KEINE year-Werte
- Labels: `"Ancient Period (6)"`, `"Classical (0)"` etc. mit dynamischen Counts
- `data-testid="period-select-p1/p2"` (unverändert)
- **ERSETZT** `data-filter-period` → `data-selected-period` = Period-Name oder leer
- **NEU** `data-period-roster-count` = dynamischer Count

**NEU `createSubPeriodDropdown(playerId, period, state)` :**
- Nur aktiv wenn `period !== null`
- `<select data-testid="subperiod-select-p1/p2">` mit `data-selected-subperiod` + `data-subperiod-roster-count`
- Optionen aus `selectSubPeriods(state, period)`; Labels: `"Sumer & Babylon (1)"` etc.
- Default-Option: `<option value="">Sub-Periode wählen...</option>`
- `disabled` wenn `p2BlockedByP1` oder confirmed

**`createRosterDropdown` — ANGEPASST:**
- Statt `selectRostersForPeriod(state, period: number)` → `selectRostersForSubPeriod(state, period, subPeriod)`
- Nur aktiv wenn SubPeriod gewählt
- `data-testid="army-roster-select-p1/p2"` unverändert

**`emptyStateReason` — ERWEITERT:**
```ts
function emptyStateReason(playerId, state): string {
  const period = selectFilterPeriod(state, playerId);
  if (period === null) return 'Bitte zuerst eine Periode wählen.';
  const subPeriod = selectFilterSubPeriod(state, playerId);
  if (subPeriod === null) return 'Bitte zuerst eine Sub-Periode wählen.';
  if (state.ui.transientMessage === 'Auswahl zurückgesetzt — Periode geändert.'
      || state.ui.transientMessage === 'Auswahl zurückgesetzt — Sub-Periode geändert.') {
    return 'Auswahl zurückgesetzt — Periode/Sub-Periode geändert.';
  }
  if (selectRostersForSubPeriod(state, period, subPeriod).length === 0) {
    return 'Keine fertigen Roster für diese Sub-Periode.';
  }
  return 'Kein Roster gewählt. Bitte Roster aus der Sub-Periode wählen.';
}
```

**`playerColumn` — ERWEITERT:** Label „Periode:" → `period-select` → Label „Sub-Periode:" → `subperiod-select` → Label „Roster:" → `army-roster-select` → Detailkarte/Empty → Confirm/Change.

**Export:** `export function renderArmySelection(container: HTMLElement, state: AppState): void` — Signatur unverändert.

### `src/ui/army-detail-card.ts` (+3 Z, 97→~100)
- **KEINE strukturellen Änderungen** – nur ggf. Minor-Import-Anpassung falls Pfade sich ändern
- Alle `selected-army-card-p1/p2`, `data-roster-id`, `data-points`, `data-effective-year`, `data-region`, `data-command-value`, `data-roster-options`, Unit-/Commander-/Options-Trace-Attribute UNVERAENDERT

### `src/ui/popup-focus.ts` (+5 Z, 71→~76)

**[2.5]-Fokus-Gap — Prioritätsliste erweitern:**
```ts
// Priorität (Z.8–14 bestehender Code, erweitert):
//   1. period-select-p1/p2 (sichtbar, nicht disabled)
//   2. NEU subperiod-select-p1/p2 (sichtbar, nicht disabled) — G2-V5-B-Fix
//   3. army-roster-select-p1/p2 (sichtbar, nicht disabled)
//   4. btn-select-roster-* (Legacy)
//   5. Container (tabindex=-1)
```
Nach `army-selection-p1`/`army-selection-p2`-Popup-OK: `findFocusTarget()` prüft zuerst `period-select`, dann `subperiod-select`, dann `roster-select`.

## ERLAUBTE NEBENPRODUKTE
- Keine (keine neuen Testdateien in diesem Subtask — Tests kommen in E1/E2/E3)

## ERWARTETE AENDERUNGEN
1. **Dreistufige Dropdown-Hierarchie**: Period→SubPeriod→Roster mit nativen `<select>`-Elementen, dynamischen Counts, kaskadierender Filterung, SubPeriod-Empty-States, 6 Leer-Zustands-Texte, Statuszeile `aria-live="polite"`, `data-selected-period`/`data-selected-subperiod` statt `data-filter-period`
2. **Popup-Fokus-Erweiterung**: `subperiod-select-p1/p2` in Fokus-Prioritätsliste (2. Priorität nach period-select, vor roster-select)

## ALLOWLIST
```
src/ui/army-selection.ts
src/ui/army-detail-card.ts
src/ui/popup-focus.ts
```

## VERBINDLICHE DOM-ATTRIBUTE (I13 — v5)

| Element | data-testid | data-attribute |
|---------|---|---|
| Period-Dropdown | `period-select-p1/p2` | `data-selected-period`, `data-period-roster-count` |
| SubPeriod-Dropdown (NEU) | `subperiod-select-p1/p2` | `data-selected-subperiod`, `data-subperiod-roster-count` |
| Roster-Dropdown | `army-roster-select-p1/p2` | `data-roster-count` |
| Detailkarte | `selected-army-card-p1/p2` | Alle I13-Attribute unverändert |
| Status | `army-selection-status` | `aria-live="polite"` |
| Empty-State | `army-empty-state` | Text je Zustand |
| Confirm | `btn-confirm-p1/p2` | disabled solange kein Roster |
| Change | `btn-change-roster-p1/p2` | disabled solange nicht confirmed |
| Start-Setup | `btn-start-setup` | IMMER `disabled`, `aria-disabled="true"`, `opacity:0.5` |
| Layout | `data-selection-layout` | `"one-page-period-roster"` |

## LEERE-ZUSTANDS-TEXTE (v5)

| Zustand | Auslöser | `army-empty-state`-Text | Confirm |
|---|---|---|---|
| Keine Period | `filterPeriod === null` | „Bitte zuerst eine Periode wählen." | disabled |
| Keine SubPeriod | Period gewählt, `filterSubPeriod === null` | „Bitte zuerst eine Sub-Periode wählen." | disabled |
| Leere SubPeriod | SubPeriod gewählt, 0 Roster | „Keine fertigen Roster für diese Sub-Periode." | disabled |
| Kein Roster | SubPeriod gewählt, kein Roster | „Kein Roster gewählt. Bitte Roster aus der Sub-Periode wählen." | disabled |
| No-Match | Defensiv | „Kein Roster für diese Auswahl gefunden." | disabled |
| Period/SubPeriod-Change | Wechsel invalidiert | „Auswahl zurückgesetzt — Periode/Sub-Periode geändert." | disabled |

## DESIGN-TOKENS (unverändert)
- Panel: `#1a1a2e`, Text: `#e0d5c0`, Border: `#c4b599`, Button-BG: `#2a2a4e`
- Selection/Gold: `#d4a017`, Invalid/Red: `#c0392b`, Inactive/Gray: `#7f8c8d`
- Font: `Georgia, "Times New Roman", serif`
- **KEIN innerHTML, KEIN insertAdjacentHTML** — ausschliesslich `createElement`
- **KEIN dispatch(), KEIN addEventListener()** im UI-Modul

## SPEC_BRIEF-Referenzen
- `SPEC_BRIEF_G2.md` §G2-V5-B (vollständige Spec + Code-Details)
- `INTERACTION_BRIEF_G2.md` §THREE-LEVEL PERIOD → SUB-PERIOD → ROSTER SELECTION (UI-FLOW, HEADLESS-INTENTS, DOM-ATTRIBUTE, ZUSTÄNDE, KEYBOARD)
- `INTERACTION_BRIEF_G2.md` §PERIOD- UND SUB-PERIOD-MODELL (v4)
- `INTERACTION_BRIEF_G2.md` §ECHTE ROSTER
- `INTERACTION_BRIEF_G2.md` §DESIGN / ACCESSIBILITY
- `INTERACTION_BRIEF_G2.md` §ARMY-BUILDER-ABGRENZUNG
- `specs/02-architektur/ui-layout.md` §Army-Selection (One-Page ohne Page-Scroll ab 1024px)
- `specs/04-product/visual-direction.md` §1, §8
- `specs/04-product/visual-semantics.md` §1–§2
- `specs/04-product/accessibility.md` §1.1–§1.6

## TEST-SZENARIEN
- T1: Army-Selection oeffnen → `data-selection-layout="one-page-period-roster"`; Period-Dropdowns mit 7 Optionen; SubPeriod-/Roster-Dropdowns leer
- T2: Period wählen („Ancient Period") → `data-selected-period="Ancient Period"`, `data-period-roster-count="6"`; SubPeriod-Dropdown zeigt 5 Optionen
- T3: SubPeriod wählen („Early Europe") → `data-selected-subperiod="Early Europe"`, `data-subperiod-roster-count="3"`; Roster-Dropdown zeigt 3 Phoenician
- T4: Roster wählen → Detailkarte gefüllt; Confirm enabled
- T5: Leere SubPeriod („Ancient Egypt") → Empty-State
- T6: Period-Wechsel → SubPeriod+Roster zurückgesetzt
- T7: P1 bestätigen → Popup `army-selection-p2`; P1 read-only
- T8: Gleiche-Roster: P1+P2 beide Assyrian → erlaubt
- T9: `btn-start-setup` IMMER disabled
- T10: Nach Popup-OK (`army-selection-p1`) → Fokus geht auf `period-select-p1` (wenn keine Period) ODER `subperiod-select-p1` (wenn Period gewählt, SubPeriod nicht)
- **Kein innerHTML, kein dispatch(), kein addEventListener im UI-Modul**

## REVIEWER-BEGRUENDUNG
- **@code-reviewer**: tsc, tests, 200-Zeilen-Limit, data-testid (I13), kein innerHTML/insertAdjacentHTML
- **@game-designer**: JA — gegen `INTERACTION_BRIEF_G2.md` §THREE-LEVEL + `specs/02-architektur/ui-layout.md` §Army-Selection
- **@visual-artist**: JA — DOM/CSS, drei Dropdowns, SubPeriod-Styling, Dark-Theme-Tokens, Empty-State, kein Page-Scroll ab 1024px
- **@rules-reviewer**: NEIN — keine @rule factIds

## 24GB-VRAM-CHECK
- Kontext: ~12K Token (INTERACTION_BRIEF §THREE-LEVEL + §ACCESSIBILITY + §MODEL + SPEC_BRIEF §B + existierende army-selection.ts + army-detail-card.ts + popup-focus.ts lesen)
- Output: ~30 Zeilen (army-selection +22 Z, detail-card +3 Z, popup-focus +5 Z) ✅
- Features: 2 (Dreistufen-Hierarchie + Fokus-Erweiterung) — Routine UI + Fokus-Fix, Limit 2 ✅
- Kein Splitting nötig ✅
