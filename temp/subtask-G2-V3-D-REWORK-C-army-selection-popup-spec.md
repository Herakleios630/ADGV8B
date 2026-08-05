@gate: G2
@subtask: G2-V3-D-REWORK-C
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: G2-V3-C (Integration wired), G2-V3-D-REWORK-A + B (shared helper pattern)
@reviewers: @code-reviewer, @game-tester
@rework-scope: Nur `tests/visual/army-selection-popup.spec.ts` — `setupBothConfirmed()`-Helper + T18–T23 auf v3-`selectOption` migrieren. Popup-Logik (data-popup-type, ARIA, Fokus, Escape/Enter) UNVERAENDERT. T17, T24–T26 unveraendert. Keine Produktionsdatei.

# Task Card: G2-V3-D-REWORK-C — army-selection-popup.spec.ts: Helper + T18–T23 auf One-Page-Dropdowns migrieren

> **Rework-Grund:** `setupBothConfirmed()`-Helper und T18–T23 verwenden noch v2-Selectoren
> (`btn-select-roster-*`, `roster-card-*`, `player-indicator-p2`).
> Popup-Attribute (data-popup-type, aria-modal, role=dialog) bleiben UNVERAENDERT.
> T17 (P1-Guidance blockierend), T24 (Invalid via `__popupManager__`), T25 (Keyboard Escape/Enter),
> T26 (Zurueck waehrend Popup) bleiben UNVERAENDERT — sie interagieren nicht mit Roster-Auswahl.

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `tests/visual/army-selection-popup.spec.ts` | AENDERN | 191 | 200 | ≤200 |

## ERWARTETE EXPORTE/SCHLUESSEL

### Roster-Konstanten (unveraendert)

```ts
const ASSYRIAN = 'roster.09-assyrian-empire-sargonid.200';
const BEDOUIN = 'roster.17-ancient-bedouin.200';
```

### `openArmySelection()` (UNVERAENDERT — Popup bleibt OFFEN fuer T17)

```ts
/** Flow: App laden + Army-Selection oeffnen. Popup bleibt OFFEN (T17 prueft den Blockade-Zustand).
 *  @source INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW #1 */
async function openArmySelection(page: Page): Promise<void> {
  await page.goto('/');
  await page.click('[data-testid="btn-new-game"]');
  await expect(page.locator('[data-screen="army-selection"]')).toBeVisible();
}
```

### `setupBothConfirmed()` (MIGRIERT: v2-Clicks → v3-`selectOption`)

**ALT (v2 — ENTFALLEN):**
```ts
await page.click(`[data-testid="btn-select-roster-${ASSYRIAN}"]`);
await page.click('[data-testid="btn-confirm-p1"]');
// ... P2: btn-select-roster-* click + btn-confirm-p2
```

**NEU (v3 — ERSETZT):**
```ts
/** Flow: beide Spieler via Dropdowns bestaetigt → Summary-Popup offen.
 *  @source INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW #1–#8 (v3-Selectoren) */
async function setupBothConfirmed(page: Page): Promise<void> {
  await openArmySelection(page);
  await page.click('[data-testid="btn-popup-ok"]'); // P1-Guidance
  // P1: Period + Roster via native <select>
  await page.selectOption('[data-testid="period-select-p1"]', '-745');
  await page.selectOption('[data-testid="army-roster-select-p1"]', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p1"]');
  await page.click('[data-testid="btn-popup-ok"]'); // P2-Guidance
  // P2: Period + Roster via native <select>
  await page.selectOption('[data-testid="period-select-p2"]', '-999');
  await page.selectOption('[data-testid="army-roster-select-p2"]', BEDOUIN);
  await page.click('[data-testid="btn-confirm-p2"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-summary');
}
```

### T17 (UNVERAENDERT — P1-Guidance blockierend)

```ts
test('REWORK-T17: Army-Selection oeffnet mit blockierendem Popup army-selection-p1', async ({ page }) => {
  await openArmySelection(page);
  const modal = page.locator('[data-testid="modal-army-guidance"]');
  await expect(modal).toBeVisible();
  await expect(modal).toHaveAttribute('data-popup-type', 'army-selection-p1');
  await expect(modal).toHaveAttribute('role', 'dialog');
  await expect(modal).toHaveAttribute('aria-modal', 'true');
  await expect(modal.locator('[id^="popup-title-"]')).toContainText('Armee-Auswahl');
  await expect(modal.locator('[id^="popup-message-"]')).toContainText('Spieler 1, bitte Armee waehlen');
  await expect(page.locator('[data-testid="screen-army-selection"]')).toHaveAttribute('inert', '');
  await expect(page.locator('[data-testid="btn-popup-ok"]')).toBeFocused();
  await expect(modal.locator('[data-testid="btn-popup-ok"]')).toBeVisible();
  await expect(modal.locator('[data-testid="btn-popup-change"]')).toHaveCount(0);
  await expect(modal.locator('[data-testid="btn-popup-confirm"]')).toHaveCount(0);
});
```

