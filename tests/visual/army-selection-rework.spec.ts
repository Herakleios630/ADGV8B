// Playwright-Interaktionstests (I10: click+expect/selectOption+expect; I11: 100% gruen; I13: data-testid)
// G2-V5-D: REWRITE — Spiegelmatch, Confirm-Pflicht, Change-E2E und Period/SubPeriod-Reset auf
// v5-Dreistufen (Named Periods). v3-Filter-Attribut/Jahr-Werte/BC-Toast-Referenzen ENTFERNT.
// @source INTERACTION_BRIEF_G2.md §THREE-LEVEL UI-FLOW | §POPUP-UI-FLOW | §ECHTE ROSTER | SPEC_BRIEF_G2.md §G2-V5-D
import { test, expect, type Page } from '@playwright/test';
// Reale Roster-IDs aus data/prebuilt-armies/ (SPEC_BRIEF_G2.md §Datenbasis)
const ASSYRIAN = 'roster.09-assyrian-empire-sargonid.200';
const BEDOUIN = 'roster.17-ancient-bedouin.200';
const PHOENICIAN_EARLY = 'roster.32-phoenicians-of-cyprus-early.200';
const INDUS = 'roster.34-indus-valley.200';

/** Flow: App laden → "Neues Spiel" → P1-Guidance-Popup dismissen. @source INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW #1–#2 */
async function openArmySelection(page: Page): Promise<void> {
  await page.goto('/');
  await page.click('[data-testid="btn-new-game"]');
  await expect(page.locator('[data-testid="screen-army-selection"]')).toBeVisible();
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-p1');
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
}
/** native <select>-Helfer — String-Werte (v5-Dreistufen). @source INTERACTION_BRIEF_G2.md §THREE-LEVEL UI-FLOW */
async function selectPeriod(page: Page, player: 'p1' | 'p2', period: string): Promise<void> {
  await page.selectOption(`[data-testid="period-select-${player}"]`, period);
}
async function selectSubPeriod(page: Page, player: 'p1' | 'p2', subPeriod: string): Promise<void> {
  await page.selectOption(`[data-testid="subperiod-select-${player}"]`, subPeriod);
}
async function selectRoster(page: Page, player: 'p1' | 'p2', rosterId: string): Promise<void> {
  await page.selectOption(`[data-testid="army-roster-select-${player}"]`, rosterId);
}

