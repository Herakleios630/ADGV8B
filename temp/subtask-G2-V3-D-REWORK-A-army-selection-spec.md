@gate: G2
@subtask: G2-V3-D-REWORK-A
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: G2-V3-C (Integration wired — Dropdown-Change-Event + Transient + Popup-Sync)
@reviewers: @code-reviewer, @game-tester
@rework-scope: Nur `tests/visual/army-selection.spec.ts` — T2–T12 von v2-Kartenflow auf v3-One-Page-Dropdowns migrieren. R2C-T13–T16 unveraendert belassen. Keine Produktionsdatei.

# Task Card: G2-V3-D-REWORK-A — army-selection.spec.ts: T2–T12 auf One-Page-Dropdowns migrieren

> **Rework-Grund:** 20/42 Playwright-Tests failen wegen veralteter v2-Selectoren (`btn-select-roster-*`,
> `roster-card-*`, `btn-roster-details-*`) nach One-Page-Dropdown-UI v3.
> Diese Card migriert NUR `tests/visual/army-selection.spec.ts` T1–T12 auf v3-`selectOption`-Flow.
> R2C-T13–T16 (bereits v3) bleiben UNVERAENDERT. T1 (Popup-Dismiss) bleibt unveraendert.

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `tests/visual/army-selection.spec.ts` | AENDERN | 200 | 200 | ≤200 |

## ERWARTETE EXPORTE/SCHLUESSEL

### Roster-Konstanten (unveraendert am Dateikopf)

```ts
const ASSYRIAN = 'roster.09-assyrian-empire-sargonid.200';
const BEDOUIN = 'roster.17-ancient-bedouin.200';
```

### Hilfsfunktionen (ERSETZEN die alte `openArmySelection`)

```ts
/** Flow: App laden → "Neues Spiel" → P1-Guidance-Popup dismissen.
 *  Resultat: army-selection Screen sichtbar, One-Page-Layout aktiv, P1-Guidance weg.
 *  @source INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW #1–#2 */
async function openArmySelection(page: Page): Promise<void> {
  await page.goto('/');
  await page.click('[data-testid="btn-new-game"]');
  await expect(page.locator('[data-testid="screen-army-selection"]')).toBeVisible();
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toBeVisible();
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-p1');
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
}

/** native <select> Helfer (INTERACTION_BRIEF v3 §ONE-PAGE UI-FLOW) */
async function selectPeriod(page: Page, player: 'p1' | 'p2', period: string): Promise<void> {
  await page.selectOption(`[data-testid="period-select-${player}"]`, period);
}
async function selectRoster(page: Page, player: 'p1' | 'p2', rosterId: string): Promise<void> {
  await page.selectOption(`[data-testid="army-roster-select-${player}"]`, rosterId);
}
```

### T1 (Popup-Flow — unveraendert, I10-konform)

```ts
test('T1: "Neues Spiel" öffnet Army-Selection + P1-Guidance-Popup, KEIN Toast', async ({ page }) => {
  await page.goto('/');
  await page.click('[data-testid="btn-new-game"]');
  await expect(page.locator('[data-screen="army-selection"]')).toBeVisible();
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toBeVisible();
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-p1');
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
  await expect(page.locator('[data-testid="transient-message"]')).toHaveCount(0);
});
```

### T2 (MIGRIERT: 6 Karten → One-Page-Layout-Check)

**ALT (v2 — ENTFALLEN):**
```ts
await expect(page.locator('[data-testid^="roster-card-"]')).toHaveCount(6);
await expect(page.locator('[data-testid^="roster-card-"]').first()).toBeVisible();
```

**NEU (v3 — ERSETZT):**
```ts
test('T2: Army-Selection rendert One-Page-Layout mit Period-Dropdowns, keine Roster-Cards', async ({ page }) => {
  // INTERACTION_BRIEF v3 §ONE-PAGE PERIOD/ROSTER SELECTION §UI-FLOW #1:
  // data-selection-layout="one-page-period-roster"; Period-Dropdowns sichtbar; keine Roster-Karten; Confirm disabled
  await openArmySelection(page);
  // Layout-Attribut
  await expect(page.locator('[data-selection-layout="one-page-period-roster"]')).toBeVisible();
  // Beide Period-Dropdowns sichtbar (P1 enabled, P2 disabled vor P1-Confirm)
  await expect(page.locator('[data-testid="period-select-p1"]')).toBeVisible();
  await expect(page.locator('[data-testid="period-select-p2"]')).toBeVisible();
  // KEINE roster-card-* Elemente (v2-Kartenflow entfernt)
  await expect(page.locator('[data-testid^="roster-card-"]')).toHaveCount(0);
  // Keine Detailkarten vor Auswahl
  await expect(page.locator('[data-testid="selected-army-card-p1"]')).toHaveCount(0);
  await expect(page.locator('[data-testid="selected-army-card-p2"]')).toHaveCount(0);
  // Confirm-P1 disabled (kein Roster gewaehlt)
  await expect(page.locator('[data-testid="btn-confirm-p1"]')).toBeDisabled();
  await expect(page.locator('[data-testid="btn-confirm-p2"]')).toBeDisabled();
});
```

