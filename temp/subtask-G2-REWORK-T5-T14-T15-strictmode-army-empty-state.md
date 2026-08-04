@gate: G2
@subtask: G2-REWORK-T5-T14-T15
@version: 1
@generated: 2026-08-04
@profile: UI_PRODUCT
@reviewer: code-reviewer + game-tester
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler waehlen eine Armee" (UI_PRODUCT: nur relevante Schritte; UI-Sicht aus INTERACTION_BRIEF_G2.md)

# REWORK-T5-T14-T15: STRICT-MODE-FIX — `army-empty-state` Locator auf P1-Spalte scopieren

## Diagnose

**Playwright-Failures T5, T14, T15** — Strict-Mode-Violation bei `[data-testid="army-empty-state"]`:

Der Locator `page.locator('[data-testid="army-empty-state"]')` matched BEIDE Spieler-Panels (P1 und P2),
da beide Spalten einen `army-empty-state`-Container rendern können. Playwright wirft im Strict-Mode
einen Fehler, weil der Locator nicht eindeutig ist.

**Root Cause:** `army-selection.ts` Z.98–99: Jeder `army-empty-state`-Div hat `data-player="P1"` bzw.
`data-player="P2"` als Attribut:
```typescript
return el('div', { testid: 'army-empty-state', data: { 'data-player': playerId }, ... });
```

Die Tests T5, T14, T15 operieren alle im P1-Kontext (wählen Period/SubPeriod für P1), müssen aber
den Locator auf die P1-Spalte scopieren, um Strict-Mode zu erfüllen.

**Betroffene Tests (3 Assertions in 2 Dateien):**

| Test | Datei | Zeile | Aktueller Locator | Kontext |
|------|-------|:---:|------|------|
| T5 | `army-selection.spec.ts` | 84 | `[data-testid="army-empty-state"]` | P1: Ancient Period → Ancient Egypt |
| T14 | `army-selection-rework.spec.ts` | 110 | `[data-testid="army-empty-state"]` | P1: Period-Wechsel auf Classical |
| T15 | `army-selection-rework.spec.ts` | 124 | `[data-testid="army-empty-state"]` | P1: SubPeriod-Wechsel |

## SPEC_BRIEF-Referenz

- `SPEC_BRIEF_G2.md` §G2-V5-D — Playwright E2E: T5 (Leere SubPeriod), T14 (Period-Wechsel-Reset), T15 (SubPeriod-Wechsel-Reset)
- `INTERACTION_BRIEF_G2.md` §THREE-LEVEL ZUSTÄNDE: Empty-State-Texte pro Zustand (Z.260–268)
- `INTERACTION_BRIEF_G2.md` §THREE-LEVEL DOM-ATTRIBUTE Z.252: `army-empty-state` data-testid
- `INTERACTION_BRIEF_G2.md` §THREE-LEVEL DOM-ATTRIBUTE Z.253: `data-player` = `P1` oder `P2`
- `army-selection.ts` Z.99: `data-player`-Attribut auf `army-empty-state`-Element

## Feature (1)

1. **`army-empty-state`-Locator in T5, T14, T15 auf P1-Spalte scopieren** — Jeder Locator wird von
   `[data-testid="army-empty-state"]` auf `[data-testid="army-empty-state"][data-player="P1"]`
   geändert (kombinierter Attribut-Selector auf demselben Element). Dies eliminiert die Strict-Mode-
   Violation, da nur noch das P1-Element matched. Die erwarteten Texte bleiben unverändert.

## Aenderungen (exakt)

### Datei 1: `tests/visual/army-selection.spec.ts` (IST: 147 Z → SOLL: ~148 Z)

**Zeile 84 — ALT:**
```typescript
  await expect(page.locator('[data-testid="army-empty-state"]')).toContainText('Keine fertigen Roster für diese Sub-Periode.');
```

**NEU:**
```typescript
  await expect(page.locator('[data-testid="army-empty-state"][data-player="P1"]')).toContainText('Keine fertigen Roster für diese Sub-Periode.');
```

### Datei 2: `tests/visual/army-selection-rework.spec.ts` (IST: 140 Z → SOLL: ~142 Z)