### T18 (MIGRIERT: Fokus nach Popup-OK auf Period-Dropdown P1)

**ALT (v2 — ENTFALLEN):**
```ts
await expect(page.locator('[data-testid^="btn-select-roster-"]').first()).toBeFocused();
```

**NEU (v3 — ERSETZT):**
```ts
test('REWORK-T18: btn-popup-ok schliesst Popup; Fokus auf P1-Period-Dropdown', async ({ page }) => {
  // INTERACTION_BRIEF v3 §POPUP-UI-FLOW #2 + §KEYBOARD:
  // Popup geschlossen, inert entfernt, Fokus auf period-select-p1 (statt btn-select-roster-*)
  await openArmySelection(page);
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
  await expect(page.locator('[data-testid="screen-army-selection"]')).not.toHaveAttribute('inert');
  // v3: Fokus auf period-select-p1 (erstes Interaktionselement der P1-Spalte)
  await expect(page.locator('[data-testid="period-select-p1"]')).toBeFocused();
});
```

### T19 (MIGRIERT: P1-Confirm → Popup P2; P1-Detailkarte confirmed)

**ALT (v2 — ENTFALLEN):**
```ts
await page.click(`[data-testid="btn-select-roster-${ASSYRIAN}"]`);
// ... roster-card-*[data-selection-state="confirmed"]
```

**NEU (v3 — ERSETZT):**
```ts
test('REWORK-T19: Nach P1-Confirm → Popup army-selection-p2; P1-Detailkarte confirmed', async ({ page }) => {
  // INTERACTION_BRIEF v3 §POPUP-ZUSTAENDE #2 + §UI-FLOW #5: P1 gesperrt; P2-Guidance erscheint
  await openArmySelection(page);
  await page.click('[data-testid="btn-popup-ok"]');
  // P1: Period + Roster via Dropdown
  await page.selectOption('[data-testid="period-select-p1"]', '-745');
  await page.selectOption('[data-testid="army-roster-select-p1"]', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p1"]');
  const modal = page.locator('[data-testid="modal-army-guidance"]');
  await expect(modal).toBeVisible();
  await expect(modal).toHaveAttribute('data-popup-type', 'army-selection-p2');
  await expect(modal.locator('[id^="popup-message-"]')).toContainText('Spieler 2, bitte Armee waehlen');
  // v3: P1-Detailkarte confirmed (statt roster-card-*)
  await expect(page.locator('[data-testid="selected-army-card-p1"]')).toHaveAttribute('data-selection-state', 'confirmed');
});
```

### T20 (MIGRIERT: P2-Guidance-OK → P2-Dropdowns freigegeben)

**ALT (v2 — ENTFALLEN):**
```ts
await expect(page.locator('[data-testid="player-indicator-p2"]')).toHaveAttribute('data-active-player', 'true');
await expect(page.locator(`[data-testid="btn-select-roster-${BEDOUIN}"]`)).toBeVisible();
```

**NEU (v3 — ERSETZT):**
```ts
test('REWORK-T20: P2-Guidance-OK → P2-Dropdowns freigegeben, P1 read-only', async ({ page }) => {
  // INTERACTION_BRIEF v3 §POPUP-UI-FLOW #5: P2-Guidance schliessen → P2-Dropdowns aktiv
  await openArmySelection(page);
  await page.click('[data-testid="btn-popup-ok"]');
  await page.selectOption('[data-testid="period-select-p1"]', '-745');
  await page.selectOption('[data-testid="army-roster-select-p1"]', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p1"]');
  await page.click('[data-testid="btn-popup-ok"]'); // P2-Guidance schliessen
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
  // v3: P2-Dropdowns enabled, P1-Dropdowns disabled
  await expect(page.locator('[data-testid="period-select-p2"]')).toBeEnabled();
  await expect(page.locator('[data-testid="army-roster-select-p2"]')).toBeEnabled();
  await expect(page.locator('[data-testid="period-select-p1"]')).toBeDisabled();
  await expect(page.locator('[data-testid="army-roster-select-p1"]')).toBeDisabled();
});
```