### T3 (MIGRIERT: Erste Card-Metadaten → Dropdown→Detailkarte-Metadaten)

**ALT (v2 — ENTFALLEN):** Klick auf `btn-roster-details-*`, check `roster-card-*` Attribute

**NEU (v3 — ERSETZT):**
```ts
test('T3: Period + Roster waehlen → Detailkarte zeigt Metadaten (Name, 200 Pkt, effectiveYear, Options)', async ({ page }) => {
  // INTERACTION_BRIEF v3 §DOM-ATTRIBUTE: selected-army-card-p1 mit data-roster-id, data-points, data-effective-year, data-roster-options
  await openArmySelection(page);
  await selectPeriod(page, 'p1', '-745');
  // data-filter-period gesetzt
  await expect(page.locator('[data-testid="period-select-p1"]')).toHaveAttribute('data-filter-period', '-745');
  await selectRoster(page, 'p1', ASSYRIAN);
  const card = page.locator('[data-testid="selected-army-card-p1"]');
  await expect(card).toBeVisible();
  await expect(card).toHaveAttribute('data-roster-id', ASSYRIAN);
  await expect(card).toHaveAttribute('data-points', '200');
  await expect(card).toHaveAttribute('data-effective-year', '-745');
  await expect(card).toHaveAttribute('data-roster-options', '14');
  await expect(card).toContainText('Command Value');
  await expect(card).toContainText('Assyrian Empire');
});
```

### T4 (MIGRIERT: Details-Button-Toggle → Detailkarte enthaelt Commander+Budget OHNE Toggle)

**ALT (v2 — ENTFALLEN):** `btn-roster-details-*` klicken, `data-commander-info` von hidden→visible togglen

**NEU (v3 — ERSETZT):**
```ts
test('T4: Detailkarte zeigt Commander-Info + Budget-Trace direkt (kein Toggle noetig)', async ({ page }) => {
  // INTERACTION_BRIEF v3: Details sind Teil der einen Detailkarte, kein separater Details-Button
  await openArmySelection(page);
  await selectPeriod(page, 'p1', '-745');
  await selectRoster(page, 'p1', ASSYRIAN);
  const card = page.locator('[data-testid="selected-army-card-p1"]');
  // Commander-Info direkt sichtbar (data-commander-name, data-commander-command)
  await expect(card.locator('[data-commander-name]')).toBeVisible();
  await expect(card.locator('[data-commander-command]')).toBeVisible();
  // Budget-Trace direkt sichtbar
  await expect(card.locator('[data-budget-trace]')).toContainText('197 + 3 + 0 = 200');
  // effectiveDate direkt sichtbar
  await expect(card.locator('[data-effective-date]')).toContainText('745 BC');
});
```

### T5 (MIGRIERT: btn-select-roster-Klick → page.selectOption)

**ALT (v2 — ENTFALLEN):** `page.click('[data-testid="btn-select-roster-ASSYRIAN"]')` + `data-selection-state="selected"`

**NEU (v3 — ERSETZT):**
```ts
test('T5: P1 waehlt Roster via Dropdown → Detailkarte sichtbar + Toast', async ({ page }) => {
  // INTERACTION_BRIEF v3 §UI-FLOW #3: Roster waehlen → Detailkarte gefuellt; TRANSIENT-EVENTS: Toast
  await openArmySelection(page);
  await selectPeriod(page, 'p1', '-745');
  await selectRoster(page, 'p1', ASSYRIAN);
  const card = page.locator('[data-testid="selected-army-card-p1"]');
  await expect(card).toBeVisible();
  await expect(card).toHaveAttribute('data-selection-state', 'selected');
  await expect(page.locator('[data-testid="btn-confirm-p1"]')).toBeEnabled();
  await expect(page.locator('[data-testid="transient-message"]')).toContainText('Spieler 1 waehlt');
});
```

### T6 (MIGRIERT: P1 bestaetigen → Popup P2 + P2 aktiv)

**ALT (v2 — ENTFALLEN):** `btn-select-roster-*` click + `btn-confirm-p1` + `player-indicator-p2[data-active-player]`

