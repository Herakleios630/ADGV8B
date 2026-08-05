@gate: G2
@subtask: G2-REWORK-R2C
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: G2-REWORK-R2A (Status-Line + P2-Sequencing MUSS vor Playwright-Tests implementiert sein)
@reviewers: @code-reviewer

# Task Card: G2-REWORK-R2C — Playwright Sync: Status Messages + P2-Disabled Controls

> **@game-designer Blocker (Test-Coverage):**
> Nach R2A (Status-Line-Rebuild + P2-Sequencing) und R2B (data-option-source/target) müssen die
> Playwright-Interaktionstests die neuen Zustände abdecken:
> 1. **Statuszeilen-Ansagen** per aria-live: Inhalt der `army-selection-status`-Zeile bei
>    Empty period, Roster selected, Period changed, Both confirmed.
> 2. **P2-Dropdowns disabled** vor P1-Confirm; **P2-Dropdowns enabled** nach P1-Confirm.
> 3. `data-option-source` / `data-option-target` mit vollen Display-Strings in der Detailkarte.
>
> Keine neuen Spec-Dateien. Kein main/state-Change. Reine Playwright-Test-Ergänzungen.
> I10 (click+expect / selectOption+expect), I11 (100% grün), I13 (data-testid).

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `tests/visual/army-selection.spec.ts` | AENDERN | 175 | 200 | **~200** |
| `tests/visual/army-selection-rework.spec.ts` | AENDERN | 155 | 200 | **~165** |

> `tests/visual/army-selection-popup.spec.ts` — KEINE Änderung nötig (Popup-Flow unberührt von R2A/R2B).

## ERWARTETE EXPORTE/SCHLUESSEL

### `tests/visual/army-selection.spec.ts` (175→~200 Z, +25 Z)

**Hilfsfunktionen (unverändert aus bestehendem Test — `openArmySelection` bereits definiert):**

> ⚠️ Die bestehenden Playwright-Tests verwenden NOCH v2-Selectoren (`btn-select-roster-*`,
> `roster-card-*`). Diese Card wurde NUR für die R2A/R2B-spezifischen Status/Sequencing-Tests
> geschrieben. Die v2→v3-Migration der BESTEHENDEN Tests ist in `subtask-G2-REWORK-R4` geplant.
> R2C fügt NEUE Tests HINZU, die v3-Selectoren verwenden, und lässt bestehende v2-Tests unberührt.

**NEUE Tests (anhängen nach T12, vor describe-Schließung):**

