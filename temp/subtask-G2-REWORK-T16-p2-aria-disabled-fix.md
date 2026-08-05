@gate: G2
@subtask: G2-REWORK-T16
@version: 1
@generated: 2026-08-04
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee" — UI_PRODUCT, relevanter Scope aus GATE_PLAN_G2.md

# Rework T16: aria-disabled blockiert P2-Change nach beidseitiger Bestätigung

## Fehleranalyse (SENIOR DIAGNOSE — bestätigt)

### Symptom

Nachdem BEIDE Spieler ihre Armeen bestätigt haben (Summary-Popup sichtbar), ist der
`btn-change-roster-p2`-Button nicht klickbar/fokussierbar, OBWOHL:
- Der Button selbst `disabled=false` hat (Zeile 141: `changeBtn.disabled = !confirmed`)
- Der Button `display: block` hat (Zeile 142: `changeBtn.style.display = confirmed ? 'block' : 'none'`)
- Das Summary-Popup erlaubt explizit beiden Spielern das Ändern („Ändern"-Button öffnet Change-Flow für beide)

### Root Cause: `aria-disabled` auf Spaltenebene (src/ui/army-selection.ts:118)

```ts
// Z.117–118:
const active = selectActivePlayer(state) === playerId;
const col = el('div', { data: { ..., 'aria-disabled': String(!active) }, ...});
```

`selectActivePlayer()` (src/state/army-selection-state.ts:17–21) liefert:
| State | Rückgabe |
|-------|----------|
| P1 nicht confirmed | `'P1'` |
| P1 confirmed, P2 nicht | `'P2'` |
| **BEIDE confirmed** | **`'P1'`** |

→ Bei beiden confirmed: P2 = nicht aktiv → `aria-disabled="true"` auf P2-Spalte.

### Warum das ein Problem ist

Der `aria-disabled`-Indikator auf dem Container-`<div>` signalisiert Screenreadern und
Playwright, dass die GESAMTE Spalte inaktiv ist — obwohl der Change-Button darin
aktiv und klickbar ist. Playwright wertet den Button daher als „not enabled".

Zusätzlich betroffen: **P1-Spalte nach P1-Confirm** (P1 confirmed, P2 noch nicht):
- `selectActivePlayer` → `'P2'` → P1 = nicht aktiv → `aria-disabled="true"` auf P1-Spalte
- Aber P1 hat den Change-Button! Selbe Fehlursache, anderer State.

### Betroffene States (beide)

| State | P1 confirmed | P2 confirmed | `aria-disabled` P1 | `aria-disabled` P2 | Problem? |
|-------|:---:|:---:|:---:|:---:|:---:|
| Initial (P1 dran, P2 gesperrt) | ❌ | ❌ | `false` ✓ | `true` ✓ | Keins — P2 hat wirklich keine Interaktion |
| P1 confirmed, P2 dran | ✅ | ❌ | `true` ✗ | `false` ✓ | **P1-Spalte fälschlich disabled** |
| Beide confirmed (Summary) | ✅ | ✅ | `false` ✓ | `true` ✗ | **P2-Spalte fälschlich disabled** |
| P2 confirmed, P1 ändert | ❌ | ✅ | `false` ✓ | `true` ✗ | **P2-Spalte fälschlich disabled** |

## Lösung

### Schritt 1: Produktions-Fix — `src/ui/army-selection.ts` (playerColumn)

**Regel:** Eine Spieler-Spalte ist NUR dann `aria-disabled`, wenn sie KEINERLEI
Interaktion erlaubt. Das ist GENAU EIN Fall: P2 vor P1-Confirm (Dropdowns disabled,
kein Change-Button, keine Confirm-Möglichkeit).

Aktuell (Z.117–118):
```ts
const active = selectActivePlayer(state) === playerId;
const col = el('div', { data: { 'data-player': playerId, 'data-active-player': String(active), 'aria-disabled': String(!active) }, style: { ... } });
```

**Fix:** `p2BlockedByP1` VOR `col` definieren und `aria-disabled` daran binden.
`p2BlockedByP1` ist bereits auf Z.122 definiert, muss nur nach oben verschoben werden:

```ts
const p2BlockedByP1 = playerId === 'P2' && !state.ui.confirmedP1;
const active = selectActivePlayer(state) === playerId;
// aria-disabled NUR wenn Spalte wirklich keine Interaktion erlaubt:
// P2 vor P1-Confirm → keine Dropdowns, kein Change-Button.
// Bestätigte Spieler haben Change-Button → NICHT aria-disabled.
const col = el('div', { data: { 'data-player': playerId, 'data-active-player': String(active), 'aria-disabled': String(p2BlockedByP1) }, style: { ... } });
```

UND Z.122 (`const p2BlockedByP1 = ...`) ENTFERNEN (wird jetzt früher deklariert).

**KEINE Änderungen an:**
- Period-Dropdown-Disabled (Z.123: `confirmed || p2BlockedByP1` → unverändert)
- Roster-Dropdown-Disabled (Z.52, 128: `confirmed` / `p2BlockedByP1` → unverändert)
- Confirm-Button-Sichtbarkeit (Z.139) und Change-Button-Sichtbarkeit/Disabled (Z.141–142)
- `data-active-player` (bleibt wie vorher)
- `selectActivePlayer()` (keine State-Änderung)
- `event-handlers.ts` (keine Dispatch-Änderung)
- `main.ts` (keine Flow-Änderung)
- `game-state.ts` (keine Reducer-Änderung)

### Schritt 2: Separater Unit-Test — `src/ui/__tests__/army-selection-aria.test.ts`

**Grund:** `army-selection.test.ts` ist 200/200 Zeilen (Limit erreicht).

Neue Testdatei mit **4 Testfällen** (≤200 Zeilen, ≤2 Features):

```ts
// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { renderArmySelection } from '../army-selection';
import { createInitialState } from '../../../state/game-state';
import type { AppState, PrebuiltRoster, PrebuiltCorps, PrebuiltUnit, RosterOption } from '../../../domain/types';

// ... (Minimal-Roster-Helfer wie in army-selection.test.ts — re-use Logik)

describe('G2-T16: aria-disabled auf Spaltenebene', () => {
  it('aria-disabled korrekt für P2 VOR P1-Confirm (blockiert)', () => {
    // State: P1 nicht confirmed → P2 gesperrt
    // P2-Spalte: aria-disabled="true"
    // P1-Spalte: aria-disabled="false"
  });

  it('aria-disabled NICHT gesetzt nach P1-Confirm (P1 hat Change-Button)', () => {
    // State: P1 confirmed, P2 nicht confirmed
    // P1-Spalte: aria-disabled="false" (hat Change-Button)
    // P2-Spalte: aria-disabled="false" (ist aktiv mit Dropdowns)
  });

  it('aria-disabled NICHT gesetzt bei beiden confirmed (beide haben Change-Button)', () => {
    // State: beide confirmed → Summary
    // P1-Spalte: aria-disabled="false"
    // P2-Spalte: aria-disabled="false"
    // Beide Change-Buttons sind sichtbar und nicht disabled
  });

  it('Change-Button nach aria-disabled-Fix per Button.disabled erreichbar (nicht aria-blocked)', () => {
    // State: beide confirmed
    // btn-change-roster-p2: disabled=false, display≠none
  });
});
```

### Schritt 3: Playwright T16 aktualisieren — `tests/visual/army-selection-rework.spec.ts`

**NUR wenn der Fix erfolgreich ist:** Die bisherige Workaround-Erwartung (Z.141–148)
zurückbauen und den VOLLEN Change-E2E-Pfad testen:

- **ENTFERNEN:** Z.141–148 (T16-FIX-Workaround-Kommentar + `aria-disabled="true"`-Assert)
- **ERSETZEN durch:** P2-Change-Pfad analog P1-Change-Pfad:
  ```
  // P2 ändert seine Auswahl → btn-change-roster-p2
  await expect(page.locator('[data-testid="btn-change-roster-p2"]')).toBeVisible();
  await page.click('[data-testid="btn-change-roster-p2"]');
  await expect(page.locator('[data-testid="transient-message"]')).toContainText('Spieler 2 ändert seine Auswahl');
  // P2-Guidance-Popup → dismissen
  await expect(page.locator('[data-testid="modal-army-guidance"][data-popup-type="army-selection-p2"]')).toBeVisible();
  await page.click('[data-testid="btn-popup-ok"]');
  // P2 wählt ANDEREN Roster (Assyrian — P1 hat jetzt Indus)
  await selectPeriod(page, 'p2', '-745');
  await selectRoster(page, 'p2', ASSYRIAN);
  await expect(page.locator('[data-testid="selected-army-card-p2"]')).toHaveAttribute('data-selection-state', 'selected');
  await page.click('[data-testid="btn-confirm-p2"]');
  await expect(page.locator('[data-testid="selected-army-card-p2"]')).toHaveAttribute('data-selection-state', 'confirmed');
  // Summary erscheint mit P1=Indus, P2=Assyrian
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-summary');
  ```
- Test-Titel anpassen: `'(P2 bleibt read-only in v3)'` → `'P1+P2 wechseln beide Roster via Change → setup'`
- Datei MUSS ≤200 Zeilen bleiben (IST 195, geschätzt +5 Zeilen = 200 — passt)

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Operation | IST-Zeilen | Ziel-Zeilen | Limit |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/army-selection.ts` | ÄNDERN | 173 | ~174 | 200 |
| `src/ui/__tests__/army-selection-aria.test.ts` | NEU | 0 | ≤100 | 200 |
| `tests/visual/army-selection-rework.spec.ts` | ÄNDERN (wenn Fix greift) | 195 | ≤200 | 200 |

### ERWARTETE EXPORTE/SCHLÜSSEL

| Datei | Export/Schlüssel |
|-------|-----------------|
| `src/ui/army-selection.ts` | `renderArmySelection` (unverändert), `optionRow` (Re-Export, unverändert) |
| `src/ui/__tests__/army-selection-aria.test.ts` | Keine (Test-Datei) |

### ERLAUBTE NEBENPRODUKTE

- `test-results/` (Playwright-Reports, automatisch)
- `node_modules/.vitest/` (Vitest-Cache, automatisch)

### ERWARTETE ÄNDERUNGEN

1. **`src/ui/army-selection.ts` — `playerColumn()`:**
   - `p2BlockedByP1`-Deklaration VOR `col`-Erstellung verschieben (war Z.122, jetzt Z.117)
   - `aria-disabled` von `String(!active)` → `String(p2BlockedByP1)`
   - Alte `p2BlockedByP1`-Deklaration (Z.122) entfernen
   - KEINE weiteren Änderungen in der Funktion

2. **`src/ui/__tests__/army-selection-aria.test.ts` — NEU:**
   - 4 Testfälle für `aria-disabled` auf Spaltenebene
   - Verwendet dieselben Mock-Roster wie `army-selection.test.ts`

3. **`tests/visual/army-selection-rework.spec.ts` — T16 (Z.108–154):**
   - Workaround-Kommentar + aria-disabled-Assert (Z.141–148) entfernen
   - P2-Change-Pfad ergänzen (analog P1-Change, siehe Lösung Schritt 3)
   - Test-Titel anpassen

### ALLOWLIST

```
src/ui/army-selection.ts
src/ui/__tests__/army-selection-aria.test.ts
tests/visual/army-selection-rework.spec.ts
```

⚠️ **KEINE Änderungen an:** `src/state/`, `src/main.ts`, `src/ui/event-handlers.ts`,
`src/ui/popup-manager.ts`, `src/domain/types.ts`, `src/ui/army-detail-card.ts`
`git status` DARF NUR die drei Dateien aus der ALLOWLIST als modifiziert/neu zeigen.

---

## VALIDIERUNG

- [x] **≤2 Features** (1: aria-disabled-Semantik-Fix; 2: T16-Playwright-P2-Change-Pfad)
- [x] **≤200 Zeilen Output** (army-selection.ts: ~3 Zeilen Änderung; neuer Test: ≤100 Z; playwright: ≤10 Z Änderung)
- [x] **Reviewer-Domänen:** @code-reviewer (tsc+test), @game-designer (UI-Änderung), @game-tester (Playwright)
- [x] **@profile: UI_PRODUCT** (konsistent mit GATE_PLAN_G2.md)
- [x] **Trace-Scope: UI_PRODUCT** — konsistent mit zentraler SPEC_TRACE-Profilmatrix (AGENTS.md)
- [x] **Baseline komplett** (DATEIEN, EXPORTE, NEBENPRODUKTE, AENDERUNGEN, ALLOWLIST)
- [x] **Engine/State/UI atomar:** 1 UI-Logik-Datei (`army-selection.ts`) + 1 neuer Test + 1 Playwright-Test
- [x] **I10-konform:** Playwright-Test hat `click+expect`/`selectOption+expect` — bereits gegeben
- [x] **I11:** Alle Playwright-Tests 100% grün nach Fix
- [x] **I13:** `data-testid`-Attribute bleiben unverändert

---

## SPEC_BRIEF-Referenz

- `src/ui/army-selection.ts:117–118` — `aria-disabled` auf Spalten-`<div>` (fehlerhaft)
- `src/state/army-selection-state.ts:17–21` — `selectActivePlayer` (bei beiden confirmed → 'P1')
- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW #9/#10 — Change via Summary-Ändern (beide Spieler)
- `INTERACTION_BRIEF_G2.md` §ONE-PAGE PERIOD/ROSTER SELECTION — `btn-change-roster-p1/p2`
- `INTERACTION_BRIEF_G2.md` §DOM-ATTRIBUTE — `data-player`, `data-active-player`
- `temp/subtask-G2-REWORK-REVIEWER-C-T16-change-e2e-failure-fix.md` — VORHERIGE (falsche) Diagnose
  (reiner Test-Erwartungs-Drift; tatsächlicher Root Cause: `aria-disabled`-Semantik)
- `tests/visual/army-selection-rework.spec.ts:108–154` — T16 Change-E2E (mit Workaround)

---

## Test-Szenarien

1. **Unit-Test (neu):** `npm test -- src/ui/__tests__/army-selection-aria.test.ts` — 4/4 grün
2. **Bestehende Unit-Tests unverändert grün:** `npm test -- src/ui/__tests__/army-selection.test.ts` — 100% (T1–T11, F6)
3. **Playwright T16 isoliert:** `npx playwright test tests/visual/army-selection-rework.spec.ts -g "T16"`
4. **Alle Army-Selection-Playwright-Tests:** `npx playwright test tests/visual/army-selection.spec.ts tests/visual/army-selection-rework.spec.ts tests/visual/army-selection-popup.spec.ts` — 100% grün (I11)
5. **`npm run typecheck`** — 0 Fehler
6. **`git diff`** zeigt NUR `src/ui/army-selection.ts`, `src/ui/__tests__/army-selection-aria.test.ts`, `tests/visual/army-selection-rework.spec.ts`
7. **Dateigrößen:** `army-selection.ts` ≤200, `army-selection-aria.test.ts` ≤200, `army-selection-rework.spec.ts` ≤200

---

## Reviewer

- **@code-reviewer**: tsc clean, Unit-Tests 100%, I10/I13, ≤200 Z, keine toten Code-Pfade, `aria-disabled`-Logik korrekt
- **@game-designer**: UI-Änderung (`aria-disabled`-Semantik) — prüft ob beide Spalten nach Fix korrekt zugänglich sind
- **@game-tester**: VISUAL-CHECK — `npx playwright test tests/visual/army-selection-rework.spec.ts` 100% grün, T16 testet VOLLEN P1+P2-Change-Pfad
- **@visual-artist**: NEIN — keine DOM/CSS-Layout-Änderung (nur Attribut-Semantik)
- **@rules-reviewer**: NEIN — keine @rule factIds

---

## ⚠️ WICHTIG

- **DAS IST EIN PRODUKTIONS-FIX, KEIN TEST-FIX.** Die vorherige Diagnose (REWORK-REVIEWER-C-T16)
  behandelte das Symptom (Test-Erwartung anpassen), nicht die Ursache (`aria-disabled`-Semantik).
  Diese Task Card behebt die URSACHE.
- **`selectActivePlayer()` wird NICHT geändert.** Der Selector ist korrekt — er bestimmt den
  „aktiven" Spieler für UI-Highlighting (`data-active-player`, Gold-Border). Das `aria-disabled`
  gehört auf die Spalte, nicht auf den „aktiven" Status.
- **NUR `aria-disabled` ändern.** `data-active-player` bleibt wie vorher (steuert Gold-Border).
- **`p2BlockedByP1` ist bereits definiert** (Z.122) — nur verschieben, nicht neu erfinden.
- **Period/Roster-Dropdowns BLEIBEN disabled nach Confirm.** Der Fix ändert NUR `aria-disabled`
  auf dem Container-`<div>`. Die `disabled`-Attribute auf `<select>` und `<button>` sind
  unberührt (Z.123, Z.52, Z.128, Z.139, Z.141).
- **Playwright-T16-NEU MUSS beide Change-Pfade testen** (P1 wechselt zu Indus, P2 wechselt zu
  Assyrian). Kein Abschneiden auf Nur-P1-Pfad.
- **Datei `army-selection-rework.spec.ts` MUSS ≤200 Zeilen bleiben.** Wenn der P2-Change-Pfad
  zu viele Zeilen braucht, kürze Assertions auf das Nötigste (kein doppeltes `toBeVisible`).