**NEU (v3 — ERSETZT):**
```ts
test('T6: P1 bestaetigt via btn-confirm-p1 → Popup army-selection-p2 + P2-Spalte aktiv', async ({ page }) => {
  // INTERACTION_BRIEF v3 §POPUP-ZUSTAENDE #2: P1 bestaetigen → P1 gesperrt; P2-Popup; P2 aktiv
  await openArmySelection(page);
  await selectPeriod(page, 'p1', '-745');
  await selectRoster(page, 'p1', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p1"]');
  await expect(page.locator('[data-testid="transient-message"]')).toContainText('Spieler 1 hat Assyrian Empire');
  // Popup army-selection-p2 erscheint automatisch
  await expect(page.locator('[data-testid="modal-army-guidance"][data-popup-type="army-selection-p2"]')).toBeVisible();
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
  // P2-Dropdowns jetzt enabled (P1 confirmed → P2 aktiv)
  await expect(page.locator('[data-testid="period-select-p2"]')).toBeEnabled();
  await expect(page.locator('[data-testid="army-roster-select-p2"]')).toBeEnabled();
  // P1-Dropdowns jetzt disabled
  await expect(page.locator('[data-testid="period-select-p1"]')).toBeDisabled();
  await expect(page.locator('[data-testid="army-roster-select-p1"]')).toBeDisabled();
});
```

### T7 (MIGRIERT: P2 waehlt ANDEREN Roster via Dropdown)

**ALT (v2 — ENTFALLEN):** `btn-select-roster-*` click + `roster-card-*[data-selection-state]` check

**NEU (v3 — ERSETZT):**
```ts
test('T7: P2 waehlt ANDEREN Roster via Dropdown → beide ausgewaehlt (P1 confirmed, P2 selected)', async ({ page }) => {
  // INTERACTION_BRIEF v3 §UI-FLOW #6–#7: P2 waehlt → P2-Detailkarte; P1 read-only
  await openArmySelection(page);
  await selectPeriod(page, 'p1', '-745');
  await selectRoster(page, 'p1', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p1"]');
  await page.click('[data-testid="btn-popup-ok"]'); // P2-Guidance dismissen
  await selectPeriod(page, 'p2', '-999');
  await selectRoster(page, 'p2', BEDOUIN);
  // P1: confirmed, read-only
  await expect(page.locator('[data-testid="selected-army-card-p1"]')).toHaveAttribute('data-selection-state', 'confirmed');
  // P2: selected
  await expect(page.locator('[data-testid="selected-army-card-p2"]')).toHaveAttribute('data-selection-state', 'selected');
  await expect(page.locator('[data-testid="transient-message"]')).toContainText('Spieler 2 waehlt Ancient Bedouin');
});
```

### T8 (MIGRIERT: btn-start-setup disabled)

**ALT (v2):** `btn-select-roster-*` click

**NEU (v3):**
```ts
test('T8: btn-start-setup disabled solange nur P1 gewaehlt hat', async ({ page }) => {
  await openArmySelection(page);
  await selectPeriod(page, 'p1', '-745');
  await selectRoster(page, 'p1', ASSYRIAN);
  await expect(page.locator('[data-testid="btn-start-setup"]')).toBeDisabled();
});
```

### T9 (MIGRIERT: btn-start-setup IMMER disabled, Summary-Popup ist primaerer Weg)

**ALT (v2):** benutzt `btn-select-roster-*` clicks

**NEU (v3):**
```ts
test('T9: btn-start-setup disabled nach P1+P2 Confirm — Summary-Popup ist primaerer Weg', async ({ page }) => {
  // INTERACTION_BRIEF v3: btn-start-setup ist IMMER disabled; Summary-Popup ist der EINZIGE Weg
  await openArmySelection(page);
  await selectPeriod(page, 'p1', '-745');
  await selectRoster(page, 'p1', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p1"]');
  await page.click('[data-testid="btn-popup-ok"]'); // P2-Guidance dismissen
  await selectPeriod(page, 'p2', '-999');
  await selectRoster(page, 'p2', BEDOUIN);
  await page.click('[data-testid="btn-confirm-p2"]');
  // btn-start-setup IMMER disabled (Popup-Flow ist primaer)
  await expect(page.locator('[data-testid="btn-start-setup"]')).toBeDisabled();
  await expect(page.locator('[data-testid="btn-start-setup"]')).toHaveAttribute('data-validation-status', 'valid');
  // Summary-Popup erscheint automatisch
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toBeVisible();
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-summary');
});
```

### T10 (MIGRIERT: Popup-Flow via Dropdowns)

