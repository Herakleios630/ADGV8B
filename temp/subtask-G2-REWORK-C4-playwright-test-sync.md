# G2-REWORK-C4: Playwright Visual Test Sync — btn-start-setup disabled + Popup-Flow

@gate: G2
@subtask: G2-REWORK-C4
@version: 1
@generated: 2026-08-04
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee"
@rework-cause: @game-designer-Blocker #1/#3 — Bestehende Playwright-Tests die btn-start-setup enabled erwarten oder direkt anklicken müssen auf disabled + Popup-Flow synchronisiert werden. Popup-Dismissals (P1/P2) müssen in den Test-Helper integriert werden, da Popups den Screen blockieren (inert).

> **@source:** G2-REWORK-C1 (btn-start-setup immer disabled); G2-REWORK-C2 (kein dispatch); G2-REWORK-C3 (dynamische Summary); INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 1 (Playwright-Tests auf Popup-Flow synchronisieren) | ≤2 | ✅ |
| `tests/visual/army-selection.spec.ts` IST | 136 Z | 200 | ✅ |
| `tests/visual/army-selection.spec.ts` SOLL | ~152 Z (+16) | 200 | ✅ |
| `tests/visual/army-selection-rework.spec.ts` IST | 108 Z | 200 | ✅ |
| `tests/visual/army-selection-rework.spec.ts` SOLL | ~115 Z (+7) | 200 | ✅ |
| Reviewer-Domänen | 2 (@code-reviewer, @game-designer) | ≤3 | ✅ |
| Engine/State/UI atomar | 2 Test-Dateien (≤2 erlaubt) | =2 | ✅ |

---

## ZIEL

1. **`openArmySelection`-Helper aktualisieren** — P1-Guidance-Popup (`army-selection-p1`) erscheint automatisch nach Navigation; Helper muss Popup-OK klicken bevor der Screen interaktiv ist.
2. **P2-Popup-Dismissals ergänzen** — Tests die P1 confirmieren (T6, T7, T13, T14, T15, T16) müssen nach `CONFIRM_ARMY P1` das `army-selection-p2`-Popup dismissen.
3. **btn-start-setup-Assertions synchronisieren** — T9, T13, T15, T16 erwarten derzeit `toBeEnabled()` → auf `toBeDisabled()` ändern; zusätzlich Summary-Popup-Check.
4. **T10 auf Popup-Flow umschreiben** — Statt `click btn-start-setup` → Popup-Flow: Summary Confirm → setup-handoff OK → Screen wechselt zu setup.
5. **I10/I11/I13 konform** — Alle Tests bleiben `click+expect` (nicht nur `toBeVisible`), 100% grün, data-testid verwendet.

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Aktion | Zeilen (IST → SOLL) |
|-------|--------|:---:|
| `tests/visual/army-selection.spec.ts` | AENDERN | 136 → ~152 (+16 Z) |
| `tests/visual/army-selection-rework.spec.ts` | AENDERN | 108 → ~115 (+7 Z) |

### ERWARTETE EXPORTE/SCHLUESSEL

**Keine Exporte** — Test-Dateien enthalten nur `test()`/`expect()`-Aufrufe.

### ERLAUBTE NEBENPRODUKTE

Keine neuen Dateien. Nur bestehende Test-Dateien geändert.

### ERWARTETE AENDERUNGEN

---

#### ÄNDERUNG 1: `tests/visual/army-selection.spec.ts` — `openArmySelection`-Helper (Z.14–18)

**VORHER (Z.14–18):**
```ts
async function openArmySelection(page: Page): Promise<void> {
  await page.goto('/');
  await page.click('[data-testid="btn-new-game"]');
  await expect(page.locator('[data-testid="screen-army-selection"]')).toBeVisible();
}
```

**NACHHER:**
```ts
/** Flow: App laden + Army-Selection öffnen + P1-Guidance-Popup dismissen.
 *  REWORK-C: Popup army-selection-p1 erscheint automatisch via triggerPopupIfNeeded.
 *  Screen ist inert bis Popup geschlossen wird. @source INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW #1–#2 */
async function openArmySelection(page: Page): Promise<void> {
  await page.goto('/');
  await page.click('[data-testid="btn-new-game"]');
  await expect(page.locator('[data-testid="screen-army-selection"]')).toBeVisible();
  // P1-Guidance-Popup dismissen (blockiert Screen via inert)
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toBeVisible();
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-p1');
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toBeHidden();
}
```

