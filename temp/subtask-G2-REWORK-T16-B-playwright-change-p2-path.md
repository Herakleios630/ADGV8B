@gate: G2
@subtask: G2-REWORK-T16-B
@version: 1
@generated: 2026-08-04
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee" — UI_PRODUCT, relevanter Scope aus GATE_PLAN_G2.md
@depends: G2-REWORK-T16-A (aria-disabled-Fix MUSS deployed sein)

# Rework T16-B: Playwright T16 — P2-Change-Pfad wiederherstellen

## Kontext

T16-A hat den `aria-disabled`-Bug in `src/ui/army-selection.ts` behoben. Seitdem ist
der `btn-change-roster-p2`-Button nach beidseitiger Bestätigung klickbar.

**Diese Card:** Den Playwright-E2E-Test T16 aktualisieren — den Workaround entfernen
und den VOLLEN P1+P2-Change-Pfad testen.

## IST-Zustand (Workaround in `army-selection-rework.spec.ts:141–148`)

```ts
// === T16-FIX (REWORK-REVIEWER-C-T16, Diagnose 2026-08-04) ===
// v3-Produktion erlaubt den P2-Change-Klick nach beidseitiger Confirmation NICHT:
// selectActivePlayer liefert bei beiden confirmed 'P1',
// playerColumn setzt damit aria-disabled="true" auf die P2-Spalte
// → btn-change-roster-p2 ist sichtbar, aber Playwright wertet es als "not enabled".
// Der Change-E2E-Pfad läuft in v3 über P1 (aktive Spalte) — P2 bleibt read-only.
await expect(page.locator('[data-testid="selected-army-card-p2"]')).toHaveAttribute('data-selection-state', 'confirmed');
await expect(page.locator('[data-player="P2"]')).toHaveAttribute('aria-disabled', 'true');
await page.click('[data-testid="btn-popup-confirm"]');
```

Dieser Block überspringt den P2-Change-Pfad und geht direkt zu Summary-Confirm → Setup.
**Nach T16-A ist dieser Workaround NICHT MEHR NÖTIG.**

---

## Lösung

### `tests/visual/army-selection-rework.spec.ts` — T16 (Z.108–154)

**ENTFERNEN (Z.141–148):** Workaround-Kommentar + `aria-disabled="true"`-Assert + direktes `btn-popup-confirm`.

**EINFÜGEN (nach Z.140, vor bisherigem `btn-popup-confirm`):** P2-Change-Pfad:

```ts
// === P2 ändert seine Auswahl (T16-A-Fix: aria-disabled beseitigt) ===
await expect(page.locator('[data-testid="btn-change-roster-p2"]')).toBeVisible();
await page.click('[data-testid="btn-change-roster-p2"]');
await expect(page.locator('[data-testid="transient-message"]')).toContainText('Spieler 2 ändert seine Auswahl');
// P2-Guidance-Popup erscheint → dismissen
await expect(page.locator('[data-testid="modal-army-guidance"][data-popup-type="army-selection-p2"]')).toBeVisible();
await page.click('[data-testid="btn-popup-ok"]');
// P2 wählt ANDEREN Roster (Assyrian — P1 hat Indus nach seinem Change)
await selectPeriod(page, 'p2', '-745');
await selectRoster(page, 'p2', ASSYRIAN);
await expect(page.locator('[data-testid="selected-army-card-p2"]')).toHaveAttribute('data-selection-state', 'selected');
await page.click('[data-testid="btn-confirm-p2"]');
await expect(page.locator('[data-testid="selected-army-card-p2"]')).toHaveAttribute('data-selection-state', 'confirmed');
// Summary erscheint mit P1=Indus, P2=Assyrian
await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveAttribute('data-popup-type', 'army-selection-summary');
```

**Test-Titel anpassen (Z.108):**
`'T16: Change-E2E — Summary "Ändern" → P1 wechselt Roster via Dropdown → Neu-Confirm → Summary (P2 bleibt read-only in v3) → setup'`
→
`'T16: Change-E2E — Summary "Ändern" → P1 wechselt zu Indus → P2 wechselt zu Assyrian → Summary → setup'`

**Zeilen-Bilanz:** IST 195 Z. ENTFERNEN: ~8 Z (Workaround). EINFÜGEN: ~13 Z (P2-Pfad).
→ Ziel: ~200 Z (Limit 200 — passt genau).

**⚠️ Falls >200 Z:** Eine Assertion aus dem P2-Pfad kürzen (z.B. `toBeVisible` vor `click` weglassen — Playwright wartet implizit bei `click`).

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Operation | IST-Zeilen | Ziel-Zeilen | Limit |
|-------|:---:|:---:|:---:|:---:|
| `tests/visual/army-selection-rework.spec.ts` | ÄNDERN | 195 | ~200 | 200 |

### ERWARTETE EXPORTE/SCHLÜSSEL

Keine — reine Playwright-Test-Datei.

### ERLAUBTE NEBENPRODUKTE

- `test-results/` (Playwright-Reports/Screenshots, automatisch)

### ERWARTETE ÄNDERUNGEN

1. **Z.108:** Test-Titel aktualisieren (P2 nicht mehr read-only)
2. **Z.141–148:** Workaround-Block ENTFERNEN (8 Zeilen)
3. **Nach Z.140:** P2-Change-Pfad EINFÜGEN (~13 Zeilen):
   - `btn-change-roster-p2` klicken
   - Toast „Spieler 2 ändert seine Auswahl" prüfen
   - P2-Guidance-Popup dismissen
   - P2 wählt Assyrian (Periode -745)
   - `data-selection-state: 'selected'` → Confirm → `'confirmed'`
   - Summary-Popup erscheint (`army-selection-summary`)
