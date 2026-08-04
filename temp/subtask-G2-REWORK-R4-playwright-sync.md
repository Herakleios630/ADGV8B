@gate: G2
@subtask: G2-REWORK-R4
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: G2-REWORK-R1 (Popup-Acknowledgment), G2-REWORK-R2 (Army-Selection A11y/Status), G2-REWORK-R3 (Toast)
@reviewers: @code-reviewer

# Task Card: G2-REWORK-R4 — Playwright Tests auf v3 One-Page + Popup-Acknowledge synchronisieren

> **Blocker #4: Playwright-Tests synchronisieren**
> Alle drei Playwright-Testdateien enthalten noch v2-Selectoren (`roster-card-*`, `btn-select-roster-*`,
> `player-indicator-p2`, `data-commander-info`, `btn-roster-details-*`, `data-active-player` auf
> player-indicator).
> Müssen auf v3 One-Page-Selectoren umgestellt werden:
> `period-select-p1/p2`, `army-roster-select-p1/p2`, `selected-army-card-p1/p2`.
> Popup-Acknowledge-Flow integriert (nach btn-popup-ok erscheint Guidance NICHT erneut).
> I10 (click+expect), I11 (100% grün), I13 (data-testid). 100% green.

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `tests/visual/army-selection.spec.ts` | AENDERN (Rewrite) | 175 | 200 | **~195** |
| `tests/visual/army-selection-rework.spec.ts` | AENDERN (Rewrite) | 155 | 200 | **~95** |
| `tests/visual/army-selection-popup.spec.ts` | AENDERN (Selectoren-Updates) | 191 | 200 | **~195** |

## ERWARTETE EXPORTE/SCHLUESSEL

### `tests/visual/army-selection.spec.ts` (Komplett-Rewrite auf v3, ~195 Z)

**Konstanten:**
```ts
import { test, expect, type Page } from '@playwright/test';
const ASSYRIAN = 'roster.09-assyrian-empire-sargonid.200';
const BEDOUIN = 'roster.17-ancient-bedouin.200';
```

**Hilfsfunktionen (v3-Selectoren):**
```ts
/** Öffnet Army-Selection via "Neues Spiel" + dismissed P1-Guidance-Popup.
 *  REWORK-R1: Nach btn-popup-ok ist P1-Guidance acknowledged → erscheint NICHT erneut. */
async function openArmySelection(page: Page): Promise<void> {
  await page.goto('/');
  await page.click('[data-testid="btn-new-game"]');
  await expect(page.locator('[data-screen="army-selection"]')).toBeVisible();
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toBeVisible();
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-p1');
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
  // REWORK-R1: Guidance-Popup ist nun acknowledged → KEIN Re-Open bei Selektion
}

async function selectPeriod(page: Page, player: 'p1' | 'p2', period: string): Promise<void> {
  await page.selectOption(`[data-testid="period-select-${player}"]`, period);
}
async function selectRoster(page: Page, player: 'p1' | 'p2', rosterId: string): Promise<void> {
  await page.selectOption(`[data-testid="army-roster-select-${player}"]`, rosterId);
}
```

**Testfälle T1–T12 (v3 One-Page):**