---

#### ÄNDERUNG 2: `tests/visual/army-selection.spec.ts` — T6 (Z.67–74): P2-Popup nach P1-Confirm

**VORHER (Z.67–74):**
```ts
test('T6: P1 bestätigt → Toast + P2 wird aktiver Spieler', async ({ page }) => {
  await openArmySelection(page);
  await page.click(`[data-testid="btn-select-roster-${ASSYRIAN}"]`);
  await page.click('[data-testid="btn-confirm-p1"]');
  await expect(page.locator('[data-testid="transient-message"]')).toContainText('Spieler 1 hat Assyrian Empire and Sargonid gewählt');
  await expect(page.locator('[data-testid="player-indicator-p2"]')).toHaveAttribute('data-active-player', 'true');
});
```

**NACHHER:**
```ts
test('T6: P1 bestätigt → Toast + P2 wird aktiver Spieler (REWORK-C: P2-Popup erscheint)', async ({ page }) => {
  await openArmySelection(page);
  await page.click(`[data-testid="btn-select-roster-${ASSYRIAN}"]`);
  await page.click('[data-testid="btn-confirm-p1"]');
  await expect(page.locator('[data-testid="transient-message"]')).toContainText('Spieler 1 hat Assyrian Empire and Sargonid gewählt');
  // REWORK-C: Nach P1-Confirm erscheint army-selection-p2 Popup
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toBeVisible();
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-p2');
  // P2-Popup dismissen für Fortsetzung des Tests
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-testid="player-indicator-p2"]')).toHaveAttribute('data-active-player', 'true');
});
```

---

#### ÄNDERUNG 3: `tests/visual/army-selection.spec.ts` — T7 (Z.76–85): P2-Popup nach P1-Confirm + P2 wählen

**VORHER (Z.76–85):**
```ts
test('T7: P2 wählt ANDEREN Roster → beide ausgewählt (P1 confirmed, P2 selected)', async ({ page }) => {
  await openArmySelection(page);
  await page.click(`[data-testid="btn-select-roster-${ASSYRIAN}"]`);
  await page.click('[data-testid="btn-confirm-p1"]');
  await page.click(`[data-testid="btn-select-roster-${BEDOUIN}"]`);
  ...
});
```

**NACHHER (Z.76–85 ersetzt):**
```ts
test('T7: P2 wählt ANDEREN Roster → beide ausgewählt (P1 confirmed, P2 selected, REWORK-C)', async ({ page }) => {
  await openArmySelection(page);
  await page.click(`[data-testid="btn-select-roster-${ASSYRIAN}"]`);
  await page.click('[data-testid="btn-confirm-p1"]');
  // REWORK-C: P2-Popup dismissen vor P2-Interaktion
  await page.click('[data-testid="btn-popup-ok"]');
  await page.click(`[data-testid="btn-select-roster-${BEDOUIN}"]`);
  await expect(page.locator(`[data-testid="roster-card-${ASSYRIAN}"]`)).toHaveAttribute('data-selection-state', 'confirmed');
  await expect(page.locator(`[data-testid="roster-card-${BEDOUIN}"]`)).toHaveAttribute('data-selection-state', 'selected');
  await expect(page.locator('[data-testid="transient-message"]')).toContainText('Spieler 2 wählt Ancient Bedouin');
});
```

---

#### ÄNDERUNG 4: `tests/visual/army-selection.spec.ts` — T8 (Z.87–92): Unverändert

T8 prüft `toBeDisabled()` wenn nur P1 selected. Der Button ist weiterhin disabled. **KEINE Änderung nötig.** Test-Beschreibung ergänzen:

```ts
test('T8: Start-Setup disabled solange nur P1 gewählt hat (REWORK-C: immer disabled)', async ({ page }) => {
```

Rest des Tests unverändert.

---

#### ÄNDERUNG 5: `tests/visual/army-selection.spec.ts` — T9 (Z.94–103): enabled → disabled + Summary-Check

