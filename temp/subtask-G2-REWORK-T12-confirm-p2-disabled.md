@gate: G2
@subtask: G2-REWORK-T12
@version: 1
@generated: 2026-08-04
@profile: UI_PRODUCT
@reviewer: code-reviewer + game-tester
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler waehlen eine Armee" (UI_PRODUCT: nur relevante Schritte; UI-Sicht aus INTERACTION_BRIEF_G2.md)

# REWORK-T12: ARMEE-SELECTION-REWORK — Confirm-Pflicht btn-confirm-p2 korrekt disabled

## Diagnose

**Playwright-Failure T12** (`tests/visual/army-selection-rework.spec.ts`, Zeile 66):

```typescript
// Z.55–68: T12 — Confirm-Pflicht
test('T12: Confirm-Pflicht — Nur P1 confirmed → Popup army-selection-p2, KEIN Summary', async ({ page }) => {
  await openArmySelection(page);
  await selectPeriod(page, 'p1', 'Ancient Period');
  await selectSubPeriod(page, 'p1', 'Sumer & Babylon');
  await selectRoster(page, 'p1', ASSYRIAN);
  await page.click('[data-testid="btn-confirm-p1"]');
  // P2-Guidance erscheint
  const modal = page.locator('[data-testid="modal-army-guidance"]');
  await expect(modal).toHaveAttribute('data-popup-type', 'army-selection-p2');
  await expect(modal).not.toHaveAttribute('data-popup-type', 'army-selection-summary');
  await page.click('[data-testid="btn-popup-ok"]');          // P2-Guidance schliessen
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
  await expect(page.locator('[data-testid="btn-confirm-p2"]')).toBeEnabled();  // ❌ FALSCH
  await expect(page.locator('[data-testid="btn-start-setup"]')).toHaveAttribute('disabled', '');
});
```

Nach P2-Guidance-OK hat P2 KEINE Auswahl getroffen (keine Periode, keine SubPeriod, kein Roster).
`btn-confirm-p2` ist nur enabled, wenn ein Roster gewählt wurde (`army-selection.ts` Z.160:
`confirmBtn.disabled = selectedId === null`). Da `selectedId === null` → `btn-confirm-p2` ist **disabled**.

Der Test erwartet fälschlich, dass `btn-confirm-p2` sofort enabled ist. Der Testname sagt zwar
„Confirm-Pflicht", aber die Assertion widerspricht dem — P2 MUSS erst die Dreistufen-Auswahl
(Period→SubPeriod→Roster) abschliessen, bevor Confirm enabled wird.

## SPEC_BRIEF-Referenz

- `SPEC_BRIEF_G2.md` §G2-V5-D — T12 (Confirm-Pflicht): Nach P2-Guidance kein Summary, aber P2 muss erst wählen
- `INTERACTION_BRIEF_G2.md` §THREE-LEVEL UI-FLOW #8–#10: P2 wählt Period→SubPeriod→Roster → dann erst Confirm enabled
- `INTERACTION_BRIEF_G2.md` §THREE-LEVEL DOM-ATTRIBUTE: Confirm `disabled` solange keine Roster-Auswahl
- `army-selection.ts` Z.160: `confirmBtn.disabled = selectedId === null`

## Feature (1)

1. **btn-confirm-p2 nach P2-Guidance-OK als disabled asserten** — Ersetze `toBeEnabled()` durch `toBeDisabled()`. Der Test prüft weiterhin, dass KEIN Summary erscheint und dass `btn-start-setup` disabled ist. Die korrigierte Assertion deckt die tatsächliche Confirm-Pflicht ab: P2 muss erst die volle Dreistufen-Auswahl treffen.

## Aenderungen (exakt)

### Datei: `tests/visual/army-selection-rework.spec.ts` (IST: 140 Z → SOLL: ~141 Z)

**Zeile 66 — ALT:**
```typescript
  await expect(page.locator('[data-testid="btn-confirm-p2"]')).toBeEnabled();
```

**NEU:**
```typescript
  // P2 hat noch keine Auswahl getroffen → Confirm-Pflicht: btn-confirm-p2 bleibt disabled
  await expect(page.locator('[data-testid="btn-confirm-p2"]')).toBeDisabled();
```

**Begründung:** Der Testname „Confirm-Pflicht" wird durch diese Korrektur präzise abgebildet:
P2 MUSS die Dreistufen-Auswahl (Period→SubPeriod→Roster) abschliessen. Erst dann wird
`btn-confirm-p2` enabled. Der Test prüft jetzt genau das: nach P2-Guidance-OK ist Confirm
disabled (weil keine Auswahl getroffen).

## Test-Szenarien

- `npx playwright test tests/visual/army-selection-rework.spec.ts` → T12 grün (Strict-Mode: kein Fehler)
- `npx playwright test` → alle 35 Tests grün; keine neuen Failures
- `npm run typecheck` → clean (keine Produktionsdateien geändert)
- T11, T13–T16 in derselben Datei bleiben unverändert grün

## Baseline

### ERWARTETE DATEIEN
- `tests/visual/army-selection-rework.spec.ts` (geändert, ~141 Z)

### ERWARTETE EXPORTE/SCHLÜSSEL
- Keine neuen Exporte (Testdatei, keine Module)
- Testfunktion `T12` bleibt erhalten (Name unverändert)

### ERLAUBTE NEBENPRODUKTE
- Keine

### ERWARTETE AENDERUNGEN
- Zeile 66: `[data-testid="btn-confirm-p2"]` → `toBeDisabled()` (war `toBeEnabled()`)
- Kommentarzeile ergänzt zur Dokumentation der Confirm-Pflicht

### ALLOWLIST (exakte Pfade, nur diese Datei darf geändert werden)
- `tests/visual/army-selection-rework.spec.ts`

### KEINE ÄNDERUNG an:
- Produktionscode (src/)
- Anderen Testdateien
- Config-Dateien (package.json, tsconfig.json, playwright.config.*)
- `tests/visual/army-selection.spec.ts`
- `tests/visual/army-selection-popup.spec.ts`
- `tests/visual/start-screen.spec.ts`
- `tests/visual/capability-status.spec.ts`

## Reviewer

| Reviewer | Grund |
|----------|-------|
| **@code-reviewer** | IMMER (I2 tsc clean, I3 tests gruen, I6 tote Pfade, I10 click+expect, I13 data-testid) |
| **@game-tester** | UI-bezogene Playwright-Assertions (I4/I5: Canvas/Phase-Elemente im UI_PRODUCT-Profil) |
| @rules-reviewer | NEIN (keine @rule factIds) |
| @visual-artist | NEIN (keine DOM/CSS-Änderung) |
| @game-designer | NEIN (keine UI-Flow-Änderung; Assertion-Korrektur folgt existierendem INTERACTION_BRIEF) |