### T21 (MIGRIERT via `setupBothConfirmed`-Helper — sonst unveraendert)

```ts
test('REWORK-T21: Beide confirmed → Summary-Popup mit echten Roster-Namen, 200 Pkt, 3 Corps', async ({ page }) => {
  // INTERACTION_BRIEF v3 §POPUP-ZUSTAENDE #3: Summary mit echten Namen/Punkten/Corps
  // setupBothConfirmed() wurde bereits auf v3-selectOption migriert → Test-Logik unveraendert
  await setupBothConfirmed(page);
  const modal = page.locator('[data-testid="modal-army-guidance"]');
  await expect(modal).toHaveAttribute('data-popup-type', 'army-selection-summary');
  await expect(modal.locator('[data-testid="army-summary-p1"]')).toContainText('Assyrian Empire');
  await expect(modal.locator('[data-testid="army-summary-p1"]')).toContainText('200 Punkte');
  await expect(modal.locator('[data-testid="army-summary-p1"]')).toContainText('3 Corps');
  await expect(modal.locator('[data-testid="army-summary-p2"]')).toContainText('Ancient Bedouin');
  await expect(modal.locator('[data-testid="army-summary-p2"]')).toContainText('200 Punkte');
  await expect(modal.locator('[data-testid="army-summary-p2"]')).toContainText('3 Corps');
  await expect(modal.locator('[data-testid="btn-popup-change"]')).toBeVisible();
  await expect(modal.locator('[data-testid="btn-popup-confirm"]')).toBeVisible();
});
```

### T22 (MIGRIERT: `btn-change-roster-p1/p2` statt `btn-change-p1/p2`)

**ALT (v2 — ENTFALLEN):**
```ts
await expect(page.locator('[data-testid="btn-change-p1"]')).toBeVisible();
await expect(page.locator('[data-testid="btn-change-p2"]')).toBeVisible();
```

**NEU (v3 — ERSETZT):** verwendet `btn-change-roster-p1/p2` (v3-canonical)
```ts
test('REWORK-T22: Summary "Aendern" schliesst Popup; Edit-Buttons freigegeben', async ({ page }) => {
  // INTERACTION_BRIEF v3 §POPUP-UI-FLOW #9: btn-popup-change schliesst Summary → btn-change-roster-p1/p2 sichtbar
  await setupBothConfirmed(page);
  await page.click('[data-testid="btn-popup-change"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
  // v3-canonical: btn-change-roster-p1/p2 (btn-change-p1/p2 sind Aliase in event-handlers)
  await expect(page.locator('[data-testid="btn-change-roster-p1"]')).toBeVisible();
  await expect(page.locator('[data-testid="btn-change-roster-p2"]')).toBeVisible();
});
```

### T23 (MIGRIERT via `setupBothConfirmed`-Helper — sonst unveraendert)

```ts
test('REWORK-T23: Summary "Bestaetigen" → setup-handoff → OK → Screen wechselt zu setup', async ({ page }) => {
  // INTERACTION_BRIEF v3 §POPUP-ZUSTAENDE #5: setup-handoff → START_SETUP
  // setupBothConfirmed() bereits auf v3-selectOption migriert
  await setupBothConfirmed(page);
  await page.click('[data-testid="btn-popup-confirm"]');
  const modal = page.locator('[data-testid="modal-army-guidance"]');
  await expect(modal).toHaveAttribute('data-popup-type', 'setup-handoff');
  await expect(modal.locator('[id^="popup-title-"]')).toContainText('Setup');
  await expect(modal.locator('[id^="popup-message-"]')).toContainText('Armeen bestaetigt. Setup beginnt.');
  await expect(modal.locator('[data-testid="btn-popup-ok"]')).toBeVisible();
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-screen="setup"]')).toBeVisible();
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
});
```

### T24 (UNVERAENDERT — Invalid via `__popupManager__` API)

Bleibt vollstaendig unveraendert. Keine Roster-Interaktion, nur Popup-API (`showPopup` mit `army-validation-error` Config via `page.evaluate`). Alle Popup-Attribute + Button-Assertions gleich.

### T25 (UNVERAENDERT — Keyboard Escape/Enter auf Popup)

Bleibt vollstaendig unveraendert. Testet Popup-Schliessen via Escape/Enter — kein Roster-Selektor betroffen.

### T26 (UNVERAENDERT — Zurueck waehrend Popup offen)

Bleibt vollstaendig unveraendert. Testet `btn-back-army-selection` via `page.evaluate` — Popup wird geschlossen, Screen wechselt zu `start`.

---