**VORHER (Z.94–103):**
```ts
test('T9: Start-Setup enabled nach P1+P2 Confirm (data-validation-status=valid)', async ({ page }) => {
  await openArmySelection(page);
  await page.click(`[data-testid="btn-select-roster-${ASSYRIAN}"]`);
  await page.click('[data-testid="btn-confirm-p1"]');
  await page.click(`[data-testid="btn-select-roster-${BEDOUIN}"]`);
  await page.click('[data-testid="btn-confirm-p2"]');
  await expect(page.locator('[data-testid="btn-start-setup"]')).toBeEnabled();
  await expect(page.locator('[data-testid="btn-start-setup"]')).toHaveAttribute('data-validation-status', 'valid');
});
```

**NACHHER:**
```ts
test('T9: btn-start-setup disabled nach P1+P2 Confirm — Summary-Popup ist primärer Weg (REWORK-C)', async ({ page }) => {
  // REWORK-C: btn-start-setup ist IMMER disabled. Summary-Popup übernimmt.
  await openArmySelection(page);
  await page.click(`[data-testid="btn-select-roster-${ASSYRIAN}"]`);
  await page.click('[data-testid="btn-confirm-p1"]');
  // P2-Popup dismissen
  await page.click('[data-testid="btn-popup-ok"]');
  await page.click(`[data-testid="btn-select-roster-${BEDOUIN}"]`);
  await page.click('[data-testid="btn-confirm-p2"]');
  // btn-start-setup IMMER disabled (Popup-Flow ist primär)
  await expect(page.locator('[data-testid="btn-start-setup"]')).toBeDisabled();
  await expect(page.locator('[data-testid="btn-start-setup"]')).toHaveAttribute('data-validation-status', 'valid');
  // Summary-Popup erscheint automatisch
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toBeVisible();
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-summary');
});
```

---

#### ÄNDERUNG 6: `tests/visual/army-selection.spec.ts` — T10 (Z.105–115): Popup-Flow statt btn-start-setup-Click

**VORHER (Z.105–115):**
```ts
test('T10: Start-Setup klicken → currentScreen wechselt zu setup (G3-Handoff)', async ({ page }) => {
  await openArmySelection(page);
  await page.click(`[data-testid="btn-select-roster-${ASSYRIAN}"]`);
  await page.click('[data-testid="btn-confirm-p1"]');
  await page.click(`[data-testid="btn-select-roster-${BEDOUIN}"]`);
  await page.click('[data-testid="btn-confirm-p2"]');
  await page.click('[data-testid="btn-start-setup"]');
  await expect(page.locator('[data-screen="setup"]')).toBeVisible();
  await expect(page.locator('[data-testid="transient-message"]')).toContainText('Beide Armeen bestätigt. Setup beginnt.');
});
```

**NACHHER:**
```ts
test('T10: Popup-Flow: Summary Confirm → setup-handoff OK → Screen wechselt zu setup (REWORK-C)', async ({ page }) => {
  // REWORK-C: btn-start-setup ist disabled. Popup-Flow ist EINZIGER Weg zu START_SETUP.
  // Flow: beide confirmed → Summary-Popup → Confirm → setup-handoff-Popup → OK → setup
  await openArmySelection(page);
  await page.click(`[data-testid="btn-select-roster-${ASSYRIAN}"]`);
  await page.click('[data-testid="btn-confirm-p1"]');
  // P2-Popup dismissen
  await page.click('[data-testid="btn-popup-ok"]');
  await page.click(`[data-testid="btn-select-roster-${BEDOUIN}"]`);
  await page.click('[data-testid="btn-confirm-p2"]');
  // Summary-Popup erscheint automatisch
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toBeVisible();
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-summary');
  // Summary Confirm → setup-handoff
  await page.click('[data-testid="btn-popup-confirm"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'setup-handoff');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toContainText('Armeen bestätigt. Setup beginnt.');
  // setup-handoff OK → START_SETUP
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-screen="setup"]')).toBeVisible();
  await expect(page.locator('[data-testid="transient-message"]')).toContainText('Beide Armeen bestätigt. Setup beginnt.');
});
```

---

#### ÄNDERUNG 7: `tests/visual/army-selection-rework.spec.ts` — `openArmySelection`-Helper synchronisieren

Gleiche Änderung wie Änderung 1 — der Helper in `army-selection-rework.spec.ts` muss ebenfalls aktualisiert werden (Z.13–17).

---

#### ÄNDERUNG 8: `tests/visual/army-selection-rework.spec.ts` — T13 (Z.22–44): enabled → disabled

