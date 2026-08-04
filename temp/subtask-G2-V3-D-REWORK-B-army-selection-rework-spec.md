@gate: G2
@subtask: G2-V3-D-REWORK-B
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: G2-V3-C (Integration wired), G2-V3-D-REWORK-A (army-selection.spec.ts migriert — shared helpers/constants)
@reviewers: @code-reviewer, @game-tester
@rework-scope: Nur `tests/visual/army-selection-rework.spec.ts` — T13–T16 von v2-Kartenflow auf v3-One-Page-Dropdowns migrieren. R2C-T17–T19 unveraendert belassen. Keine Produktionsdatei.

# Task Card: G2-V3-D-REWORK-B — army-selection-rework.spec.ts: T13–T16 auf One-Page-Dropdowns migrieren

> **Rework-Grund:** Spiegelmatch, Confirm-Pflicht, Change-E2E (T13–T16) verwenden noch v2-Selectoren
> (`btn-select-roster-*`, `roster-card-*`, `btn-change-p1/p2`, `player-indicator-p2`).
> Diese Card migriert NUR `tests/visual/army-selection-rework.spec.ts` T13–T16 auf v3-`selectOption`-Flow.
> R2C-T17–T19 (bereits v3) bleiben UNVERAENDERT.

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `tests/visual/army-selection-rework.spec.ts` | AENDERN | 200 | 200 | ≤200 |

## ERWARTETE EXPORTE/SCHLUESSEL

### Roster-Konstanten + Imports (unveraendert)

```ts
import { test, expect, type Page } from '@playwright/test';

const ASSYRIAN = 'roster.09-assyrian-empire-sargonid.200';
const BEDOUIN = 'roster.17-ancient-bedouin.200';
const INDUS = 'roster.34-indus-valley.200';
```

### Hilfsfunktionen (ERSETZEN — identisch zu D-REWORK-A)

```ts
/** Flow: App laden → "Neues Spiel" → P1-Guidance-Popup dismissen.
 *  Resultat: army-selection Screen sichtbar, One-Page-Layout aktiv.
 *  @source INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW #1–#2 */
async function openArmySelection(page: Page): Promise<void> {
  await page.goto('/');
  await page.click('[data-testid="btn-new-game"]');
  await expect(page.locator('[data-testid="screen-army-selection"]')).toBeVisible();
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toBeVisible();
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
}

/** native <select> Helfer */
async function selectPeriod(page: Page, player: 'p1' | 'p2', period: string): Promise<void> {
  await page.selectOption(`[data-testid="period-select-${player}"]`, period);
}
async function selectRoster(page: Page, player: 'p1' | 'p2', rosterId: string): Promise<void> {
  await page.selectOption(`[data-testid="army-roster-select-${player}"]`, rosterId);
}
```

### T13 (MIGRIERT: Spiegelmatch — P1+P2 gleicher Roster via Dropdowns)

**ALT (v2 — ENTFALLEN):**
- `page.click('[data-testid="btn-select-roster-ASSYRIAN"]')` fuer beide
- `player-indicator-p2[data-active-player]`
- `roster-card-*[data-selection-state]`

**NEU (v3 — ERSETZT):**
```ts
test('T13: Spiegelmatch — P1+P2 waehlen Assyrian via Dropdown; Summary zeigt beide Namen; Confirm → setup', async ({ page }) => {
  // INTERACTION_BRIEF v3 §ECHTE ROSTER: P2 darf denselben Roster waehlen.
  // POPUP-ZUSTAENDE #3: Summary mit beiden Namen; #5: setup-handoff → START_SETUP
  await openArmySelection(page);
  // P1: Assyrian waehlen + bestaetigen
  await selectPeriod(page, 'p1', '-745');
  await selectRoster(page, 'p1', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p1"]');
  await expect(page.locator('[data-testid="transient-message"]')).toContainText('Spieler 1 hat Assyrian Empire');
  // P2-Guidance-Popup erscheint nach P1-Confirm → dismissen
  await expect(page.locator('[data-testid="modal-army-guidance"][data-popup-type="army-selection-p2"]')).toBeVisible();
  await page.click('[data-testid="btn-popup-ok"]');
  // P2: DENSELBEN Roster waehlen (Spiegelmatch)
  await selectPeriod(page, 'p2', '-745');
  await selectRoster(page, 'p2', ASSYRIAN);
  // P2-Detailkarte sichtbar (Spiegelmatch)
  const p2Card = page.locator('[data-testid="selected-army-card-p2"]');
  await expect(p2Card).toBeVisible();
  await expect(p2Card).toHaveAttribute('data-roster-id', ASSYRIAN);
  // P2 bestaetigen → Summary-Popup erscheint
  await page.click('[data-testid="btn-confirm-p2"]');
  const modal = page.locator('[data-testid="modal-army-guidance"]');
  await expect(modal).toHaveAttribute('data-popup-type', 'army-selection-summary');
  // Spiegelmatch: beide Spieler derselbe Name
  await expect(modal.locator('[data-testid="army-summary-p1"]')).toContainText('Assyrian Empire');
  await expect(modal.locator('[data-testid="army-summary-p2"]')).toContainText('Assyrian Empire');
  // Summary Confirm → setup-handoff → OK → setup
  await page.click('[data-testid="btn-popup-confirm"]');
  await expect(modal).toHaveAttribute('data-popup-type', 'setup-handoff');
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-screen="setup"]')).toBeVisible();
  await expect(modal).toHaveCount(0);
});
```

