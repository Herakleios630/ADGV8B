@gate: G2
@subtask: G2-V3-D
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: G2-V3-C (Integration fully wired — Dropdown-Change + Transient + Popup)
@reviewers: @code-reviewer

# Task Card: G2-V3-D — Playwright E2E Tests (One-Page + Popup-Integration)

> **Alle drei Playwright-Testdateien auf One-Page-Layout umstellen.**
> I10 (click+expect), I11 (100% grün), I13 (data-testid). Popup-Tests minimal anpassen (Selectoren, nicht Logik).

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `tests/visual/army-selection.spec.ts` | AENDERN (Rewrite) | 175 | 200 | ~195 |
| `tests/visual/army-selection-rework.spec.ts` | AENDERN (Rewrite) | 155 | 200 | ~95 |
| `tests/visual/army-selection-popup.spec.ts` | AENDERN (Updates) | 191 | 200 | ~195 |

## ERWARTETE EXPORTE/SCHLUESSEL

### `tests/visual/army-selection.spec.ts` (Umschreibung, ~195 Z)

**Hilfsfunktionen:**
```ts
import { test, expect } from '@playwright/test';
async function openArmySelection(page: Page) {
  await page.goto('/');
  await page.click('[data-testid="btn-new-game"]');
  await expect(page.locator('[data-screen="army-selection"]')).toBeVisible();
  await page.click('[data-testid="btn-popup-ok"]'); // P1-Guidance dismissen
}
async function selectPeriod(page: Page, player: 'p1' | 'p2', period: string) {
  await page.selectOption(`[data-testid="period-select-${player}"]`, period);
}
async function selectRoster(page: Page, player: 'p1' | 'p2', rosterId: string) {
  await page.selectOption(`[data-testid="army-roster-select-${player}"]`, rosterId);
}
```

**Testfälle (alle mit click+expect — I10):**
- **T1**: openArmySelection → `data-selection-layout="one-page-period-roster"`; beide Period-Dropdowns sichtbar; keine Detailkarten; Confirm disabled
- **T2**: Period-Dropdown P1 hat 6 Optionen; Values = `-2700`, `-999`, `-935`, `-745`, `-600`, `-334`
- **T3**: `selectPeriod(page, 'p1', '-745')` → `data-filter-period="-745"`; Roster-Dropdown hat 1 Option (Assyrian); `data-roster-count="1"`
- **T4**: `selectRoster(page, 'p1', ASSYRIAN)` → Detailkarte `selected-army-card-p1` sichtbar; `data-roster-id`, `data-points="200"`, `data-effective-year="-745"`; `btn-confirm-p1` enabled
- **T5**: `page.click('[data-testid="btn-confirm-p1"]')` → Popup `army-selection-p2` erscheint; btn-confirm-p1 versteckt; btn-change-roster-p1 sichtbar
- **T6**: Popup-OK → `selectPeriod(page, 'p2', '-999')` → Bedouin im Dropdown; P1-Spalte read-only (Dropdowns disabled)
- **T7**: `selectRoster(page, 'p2', BEDOUIN)` → Detailkarte P2 gefüllt; `btn-confirm-p2` enabled
- **T8**: `btn-start-setup` IMMER disabled (auch bei valid+confirmed); `hasAttribute('disabled')`
- **T9**: Detailkarte enthält Commander-Zeile, Budget-Trace, Unit-Tabelle, Options-Trace
- **T10**: beide confirmed → Summary-Popup → `btn-popup-confirm` → setup-handoff → `btn-popup-ok` → `[data-screen="setup"]`
- **T11**: Zurück (`btn-back-army-selection`) → `[data-screen="start"]`
- **T12**: Keyboard: Tab auf Period-Dropdown, Enter wählt Option