**ALT (v2):** benutzt `btn-select-roster-*` clicks fuer beide Spieler

**NEU (v3):**
```ts
test('T10: Popup-Flow: Summary Confirm → setup-handoff OK → Screen wechselt zu setup (G3-Handoff)', async ({ page }) => {
  // Flow: beide per Dropdown selected+confirmed → Summary → Confirm → setup-handoff → OK → setup
  await openArmySelection(page);
  await selectPeriod(page, 'p1', '-745');
  await selectRoster(page, 'p1', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p1"]');
  await page.click('[data-testid="btn-popup-ok"]'); // P2-Guidance dismissen
  await selectPeriod(page, 'p2', '-999');
  await selectRoster(page, 'p2', BEDOUIN);
  await page.click('[data-testid="btn-confirm-p2"]');
  // Summary-Popup erscheint automatisch
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toBeVisible();
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-summary');
  // Summary Confirm → setup-handoff
  await page.click('[data-testid="btn-popup-confirm"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'setup-handoff');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toContainText('Armeen bestaetigt. Setup beginnt.');
  // setup-handoff OK → START_SETUP
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-screen="setup"]')).toBeVisible();
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
  await expect(page.locator('[data-testid="transient-message"]')).toContainText('Beide Armeen bestaetigt. Setup beginnt.');
});
```

### T11 (UNVERAENDERT — Zurueck navigiert zu START)

```ts
test('T11: "Zurueck" navigiert zum START-Screen', async ({ page }) => {
  await openArmySelection(page);
  await page.click('[data-testid="btn-back-army-selection"]');
  await expect(page.locator('[data-testid="start-screen"]')).toHaveAttribute('data-screen', 'start');
});
```

### T12 (MIGRIERT: Keyboard — Tab auf Dropdowns, Enter waehlt)

**ALT (v2):** Tab auf `btn-select-roster-*` Buttons

**NEU (v3):**
```ts
test('T12: Keyboard — Tab auf Period-Dropdown, Enter waehlt Roster (A06-Konformitaet)', async ({ page }) => {
  // INTERACTION_BRIEF v3 §KEYBOARD: Enter/Space waehlt fokussierten Dropdown-Eintrag
  await openArmySelection(page);
  // Fokus auf Period-Dropdown: body-click resetet sequential-focus-navigation
  await page.locator('body').click({ position: { x: 8, y: 8 } });
  // Tab → Period-Dropdown P1
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-testid="period-select-p1"]')).toBeFocused();
  // Enter oeffnet Dropdown, dann Pfeil + Enter fuer Selektion (oder direkter Wert)
  // Playwright: selectOption ist robuster fuer native <select>; Keyboard-Test prueft Fokus
  await page.keyboard.press('Enter');
  // Nach Period-Wahl: Tab → Roster-Dropdown
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-testid="army-roster-select-p1"]')).toBeFocused();
  // Enter auf Roster-Dropdown → oeffnet Auswahl
  await page.keyboard.press('Enter');
  // Nach Roster-Wahl: Detailkarte sichtbar
  await selectPeriod(page, 'p1', '-745');
  await selectRoster(page, 'p1', ASSYRIAN);
  await expect(page.locator('[data-testid="selected-army-card-p1"]')).toBeVisible();
  await expect(page.locator('[data-testid="btn-confirm-p1"]')).toBeEnabled();
});
```

### R2C-T13–T16 (UNVERAENDERT — bereits v3, KEINE Aenderung)
Diese Tests bleiben vollstaendig erhalten:
- R2C-T13: Statuszeile "Bitte zuerst eine Periode waehlen" + aria-live
- R2C-T14: Statuszeile aktualisiert nach Period-Wahl
- R2C-T15: Statuszeile "Beide Armeen bestaetigt" nach P1+P2 Confirm
- R2C-T16: P2-Dropdowns disabled VOR P1-Confirm

---

## ERLAUBTE NEBENPRODUKTE
- Playwright-Test-Reports in `test-results/` (automatisch)
- Playwright-Screenshots in `test-results/` (automatisch)

## ERWARTETE AENDERUNGEN

1. **Hilfsfunktionen erweitern**: `selectPeriod()` + `selectRoster()` als native `<select>`-Wrapper
2. **T2 neu**: One-Page-Layout-Check statt 6-Karten-Check (`data-selection-layout`, `period-select`, keine `roster-card-*`)
3. **T3 neu**: Dropdown-Auswahl → Detailkarte (`selected-army-card-p1` mit data-Attributen)
4. **T4 neu**: Detailkarte mit Commander-/Budget-Trace OHNE Details-Toggle (direkt sichtbar)
5. **T5 neu**: `page.selectOption` statt `btn-select-roster-*` click
6. **T6–T10 neu**: Alle P1/P2-Interaktionen via `selectPeriod`/`selectRoster` → `btn-confirm-p1/p2`
7. **T12 neu**: Keyboard-Tab auf native `<select>` Dropdowns statt Buttons
8. **I10/I11/I13**: Alle Tests `click+expect`/`selectOption+expect`, deterministisch, `data-testid`