### T14 (MIGRIERT: Confirm-Pflicht — Summary erst nach P2-Confirm)

**ALT (v2 — ENTFALLEN):** `btn-select-roster-*` clicks, `player-indicator-p2`

**NEU (v3 — ERSETZT):**
```ts
test('T14: P2-Confirm-Pflicht — Summary erscheint NICHT ohne P2-Confirm (nur selected)', async ({ page }) => {
  // INTERACTION_BRIEF v3: Summary wird erst NACH confirmedP1 && confirmedP2 geoeffnet.
  await openArmySelection(page);
  // P1: select + confirm via Dropdown
  await selectPeriod(page, 'p1', '-745');
  await selectRoster(page, 'p1', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p1"]');
  // P2-Guidance-Popup erscheint → dismissen
  await expect(page.locator('[data-testid="modal-army-guidance"][data-popup-type="army-selection-p2"]')).toBeVisible();
  await page.click('[data-testid="btn-popup-ok"]');
  // P2-Dropdowns enabled nach P1-Confirm
  await expect(page.locator('[data-testid="period-select-p2"]')).toBeEnabled();
  await expect(page.locator('[data-testid="army-roster-select-p2"]')).toBeEnabled();
  // P2: select Bedouin (NICHT confirm)
  await selectPeriod(page, 'p2', '-999');
  await selectRoster(page, 'p2', BEDOUIN);
  // Summary-Popup darf NICHT erscheinen (confirmedP2=false → resolvePopupState null)
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
  // P2 kann noch confirmen
  await expect(page.locator('[data-testid="btn-confirm-p2"]')).toBeVisible();
  await expect(page.locator('[data-testid="btn-confirm-p2"]')).toBeEnabled();
  // Toast "Beide Armeen bestaetigt" darf NICHT erscheinen
  await expect(page.locator('[data-testid="transient-message"]')).not.toContainText('Beide Armeen bestaetigt');
  // btn-start-setup IMMER disabled
  await expect(page.locator('[data-testid="btn-start-setup"]')).toBeDisabled();
});
```

### T15 (MIGRIERT: P2-Confirm → Summary erscheint)

**ALT (v2 — ENTFALLEN):** `btn-select-roster-*` clicks

**NEU (v3 — ERSETZT):**
```ts
test('T15: P2-Confirm-Pflicht — Summary erscheint NACH P2-Confirm mit beiden Namen', async ({ page }) => {
  await openArmySelection(page);
  await selectPeriod(page, 'p1', '-745');
  await selectRoster(page, 'p1', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p1"]');
  // P2-Guidance-Popup → dismissen
  await expect(page.locator('[data-testid="modal-army-guidance"][data-popup-type="army-selection-p2"]')).toBeVisible();
  await page.click('[data-testid="btn-popup-ok"]');
  // P2: select + confirm
  await selectPeriod(page, 'p2', '-999');
  await selectRoster(page, 'p2', BEDOUIN);
  await expect(page.locator('[data-testid="transient-message"]')).toContainText('Spieler 2 waehlt Ancient Bedouin');
  await page.click('[data-testid="btn-confirm-p2"]');
  // Summary-Popup erscheint mit beiden Namen
  const modal = page.locator('[data-testid="modal-army-guidance"]');
  await expect(modal).toHaveAttribute('data-popup-type', 'army-selection-summary');
  await expect(modal.locator('[data-testid="army-summary-p1"]')).toBeVisible();
  await expect(modal.locator('[data-testid="army-summary-p2"]')).toBeVisible();
  await expect(page.locator('[data-testid="transient-message"]')).toContainText('Spieler 2 hat Ancient Bedouin');
});
```