| # | Test | V3-Selector-Änderung | Popup-Acknowledge-Änderung |
|:--:|------|---------------------|---------------------------|
| T1 | "Neues Spiel" öffnet One-Page + P1-Guidance | `data-selection-layout="one-page-period-roster"`; `period-select-p1/p2` sichtbar → statt `roster-card-*` | Unverändert: Popup erscheint, OK dismissed |
| T2 | 6 Period-Optionen im Dropdown | `page.locator('[data-testid="period-select-p1"] option')` → 7 Einträge (1 Default + 6 Periods) | REWORK-R1: nach OK erscheint KEIN Guidance-Popup mehr bei Period-Selektion |
| T3 | Period wählen → Roster-Dropdown gefiltert | `selectPeriod(page, 'p1', '-745')` → `data-filter-period="-745"`; `army-roster-select-p1` hat 1 Option + Default; `data-roster-count="1"` | REWORK-R1: kein Re-Open von P1-Guidance nach Period-Wechsel |
| T4 | Roster wählen → Detailkarte | `selectRoster(page, 'p1', ASSYRIAN)` → `selected-army-card-p1` sichtbar; `data-roster-id`/`data-points="200"`/`data-effective-year="-745"`; `btn-confirm-p1` enabled | — |
| T5 | P1 bestätigen → Popup P2 | `btn-confirm-p1` click → `modal-army-guidance[data-popup-type="army-selection-p2"]`; btn-confirm-p1 hidden; btn-change-roster-p1 visible | Unverändert |
| T6 | P2-Guidance OK → P2-Period | `btn-popup-ok` → Popup weg; `selectPeriod(page, 'p2', '-999')` → Bedouin; P1-Spalte read-only (Dropdowns disabled) | REWORK-R1: P2-Guidance acknowledged → kein Re-Open |
| T7 | P2-Roster wählen → P2-Karte | `selectRoster(page, 'p2', BEDOUIN)` → `selected-army-card-p2` gefüllt; `btn-confirm-p2` enabled | — |
| T8 | btn-start-setup IMMER disabled | `btn-start-setup` hasAttribute('disabled') bei valid+confirmed | Unverändert |
| T9 | Detailkarte: Commander, Budget, Options, Units | `selected-army-card-p1` enthält Commander, Budget-Trace, Unit-Tabelle, Options-Trace | — |
| T10 | Popup-Flow: Summary → setup | Beide confirmed → Summary (`army-selection-summary`) → `btn-popup-confirm` → setup-handoff → `btn-popup-ok` → `data-screen="setup"` | Unverändert |
| T11 | Zurück → Start | `btn-back-army-selection` → `data-screen="start"` | Unverändert |
| T12 | Keyboard: Tab auf Period-Dropdown, Enter wählt | Tab zu `period-select-p1` (statt `btn-select-roster-*`) → Enter wählt erste Option | — |

**T1 (komplett neu):**
```ts
test('T1: "Neues Spiel" öffnet One-Page Army-Selection + P1-Guidance-Popup, KEIN Toast', async ({ page }) => {
  await page.goto('/');
  await page.click('[data-testid="btn-new-game"]');
  await expect(page.locator('[data-screen="army-selection"]')).toBeVisible();
  // P1-Guidance-Popup blockiert
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toBeVisible();
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-p1');
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
  // One-Page-Layout sichtbar
  await expect(page.locator('[data-selection-layout="one-page-period-roster"]')).toBeVisible();
  await expect(page.locator('[data-testid="period-select-p1"]')).toBeVisible();
  await expect(page.locator('[data-testid="period-select-p2"]')).toBeVisible();
  // Keine v2 Roster-Cards
  await expect(page.locator('[data-testid^="roster-card-"]')).toHaveCount(0);
  await expect(page.locator('[data-testid="transient-message"]')).toHaveCount(0);
});
```

**T2:**
```ts
test('T2: Period-Dropdown enthält 6 Optionen mit echten Year-Werten', async ({ page }) => {
  await openArmySelection(page);
  const options = page.locator('[data-testid="period-select-p1"] option');
  await expect(options).toHaveCount(7); // 1 Default + 6 Periods
  const values = await options.evaluateAll((els: HTMLOptionElement[]) => els.map(e => e.value).filter(v => v !== ''));
  expect(values).toEqual(['-2700', '-999', '-935', '-745', '-600', '-334']);
});
```

**T3:**
```ts
test('T3: Period -745 wählen → Roster-Dropdown zeigt NUR Assyrian', async ({ page }) => {
  await openArmySelection(page);
  await selectPeriod(page, 'p1', '-745');
  // REWORK-R1: Guidance-Popup erscheint NICHT erneut (acknowledged)
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
  await expect(page.locator('[data-testid="period-select-p1"]')).toHaveAttribute('data-filter-period', '-745');
  const rosterOptions = page.locator('[data-testid="army-roster-select-p1"] option');
  await expect(rosterOptions).toHaveCount(2); // 1 Default + 1 Assyrian
  await expect(page.locator('[data-testid="army-roster-select-p1"]')).toHaveAttribute('data-roster-count', '1');
  await expect(page.locator('[data-testid="army-roster-select-p1"] option[value=""]')).toHaveCount(1);
  await expect(page.locator(`[data-testid="army-roster-select-p1"] option[value="${ASSYRIAN}"]`)).toBeVisible();
});
```

**T4–T12 analog umgeschrieben.** (Siehe unten für konkrete Selector-Mappings)

### `tests/visual/army-selection-rework.spec.ts` (Rewrite, 155→~95 Z)