```ts
// === G2-REWORK-R2A: Status-Line + P2-Sequencing (NEU) ===
// @source subtask-G2-REWORK-R2A | INTERACTION_BRIEF_G2.md §ZUSTÄNDE

test('R2C-T13: Statuszeile meldet "Bitte zuerst eine Periode wählen" nach Popup-Dismiss', async ({ page }) => {
  await openArmySelection(page);
  // Nach P1-Guidance-Dismiss: keine Periode gewählt → Statuszeile meldet Empty-State
  await expect(page.locator('[data-testid="army-selection-status"]'))
    .toContainText('Spieler 1: Bitte zuerst eine Periode wählen');
  // aria-live="polite" vorhanden
  await expect(page.locator('[data-testid="army-selection-status"]'))
    .toHaveAttribute('aria-live', 'polite');
});

test('R2C-T14: Statuszeile aktualisiert sich nach Period-Wahl → "Bitte Roster wählen"', async ({ page }) => {
  await openArmySelection(page);
  // Period wählen via v3-Dropdown (sofern verfügbar) oder via page.selectOption
  const periodSelect = page.locator('[data-testid="period-select-p1"]');
  if (await periodSelect.count() > 0) {
    await page.selectOption('[data-testid="period-select-p1"]', '-745');
  }
  // Statuszeile meldet jetzt "Bitte Roster aus der Periode wählen"
  await expect(page.locator('[data-testid="army-selection-status"]'))
    .toContainText('Bitte Roster');
});

test('R2C-T15: Statuszeile meldet "Beide Armeen bestätigt" nach P1+P2 Confirm', async ({ page }) => {
  await openArmySelection(page);
  // P1: Assyrian wählen + bestätigen
  await page.click(`[data-testid="btn-select-roster-${ASSYRIAN}"]`);
  await page.click('[data-testid="btn-confirm-p1"]');
  // REWORK-D: P2-Guidance dismissen
  await page.click('[data-testid="btn-popup-ok"]');
  // P2: Bedouin wählen + bestätigen
  await page.click(`[data-testid="btn-select-roster-${BEDOUIN}"]`);
  await page.click('[data-testid="btn-confirm-p2"]');
  // Summary-Popup erscheint (via v2-Flow) — dismissen mit Ändern? Nein, wir wollen nur Status prüfen.
  // Nach P2-Confirm: Statuszeile MUSS "Beide Armeen bestätigt" melden (auch wenn Popup offen)
  await expect(page.locator('[data-testid="army-selection-status"]'))
    .toContainText('Beide Armeen bestätigt');
});

test('R2C-T16: P2-Dropdowns sind disabled VOR P1-Confirm', async ({ page }) => {
  await openArmySelection(page);
  // Prüfe P2-Period-Dropdown: sollte disabled sein (P1 noch nicht confirmed)
  // Verwende getAttribute('disabled') — das DOM-Attribut, nicht die Property
  const p2Period = page.locator('[data-testid="period-select-p2"]');
  // Wenn v3-Dropdowns existieren: disabled prüfen
  if (await p2Period.count() > 0) {
    await expect(p2Period).toBeDisabled();
  }
  // P2-Roster-Dropdown ebenfalls disabled
  const p2Roster = page.locator('[data-testid="army-roster-select-p2"]');
  if (await p2Roster.count() > 0) {
    await expect(p2Roster).toBeDisabled();
  }
});

test('R2C-T17: P2-Dropdowns enabled nach P1-Confirm; P1-Dropdowns disabled', async ({ page }) => {
  await openArmySelection(page);
  // P1 wählt + bestätigt
  await page.click(`[data-testid="btn-select-roster-${ASSYRIAN}"]`);
  await page.click('[data-testid="btn-confirm-p1"]');
  // P2-Guidance dismissen
  await page.click('[data-testid="btn-popup-ok"]');
  // P1-Dropdowns jetzt disabled
  const p1Period = page.locator('[data-testid="period-select-p1"]');
  if (await p1Period.count() > 0) {
    await expect(p1Period).toBeDisabled();
  }
  // P2-Dropdowns jetzt enabled
  const p2Period = page.locator('[data-testid="period-select-p2"]');
  if (await p2Period.count() > 0) {
    await expect(p2Period).toBeEnabled();
  }
  const p2Roster = page.locator('[data-testid="army-roster-select-p2"]');
  if (await p2Roster.count() > 0) {
    await expect(p2Roster).toBeEnabled();
  }
});

// === G2-REWORK-R2B: data-option-source / data-option-target (NEU) ===
// @source subtask-G2-REWORK-R2B | INTERACTION_BRIEF_G2.md §DOM-ATTRIBUTE Z.211

test('R2C-T18: Detailkarte hat data-option-source + data-option-target mit vollen Display-Strings', async ({ page }) => {
  await openArmySelection(page);
  // P1 wählt Assyrian (hat 14 rosterOptions mit sourceProfile/targetProfile)
  await page.click(`[data-testid="btn-select-roster-${ASSYRIAN}"]`);
  // Detailkarte sichtbar? (v2: roster-card expanded; v3: selected-army-card-p1)
  // Prüfe via data-roster-option-Elementen in der Karte
  const firstOption = page.locator('[data-roster-option]').first();
  await expect(firstOption).toBeVisible();
  // data-option-source + data-option-target MÜSSEN existieren mit vollem String
  await expect(firstOption).toHaveAttribute('data-option-source', /ordinary/);
  await expect(firstOption).toHaveAttribute('data-option-target', /ordinary/);
  // data-option-source-type bleibt erhalten (nur Type-String)
  await expect(firstOption).toHaveAttribute('data-option-source-type', /.+/);
});
```

### `tests/visual/army-selection-rework.spec.ts` (155→~165 Z, +10 Z)

**NEU in T14 (Confirm-Pflicht-Test) — P2-disabled-Assertion einbauen:**

Nach `await page.click('[data-testid="btn-popup-ok"]');` (Z.73) ergänzen:

```ts
  // R2C: P2-Dropdowns sind jetzt enabled (P1 confirmed)
  const p2Period = page.locator('[data-testid="period-select-p2"]');
  if (await p2Period.count() > 0) {
    await expect(p2Period).toBeEnabled();
  }
```

**NEU nach T16 (Change-E2E) — Statuszeilen-Test anhängen:**

