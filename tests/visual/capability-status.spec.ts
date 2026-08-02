// Playwright-Browser-Test (I10: Interaktionstests, nicht nur Existenz-Checks)
// G0: Foundation Capability Status — vollständiger Flow inkl. Klick-Interaktionen.
// @source SPEC_BRIEF_G0.md §G0-E | INTERACTION_BRIEF_G0.md §UI-FLOW/§DOM-ATTRIBUTE/§TRANSIENT-EVENTS
import { test, expect } from '@playwright/test';

test('G0: Foundation Capability Status — Vollständiger Flow', async ({ page }) => {
  // G0-A01: App öffnet automatisch
  await page.goto('/');

  // Container sichtbar + Attribute
  const container = page.locator('[data-testid="foundation-capability-status"]');
  await expect(container).toBeVisible();
  await expect(container).toHaveAttribute('data-read-only', 'true');

  // G0-A02: Screen-Attribut
  await expect(container).toHaveAttribute('data-screen', 'foundation-capability-status');

  // G0-A03/G0-A08: Alle Capabilities sind placeholder
  const rows = page.locator('[data-testid="capability-row"]');
  const count = await rows.count();
  expect(count).toBeGreaterThanOrEqual(12);

  for (let i = 0; i < count; i++) {
    await expect(rows.nth(i)).toHaveAttribute('data-capability-state', 'placeholder');
    await expect(rows.nth(i)).toHaveAttribute('aria-disabled', 'true');
  }

  // G0-A06: "Coming Soon"-Text sichtbar
  await expect(page.locator('td:has-text("Coming Soon")').first()).toBeVisible();

  // G0-A04: Klick auf deaktivierte Row → Toast erscheint (INTERAKTION)
  // force:true umgeht Playwrights Actionability-Check, der aria-disabled="true" als
  // disabled wertet. Der Klick wird weiterhin als echter Pointer-/Click-Event auf genau
  // dieser Row ausgeführt und löst den Event-Delegation-Handler aus (Toast, State unverändert).
  // @source temp/subtask-G0-E-ui.md Z.151: aria-disabled ist SEMANTISCH, blockiert aber NICHT den Event-Handler.
  await rows.first().click({ force: true });
  const toast = page.locator('[data-testid="transient-message"]');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('Coming Soon');

  // G0-A04: Toast verschwindet nach ~3s (auto-dismiss)
  await expect(toast).not.toBeVisible({ timeout: 5000 });

  // G0-A04: Nach Toast-Dismiss ist State unverändert (Rows immer noch placeholder)
  await expect(rows.first()).toHaveAttribute('data-capability-state', 'placeholder');
});