**Zeile 110 — ALT:**
```typescript
  await expect(page.locator('[data-testid="army-empty-state"]')).toContainText('Bitte zuerst eine Sub-Periode wählen.');
```

**NEU:**
```typescript
  await expect(page.locator('[data-testid="army-empty-state"][data-player="P1"]')).toContainText('Bitte zuerst eine Sub-Periode wählen.');
```

**Zeile 124 — ALT:**
```typescript
  await expect(page.locator('[data-testid="army-empty-state"]')).toContainText('Auswahl zurückgesetzt — Periode/Sub-Periode geändert.');
```

**NEU:**
```typescript
  await expect(page.locator('[data-testid="army-empty-state"][data-player="P1"]')).toContainText('Auswahl zurückgesetzt — Periode/Sub-Periode geändert.');
```

**Begründung für `[data-testid="army-empty-state"][data-player="P1"]` (kombinierter Attribut-Selector):**
- Das `army-empty-state`-Element selbst trägt `data-player` (siehe `army-selection.ts` Z.99).
- Der kombinierte Selector ist präziser als ein Descendant-Selector (`[data-player="P1"] [data-testid="..."]`),
  da er direkt auf dem Ziel-Element matcht.
- Playwright Strict-Mode: genau 1 Match → kein Fehler.

## Test-Szenarien

- `npx playwright test tests/visual/army-selection.spec.ts` → T5 grün; Strict-Mode kein Fehler
- `npx playwright test tests/visual/army-selection-rework.spec.ts` → T14, T15 grün; Strict-Mode kein Fehler
- `npx playwright test` → alle 35 Tests grün; keine neuen Failures
- `npm run typecheck` → clean (keine Produktionsdateien geändert)
- Alle anderen Tests in beiden Dateien (T1–T4, T6–T10, T11–T13, T16) bleiben unverändert grün

## Baseline

### ERWARTETE DATEIEN
- `tests/visual/army-selection.spec.ts` (geändert, ~148 Z)
- `tests/visual/army-selection-rework.spec.ts` (geändert, ~142 Z)

### ERWARTETE EXPORTE/SCHLÜSSEL
- Keine neuen Exporte (Testdateien, keine Module)
- Testfunktionen `T5`, `T14`, `T15` bleiben erhalten (Namen unverändert)

### ERLAUBTE NEBENPRODUKTE
- Keine

### ERWARTETE AENDERUNGEN
- `army-selection.spec.ts` Z.84: `[data-testid="army-empty-state"]` → `[data-testid="army-empty-state"][data-player="P1"]`
- `army-selection-rework.spec.ts` Z.110: `[data-testid="army-empty-state"]` → `[data-testid="army-empty-state"][data-player="P1"]`
- `army-selection-rework.spec.ts` Z.124: `[data-testid="army-empty-state"]` → `[data-testid="army-empty-state"][data-player="P1"]`
- KEINE Text- oder Assertions-Änderungen — nur Locator-Scoping
- KEINE neuen Tests, keine gelöschten Tests

### ALLOWLIST (exakte Pfade, nur diese Dateien dürfen geändert werden)
- `tests/visual/army-selection.spec.ts`
- `tests/visual/army-selection-rework.spec.ts`

### KEINE ÄNDERUNG an:
- Produktionscode (src/)
- Anderen Testdateien
- Config-Dateien (package.json, tsconfig.json, playwright.config.*)
- `tests/visual/army-selection-popup.spec.ts`
- `tests/visual/start-screen.spec.ts`
- `tests/visual/capability-status.spec.ts`

## Reviewer

| Reviewer | Grund |
|----------|-------|
| **@code-reviewer** | IMMER (I2 tsc clean, I3 tests gruen, I6 tote Pfade, I10 click+expect, I13 data-testid) |
| **@game-tester** | UI-bezogene Playwright-Assertions (I4/I5: Canvas/Phase-Elemente im UI_PRODUCT-Profil); Strict-Mode-Validierung |
| @rules-reviewer | NEIN (keine @rule factIds) |
| @visual-artist | NEIN (keine DOM/CSS-Änderung) |
| @game-designer | NEIN (keine UI-Flow-Änderung; Locator-Scoping folgt existierendem INTERACTION_BRIEF §DOM-ATTRIBUTE) |
