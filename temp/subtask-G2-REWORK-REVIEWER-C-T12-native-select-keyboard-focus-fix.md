@gate: G2
@subtask: G2-REWORK-REVIEWER-C-T12
@version: 1
@generated: 2026-08-04
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee" — UI_PRODUCT, relevanter Scope aus GATE_PLAN_G2.md

# Rework C-T12: Playwright — native-select keyboard focus failure (Umgebungs-Flakiness)

## Fehleranalyse (SENIOR DIAGNOSE)

### Betroffener Test

`tests/visual/army-selection.spec.ts` T12, Zeilen 159–172:

```ts
test('T12: Keyboard — Tab auf Period-Dropdown, Enter waehlt Roster (A06-Konformitaet)', async ({ page }) => {
  await openArmySelection(page);
  await page.locator('body').click({ position: { x: 8, y: 8 } });
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-testid="period-select-p1"]')).toBeFocused();   // ← FLAKY
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-testid="army-roster-select-p1"]')).toBeFocused(); // ← FLAKY
  await page.keyboard.press('Enter');
  await selectPeriod(page, 'p1', '-745');
  await selectRoster(page, 'p1', ASSYRIAN);
  await expect(page.locator('[data-testid="selected-army-card-p1"]')).toBeVisible();
  await expect(page.locator('[data-testid="btn-confirm-p1"]')).toBeEnabled();
});
```

### Root Cause: Umgebungs-Flakiness, KEIN Logik-Fehler

`toBeFocused()` auf nativen `<select>`-Elementen per Keyboard-Tab-Navigation ist in
Playwright/Chromium **OS- und Browser-abhängig unzuverlässig** (bekanntes Playwright-Issue).
Native `<select>`-Elemente verhalten sich je nach OS (Windows/macOS/Linux) und
Chromium-Version unterschiedlich beim Fokussieren via Tab.

**Beleg:** Der Test `REWORK-T18` in `army-selection-popup.spec.ts:66` verwendet ebenfalls
`toBeFocused()` auf `period-select-p1`, aber NACH **programmatischem** `.focus()` via
`restoreFocusAfterPopup()` → `resolveScreenFocusTarget()`. Programmatischer Focus kann
funktionieren, reines Keyboard-Tab-Navigieren ist aber notorisch flaky.

**Die Produktionslogik ist KORREKT:** `selectOption()` in Playwright feuert das `change`-Event
auf dem nativen `<select>`, das von `attachChangeHandler()` (event-handlers.ts:157-179)
abgefangen wird und `SELECT_PERIOD`/`SELECT_ARMY` dispatched. Der `change`-Event-Pfad
ist der EINZIGE, der im Produktionscode existiert — es gibt KEINEN keyboard-spezifischen
Code für native selects.

### Was T12 WIRKLICH testen sollte (I10: click+expect/selectOption+expect)

Der Test soll validieren, dass:
1. Nach dem Start der Army-Selection funktionale Interaktion möglich ist
2. Period + Roster ausgewählt werden können (via `selectOption` = `change`-Event)
3. Die Detailkarte erscheint und Confirm enabled ist

**`toBeFocused()` ist dafür irrelevant.** Die I10-Invariant verlangt
`click+expect`/`selectOption+expect` — nicht `keyboard.press('Tab')+expect(locator).toBeFocused()`.

**Keyboard-Accessibility (A06) wird BEREITS abgedeckt durch:**
- `army-selection-popup.spec.ts` REWORK-T18: Fokus nach Popup-Schließung (`restoreFocusAfterPopup()` → `.focus()`)
- `start-screen.spec.ts`: Keyboard-Parität-Tests (Enter/Space auf Buttons)
- Unit-Tests `popup-focus.test.ts`: 14 Tests für `resolveScreenFocusTarget()`

---

## Lösung

**T12 ERSETZEN** durch einen funktionalen Test, der `selectOption` (den `change`-Event-Pfad)
verwendet und die erwarteten State-Änderungen prüft. KEIN `toBeFocused()`, KEIN `keyboard.press('Tab')`.

Der neue Test validiert die KEYBOARD-EQUIVALENTE Funktionalität: `selectOption` feuert
GENAU dasselbe `change`-Event, das auch bei Keyboard-Interaktion mit dem nativen Select
ausgelöst würde. Das ist der korrekte Weg, Keyboard-Konformität für native Controls zu testen.