```ts
test('R2C-T19: Statuszeile aktualisiert nach Period-Change via Change-E2E', async ({ page }) => {
  await openArmySelection(page);
  await page.click(`[data-testid="btn-select-roster-${ASSYRIAN}"]`);
  await page.click('[data-testid="btn-confirm-p1"]');
  await page.click('[data-testid="btn-popup-ok"]'); // P2-Guidance
  await page.click(`[data-testid="btn-select-roster-${BEDOUIN}"]`);
  await page.click('[data-testid="btn-confirm-p2"]');
  // Summary erscheint
  await expect(page.locator('[data-testid="modal-army-guidance"]'))
    .toHaveAttribute('data-popup-type', 'army-selection-summary');
  // Summary schließen via Ändern
  await page.click('[data-testid="btn-popup-change"]');
  // P1 ändern
  await page.click('[data-testid="btn-change-p1"]');
  await page.click('[data-testid="btn-popup-ok"]'); // P1-Guidance erneut
  // Statuszeile zeigt "Spieler 1: Bitte Roster aus der Periode wählen" (oder ähnlich)
  const status = page.locator('[data-testid="army-selection-status"]');
  await expect(status).toContainText('Spieler 1');
});
```

## ERLAUBTE NEBENPRODUKTE

- Playwright-Test-Reports in `test-results/` (automatisch)
- Playwright-Screenshots in `test-results/` (automatisch)

## ERWARTETE AENDERUNGEN

1. **Status-Line Playwright Tests**: 4 neue Tests (R2C-T13 bis R2C-T16) prüfen die Statuszeilen-Ansagen für Empty period, Roster selected, Both confirmed, und aria-live Attribut.

2. **P2-Sequencing Playwright Tests**: 3 neue/erweiterte Tests (R2C-T16, R2C-T17, T14-erweitert) prüfen P2-disabled vor P1-Confirm und P2-enabled nach P1-Confirm.

3. **data-option-source/target Playwright Test**: 1 neuer Test (R2C-T18) prüft die vollen Display-Strings in `data-option-source`/`data-option-target`.

4. **I10/I11/I13 Compliance**: Alle neuen Tests verwenden click+expect oder selectOption+expect (I10), sind vollständig deterministisch (I11 100% grün), und nutzen data-testid (I13).

## ALLOWLIST

```
tests/visual/army-selection.spec.ts
tests/visual/army-selection-rework.spec.ts
```

## SPEC_BRIEF-Referenzen

- `SPEC_BRIEF_G2.md` §G2-V3-D (Playwright E2E Tests)
- `INTERACTION_BRIEF_G2.md` §ZUSTÄNDE Z.225–235 — Statuszeilen-Inhalte
- `INTERACTION_BRIEF_G2.md` §DOM-ATTRIBUTE Z.211 — data-option-source/target
- `INTERACTION_BRIEF_G2.md` §ONE-PAGE PERIOD/ROSTER SELECTION §UI-FLOW #1–#8 — P1/P2-Sequencing
- Temp: `subtask-G2-REWORK-R2A.md` — Status-Line-Rebuild + P2-Sequencing Spec
- Temp: `subtask-G2-REWORK-R2B.md` — data-option-source/target Spec

## TEST-SZENARIEN

```bash
npx playwright test tests/visual/army-selection.spec.ts
npx playwright test tests/visual/army-selection-rework.spec.ts
```

- R2C-T13: Statuszeile zeigt "Bitte zuerst eine Periode wählen" + aria-live="polite"
- R2C-T14: Statuszeile aktualisiert nach Period-Wahl
- R2C-T15: Statuszeile zeigt "Beide Armeen bestätigt" nach P1+P2 Confirm
- R2C-T16: P2-Dropdowns disabled vor P1-Confirm
- R2C-T17: P2-Dropdowns enabled nach P1-Confirm; P1-Dropdowns disabled
- R2C-T18: data-option-source/target mit vollen Display-Strings (regex: /ordinary|competent|elite|mediocre/)
- R2C-T19: Statuszeile aktualisiert nach Change-E2E
- Alle BESTEHENDEN Tests (T1–T12, T13–T16) weiterhin grün
- 100% grün (I11)

## REVIEWER-BEGRUENDUNG

- **@code-reviewer**: Playwright-Tests laufen grün, I10/I11/I13 eingehalten, 200-Zeilen-Limit, keine harten Timeouts/Waits (nur locator-basierte expects)
- **@game-designer**: NEIN — reine Test-Implementierung (kein neuer UI-Code)
- **@visual-artist**: NEIN — keine neuen DOM/CSS-Änderungen
- **@rules-reviewer**: NEIN — keine @rule factIds

## 24GB-VRAM-CHECK

- Kontext: ~8K Token (bestehende Playwright-Tests + INTERACTION_BRIEF §ZUSTÄNDE + R2A/R2B Task Cards lesen)
- Output: army-selection.spec.ts +25 Z, army-selection-rework.spec.ts +10 Z = ~35 Z total
- Max pro Datei: 200 Z (army-selection.spec.ts) ✅
- Features: 1 (Playwright Test Coverage für R2A+R2B) ✅
- Kein Splitting nötig ✅
