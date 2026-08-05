// Playwright-Interaktionstests (I10: click+expect; I11: 100% gruen; I13: data-testid) — Popup-E2E T17–T26.
// G2-V5-D: Selector-Updates auf v5-Dreistufen (Period→SubPeriod→Roster, String-Werte). Popup-Attribute unveraendert.
// @source INTERACTION_BRIEF_G2.md §POPUP-SPEZIFIKATION | §THREE-LEVEL UI-FLOW | SPEC_BRIEF_G2.md §G2-V5-D
import { test, expect, type Page } from '@playwright/test';

// Reale Roster-IDs aus data/prebuilt-armies/ (SPEC_BRIEF_G2.md §Datenbasis)
const ASSYRIAN = 'roster.09-assyrian-empire-sargonid.200';
const BEDOUIN = 'roster.17-ancient-bedouin.200';

/** Flow: App laden + Army-Selection oeffnen. Popup bleibt OFFEN (T17 prueft den Blockade-Zustand).
 *  @source INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW #1 */
async function openArmySelection(page: Page): Promise<void> {
  await page.goto('/');
  await page.click('[data-testid="btn-new-game"]');
  await expect(page.locator('[data-screen="army-selection"]')).toBeVisible();
}

/** Flow: beide Spieler via v5-Dreistufen bestaetigt → Summary-Popup offen.
 *  @source INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW #1–#8 | §THREE-LEVEL UI-FLOW */