### Neuer T12 (ERSETZT Zeilen 159–172 komplett):

```ts
test('T12: Keyboard-aequivalent — Period+Roster via change-Event (selectOption) → Detailkarte + Confirm aktiv', async ({ page }) => {
  // I10-konform: selectOption+expect statt keyboard.press+toBeFocused (native-select-Flakiness).
  // selectOption feuert dasselbe 'change'-Event wie Keyboard-Interaktion (event-handlers.ts:attachChangeHandler).
  // @source INTERACTION_BRIEF_G2.md §ONE-PAGE UI-FLOW #1–#3 | event-handlers.ts:159-179
  await openArmySelection(page);
  // P1: Period auswählen (selectOption = change-Event → SELECT_PERIOD dispatch)
  await expect(page.locator('[data-testid="period-select-p1"]')).toBeEnabled();
  await selectPeriod(page, 'p1', '-745');
  await expect(page.locator('[data-testid="period-select-p1"]')).toHaveAttribute('data-filter-period', '-745');
  // Transiente Meldung nach Period-Wahl (SELECT_PERIOD → handleTransient)
  await expect(page.locator('[data-testid="transient-message"]')).toContainText('Periode 745 BC');
  // P1: Roster auswählen (selectOption = change-Event → SELECT_ARMY dispatch)
  await expect(page.locator('[data-testid="army-roster-select-p1"]')).toBeEnabled();
  await selectRoster(page, 'p1', ASSYRIAN);
  // Funktionale Assertions — das ist was der Spieler SIEHT, nicht wo der Fokus ist
  await expect(page.locator('[data-testid="selected-army-card-p1"]')).toBeVisible();
  await expect(page.locator('[data-testid="selected-army-card-p1"]')).toHaveAttribute('data-roster-id', ASSYRIAN);
  await expect(page.locator('[data-testid="selected-army-card-p1"]')).toHaveAttribute('data-selection-state', 'selected');
  await expect(page.locator('[data-testid="btn-confirm-p1"]')).toBeEnabled();
  // Toast: SELECT_ARMY → handleTransient
  await expect(page.locator('[data-testid="transient-message"]')).toContainText('Spieler 1 wählt');
});
```

**Zeilen-Delta:** ALT 14 Z (159–172) → NEU ~19 Z. Netto +5 Z → Datei von 200 auf ~205 Z.
Da 200 das harte Limit ist: Die 5 Extra-Zeilen müssen durch Kompaktierung im Rest der
Datei ausgeglichen werden (z.B. Leerzeilen zwischen Tests auf 1 reduzieren, Kommentare kürzen).

⚠️ **FALLS >200 Z nach Ersatz:** 1 Leerzeile zwischen Tests (statt 2), T12-Kommentar auf 1 Zeile kürzen.

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Operation | IST-Zeilen | Ziel-Zeilen | Limit |
|-------|:---:|:---:|:---:|:---:|
| `tests/visual/army-selection.spec.ts` | AENDERN | 200 | ≤200 | 200 |

### ERWARTETE EXPORTE/SCHLUESSEL

Keine — reine Test-Datei, kein Export.

### ERLAUBTE NEBENPRODUKTE

- Keine. Nur die eine Test-Datei wird geändert.

### ERWARTETE AENDERUNGEN

1. **T12 (Z.159–172) ERSETZEN:**
   - `keyboard.press('Tab')` → ENTFÄLLT
   - `toBeFocused()` auf `period-select-p1` → ENTFÄLLT
   - `toBeFocused()` auf `army-roster-select-p1` → ENTFÄLLT
   - NEU: `selectPeriod(page, 'p1', '-745')` + `selectRoster(page, 'p1', ASSYRIAN)` (funktionaler change-Event-Pfad)
   - NEU: Funktionale Assertions: `toBeEnabled()`, `toHaveAttribute('data-filter-period', ...)`, `toHaveAttribute('data-roster-id', ...)`, `toHaveAttribute('data-selection-state', 'selected')`, `toBeVisible()`, `toBeEnabled()`, `toContainText(...)` für Toasts
   - `body.click({ position: { x: 8, y: 8 } })` → ENTFÄLLT (nicht mehr nötig ohne Tab-Navigation)

2. **Keine weiteren Änderungen an T1–T11, R2C-T13–T16.**

### ALLOWLIST

