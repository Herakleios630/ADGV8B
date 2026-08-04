// Playwright-Interaktionstests (I10: click+expect/selectOption+expect; I11: 100% gruen; I13: data-testid)
// G2-V5-D: REWRITE — v5-Dreistufen (Period→SubPeriod→Roster) auf Named-Period-Strings.
// v3-Filter-Attribut/Jahr-Werte/BC-Toast-Referenzen ENTFERNT. Popup-Flow: Guidance → Summary → setup-handoff → setup.
// @source INTERACTION_BRIEF_G2.md §THREE-LEVEL UI-FLOW #1–#14 | §POPUP-UI-FLOW #1–#17 | SPEC_BRIEF_G2.md §G2-V5-D
import { test, expect, type Page } from '@playwright/test';
// Reale Roster-IDs aus data/prebuilt-armies/ (SPEC_BRIEF_G2.md §Datenbasis)
const ASSYRIAN = 'roster.09-assyrian-empire-sargonid.200';
const BEDOUIN = 'roster.17-ancient-bedouin.200';
const PHOENICIAN_EARLY = 'roster.32-phoenicians-of-cyprus-early.200';

/** Flow: App laden → "Neues Spiel" → P1-Guidance-Popup dismissen. Resultat: One-Page-Layout aktiv. @source INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW #1–#2 */
async function openArmySelection(page: Page): Promise<void> {
  await page.goto('/');
  await page.click('[data-testid="btn-new-game"]');
  await expect(page.locator('[data-testid="screen-army-selection"]')).toBeVisible();
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-p1');
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
}
/** native <select>-Helfer — String-Werte (Named Period/SubPeriod/rosterId). @source INTERACTION_BRIEF_G2.md §THREE-LEVEL UI-FLOW */
async function selectPeriod(page: Page, player: 'p1' | 'p2', period: string): Promise<void> {
  await page.selectOption(`[data-testid="period-select-${player}"]`, period);
}
async function selectSubPeriod(page: Page, player: 'p1' | 'p2', subPeriod: string): Promise<void> {
  await page.selectOption(`[data-testid="subperiod-select-${player}"]`, subPeriod);
}
async function selectRoster(page: Page, player: 'p1' | 'p2', rosterId: string): Promise<void> {
  await page.selectOption(`[data-testid="army-roster-select-${player}"]`, rosterId);
}

test('T1: One-Page-Layout; Period-Dropdowns 7 Optionen; SubPeriod/Roster leer; Confirm disabled', async ({ page }) => {
  await openArmySelection(page);
  await expect(page.locator('[data-selection-layout="one-page-period-roster"]')).toBeVisible();
  await expect(page.locator('[data-testid="period-select-p1"] option:not([value=""])')).toHaveCount(7);
  await expect(page.locator('[data-testid="period-select-p2"] option:not([value=""])')).toHaveCount(7);
  await expect(page.locator('[data-testid="subperiod-select-p1"] option:not([value=""])')).toHaveCount(0);
  await expect(page.locator('[data-testid="army-roster-select-p1"] option:not([value=""])')).toHaveCount(0);
  await expect(page.locator('[data-testid="selected-army-card-p1"]')).toHaveCount(0);
  await expect(page.locator('[data-testid="btn-confirm-p1"]')).toBeDisabled();
  await expect(page.locator('[data-testid="btn-confirm-p2"]')).toBeDisabled();
});

test('T2: P1-Period "Ancient Period" → data-selected-period; Count 6; SubPeriod 5 Optionen', async ({ page }) => {
  await openArmySelection(page);
  await selectPeriod(page, 'p1', 'Ancient Period');
  await expect(page.locator('[data-testid="period-select-p1"]')).toHaveAttribute('data-selected-period', 'Ancient Period');
  await expect(page.locator('[data-testid="period-select-p1"]')).toHaveAttribute('data-period-roster-count', '6');
  await expect(page.locator('[data-testid="subperiod-select-p1"] option:not([value=""])')).toHaveCount(5);
  await expect(page.locator('[data-testid="btn-confirm-p1"]')).toBeDisabled();
});

test('T3: P1-SubPeriod "Early Europe" → data-selected-subperiod; Roster 3 Phoenician', async ({ page }) => {
  await openArmySelection(page);
  await selectPeriod(page, 'p1', 'Ancient Period');
  await selectSubPeriod(page, 'p1', 'Early Europe');
  await expect(page.locator('[data-testid="subperiod-select-p1"]')).toHaveAttribute('data-selected-subperiod', 'Early Europe');
  await expect(page.locator('[data-testid="army-roster-select-p1"]')).toHaveAttribute('data-roster-count', '3');
  await expect(page.locator('[data-testid="army-roster-select-p1"] option:not([value=""])')).toHaveCount(3);
  await expect(page.locator('[data-testid="btn-confirm-p1"]')).toBeDisabled();
});