### T16 (MIGRIERT: Change-E2E via Dropdowns)

**ALT (v2 — ENTFALLEN):**
- `btn-select-roster-*` clicks, `roster-card-*[data-selection-state]`, `btn-change-p1/p2`

**NEU (v3 — ERSETZT):** verwendet `btn-change-roster-p1/p2` (v3-canonical, mit v2-Alias in event-handlers)
```ts
test('T16: Change-E2E — Summary "Aendern" → P1 wechselt Roster via Dropdown → Neu-Confirm → P2 aendert → Summary → setup', async ({ page }) => {
  // INTERACTION_BRIEF v3 §POPUP-UI-FLOW #9/#10 + §UI-FLOW #9: Change via Summary-Aendern.
  await openArmySelection(page);
  // P1: Assyrian waehlen + bestaetigen
  await selectPeriod(page, 'p1', '-745');
  await selectRoster(page, 'p1', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p1"]');
  // P2-Guidance-Popup → dismissen
  await expect(page.locator('[data-testid="modal-army-guidance"][data-popup-type="army-selection-p2"]')).toBeVisible();
  await page.click('[data-testid="btn-popup-ok"]');
  // P2: Bedouin waehlen + bestaetigen → Summary-Popup erscheint
  await selectPeriod(page, 'p2', '-999');
  await selectRoster(page, 'p2', BEDOUIN);
  await page.click('[data-testid="btn-confirm-p2"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-summary');
  // Summary "Aendern" → Popup schliesst
  await page.click('[data-testid="btn-popup-change"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
  // P1 aendert seine Auswahl → btn-change-roster-p1 (v3-canonical)
  await expect(page.locator('[data-testid="btn-change-roster-p1"]')).toBeVisible();
  await page.click('[data-testid="btn-change-roster-p1"]');
  await expect(page.locator('[data-testid="transient-message"]')).toContainText('Spieler 1 aendert seine Auswahl');
  // Nach EDIT_ARMY(P1) erscheint erneut P1-Guidance-Popup → dismissen
  await expect(page.locator('[data-testid="modal-army-guidance"][data-popup-type="army-selection-p1"]')).toBeVisible();
  await page.click('[data-testid="btn-popup-ok"]');
  // P1 waehlt ANDEREN Roster (Indus) via Dropdown
  await selectPeriod(page, 'p1', '-2700');
  await selectRoster(page, 'p1', INDUS);
  await expect(page.locator('[data-testid="selected-army-card-p1"]')).toHaveAttribute('data-selection-state', 'selected');
  // P1 bestaetigt neuen Roster → beide confirmed → Summary erscheint (P1=Indus, P2=Bedouin)
  await page.click('[data-testid="btn-confirm-p1"]');
  await expect(page.locator('[data-testid="selected-army-card-p1"]')).toHaveAttribute('data-selection-state', 'confirmed');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-summary');
  // P2 aendert ebenfalls → Summary-Aendern → btn-change-roster-p2 → P2-Guidance-Popup → OK
  await page.click('[data-testid="btn-popup-change"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
  await page.click('[data-testid="btn-change-roster-p2"]');
  await expect(page.locator('[data-testid="modal-army-guidance"][data-popup-type="army-selection-p2"]')).toBeVisible();
  await page.click('[data-testid="btn-popup-ok"]');
  // P2 waehlt Assyrian + bestaetigt → Summary erscheint (P1=Indus, P2=Assyrian)
  await selectPeriod(page, 'p2', '-745');
  await selectRoster(page, 'p2', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p2"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-summary');
  // Summary Confirm → setup-handoff → OK → [data-screen="setup"]
  await page.click('[data-testid="btn-popup-confirm"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'setup-handoff');
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-screen="setup"]')).toBeVisible();
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
});
```

### R2C-T17–T19 (UNVERAENDERT — bereits v3, KEINE Aenderung)