test('T11: Spiegelmatch — P1+P2 beide Assyrian via Dreistufen → Summary → setup', async ({ page }) => {
  await openArmySelection(page);
  await selectPeriod(page, 'p1', 'Ancient Period');
  await selectSubPeriod(page, 'p1', 'Sumer & Babylon');
  await selectRoster(page, 'p1', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p1"]');
  await page.click('[data-testid="btn-popup-ok"]'); // P2-Guidance dismissen
  await selectPeriod(page, 'p2', 'Ancient Period');
  await selectSubPeriod(page, 'p2', 'Sumer & Babylon');
  await selectRoster(page, 'p2', ASSYRIAN);
  await expect(page.locator('[data-testid="selected-army-card-p2"]')).toHaveAttribute('data-roster-id', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p2"]');
  const modal = page.locator('[data-testid="modal-army-guidance"]');
  await expect(modal).toHaveAttribute('data-popup-type', 'army-selection-summary');
  await expect(modal.locator('[data-testid="army-summary-p1"]')).toContainText('Assyrian Empire and Sargonid');
  await expect(modal.locator('[data-testid="army-summary-p2"]')).toContainText('Assyrian Empire and Sargonid');
  await page.click('[data-testid="btn-popup-confirm"]');
  await expect(modal).toHaveAttribute('data-popup-type', 'setup-handoff');
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-screen="setup"]')).toBeVisible();
  await expect(modal).toHaveCount(0);
});

test('T12: Confirm-Pflicht — Nur P1 confirmed → Popup army-selection-p2, KEIN Summary', async ({ page }) => {
  await openArmySelection(page);
  await selectPeriod(page, 'p1', 'Ancient Period');
  await selectSubPeriod(page, 'p1', 'Sumer & Babylon');
  await selectRoster(page, 'p1', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p1"]');
  const modal = page.locator('[data-testid="modal-army-guidance"]');
  await expect(modal).toHaveAttribute('data-popup-type', 'army-selection-p2');
  await expect(modal).not.toHaveAttribute('data-popup-type', 'army-selection-summary');
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
  // P2 hat noch keine Auswahl getroffen → Confirm-Pflicht: btn-confirm-p2 bleibt disabled
  await expect(page.locator('[data-testid="btn-confirm-p2"]')).toBeDisabled();
  await expect(page.locator('[data-testid="btn-start-setup"]')).toHaveAttribute('disabled', '');
});

test('T13: Change-E2E — Summary "Ändern" → P1 ändert via Dreistufen (Period→SubPeriod→Roster)', async ({ page }) => {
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
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-summary');
  await page.click('[data-testid="btn-popup-change"]'); // Summary schliessen → Edit-Buttons freigeben
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
  await page.click('[data-testid="btn-change-roster-p1"]'); // EDIT_ARMY
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-p1');
  await page.click('[data-testid="btn-popup-ok"]');
  await selectPeriod(page, 'p1', 'Ancient Period'); // Periode (bleibt) — Dreistufen-Start
  await selectSubPeriod(page, 'p1', 'Early Asia');
  await selectRoster(page, 'p1', INDUS);
  await expect(page.locator('[data-testid="selected-army-card-p1"]')).toHaveAttribute('data-roster-id', INDUS);
  await page.click('[data-testid="btn-confirm-p1"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-summary');
  await expect(page.locator('[data-testid="army-summary-p1"]')).toContainText('Indus Valley');
});

test('T14: Period-Wechsel reset SubPeriod+Roster (Classical nach Auswahl)', async ({ page }) => {
  await openArmySelection(page);
  await selectPeriod(page, 'p1', 'Ancient Period');
  await selectSubPeriod(page, 'p1', 'Early Europe');
  await selectRoster(page, 'p1', PHOENICIAN_EARLY);
  await expect(page.locator('[data-testid="selected-army-card-p1"]')).toBeVisible();
  await selectPeriod(page, 'p1', 'Classical');
  await expect(page.locator('[data-testid="period-select-p1"]')).toHaveAttribute('data-selected-period', 'Classical');
  await expect(page.locator('[data-testid="period-select-p1"]')).toHaveAttribute('data-period-roster-count', '0');
  await expect(page.locator('[data-testid="subperiod-select-p1"]')).toHaveAttribute('data-selected-subperiod', '');
  await expect(page.locator('[data-testid="subperiod-select-p1"] option:not([value=""])')).toHaveCount(0);
  await expect(page.locator('[data-testid="army-roster-select-p1"]')).toHaveAttribute('data-roster-count', '0');
  await expect(page.locator('[data-testid="selected-army-card-p1"]')).toHaveCount(0);
  await expect(page.locator('[data-testid="btn-confirm-p1"]')).toBeDisabled();
  await expect(page.locator('[data-testid="army-empty-state"][data-player="P1"]')).toContainText('Bitte zuerst eine Sub-Periode wählen.');
});

test('T15: SubPeriod-Wechsel reset Roster (Sumer & Babylon nach Early Europe)', async ({ page }) => {
  await openArmySelection(page);
  await selectPeriod(page, 'p1', 'Ancient Period');
  await selectSubPeriod(page, 'p1', 'Early Europe');
  await selectRoster(page, 'p1', PHOENICIAN_EARLY);
  await expect(page.locator('[data-testid="selected-army-card-p1"]')).toBeVisible();
  await selectSubPeriod(page, 'p1', 'Sumer & Babylon');
  await expect(page.locator('[data-testid="subperiod-select-p1"]')).toHaveAttribute('data-selected-subperiod', 'Sumer & Babylon');
  await expect(page.locator('[data-testid="army-roster-select-p1"]')).toHaveAttribute('data-roster-count', '1');
  await expect(page.locator('[data-testid="selected-army-card-p1"]')).toHaveCount(0);
  await expect(page.locator('[data-testid="btn-confirm-p1"]')).toBeDisabled();
  await expect(page.locator('[data-testid="army-empty-state"][data-player="P1"]')).toContainText('Auswahl zurückgesetzt — Periode/Sub-Periode geändert.');
});

test('T16: Gleiche-Roster — P1+P2 beide Phoenician Early → beide Karten → Summary → setup', async ({ page }) => {
  await openArmySelection(page);
  await selectPeriod(page, 'p1', 'Ancient Period');
  await selectSubPeriod(page, 'p1', 'Early Europe');
  await selectRoster(page, 'p1', PHOENICIAN_EARLY);
  await page.click('[data-testid="btn-confirm-p1"]');
  await page.click('[data-testid="btn-popup-ok"]');
  await selectPeriod(page, 'p2', 'Ancient Period');
  await selectSubPeriod(page, 'p2', 'Early Europe');
  await selectRoster(page, 'p2', PHOENICIAN_EARLY);
  await expect(page.locator('[data-testid="selected-army-card-p1"]')).toHaveAttribute('data-roster-id', PHOENICIAN_EARLY);
  await expect(page.locator('[data-testid="selected-army-card-p2"]')).toHaveAttribute('data-roster-id', PHOENICIAN_EARLY);
  await page.click('[data-testid="btn-confirm-p2"]');
  const modal = page.locator('[data-testid="modal-army-guidance"]');
  await expect(modal).toHaveAttribute('data-popup-type', 'army-selection-summary');
  await page.click('[data-testid="btn-popup-confirm"]');
  await expect(modal).toHaveAttribute('data-popup-type', 'setup-handoff');
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-screen="setup"]')).toBeVisible();
  await expect(modal).toHaveCount(0);
});