test('T4: P1-Roster Phoenician Early → Detailkarte; btn-confirm-p1 enabled', async ({ page }) => {
  await openArmySelection(page);
  await selectPeriod(page, 'p1', 'Ancient Period');
  await selectSubPeriod(page, 'p1', 'Early Europe');
  await selectRoster(page, 'p1', PHOENICIAN_EARLY);
  const card = page.locator('[data-testid="selected-army-card-p1"]');
  await expect(card).toBeVisible();
  await expect(card).toHaveAttribute('data-roster-id', PHOENICIAN_EARLY);
  await expect(card).toHaveAttribute('data-points', '200');
  await expect(card).toHaveAttribute('data-roster-options', '7');
  await expect(card).toContainText('Phoenicians of Cyprus (Early)');
  await expect(card).toContainText('200 Pkt');
  await expect(card).toContainText('3 Corps');
  await expect(page.locator('[data-testid="btn-confirm-p1"]')).toBeEnabled();
});

test('T5: Leere SubPeriod "Ancient Egypt" → Empty-State; Confirm disabled', async ({ page }) => {
  await openArmySelection(page);
  await selectPeriod(page, 'p1', 'Ancient Period');
  await selectSubPeriod(page, 'p1', 'Ancient Egypt');
  await expect(page.locator('[data-testid="subperiod-select-p1"]')).toHaveAttribute('data-selected-subperiod', 'Ancient Egypt');
  await expect(page.locator('[data-testid="army-roster-select-p1"] option:not([value=""])')).toHaveCount(0);
  await expect(page.locator('[data-testid="army-empty-state"][data-player="P1"]')).toContainText('Keine fertigen Roster für diese Sub-Periode.');
  await expect(page.locator('[data-testid="btn-confirm-p1"]')).toBeDisabled();
});

test('T6: btn-confirm-p1 → Popup army-selection-p2; P1 read-only', async ({ page }) => {
  await openArmySelection(page);
  await selectPeriod(page, 'p1', 'Ancient Period');
  await selectSubPeriod(page, 'p1', 'Sumer & Babylon');
  await selectRoster(page, 'p1', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p1"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-p2');
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-testid="period-select-p1"]')).toBeDisabled();
  await expect(page.locator('[data-testid="subperiod-select-p1"]')).toBeDisabled();
  await expect(page.locator('[data-testid="army-roster-select-p1"]')).toBeDisabled();
  await expect(page.locator('[data-testid="selected-army-card-p1"]')).toHaveAttribute('data-selection-state', 'confirmed');
});

test('T7: P2-Dreistufen → Detailkarte P2; btn-confirm-p2 enabled', async ({ page }) => {
  await openArmySelection(page);
  await selectPeriod(page, 'p1', 'Ancient Period');
  await selectSubPeriod(page, 'p1', 'Sumer & Babylon');
  await selectRoster(page, 'p1', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p1"]');
  await page.click('[data-testid="btn-popup-ok"]'); // P2-Guidance dismissen
  await selectPeriod(page, 'p2', 'Ancient Period');
  await selectSubPeriod(page, 'p2', 'Middle East');
  await selectRoster(page, 'p2', BEDOUIN);
  const card = page.locator('[data-testid="selected-army-card-p2"]');
  await expect(card).toBeVisible();
  await expect(card).toHaveAttribute('data-roster-id', BEDOUIN);
  await expect(page.locator('[data-testid="btn-confirm-p2"]')).toBeEnabled();
});

test('T8: btn-start-setup IMMER disabled (Summary ist einziger Weg)', async ({ page }) => {
  await openArmySelection(page);
  await expect(page.locator('[data-testid="btn-start-setup"]')).toHaveAttribute('disabled', '');
  await selectPeriod(page, 'p1', 'Ancient Period');
  await selectSubPeriod(page, 'p1', 'Early Europe');
  await selectRoster(page, 'p1', PHOENICIAN_EARLY);
  await page.click('[data-testid="btn-confirm-p1"]');
  await page.click('[data-testid="btn-popup-ok"]');
  await selectPeriod(page, 'p2', 'Ancient Period');
  await selectSubPeriod(page, 'p2', 'Middle East');
  await selectRoster(page, 'p2', BEDOUIN);
  await page.click('[data-testid="btn-confirm-p2"]');
  await expect(page.locator('[data-testid="btn-start-setup"]')).toHaveAttribute('disabled', '');
});

test('T9: Beide confirmed → Summary → Bestätigen → setup-handoff → OK → setup', async ({ page }) => {
  await openArmySelection(page);
  await selectPeriod(page, 'p1', 'Ancient Period');
  await selectSubPeriod(page, 'p1', 'Sumer & Babylon');
  await selectRoster(page, 'p1', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p1"]');
  await page.click('[data-testid="btn-popup-ok"]');
  await selectPeriod(page, 'p2', 'Ancient Period');
  await selectSubPeriod(page, 'p2', 'Middle East');
  await selectRoster(page, 'p2', BEDOUIN);
  await page.click('[data-testid="btn-confirm-p2"]');
  const modal = page.locator('[data-testid="modal-army-guidance"]');
  await expect(modal).toHaveAttribute('data-popup-type', 'army-selection-summary');
  await page.click('[data-testid="btn-popup-confirm"]');
  await expect(modal).toHaveAttribute('data-popup-type', 'setup-handoff');
  await expect(modal).toContainText('Armeen bestätigt. Setup beginnt.');
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-screen="setup"]')).toBeVisible();
  await expect(modal).toHaveCount(0);
});

test('T10: Zurueck → START-Screen', async ({ page }) => {
  await openArmySelection(page);
  await page.click('[data-testid="btn-back-army-selection"]');
  await expect(page.locator('[data-testid="start-screen"]')).toHaveAttribute('data-screen', 'start');
});