**v2 → v3 Selector-Mapping:**
| v2 Selector | v3 Selector |
|---|---|
| `btn-select-roster-{id}` | `page.selectOption('[data-testid="army-roster-select-p1"]', id)` |
| `roster-card-{id}` | `[data-testid="selected-army-card-p1"][data-roster-id="{id}"]` |
| `[data-testid="player-indicator-p2"]` | `[data-testid="selected-army-card-p2"]` (P2-Karte sichtbar = P2 aktiv) |
| `btn-change-p1` | `btn-change-roster-p1` (Alias, beide funktionieren) |

**T13 (Spiegelmatch):**
```ts
test('T13: Spiegelmatch — P1+P2 wählen beide Assyrian; beide Karten sichtbar; Summary → setup', async ({ page }) => {
  await openArmySelection(page);
  // P1: Period -745 → Assyrian → Confirm
  await selectPeriod(page, 'p1', '-745');
  await selectRoster(page, 'p1', ASSYRIAN);
  await expect(page.locator('[data-testid="transient-message"]')).toContainText('Spieler 1 wählt Assyrian');
  await page.click('[data-testid="btn-confirm-p1"]');
  // REWORK-D: P2-Guidance erscheint
  await expect(page.locator('[data-testid="modal-army-guidance"][data-popup-type="army-selection-p2"]')).toBeVisible();
  await page.click('[data-testid="btn-popup-ok"]');
  // P2: Period -745 → Assyrian (Spiegelmatch)
  await selectPeriod(page, 'p2', '-745');
  await selectRoster(page, 'p2', ASSYRIAN);
  await expect(page.locator('[data-testid="selected-army-card-p2"]')).toHaveAttribute('data-roster-id', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p2"]');
  // Summary
  const modal = page.locator('[data-testid="modal-army-guidance"]');
  await expect(modal).toHaveAttribute('data-popup-type', 'army-selection-summary');
  await expect(modal.locator('[data-testid="army-summary-p1"]')).toContainText('Assyrian');
  await expect(modal.locator('[data-testid="army-summary-p2"]')).toContainText('Assyrian');
  // Confirm → setup-handoff → setup
  await page.click('[data-testid="btn-popup-confirm"]');
  await expect(modal).toHaveAttribute('data-popup-type', 'setup-handoff');
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-screen="setup"]')).toBeVisible();
});
```

**T14 (Confirm-Pflicht):**
```ts
test('T14: Summary erscheint NICHT ohne P2-Confirm', async ({ page }) => {
  await openArmySelection(page);
  await selectPeriod(page, 'p1', '-745');
  await selectRoster(page, 'p1', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p1"]');
  await expect(page.locator('[data-testid="modal-army-guidance"][data-popup-type="army-selection-p2"]')).toBeVisible();
  await page.click('[data-testid="btn-popup-ok"]');
  // P2: select NUR, nicht confirm
  await selectPeriod(page, 'p2', '-999');
  await selectRoster(page, 'p2', BEDOUIN);
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0); // KEIN Summary
  await expect(page.locator('[data-testid="btn-confirm-p2"]')).toBeEnabled();
  await expect(page.locator('[data-testid="btn-start-setup"]')).toBeDisabled();
});
```

**T15 (Change-E2E):** Analog umgeschrieben — `btn-change-roster-p1` statt `btn-change-p1`.

### `tests/visual/army-selection-popup.spec.ts` (Selectoren-Updates, 191→~195 Z)

**Änderungen NUR an den Selektor-Referenzen — Popup-Logik UNVERÄNDERT:**

| Alte Referenz | Neue Referenz |
|---|---|
| `btn-select-roster-{id}` (click) | `page.selectOption('[data-testid="army-roster-select-p1/p2"]', id)` |
| `roster-card-{id}` (data-selection-state prüfen) | `[data-testid="selected-army-card-p1/p2"][data-roster-id="{id}"]` |
| `[data-testid="player-indicator-p2"]` | `[data-testid="selected-army-card-p2"]` (für P2-Aktivität) |

**T17–T26: Popup-Attribute, ARIA, Fokus/Escape, T24 (Invalid via `window.__popupManager__`) → UNVERÄNDERT.**

**Setup-Helper `openArmySelection()` und `setupBothConfirmed()` — Selectoren updaten:**