**VORHER (Z.42–43):**
```ts
  await expect(page.locator('[data-testid="btn-start-setup"]')).toBeEnabled();
  await expect(page.locator('[data-testid="btn-start-setup"]')).toHaveAttribute('data-validation-status', 'valid');
```

**ERSETZEN durch:**
```ts
  // REWORK-C: btn-start-setup IMMER disabled — Summary-Popup ist primärer Weg
  await expect(page.locator('[data-testid="btn-start-setup"]')).toBeDisabled();
  await expect(page.locator('[data-testid="btn-start-setup"]')).toHaveAttribute('data-validation-status', 'valid');
  // Summary-Popup erscheint automatisch nach beiden confirmed
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toBeVisible();
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-summary');
```

**Zusätzlich:** T13 Z.26–27 (`page.click confirm-p1`) → danach P2-Popup dismissal ergänzen:
```ts
  await page.click('[data-testid="btn-confirm-p1"]');
  await expect(page.locator('[data-testid="transient-message"]')).toContainText('Spieler 1 hat Assyrian Empire and Sargonid gewählt');
  // REWORK-C: P2-Popup dismissen
  await page.click('[data-testid="btn-popup-ok"]');
```

---

#### ÄNDERUNG 9: `tests/visual/army-selection-rework.spec.ts` — T14 (Z.46–59): unverändert

T14 prüft `toBeDisabled()`. Assertion bleibt korrekt. **KEINE Änderung nötig.**

---

#### ÄNDERUNG 10: `tests/visual/army-selection-rework.spec.ts` — T15 (Z.61–76): enabled → disabled

**VORHER (Z.73–74):**
```ts
  await expect(page.locator('[data-testid="btn-start-setup"]')).toBeEnabled();
  await expect(page.locator('[data-testid="btn-start-setup"]')).toHaveAttribute('data-validation-status', 'valid');
```

**ERSETZEN durch:**
```ts
  // REWORK-C: btn-start-setup IMMER disabled
  await expect(page.locator('[data-testid="btn-start-setup"]')).toBeDisabled();
  await expect(page.locator('[data-testid="btn-start-setup"]')).toHaveAttribute('data-validation-status', 'valid');
```

---

#### ÄNDERUNG 11: `tests/visual/army-selection-rework.spec.ts` — T16 (Z.78–108): enabled → disabled

**VORHER (Z.106–107):**
```ts
  await expect(page.locator('[data-testid="btn-start-setup"]')).toBeEnabled();
  await expect(page.locator('[data-testid="btn-start-setup"]')).toHaveAttribute('data-validation-status', 'valid');
```

**ERSETZEN durch:**
```ts
  // REWORK-C: btn-start-setup IMMER disabled
  await expect(page.locator('[data-testid="btn-start-setup"]')).toBeDisabled();
  await expect(page.locator('[data-testid="btn-start-setup"]')).toHaveAttribute('data-validation-status', 'valid');
```

---

### ALLOWLIST

| Pfad | Aktion |
|------|--------|
| `tests/visual/army-selection.spec.ts` | AENDERN (openArmySelection + T6 + T7 + T8 Titel + T9 + T10) |
| `tests/visual/army-selection-rework.spec.ts` | AENDERN (openArmySelection + T13 + T15 + T16; T14 unverändert) |

**NICHT ANFASSEN:**
- ALLE `src/`-Dateien (werden in C1/C2/C3 behandelt)
- `tests/visual/army-selection-popup.spec.ts` (falls existent — G2-REWORK-D)
- `src/ui/__tests__/*`-Dateien

---

## SPEC_BRIEF-REFERENZEN (liest @worker)

- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW #1–#12: vollständiger Playwright-Flow mit Popups
- `INTERACTION_BRIEF_G2.md` §POPUP-ZUSTÄNDE #3–#5: Summary→setup-handoff→START_SETUP
- `INTERACTION_BRIEF_G2.md` §POPUP-DOM-ATTRIBUTE: data-popup-type, data-testid Werte
- `GATE_PLAN_G2.md` §G2-REWORK-C: Setup-Handoff-Flow (Option B)
- `G2-REWORK-C1 Task Card`: btn-start-setup immer disabled
- `G2-REWORK-C2 Task Card`: kein START_SETUP-Dispatch von btn-start-setup

---

## TEST-SZENARIEN (Verifikation)