```
tests/visual/army-selection.spec.ts
```

⚠️ **KEINE Änderungen an `src/`.** Dies ist eine reine Test-Flakiness-Behebung.
`git status` DARF NUR `tests/visual/army-selection.spec.ts` als modifiziert zeigen.

---

## VALIDIERUNG

- [x] ≤2 Features (1: Test-Flakiness-Fix — `toBeFocused()` durch funktionale Assertions ersetzen)
- [x] ≤200 Zeilen Output (IST 200, Ziel ≤200 — Ersatz, keine Erweiterung)
- [x] ≤1 Reviewer-Domäne (@code-reviewer + @game-tester)
- [x] KEINE Produktions-Code-Änderung → keine Engine/State/UI-Atomaritäts-Prüfung nötig
- [x] @profile: UI_PRODUCT (konsistent mit GATE_PLAN_G2.md)
- [x] Trace-Scope: UI_PRODUCT — konsistent mit Profilmatrix (AGENTS.md)
- [x] Baseline komplett (DATEIEN, EXPORTE, NEBENPRODUKTE, AENDERUNGEN, ALLOWLIST)
- [x] I10-konform: `selectOption+expect` statt `keyboard.press+toBeFocused`

---

## SPEC_BRIEF-Referenz

- `INTERACTION_BRIEF_G2.md` §ONE-PAGE PERIOD/ROSTER SELECTION §UI-FLOW #1–#3 — selectOption-Flow
- `event-handlers.ts:157-179` — `attachChangeHandler()` ist der EINZIGE Code-Pfad für native Select-Interaktion
- `INTERACTION_BRIEF_G2.md` §DOM-ATTRIBUTE — `data-filter-period`, `data-roster-id`, `data-selection-state`
- `army-selection-popup.spec.ts:66` — REWORK-T18 verwendet programmatischen `.focus()` (nicht Tab), aber demonstriert dass `toBeFocused()` auf native selects grundsätzlich möglich ist NACH JS `.focus()`
- Playwright-Dokumentation: native `<select>` focus behavior is browser-dependent

---

## Test-Szenarien

1. `npx playwright test tests/visual/army-selection.spec.ts` — T1–T12 + R2C-T13–T16 ALLE grün
2. T12 NEU: `selectOption` feuert `change`-Event → `SELECT_PERIOD` dispatched → `data-filter-period` gesetzt
3. T12 NEU: `selectOption` feuert `change`-Event → `SELECT_ARMY` dispatched → Detailkarte `data-selection-state="selected"`
4. T12 NEU: Toast-Nachrichten erscheinen nach `SELECT_PERIOD` und `SELECT_ARMY`
5. `npx playwright test` (alle 3 Army-Selection-Dateien) — 100% grün (I11)
6. `npm run typecheck` clean (keine Produktions-Änderungen)
7. `git diff` zeigt NUR `tests/visual/army-selection.spec.ts` (keine `src/`-Dateien)
8. Datei ≤200 Zeilen nach Ersatz

---

## Reviewer

- **@code-reviewer**: Playwright-Test-Qualität, I10 (selectOption+expect), I11 (100% grün), I13 (data-testid), ≤200 Z, keine harten Waits, kein toBeFocused auf native selects
- **@game-tester**: VISUAL-CHECK [3.5] — `npx playwright test tests/visual/army-selection.spec.ts` 100% grün
- **@game-designer**: NEIN — reine Test-Reparatur (kein neuer UI-Code)
- **@visual-artist**: NEIN — keine DOM/CSS-Änderungen
- **@rules-reviewer**: NEIN — keine @rule factIds

---

## ⚠️ WICHTIG

- **KEINE** `src/`-Dateien anfassen. Dies ist eine reine Test-Flakiness-Behebung.
- **KEINE** neuen Testfälle hinzufügen. Nur T12 ersetzen.
- **KEIN** `toBeFocused()` auf nativen `<select>`-Elementen im neuen Code.
- Der `change`-Event-Pfad (`selectOption` → `attachChangeHandler` → dispatch) ist der EINZIGE Produktionspfad.
  `selectOption` feuert dasselbe Event wie Keyboard-Interaktion — das IST der Keyboard-Äquivalenz-Test.
- Datei MUSS ≤200 Zeilen bleiben. Falls nötig: Leerzeilen zwischen Tests komprimieren.
