// Playwright-Interaktionstests (I10: click+expect / keyboard+expect, nicht nur Existenz)
// G1-E (G1-D Rework): START-SCREEN E2E — 9 Tests laut INTERACTION_BRIEF_G1.md §Erforderliche Interaktions-Tests
// T1: initialer Render + Titel/Untertitel | T2: btn-new-game → Toast
// T3a: btn-army-builder → Toast "Coming Soon" | T3b–T3e: btn-load/replay/ai-match/options → Toast "Coming Soon"
// T4: Keyboard Enter → wie Klick (A06) | T5: Keyboard Space → wie Klick (migriert aus capability-status.spec.ts)
// @source SPEC_BRIEF_G1.md §G1-D | INTERACTION_BRIEF_G1.md §Erforderliche Interaktions-Tests #1–#5
import { test, expect } from '@playwright/test';

test('G1: START-SCREEN — initialer Render + Titel/Untertitel', async ({ page }) => {
  // G1 UI-FLOW #1/#2/#3: App oeffnet automatisch den START-SCREEN
  await page.goto('/');

  // Container sichtbar + Attribute (G1-Realitaet)
  const screen = page.locator('[data-testid="start-screen"]');
  await expect(screen).toBeVisible();
  await expect(screen).toHaveAttribute('data-screen', 'start');
  await expect(screen).toHaveAttribute('data-read-only', 'false');

  // Titel + Untertitel
  await expect(screen.locator('h1')).toHaveText('ART DE LA GUERRE');
  await expect(screen.locator('.subtitle')).toHaveText('ONLINE V2');

  // 6 Buttons — btn-new-game aktiv, 5 Platzhalter deaktiviert
  const buttons = page.locator('[data-testid="start-screen"] button');
  await expect(buttons).toHaveCount(6);
  await expect(page.locator('[data-testid="btn-new-game"]')).not.toHaveAttribute('aria-disabled', 'true');
  for (const id of ['btn-army-builder', 'btn-load', 'btn-replay', 'btn-ai-match', 'btn-options']) {
    await expect(page.locator(`[data-testid="${id}"]`)).toHaveAttribute('aria-disabled', 'true');
  }
});

test('G2: "Neues Spiel" klicken → Screen wechselt zu army-selection', async ({ page }) => {
  // G2-E: btn-new-game dispatcht NAVIGATE_TO 'army-selection' → Screen-Wechsel, KEIN Toast.
  // @source INTERACTION_BRIEF_G2.md §ROSTER-LISTE UI-FLOW #1 | SPEC_BRIEF_G2.md §G2-E Z.365–369
  await page.goto('/');
  await page.click('[data-testid="btn-new-game"]');
  await expect(page.locator('[data-screen="army-selection"]')).toBeVisible();
  await expect(page.locator('[data-testid="transient-message"]')).not.toBeVisible();
});

test('G1: Platzhalter-Button klicken → Toast "Coming Soon"', async ({ page }) => {
  // G1 UI-FLOW #6 (INTERAKTION): Platzhalter-Klick → Toast "Coming Soon"
  await page.goto('/');
  await page.click('[data-testid="btn-army-builder"]', { force: true });
  const toast = page.locator('[data-testid="transient-message"]');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('Coming Soon');
  await expect(page.locator('[data-testid="start-screen"]')).toHaveAttribute('data-screen', 'start');
});

test('G2: Keyboard Enter auf "Neues Spiel" → Screen wechselt zu army-selection (I10/A06)', async ({ page }) => {
  // G2-E: Enter auf btn-new-game dispatcht NAVIGATE_TO 'army-selection' (activateButton in main.ts).
  // Keyboard-Parität (A06) bleibt erhalten — Enter verhält sich identisch zum Click.
  // @source INTERACTION_BRIEF_G2.md §ROSTER-LISTE UI-FLOW #1 | SPEC_BRIEF_G2.md §G2-E Z.358–359
  await page.goto('/');
  await page.focus('[data-testid="btn-new-game"]');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-screen="army-selection"]')).toBeVisible();
  await expect(page.locator('[data-testid="transient-message"]')).not.toBeVisible();
});