Diese Tests bleiben vollstaendig erhalten:
- R2C-T17: P2-Dropdowns enabled NACH P1-Confirm; P1-Dropdowns disabled
- R2C-T18: Detailkarte data-option-source/target mit echten Display-Strings (Assyrian)
- R2C-T19: Statuszeile aktualisiert nach Change-E2E (EDIT_ARMY → P1-Empty-Roster)

> **Hinweis zu R2C-T19:** Dieser Test verwendet bereits `btn-change-roster-p1` (v3-canonical),
> `page.selectOption` fuer period-select + army-roster-select, und `selected-army-card-p1`.
> Er bleibt unveraendert und muss weiterhin 100% gruen sein.

---

## ERLAUBTE NEBENPRODUKTE
- Playwright-Test-Reports in `test-results/` (automatisch)
- Playwright-Screenshots in `test-results/` (automatisch)

## ERWARTETE AENDERUNGEN

1. **Hilfsfunktionen erweitern**: `selectPeriod()` + `selectRoster()` (identisch zu D-REWORK-A)
2. **T13 Spiegelmatch**: `selectOption` statt `btn-select-roster-*`; `selected-army-card-p2` statt `player-indicator-p2`
3. **T14 Confirm-Pflicht**: `selectOption` + `btn-confirm-p2` sichtbar/enabled; Summary erst nach Confirm
4. **T15 P2-Confirm**: `selectOption` fuer beide Spieler
5. **T16 Change-E2E**: `btn-change-roster-p1/p2` (v3-canonical) statt `btn-change-p1/p2`; `selectOption` fuer neue Roster-Auswahl
6. **I10/I11/I13**: Alle Tests `click+expect`/`selectOption+expect`, deterministisch, `data-testid`

## ALLOWLIST
```
tests/visual/army-selection-rework.spec.ts
```

## SPEC_BRIEF-Referenzen

- `INTERACTION_BRIEF_G2.md` v3 §ONE-PAGE PERIOD/ROSTER SELECTION §UI-FLOW (Zeilen #1–#11)
- `INTERACTION_BRIEF_G2.md` v3 §POPUP-UI-FLOW (Zeilen #1–#15)
- `INTERACTION_BRIEF_G2.md` v3 §ECHTE ROSTER — Period-Werte, Spiegelmatch erlaubt
- `INTERACTION_BRIEF_G2.md` v3 §DOM-ATTRIBUTE — `btn-change-roster-p1/p2`
- `SPEC_BRIEF_G2.md` §G2-V3-D — Playwright E2E Tests
- `GATE_PLAN_G2.md` §G2-V3-D

## TEST-SZENARIEN

```bash
npx playwright test tests/visual/army-selection-rework.spec.ts
```

- T13: P1+P2 beide Assyrian via Dropdown → Spiegelmatch → Summary → setup
- T14: Nur P1 confirmed → KEIN Summary → P2 muss confirmen koennen
- T15: P2 confirmed → Summary erscheint mit beiden Namen
- T16: Summary Aendern → `btn-change-roster-p1` → P1-Indus via Dropdown → P2-Assyrian → Summary → setup
- R2C-T17: P2-Dropdowns enabled nach P1-Confirm (unveraendert)
- R2C-T18: data-option-source/target in Detailkarte (unveraendert)
- R2C-T19: Statuszeile nach Change-E2E (unveraendert)
- **7 Tests 100% gruen (I11)**

## REVIEWER-BEGRUENDUNG

- **@code-reviewer**: Playwright-Tests gruen, I10 (click+expect/selectOption+expect), I11 (100%), I13 (data-testid), ≤200 Z, keine harten Waits
- **@game-tester**: VISUAL-CHECK [3.5] — `npx playwright test tests/visual/army-selection-rework.spec.ts` 100% gruen
- **@game-designer**: NEIN — reine Test-Migration (kein neuer UI-Code)
- **@visual-artist**: NEIN — keine DOM/CSS-Aenderungen
- **@rules-reviewer**: NEIN — keine @rule factIds

## 24GB-VRAM-CHECK

- Kontext: ~5K Token (INTERACTION_BRIEF v3 §UI-FLOW + bestehende Testdatei + DOM-Vertraege lesen)
- Output: ~180 Z in EINER Datei ✅ (≤200)
- Features: 1 (Test-Migration v2→v3 — Spiegelmatch/Confirm-Pflicht/Change-E2E) ✅
- Kein Splitting noetig ✅
