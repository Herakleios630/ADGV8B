@gate: G2
@subtask: G2-REWORK-T20
@version: 1
@generated: 2026-08-04
@profile: UI_PRODUCT
@reviewer: code-reviewer + game-tester
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler waehlen eine Armee" (UI_PRODUCT: nur relevante Schritte; UI-Sicht aus INTERACTION_BRIEF_G2.md)

# REWORK-T20: ARMEE-SELECTION-POPUP — P2-Roster korrekt disabled nach Guidance-OK

## Diagnose

**Playwright-Failure REWORK-T20** (`tests/visual/army-selection-popup.spec.ts`, Zeile 94):

```typescript
// Z.83–97: REWORK-T20
await expect(page.locator('[data-testid="period-select-p2"]')).toBeEnabled();       // ✅ Korrekt
await expect(page.locator('[data-testid="army-roster-select-p2"]')).toBeEnabled();  // ❌ FALSCH
```

Nachdem P2-Guidance per OK geschlossen wird, ist im v5-Dreistufen-Flow:
- `period-select-p2` → **enabled** (P2 kann jetzt eine Periode wählen)
- `subperiod-select-p2` → **disabled** (keine Periode gewählt → `period === null`)
- `army-roster-select-p2` → **disabled** (keine SubPeriod gewählt)
- `btn-confirm-p2` → **disabled** (kein Roster gewählt)

Der Test erwartet fälschlich, dass der Roster-Dropdown sofort enabled ist. Korrekt ist disabled,
weil die Dreistufen-Reihenfolge (Period→SubPeriod→Roster) eingehalten werden muss.

**Root Cause:** `army-selection.ts` Z.150: `createRosterDropdown(...).disabled = confirmed || p2BlockedByP1 || period === null || subPeriod === null`. Nach P2-Guidance-OK ist `period === null` → Roster disabled.

## SPEC_BRIEF-Referenz

- `SPEC_BRIEF_G2.md` §G2-V5-D — Playwright E2E: Popup-Minimal-Update, T17–T26
- `INTERACTION_BRIEF_G2.md` §THREE-LEVEL UI-FLOW #8–#10: P2 muss Period→SubPeriod→Roster sequentiell wählen
- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW #7: P2-Guidance bestätigen → Fokus auf P2-Auswahl; Dropdowns erst nach Period-Wahl aktiv
- `army-selection.ts` Z.146–150: Dropdown-Disable-Logik (Period: `confirmed || p2BlockedByP1`, SubPeriod: `... || period === null`, Roster: `... || period === null || subPeriod === null`)

## Feature (1)

1. **P2-Roster-Dropdown nach Guidance-OK korrekt als disabled asserten** — Ersetze `toBeEnabled()` durch `toBeDisabled()` für `army-roster-select-p2`. Ergänze Assertions für SubPeriod-Dropdown (`subperiod-select-p2`) und `btn-confirm-p2`, beide disabled.

## Aenderungen (exakt)

### Datei: `tests/visual/army-selection-popup.spec.ts` (IST: 182 Z → SOLL: ~185 Z)

**Zeile 93–97 — ALT:**
```typescript
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
  await expect(page.locator('[data-testid="period-select-p2"]')).toBeEnabled();
  await expect(page.locator('[data-testid="army-roster-select-p2"]')).toBeEnabled();
  await expect(page.locator('[data-testid="period-select-p1"]')).toBeDisabled();
  await expect(page.locator('[data-testid="army-roster-select-p1"]')).toBeDisabled();
```

**NEU:**
```typescript
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
  // P2-Dreistufen: nach Guidance-OK ist NUR Period enabled; SubPeriod+Roster+Confirm disabled
  await expect(page.locator('[data-testid="period-select-p2"]')).toBeEnabled();
  await expect(page.locator('[data-testid="subperiod-select-p2"]')).toBeDisabled();
  await expect(page.locator('[data-testid="army-roster-select-p2"]')).toBeDisabled();
  await expect(page.locator('[data-testid="btn-confirm-p2"]')).toBeDisabled();
  // P1 bleibt read-only nach Confirmation
  await expect(page.locator('[data-testid="period-select-p1"]')).toBeDisabled();
  await expect(page.locator('[data-testid="army-roster-select-p1"]')).toBeDisabled();
```

**Begründung:** Der Test prüft jetzt die VOLLSTÄNDIGE Dreistufen-Reihenfolge nach P2-Guidance-OK:
Period enabled → SubPeriod disabled → Roster disabled → Confirm disabled. Der Worker fügt KEINE
neuen Testfälle hinzu — nur die bestehenden Assertions werden korrigiert und um SubPeriod/Confirm ergänzt.

## Test-Szenarien

- `npx playwright test tests/visual/army-selection-popup.spec.ts` → REWORK-T20 grün (Strict-Mode: kein Fehler)
- `npx playwright test` → alle 35 Tests grün; keine neuen Failures
- `npm run typecheck` → clean (keine Produktionsdateien geändert)
- Die übrigen 34 Tests (T1–T19, T21–T26, G1-Tests) bleiben unverändert grün

## Baseline

### ERWARTETE DATEIEN
- `tests/visual/army-selection-popup.spec.ts` (geändert, ~185 Z)

### ERWARTETE EXPORTE/SCHLÜSSEL
- Keine neuen Exporte (Testdatei, keine Module)
- Testfunktion `REWORK-T20` bleibt erhalten (Name unverändert)

### ERLAUBTE NEBENPRODUKTE
- Keine

### ERWARTETE AENDERUNGEN
- Zeile 94: `army-roster-select-p2` → `toBeDisabled()` (war `toBeEnabled()`)
- NEU: `subperiod-select-p2` → `toBeDisabled()` Assertion
- NEU: `btn-confirm-p2` → `toBeDisabled()` Assertion
- Kommentarzeilen ergänzt zur Dokumentation der Dreistufen-Reihenfolge

### ALLOWLIST (exakte Pfade, nur diese Datei darf geändert werden)
- `tests/visual/army-selection-popup.spec.ts`

### KEINE ÄNDERUNG an:
- Produktionscode (src/)
- Anderen Testdateien
- Config-Dateien (package.json, tsconfig.json, playwright.config.*)
- `tests/visual/army-selection.spec.ts`
- `tests/visual/army-selection-rework.spec.ts`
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