// T3b: btn-load → „Coming Soon" (INTERAKTION)
test('G1: „Szenario laden" klicken → Toast "Coming Soon"', async ({ page }) => {
  // G1 UI-FLOW #6b (INTERAKTION): Platzhalter-Klick → Toast "Coming Soon"; Screen bleibt start
  // @source: INTERACTION_BRIEF_G1.md §Erforderliche Interaktions-Tests #3b
  await page.goto('/');
  await page.click('[data-testid="btn-load"]', { force: true });
  const toast = page.locator('[data-testid="transient-message"]');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('Coming Soon');
  await expect(page.locator('[data-testid="start-screen"]')).toHaveAttribute('data-screen', 'start');
});

// T3c: btn-replay → „Coming Soon" (INTERAKTION)
test('G1: „Replay" klicken → Toast "Coming Soon"', async ({ page }) => {
  // G1 UI-FLOW #6c (INTERAKTION): Platzhalter-Klick → Toast "Coming Soon"; Screen bleibt start
  // @source: INTERACTION_BRIEF_G1.md §Erforderliche Interaktions-Tests #3c
  await page.goto('/');
  await page.click('[data-testid="btn-replay"]', { force: true });
  const toast = page.locator('[data-testid="transient-message"]');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('Coming Soon');
  await expect(page.locator('[data-testid="start-screen"]')).toHaveAttribute('data-screen', 'start');
});

// T3d: btn-ai-match → „Coming Soon" (INTERAKTION)
test('G1: „AI Match" klicken → Toast "Coming Soon"', async ({ page }) => {
  // G1 UI-FLOW #6d (INTERAKTION): Platzhalter-Klick → Toast "Coming Soon"; Screen bleibt start
  // @source: INTERACTION_BRIEF_G1.md §Erforderliche Interaktions-Tests #3d
  await page.goto('/');
  await page.click('[data-testid="btn-ai-match"]', { force: true });
  const toast = page.locator('[data-testid="transient-message"]');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('Coming Soon');
  await expect(page.locator('[data-testid="start-screen"]')).toHaveAttribute('data-screen', 'start');
});

// T3e: btn-options → „Coming Soon" (INTERAKTION)
test('G1: „Optionen" klicken → Toast "Coming Soon"', async ({ page }) => {
  // G1 UI-FLOW #6e (INTERAKTION): Platzhalter-Klick → Toast "Coming Soon"; Screen bleibt start
  // @source: INTERACTION_BRIEF_G1.md §Erforderliche Interaktions-Tests #3e
  await page.goto('/');
  await page.click('[data-testid="btn-options"]', { force: true });
  const toast = page.locator('[data-testid="transient-message"]');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('Coming Soon');
  await expect(page.locator('[data-testid="start-screen"]')).toHaveAttribute('data-screen', 'start');
});

// T5: Keyboard Space → wie Klick (von capability-status.spec.ts migriert)
test('G2: Keyboard Space auf „Neues Spiel" → Screen wechselt zu army-selection (A06)', async ({ page }) => {
  // G2-E: Space auf btn-new-game dispatcht NAVIGATE_TO 'army-selection' (activateButton in main.ts).
  // Keyboard-Parität (A06) bleibt erhalten — Space verhält sich identisch zum Click.
  // @source INTERACTION_BRIEF_G2.md §ROSTER-LISTE UI-FLOW #1 | SPEC_BRIEF_G2.md §G2-E Z.358–359
  await page.goto('/');
  await page.focus('[data-testid="btn-new-game"]');
  await page.keyboard.press('Space');
  await expect(page.locator('[data-screen="army-selection"]')).toBeVisible();
  await expect(page.locator('[data-testid="transient-message"]')).not.toBeVisible();
});