### `tests/visual/army-selection-rework.spec.ts` (Umschreibung, ~95 Z)
- **T13** (Spiegelmatch): P1+P2 beide Assyrian → beide Detailkarten zeigen Assyrian; Summary → Confirm → setup-handoff → setup
- **T14** (Confirm-Pflicht): Nur P1 confirmed → Popup `army-selection-p2` (KEIN Summary); P2 muss confirmen
- **T15** (Change-E2E): Beide confirmed → Summary → Ändern → `btn-change-roster-p1` klicken → P1 editierbar → neuen Roster wählen → P1 confirmen → Popup P2-Guidance

### `tests/visual/army-selection-popup.spec.ts` (minimale Updates, ~195 Z)
- **NUR Selectoren-Updates:**
  - `btn-select-roster-{id}` → `page.selectOption('[data-testid="army-roster-select-p1"]', rosterId)`
  - `roster-card-{id}` → `selected-army-card-p1` für confirmed-Prüfungen
  - `period-select-p1/p2` für Period-Auswahl (neu)
- **NICHT geändert:** Popup-Attribute (data-popup-type, aria-modal, role=dialog, popup-title, popup-message), Popup-Buttons (btn-popup-ok, btn-popup-change, btn-popup-confirm), Fokus/Escape/Enter, T24 (Invalid via window.__popupManager__)
- **T17–T26** bleiben erhalten, nur Selectoren aktualisiert

## ERLAUBTE NEBENPRODUKTE
- Playwright-Test-Reports in `test-results/` (automatisch)
- Playwright-Screenshots in `test-results/` (automatisch)

## ERWARTETE AENDERUNGEN
1. **Playwright-Interaktionstests**: One-Page-Flow (Period→Dropdown→Detailkarte→Confirm), Popup-Integration (I10: click+expect, I11: 100% grün, I13: data-testid), Keyboard (Enter/Space auf Dropdowns)

## ALLOWLIST
```
tests/visual/army-selection.spec.ts
tests/visual/army-selection-rework.spec.ts
tests/visual/army-selection-popup.spec.ts
```

## SPEC_BRIEF-Referenzen
- `SPEC_BRIEF_G2.md` §G2-V3-D (vollständige Spec)
- `INTERACTION_BRIEF_G2.md` §ONE-PAGE PERIOD/ROSTER SELECTION §UI-FLOW (Zeilen #1–#11)
- `INTERACTION_BRIEF_G2.md` §ONE-PAGE PERIOD/ROSTER SELECTION §DOM-ATTRIBUTE (data-selection-layout, period-select, army-roster-select, selected-army-card, data-filter-period, data-roster-count)
- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW (Zeilen #1–#15 — unverändert)
- `INTERACTION_BRIEF_G2.md` §POPUP-DOM-ATTRIBUTE (data-popup-type, aria-modal, data-testid)

## TEST-SZENARIEN (Playwright)
```bash
npx playwright test tests/visual/army-selection.spec.ts
npx playwright test tests/visual/army-selection-rework.spec.ts
npx playwright test tests/visual/army-selection-popup.spec.ts
```
- Alle 3 Testdateien 100% grün (T1–T12 + T13–T15 + T17–T26 aktualisiert)
- Jeder Test verwendet click+expect (I10), nicht nur toBeVisible (I11)
- Alle Selektoren nutzen data-testid (I13)

## REVIEWER-BEGRUENDUNG
- **@code-reviewer**: Playwright-Tests laufen grün, I10/I11/I13 eingehalten, 200-Zeilen-Limit
- **@game-designer**: NEIN — reine Test-Implementierung (kein neuer UI-Code)
- **@visual-artist**: NEIN — keine neuen DOM/CSS-Änderungen
- **@rules-reviewer**: NEIN — keine @rule factIds

## 24GB-VRAM-CHECK
- Kontext: ~5K Token (INTERACTION_BRIEF UI-FLOW + bestehende Testdateien lesen)
- Output: ~195 + ~95 + ~195 = ~485 Z total über 3 Dateien; max ~195 Z pro Datei ✅
- Features: 1 (Playwright-Test-Coverage) ✅
- Kein Splitting nötig ✅