## ERLAUBTE NEBENPRODUKTE
- Playwright-Test-Reports in `test-results/` (automatisch)
- Playwright-Screenshots in `test-results/` (automatisch)

## ERWARTETE AENDERUNGEN

1. **`setupBothConfirmed()`-Helper migrieren**: `page.selectOption` fuer Period + Roster beider Spieler statt `btn-select-roster-*` clicks
2. **T18 Fokus-Ziel**: `period-select-p1` statt `btn-select-roster-*` (erstes Interaktionselement P1-Spalte)
3. **T19 P1 confirmed**: `selected-army-card-p1[data-selection-state="confirmed"]` statt `roster-card-*`
4. **T20 P2 freigegeben**: `period-select-p2`/`army-roster-select-p2` enabled, P1-Dropdowns disabled
5. **T21 Summary**: via migriertem `setupBothConfirmed()` — Test-Logik unveraendert
6. **T22 Change-Buttons**: `btn-change-roster-p1/p2` (v3-canonical) statt `btn-change-p1/p2`
7. **T23 Setup-Handoff**: via migriertem `setupBothConfirmed()` — Test-Logik unveraendert
8. **I10/I11/I13**: Alle Tests `click+expect`, deterministisch, `data-testid`

## ALLOWLIST
```
tests/visual/army-selection-popup.spec.ts
```

## SPEC_BRIEF-Referenzen

- `INTERACTION_BRIEF_G2.md` v3 §POPUP-SPEZIFIKATION (gesamte Sektion — POPUP-GRUNDATTRIBUTE, POPUP-ZUSTAENDE, POPUP-UI-FLOW)
- `INTERACTION_BRIEF_G2.md` v3 §POPUP-DOM-ATTRIBUTE (data-popup-type, aria-modal, role=dialog)
- `INTERACTION_BRIEF_G2.md` v3 §v3-DELTA — ersetzte Elemente: `btn-select-roster-*` → `army-roster-select-p1/p2`
- `INTERACTION_BRIEF_G2.md` v3 §DOM-ATTRIBUTE — `btn-change-roster-p1/p2`, `selected-army-card-p1/p2`
- `SPEC_BRIEF_G2.md` §G2-V3-D — Playwright E2E Tests
- `GATE_PLAN_G2.md` §G2-V3-D — Subtask-Spezifikation

## TEST-SZENARIEN

```bash
npx playwright test tests/visual/army-selection-popup.spec.ts
```

- REWORK-T17: Popup `army-selection-p1` blockierend, `screen-army-selection` inert, nur OK-Button (unveraendert)
- REWORK-T18: Popup-OK → `period-select-p1` fokussiert (migriert)
- REWORK-T19: P1 via Dropdown confirm → Popup `army-selection-p2`; `selected-army-card-p1` confirmed (migriert)
- REWORK-T20: P2-Guidance OK → P2-Dropdowns enabled, P1-Dropdowns disabled (migriert)
- REWORK-T21: Summary mit echten Namen/Punkten/Corps; Aendern+Bestaetigen sichtbar (via migriertem Helper)
- REWORK-T22: Summary Aendern → `btn-change-roster-p1/p2` sichtbar (migriert)
- REWORK-T23: Summary Bestaetigen → setup-handoff → OK → `[data-screen="setup"]` (via migriertem Helper)
- REWORK-T24: Invalid-Popup via `__popupManager__` → OK schliesst ohne START_SETUP (unveraendert)
- REWORK-T25: Escape/Enter auf Popup (unveraendert)
- REWORK-T26: Zurueck waehrend Popup → START-Screen (unveraendert)
- **10 Tests 100% gruen (I11)**

## REVIEWER-BEGRUENDUNG

- **@code-reviewer**: Playwright-Tests gruen, I10 (click+expect), I11 (100%), I13 (data-testid), ≤200 Z
- **@game-tester**: VISUAL-CHECK [3.5] — `npx playwright test tests/visual/army-selection-popup.spec.ts` 100% gruen
- **@game-designer**: NEIN — reine Test-Migration (kein neuer UI-Code)
- **@visual-artist**: NEIN — keine DOM/CSS-Aenderungen
- **@rules-reviewer**: NEIN — keine @rule factIds

## 24GB-VRAM-CHECK

- Kontext: ~4K Token (INTERACTION_BRIEF v3 §POPUP-SPEZIFIKATION + bestehende Testdatei lesen)
- Output: ~195 Z in EINER Datei ✅ (≤200)
- Features: 1 (Test-Migration v2→v3 — Popup-Helper + Selectoren) ✅
- Kein Splitting noetig ✅