async function setupBothConfirmed(page: Page): Promise<void> {
  await openArmySelection(page);
  await page.click('[data-testid="btn-popup-ok"]'); // P1-Guidance
  // P1: Period → SubPeriod → Roster (v5-Dreistufen, String-Werte)
  await page.selectOption('[data-testid="period-select-p1"]', 'Ancient Period');
  await page.selectOption('[data-testid="subperiod-select-p1"]', 'Sumer & Babylon');
  await page.selectOption('[data-testid="army-roster-select-p1"]', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p1"]');
  await page.click('[data-testid="btn-popup-ok"]'); // P2-Guidance
  // P2: Period → SubPeriod → Roster (v5-Dreistufen)
  await page.selectOption('[data-testid="period-select-p2"]', 'Ancient Period');
  await page.selectOption('[data-testid="subperiod-select-p2"]', 'Middle East');
  await page.selectOption('[data-testid="army-roster-select-p2"]', BEDOUIN);
  await page.click('[data-testid="btn-confirm-p2"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-summary');
}

// popup-title/popup-message werden via id (aria-labelledby/aria-describedby-Ziele) gerendert:
// [id^="popup-title-"] / [id^="popup-message-"]. @source INTERACTION_BRIEF_G2.md §POPUP-GRUNDATTRIBUTE

test('REWORK-T17: Army-Selection öffnet mit blockierendem Popup army-selection-p1 (G2-REWORK-D)', async ({ page }) => {
  // INTERACTION_BRIEF POPUP-ZUSTÄNDE #1 + POPUP-UI-FLOW #1: Popup blockierend, Roster-UI inert, Fokus im Dialog
  await openArmySelection(page);
  const modal = page.locator('[data-testid="modal-army-guidance"]');
  await expect(modal).toBeVisible();
  await expect(modal).toHaveAttribute('data-popup-type', 'army-selection-p1');
  await expect(modal).toHaveAttribute('role', 'dialog');
  await expect(modal).toHaveAttribute('aria-modal', 'true');
  await expect(modal.locator('[id^="popup-title-"]')).toContainText('Armee-Auswahl');
  await expect(modal.locator('[id^="popup-message-"]')).toContainText('Spieler 1, bitte Armee wählen');
  // Screen-Container ist inert, solange Popup blockiert (Fokus im Dialog = btn-popup-ok)
  await expect(page.locator('[data-testid="screen-army-selection"]')).toHaveAttribute('inert', '');
  await expect(page.locator('[data-testid="btn-popup-ok"]')).toBeFocused();
  // Nur OK-Button, kein Change/Confirm
  await expect(modal.locator('[data-testid="btn-popup-ok"]')).toBeVisible();
  await expect(modal.locator('[data-testid="btn-popup-change"]')).toHaveCount(0);
  await expect(modal.locator('[data-testid="btn-popup-confirm"]')).toHaveCount(0);
});

test('REWORK-T18: btn-popup-ok schließt Popup; Fokus auf P1-Period-Dropdown (G2-REWORK-D)', async ({ page }) => {
  // INTERACTION_BRIEF v3 §POPUP-UI-FLOW #2: Popup zu, inert weg, Fokus auf period-select-p1
  await openArmySelection(page);
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
  await expect(page.locator('[data-testid="screen-army-selection"]')).not.toHaveAttribute('inert');
  await expect(page.locator('[data-testid="period-select-p1"]')).toBeFocused();
});

test('REWORK-T19: Nach P1-Confirm → Popup army-selection-p2; P1-Detailkarte confirmed (G2-REWORK-D)', async ({ page }) => {
  // INTERACTION_BRIEF v3 §POPUP-ZUSTÄNDE #2 + §UI-FLOW #5: P1 gesperrt; P2-Guidance erscheint
  await openArmySelection(page);
  await page.click('[data-testid="btn-popup-ok"]');
  await page.selectOption('[data-testid="period-select-p1"]', 'Ancient Period');
  await page.selectOption('[data-testid="subperiod-select-p1"]', 'Sumer & Babylon');
  await page.selectOption('[data-testid="army-roster-select-p1"]', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p1"]');
  const modal = page.locator('[data-testid="modal-army-guidance"]');
  await expect(modal).toBeVisible();
  await expect(modal).toHaveAttribute('data-popup-type', 'army-selection-p2');
  await expect(modal.locator('[id^="popup-message-"]')).toContainText('Spieler 2, bitte Armee wählen');
  await expect(page.locator('[data-testid="selected-army-card-p1"]')).toHaveAttribute('data-selection-state', 'confirmed');
});

test('REWORK-T20: P2-Guidance-OK → P2-Dropdowns freigegeben, P1 read-only (G2-REWORK-D)', async ({ page }) => {
  // INTERACTION_BRIEF v3 §POPUP-UI-FLOW #5: P2-Guidance schliessen → P2-Dropdowns aktiv
  await openArmySelection(page);
  await page.click('[data-testid="btn-popup-ok"]');
  await page.selectOption('[data-testid="period-select-p1"]', 'Ancient Period');
  await page.selectOption('[data-testid="subperiod-select-p1"]', 'Sumer & Babylon');
  await page.selectOption('[data-testid="army-roster-select-p1"]', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p1"]');
  await page.click('[data-testid="btn-popup-ok"]'); // P2-Guidance schliessen
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
  // P2-Dreistufen: nach Guidance-OK ist NUR Period enabled; SubPeriod+Roster+Confirm disabled
  await expect(page.locator('[data-testid="period-select-p2"]')).toBeEnabled();
  await expect(page.locator('[data-testid="subperiod-select-p2"]')).toBeDisabled();
  await expect(page.locator('[data-testid="army-roster-select-p2"]')).toBeDisabled();
  await expect(page.locator('[data-testid="btn-confirm-p2"]')).toBeDisabled();
  // P1 bleibt read-only nach Confirmation
  await expect(page.locator('[data-testid="period-select-p1"]')).toBeDisabled();
  await expect(page.locator('[data-testid="army-roster-select-p1"]')).toBeDisabled();
});

test('REWORK-T21: Beide confirmed → Summary-Popup mit echten Roster-Namen, 200 Pkt, 3 Corps (G2-REWORK-D)', async ({ page }) => {
  // INTERACTION_BRIEF v3 §POPUP-ZUSTÄNDE #3: Summary mit echten Namen/Punkten/Corps
  await setupBothConfirmed(page);
  const modal = page.locator('[data-testid="modal-army-guidance"]');
  await expect(modal).toHaveAttribute('data-popup-type', 'army-selection-summary');
  await expect(modal.locator('[data-testid="army-summary-p1"]')).toContainText('Assyrian Empire');
  await expect(modal.locator('[data-testid="army-summary-p1"]')).toContainText('200 Punkte');
  await expect(modal.locator('[data-testid="army-summary-p1"]')).toContainText('3 Corps');
  await expect(modal.locator('[data-testid="army-summary-p2"]')).toContainText('Ancient Bedouin');
  await expect(modal.locator('[data-testid="army-summary-p2"]')).toContainText('200 Punkte');
  await expect(modal.locator('[data-testid="army-summary-p2"]')).toContainText('3 Corps');
  // Ändern + Bestätigen sichtbar (nur bei Summary)
  await expect(modal.locator('[data-testid="btn-popup-change"]')).toBeVisible();
  await expect(modal.locator('[data-testid="btn-popup-confirm"]')).toBeVisible();
});

test('REWORK-T22: Summary "Ändern" schließt Popup; Edit-Buttons freigegeben (G2-REWORK-D)', async ({ page }) => {
  // INTERACTION_BRIEF v3 §POPUP-UI-FLOW #9: btn-popup-change schliesst Summary → btn-change-roster-p1/p2 sichtbar
  await setupBothConfirmed(page);
  await page.click('[data-testid="btn-popup-change"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
  await expect(page.locator('[data-testid="btn-change-roster-p1"]')).toBeVisible();
  await expect(page.locator('[data-testid="btn-change-roster-p2"]')).toBeVisible();
});

test('REWORK-T23: Summary "Bestätigen" → setup-handoff → OK → Screen wechselt zu setup (G2-REWORK-D)', async ({ page }) => {
  // INTERACTION_BRIEF v3 §POPUP-ZUSTÄNDE #5: setup-handoff → START_SETUP
  await setupBothConfirmed(page);
  await page.click('[data-testid="btn-popup-confirm"]');
  const modal = page.locator('[data-testid="modal-army-guidance"]');
  await expect(modal).toHaveAttribute('data-popup-type', 'setup-handoff');
  await expect(modal.locator('[id^="popup-title-"]')).toContainText('Setup');
  await expect(modal.locator('[id^="popup-message-"]')).toContainText('Armeen bestätigt. Setup beginnt.');
  await expect(modal.locator('[data-testid="btn-popup-ok"]')).toBeVisible();
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-screen="setup"]')).toBeVisible();
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
});

test('REWORK-T24: Invalid-Popup via __popupManager__-API → Diagnosen; OK schließt ohne START_SETUP (G2-REWORK-D)', async ({ page }) => {
  // Testet den Popup-Manager unabhängig vom Canonical State. @source temp/subtask-G2-REWORK-D §POPUP-MANAGER-API-DOKUMENTATION
  await openArmySelection(page);
  await page.click('[data-testid="btn-popup-ok"]'); // P1-Guidance schliessen
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
  // Direkt via page.evaluate: showPopup mit army-validation-error Config
  await page.evaluate(() => {
    const { showPopup } = (window as any).__popupManager__;
    showPopup({
      type: 'army-validation-error',
      title: 'Ungültige Armee-Auswahl',
      message: 'P1-Armee hat nicht 200 Punkte; P2 hat keine gültige Armee gewählt',
      buttons: ['ok'],
      diagnostics: ['P1-Armee hat nicht 200 Punkte', 'P2 hat keine gültige Armee gewählt'],
    });
  });
  const modal = page.locator('[data-testid="modal-army-guidance"]');
  await expect(modal).toBeVisible();
  await expect(modal).toHaveAttribute('data-popup-type', 'army-validation-error');
  await expect(modal.locator('[id^="popup-title-"]')).toContainText('Ungültige Armee-Auswahl');
  await expect(modal.locator('[id^="popup-message-"]')).toContainText('P1-Armee hat nicht 200 Punkte');
  await expect(modal.locator('[id^="popup-message-"]')).toContainText('P2 hat keine gültige Armee gewählt');
  // Nur OK-Button, kein Change/Confirm
  await expect(modal.locator('[data-testid="btn-popup-ok"]')).toBeVisible();
  await expect(modal.locator('[data-testid="btn-popup-change"]')).toHaveCount(0);
  await expect(modal.locator('[data-testid="btn-popup-confirm"]')).toHaveCount(0);
  // OK schliesst Popup (event-handler: type≠'setup-handoff' → nur close, KEIN dispatch)
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
  // Kein Screen-Wechsel (kein START_SETUP dispatched)
  await expect(page.locator('[data-screen="army-selection"]')).toBeVisible();
});

test('REWORK-T25: Keyboard — Escape schließt Popup; Enter bestätigt (G2-REWORK-D)', async ({ page }) => {
  // specs/04-product/accessibility.md §1.6: Escape = sicherer Abbruch; Enter = fokussierter Button (Keyboard-Parität A06)
  const modal = page.locator('[data-testid="modal-army-guidance"]');
  // Teil 1: Escape schliesst das offene army-selection-p1 Popup
  await openArmySelection(page);
  await expect(modal).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(modal).toHaveCount(0);
  // Teil 2: Enter auf fokussiertem btn-popup-ok bestätigt (wie Klick)
  await page.goto('/');
  await page.click('[data-testid="btn-new-game"]');
  await expect(modal).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(modal).toHaveCount(0);
});

test('REWORK-T26: Zurück während Popup offen → Popup geschlossen; START-Screen (G2-REWORK-D)', async ({ page }) => {
  // INTERACTION_BRIEF POPUP-UI-FLOW #15: Modal-Overlay blockiert Pointer-Events → programmatischer Klick via page.evaluate.
  await openArmySelection(page);
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toBeVisible();
  await page.evaluate(() => {
    (document.querySelector('[data-testid="btn-back-army-selection"]') as HTMLElement | null)?.click();
  });
  await expect(page.locator('[data-testid="start-screen"]')).toHaveAttribute('data-screen', 'start');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
});