```ts
async function openArmySelection(page: Page): Promise<void> {
  await page.goto('/');
  await page.click('[data-testid="btn-new-game"]');
  await expect(page.locator('[data-screen="army-selection"]')).toBeVisible();
}

async function setupBothConfirmed(page: Page): Promise<void> {
  await openArmySelection(page);
  await page.click('[data-testid="btn-popup-ok"]'); // P1-Guidance
  await selectPeriod(page, 'p1', '-745');
  await selectRoster(page, 'p1', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p1"]');
  await page.click('[data-testid="btn-popup-ok"]'); // P2-Guidance
  await selectPeriod(page, 'p2', '-999');
  await selectRoster(page, 'p2', BEDOUIN);
  await page.click('[data-testid="btn-confirm-p2"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-summary');
}
```

## ERLAUBTE NEBENPRODUKTE

- Playwright-Test-Reports in `test-results/` (automatisch)
- Playwright-Screenshots in `test-results/` (automatisch)

## ERWARTETE AENDERUNGEN

1. **Playwright-Interaktionstests auf v3 synchronisiert**: Alle v2-Selectoren (`roster-card-*`, `btn-select-roster-*`, `player-indicator-*`, `btn-roster-details-*`, `data-commander-info`, `data-active-player`) → v3-Selectoren (`period-select-p1/p2`, `army-roster-select-p1/p2`, `selected-army-card-p1/p2`). Popup-Acknowledge-Flow integriert (Guidance erscheint NICHT erneut nach btn-popup-ok + Selektion). I10 (click+expect), I11 (100% grün), I13 (data-testid). Keyboard-Test auf Dropdown statt Card-Klick.

## ALLOWLIST

```
tests/visual/army-selection.spec.ts
tests/visual/army-selection-rework.spec.ts
tests/visual/army-selection-popup.spec.ts
```

## SPEC_BRIEF-Referenzen

- `SPEC_BRIEF_G2.md` §G2-V3-D (Playwright E2E Tests)
- `INTERACTION_BRIEF_G2.md` §ONE-PAGE PERIOD/ROSTER SELECTION §UI-FLOW (Zeilen #1–#11)
- `INTERACTION_BRIEF_G2.md` §ONE-PAGE PERIOD/ROSTER SELECTION §DOM-ATTRIBUTE
- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW (Zeilen #1–#15 — unverändert)
- `INTERACTION_BRIEF_G2.md` §POPUP-DOM-ATTRIBUTE (data-popup-type, aria-modal, data-testid)
- `INTERACTION_BRIEF_G2.md` §TRANSIENT-EVENTS (Toast-Texte für Assertions)
- Temp: `subtask-G2-REWORK-R1.md` (Popup-Acknowledge-Flow)
- Temp: `subtask-G2-REWORK-R2.md` (Neue DOM-Attribute: id, aria-label, label-for)

## TEST-SZENARIEN (Playwright — 100% grün)

```bash
npx playwright test tests/visual/army-selection.spec.ts
npx playwright test tests/visual/army-selection-rework.spec.ts
npx playwright test tests/visual/army-selection-popup.spec.ts
```

- Alle 3 Testdateien 100% grün (T1–T12 + T13–T15 + T17–T26)
- Jeder Test verwendet click+expect oder selectOption+expect (I10)
- Kein Test verlässt sich NUR auf toBeVisible (I11)
- Alle Selektoren nutzen data-testid (I13)
- REWORK-R1: Guidance-Popup erscheint NICHT erneut nach btn-popup-ok + Period-Wechsel (neu in T3, T6)
- REWORK-R2: Dropdowns haben id + aria-label (nicht direkt getestet, aber data-testid greift)
- REWORK-R3: Toast enthält "200 Punkte, 3 Corps"

## REVIEWER-BEGRUENDUNG

- **@code-reviewer**: Playwright-Tests laufen grün, I10/I11/I13 eingehalten, 200-Zeilen-Limit, keine harten Timeouts/Waits (nur locator-basierte expects)
- **@game-designer**: NEIN — reine Test-Implementierung (kein neuer UI-Code)
- **@visual-artist**: NEIN — keine neuen DOM/CSS-Änderungen
- **@rules-reviewer**: NEIN — keine @rule factIds

## 24GB-VRAM-CHECK

- Kontext: ~8K Token (INTERACTION_BRIEF UI-FLOW + bestehende Testdateien + R1/R2/R3 Task Cards lesen)
- Output: ~195 + ~95 + ~195 = ~485 Z total über 3 Dateien; max ~195 Z pro Datei ✅
- Features: 1 (Playwright-Test-Coverage) ✅
- Kein Splitting nötig ✅