4. **Z.149–153:** `btn-popup-confirm` → `setup-handoff` → `OK` → `[data-screen="setup"]` — BLEIBT UNVERÄNDERT
5. **KEINE** Änderung an T13, T14, T15, T17, T18, T19
6. **KEINE** Änderung an `data-testid`-Attributen
7. **KEINE** neuen Testfälle

### ALLOWLIST

```
tests/visual/army-selection-rework.spec.ts
```

⚠️ **KEINE Änderungen an:** `src/`, anderen Playwright-Dateien.
`git status` DARF NUR `tests/visual/army-selection-rework.spec.ts` als modifiziert zeigen.

---

## VALIDIERUNG

- [x] **≤2 Features** (1 Feature: T16-Playwright-Erwartung aktualisieren für P2-Change-Pfad)
- [x] **≤200 Zeilen Output** (~13 Z neu − 8 Z entfernt = +5 Z netto; IST 195 → Ziel ~200)
- [x] **≤1 Reviewer-Domäne** → 2 Domänen: @code-reviewer + @game-tester (REWORK-AUTO-SPLIT: ≤2, ok)
- [x] **@profile: UI_PRODUCT** (konsistent mit GATE_PLAN_G2.md)
- [x] **Trace-Scope: UI_PRODUCT** — konsistent mit zentraler SPEC_TRACE-Profilmatrix (AGENTS.md)
- [x] **Baseline komplett** (DATEIEN, EXPORTE, NEBENPRODUKTE, AENDERUNGEN, ALLOWLIST)
- [x] **Abhängigkeit dokumentiert:** @depends G2-REWORK-T16-A (muss zuerst deployed sein)
- [x] **I10-konform:** `click+expect`/`selectOption+expect` — bereits gegeben, bleibt erhalten
- [x] **I11:** Alle Playwright-Tests 100% grün nach Fix
- [x] **I13:** `data-testid`-Attribute unverändert

---

## SPEC_BRIEF-Referenz

- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW #9/#10 — Change via Summary-Ändern (beide Spieler)
- `INTERACTION_BRIEF_G2.md` §ONE-PAGE PERIOD/ROSTER SELECTION §UI-FLOW — `btn-change-roster-p1/p2`
- `INTERACTION_BRIEF_G2.md` §ECHTE ROSTER — ASSYRIAN, BEDOUIN, INDUS IDs
- `tests/visual/army-selection-rework.spec.ts:108–154` — T16 Change-E2E (IST mit Workaround)
- `temp/subtask-G2-REWORK-T16-A-aria-disabled-fix.md` — Vorgänger-Card (aria-disabled-Fix)
- `SPEC_BRIEF_G2.md` §G2-V3-D-REWORK-B — Original T16 Design (voller P1+P2-Change-Pfad)

---

## Test-Szenarien

1. **T16 isoliert:** `npx playwright test tests/visual/army-selection-rework.spec.ts -g "T16:"` — grün
2. **Alle 7 Tests in army-selection-rework.spec.ts:** `npx playwright test tests/visual/army-selection-rework.spec.ts` — 100% grün (T13–T19)
3. **Alle Army-Selection-Playwright-Tests (I11):** `npx playwright test tests/visual/army-selection.spec.ts tests/visual/army-selection-rework.spec.ts tests/visual/army-selection-popup.spec.ts` — 100% grün
4. `npm run typecheck` — 0 Fehler (keine Produktions-Änderung, aber sicherstellen)
5. `git diff` zeigt NUR `tests/visual/army-selection-rework.spec.ts`
6. Datei ≤200 Zeilen nach Fix

---

## Reviewer

- **@code-reviewer**: Playwright-Test-Qualität, I10 (click+expect/selectOption+expect), ≤200 Z, keine harten Waits, Workaround vollständig entfernt
- **@game-tester**: VISUAL-CHECK — `npx playwright test tests/visual/army-selection-rework.spec.ts` 100% grün, T16 testet VOLLEN P1+P2-Change-Pfad (beide Spieler wechseln Roster)
- **@game-designer**: NEIN — keine UI-Code-Änderung (→ T16-A)
- **@visual-artist**: NEIN — keine DOM/CSS-Änderung
- **@rules-reviewer**: NEIN — keine @rule factIds

---

## ⚠️ WICHTIG

- **T16-A MUSS VORHER deployed sein.** Ohne den `aria-disabled`-Fix ist `btn-change-roster-p2`
  weiterhin nicht klickbar und dieser Test WIRD FEHLSCHLAGEN.
- **Workaround VOLLSTÄNDIG entfernen.** Keine Reste des T16-FIX-Kommentars, kein
  `aria-disabled="true"`-Assert, kein direktes `btn-popup-confirm` ohne P2-Change.
- **VOLLSTÄNDIGER Change-E2E-Pfad beide Spieler:**
  Summary → Ändern → P1 wechselt (Indus) → P2 wechselt (Assyrian) → Summary → Setup.
  Kein Abschneiden, kein Nur-Happy-Path.
- **Datei MUSS ≤200 Zeilen bleiben.** Bei Grenzfall: Assertion kürzen (Playwrights `click`
  wartet implizit auf Sichtbarkeit — separates `toBeVisible` vor `click` kann entfallen).
- **T13–T19 unverändert lassen.** Nur T16 (Z.108–154) anfassen.
- **`ASSYRIAN`, `BEDOUIN`, `INDUS` Konstanten** sind bereits in der Datei definiert (Z.7,8,10).