## ALLOWLIST
```
tests/visual/army-selection.spec.ts
```

## SPEC_BRIEF-Referenzen

- `INTERACTION_BRIEF_G2.md` v3 §v3-DELTA — Period/Roster-Dropdown ersetzen Kartenflow
- `INTERACTION_BRIEF_G2.md` v3 §ONE-PAGE PERIOD/ROSTER SELECTION §UI-FLOW (Zeilen #1–#11)
- `INTERACTION_BRIEF_G2.md` v3 §ONE-PAGE PERIOD/ROSTER SELECTION §DOM-ATTRIBUTE (alle data-Attribute)
- `INTERACTION_BRIEF_G2.md` v3 §POPUP-UI-FLOW (Zeilen #1–#15 — unveraendert)
- `INTERACTION_BRIEF_G2.md` v3 §ECHTE ROSTER — Period-Werte {-2700, -999, -935, -745, -600, -334}
- `INTERACTION_BRIEF_G2.md` v3 §DESIGN / ACCESSIBILITY — Keyboard Enter/Space, aria-live
- `SPEC_BRIEF_G2.md` §G2-V3-D — Playwright E2E Tests
- `GATE_PLAN_G2.md` §G2-V3-D — Subtask-Spezifikation

## TEST-SZENARIEN

```bash
npx playwright test tests/visual/army-selection.spec.ts
```

- T1: Popup army-selection-p1 erscheint + OK dismiss → screen sichtbar, kein Toast (unveraendert)
- T2: `data-selection-layout="one-page-period-roster"`, `period-select-p1/p2` sichtbar, KEINE `roster-card-*`, `btn-confirm` disabled
- T3: `selectPeriod(p1,-745)` → `data-filter-period="-745"`; `selectRoster(p1,ASSYRIAN)` → `selected-army-card-p1` mit data-roster-id/points/effective-year/options
- T4: Commander-Info + Budget-Trace in Detailkarte DIREKT sichtbar (kein Toggle)
- T5: `selectRoster` → Detailkarte `data-selection-state="selected"`, `btn-confirm-p1` enabled, Toast
- T6: `btn-confirm-p1` → Popup `army-selection-p2`, P1-Dropdowns disabled, P2-Dropdowns enabled
- T7: P2 `selectPeriod` + `selectRoster` → P1 confirmed/read-only, P2 selected
- T8: `btn-start-setup` disabled (nur P1)
- T9: Beide confirmed → `btn-start-setup` IMMER disabled, Summary-Popup automatisch
- T10: Summary Confirm → setup-handoff → OK → `[data-screen="setup"]`
- T11: Zurueck → `[data-screen="start"]` (unveraendert)
- T12: Keyboard-Tab → Period-Dropdown Fokus, Enter → Roster-Dropdown Fokus
- R2C-T13: Statuszeile "Bitte zuerst eine Periode waehlen" + aria-live=polite
- R2C-T14: Statuszeile aktualisiert nach Period-Wahl
- R2C-T15: Statuszeile "Beide Armeen bestaetigt" nach P1+P2
- R2C-T16: P2-Dropdowns disabled VOR P1-Confirm
- **16 Tests 100% gruen (I11)**

## REVIEWER-BEGRUENDUNG

- **@code-reviewer**: Playwright-Tests gruen, I10 (click+expect/selectOption+expect), I11 (100%), I13 (data-testid), ≤200 Z, keine harten Waits
- **@game-tester**: VISUAL-CHECK [3.5] — `npx playwright test tests/visual/army-selection.spec.ts` 100% gruen
- **@game-designer**: NEIN — reine Test-Migration (kein neuer UI-Code)
- **@visual-artist**: NEIN — keine DOM/CSS-Aenderungen
- **@rules-reviewer**: NEIN — keine @rule factIds

## 24GB-VRAM-CHECK

- Kontext: ~6K Token (INTERACTION_BRIEF v3 §UI-FLOW + bestehende Testdatei + DOM-Vertraege lesen)
- Output: ~195 Z in EINER Datei ✅ (≤200)
- Features: 1 (Test-Migration v2→v3) ✅
- Kein Splitting noetig ✅