### Mechanische Checks (PFLICHT vor "done")
1. `npx playwright test tests/visual/army-selection.spec.ts` — 100% grün (T1–T12)
2. `npx playwright test tests/visual/army-selection-rework.spec.ts` — 100% grün (T13–T16)
3. Beide Dateien ≤200 Z (army-selection.spec.ts ~152, rework ~115)
4. `npm run typecheck` — 0 Fehler (Playwright-Tests werden nicht von tsc geprüft, aber keine JS-Syntaxfehler)

### Verhaltens-Checks
- **T8:** btn-start-setup disabled (nur P1 selected) ✅ unverändert
- **T9:** btn-start-setup disabled nach beiden confirmed; Summary-Popup sichtbar mit `data-popup-type="army-selection-summary"`
- **T10:** Popup-Flow komplett: Summary → Confirm → setup-handoff → OK → Screen `setup` sichtbar
- **T13:** Spiegelmatch → btn-start-setup disabled, Summary-Popup sichtbar
- **T14:** P2 selected not confirmed → btn-start-setup disabled ✅ unverändert
- **T15:** P2 confirmed → btn-start-setup disabled
- **T16:** Change-E2E → btn-start-setup disabled

### Popup-Dismissal-Checks
- `openArmySelection` dismissed P1-Popup → Screen nicht mehr inert → Roster-Cards klickbar
- Nach `CONFIRM_ARMY P1`: P2-Popup wird erkannt und dismissed → P2-Interaktion möglich
- T1: "Neues Spiel" → P1-Popup sichtbar (nach openArmySelection bereits dismissed)

### I10/I11/I13-Konformität
- Alle Tests verwenden `click + expect` (nicht nur `toBeVisible`)
- Alle Tests referenzieren `data-testid`-Attribute
- 100% grün gefordert

---

## REVIEWER

| Reviewer | Benötigt? | Prüft |
|----------|:---:|-------|
| @code-reviewer | ✅ PFLICHT | Playwright-Tests 100% grün, I10 (click+expect), I11 (100% grün), I13 (data-testid), 200-Zeilen-Limit pro Datei |
| @rules-reviewer | ❌ | Keine @rule factIds |
| @game-designer | ✅ PFLICHT | Gegen `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW: Popup-Dismissals korrekt, Summary→setup-handoff→START_SETUP Flow; btn-start-setup disabled; keine Regression in bestehenden Assertions |
| @visual-artist | ❌ | Keine DOM/CSS-Änderung |

---

## ABHÄNGIGKEITEN

- **Vorgänger (ALLE drei müssen completed sein):**
  - G2-REWORK-C1 (army-selection.ts btn-start-setup disabled)
  - G2-REWORK-C2 (event-handlers.ts kein dispatch)
  - G2-REWORK-C3 (popup-manager.ts dynamische Summary + Fokus-Fix)
- **Parallel:** Keine (sequentiell nach C1+C2+C3)
- **Nachfolger:** Keine (letzte REWORK-C Task Card)

---

## GRÖSSENWARNUNGEN

| Datei | IST | Nach REWORK-C4 | Limit | Status |
|-------|:---:|:---:|:---:|:---:|
| `tests/visual/army-selection.spec.ts` | 136 | ~152 (+16) | 200 | ✅ 76% |
| `tests/visual/army-selection-rework.spec.ts` | 108 | ~115 (+7) | 200 | ✅ 57.5% |

---

## DESIGN-NOTIZEN

- **Warum `openArmySelection`-Helper ändern?** Der P1-Popup erscheint automatisch nach Navigation zu `army-selection`. Ohne Dismissal ist der Screen `inert` und alle Roster-Interaktionen sind blockiert. Der Helper ist der zentrale Einstiegspunkt für alle Tests.
- **P2-Popup nach CONFIRM_ARMY P1:** Der `triggerPopupIfNeeded`-Mechanismus (main.ts) löst das P2-Popup aus sobald `confirmedP1=true` und P2 nicht gewählt ist. Tests die nach P1-Confirm mit P2 interagieren wollen, müssen das Popup dismissen.
- **T10-Rewrite:** Der direkte `btn-start-setup`-Click-Weg existiert nicht mehr. Der Popup-Flow (Summary→Confirm→setup-handoff→OK) ist der einzige Weg zu START_SETUP. Der Test bildet diesen vollständigen Flow ab.
- **T14 unverändert:** Der Test prüft `disabled`-Zustand — der bleibt korrekt.
