@gate: G2
@subtask: G2-V5-D
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: G2-V5-C (Integration fully wired — Change-Handler + Transient + Popup)
@reviewers: @code-reviewer

# Task Card: G2-V5-D — Playwright E2E Tests (Rewrite bestehender Dateien + Popup-Minimal-Update)

> **[2.5]-Mechanik-Fix (Finding 1):** Die bestehenden 200-Z-Dateien `army-selection.spec.ts` und `army-selection-rework.spec.ts` dürfen NICHT unangetastet bleiben — ihre v3-Selectoren (`data-filter-period`, numerische Jahr-Werte, „BC"-Toasts) brechen nach v5-Dreistufen-Umbau → I3 rot. **Option A: Rewrite** (v3-Inhalt ENTFERNT, v5-Dreistufen-Inhalt eingefuegt). Keine NEU-Dateien.
>
> I10 (click+expect), I11 (100% grün), I13 (data-testid). **KEINE `data-filter-period`, KEINE numerischen Jahr-Werte, KEINE „BC"-Toasts.**

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `tests/visual/army-selection.spec.ts` | **REWRITE** | 200 | 200 | ~195 |
| `tests/visual/army-selection-rework.spec.ts` | **REWRITE** | 200 | 200 | ~195 |
| `tests/visual/army-selection-popup.spec.ts` | AENDERN | 199 | 200 | ~200 |

## ERWARTETE EXPORTE/SCHLUESSEL

### `tests/visual/army-selection.spec.ts` (REWRITE, 200→~195 Z)

**V3-Inhalt VOLLSTAENDIG ENTFERNT** (`data-filter-period`, Jahr-Werte, „BC"-Toasts).

**Hilfsfunktionen (String-Werte!):**
```ts
import { test, expect } from '@playwright/test';

async function openArmySelection(page: Page) {
  await page.goto('/');
  await page.click('[data-testid="btn-new-game"]');
  await expect(page.locator('[data-screen="army-selection"]')).toBeVisible();
  await page.click('[data-testid="btn-popup-ok"]'); // P1-Guidance dismissen
}

async function selectPeriod(page: Page, player: 'p1' | 'p2', period: string) {
  await page.selectOption(`[data-testid="period-select-${player}"]`, period);
}

async function selectSubPeriod(page: Page, player: 'p1' | 'p2', subPeriod: string) {
  await page.selectOption(`[data-testid="subperiod-select-${player}"]`, subPeriod);
}

async function selectRoster(page: Page, player: 'p1' | 'p2', rosterId: string) {
  await page.selectOption(`[data-testid="army-roster-select-${player}"]`, rosterId);
}
```

**Testfälle (KEINE data-filter-period, KEINE Jahr-Werte, KEINE „BC"-Toasts — click+expect I10):**
- **T1:** `openArmySelection` → `data-selection-layout="one-page-period-roster"`; Period-Dropdowns 7 Optionen; SubPeriod/Roster-Dropdowns leer; Confirm disabled
- **T2:** `selectPeriod(p1, 'Ancient Period')` → `data-selected-period="Ancient Period"`, `data-period-roster-count="6"`; SubPeriod-Dropdown 5 Optionen
- **T3:** `selectSubPeriod(p1, 'Early Europe')` → `data-selected-subperiod="Early Europe"`; Roster-Dropdown 3 Phoenician
- **T4:** `selectRoster(p1, PHOENICIAN_EARLY)` → Detailkarte `selected-army-card-p1` sichtbar; `data-roster-id`, `data-points="200"`; `btn-confirm-p1` enabled
- **T5:** Leere SubPeriod (`Ancient Egypt`) → Empty-State `army-empty-state`; Confirm disabled
- **T6:** `btn-confirm-p1` → Popup `army-selection-p2` erscheint; P1 read-only
- **T7:** P2 Dreistufen (Period→SubPeriod→Roster) → Detailkarte P2; `btn-confirm-p2` enabled
- **T8:** `btn-start-setup` IMMER disabled (`hasAttribute('disabled')`)
- **T9:** Beide confirmed → Summary-Popup → `btn-popup-confirm` → `setup-handoff` → `btn-popup-ok` → `[data-screen="setup"]`
- **T10:** Zurück (`btn-back-army-selection`) → `[data-screen="start"]`

### `tests/visual/army-selection-rework.spec.ts` (REWRITE, 200→~195 Z)

**V3-Inhalt VOLLSTAENDIG ENTFERNT.** Neue Tests mit Dreistufen-Selectoren:
- **T11** (Spiegelmatch): P1+P2 beide Assyrian via Dreistufen → Summary → OK → setup
- **T12** (Confirm-Pflicht): Nur P1 confirmed → Popup `army-selection-p2` (KEIN Summary); P2 muss confirmen
- **T13** (Change-E2E): Beide confirmed → Summary → Ändern → P1 ändert via Dreistufen (Period→SubPeriod→Roster)
- **T14** (Period-Wechsel-Reset): P1 wählt Period→SubPeriod→Roster, wechselt dann Period → SubPeriod+Roster reset
- **T15** (SubPeriod-Wechsel-Reset): P1 SubPeriod wechselt → Roster reset
- **T16** (Gleiche-Roster): Beide Phoenician Early → beide Detailkarten sichtbar → OK

### `tests/visual/army-selection-popup.spec.ts` (Minimal-Updates, 199→~200 Z)

**NUR Selector-Updates (keine Logik-Änderung):**
- `period-select` jetzt mit String-Values (statt `parseInt`-Year-Werten)
- **NEU** `subperiod-select-p1/p2` + `page.selectOption()` für SubPeriod-Auswahl
- **Entfernt** obsolete `btn-select-roster-*`-Referenzen → Platzgewinn
- Popup-Attribute (T17–T26) unverändert; T24 (Invalid via `window.__popupManager__`) unverändert

## ERLAUBTE NEBENPRODUKTE
- Playwright-Test-Reports in `test-results/` (automatisch)
- Playwright-Screenshots in `test-results/` (automatisch)

## ERWARTETE AENDERUNGEN
1. **Playwright-Dreistufen-Core** (army-selection.spec.ts Rewrite): Period→SubPeriod→Roster→Detailkarte→Confirm→Summary→Popup→Setup (T1–T10)
2. **Playwright-Rework + Popup-Minimal** (army-selection-rework.spec.ts Rewrite + popup.spec.ts Selector-Updates): Spiegelmatch, Confirm, Change, Reset (T11–T16); Popup-Selector-Updates (T17–T26)

## ALLOWLIST
```
tests/visual/army-selection.spec.ts
tests/visual/army-selection-rework.spec.ts
tests/visual/army-selection-popup.spec.ts
```

## SPEC_BRIEF-Referenzen
- `SPEC_BRIEF_G2.md` §G2-V5-D (vollständige Spec + Testkatalog)
- `INTERACTION_BRIEF_G2.md` §THREE-LEVEL PERIOD → SUB-PERIOD → ROSTER SELECTION §UI-FLOW (Zeilen #1–#14)
- `INTERACTION_BRIEF_G2.md` §THREE-LEVEL DOM-ATTRIBUTE (data-selection-layout, period-select, subperiod-select, army-roster-select, selected-army-card, data-selected-period, data-selected-subperiod)
- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW (Zeilen #1–#17)
- `INTERACTION_BRIEF_G2.md` §POPUP-DOM-ATTRIBUTE (data-popup-type, aria-modal, data-testid)

## TEST-SZENARIEN (Playwright)
```bash
npx playwright test tests/visual/army-selection.spec.ts
npx playwright test tests/visual/army-selection-rework.spec.ts
npx playwright test tests/visual/army-selection-popup.spec.ts
```
- Alle 3 Testdateien 100% grün (T1–T10 + T11–T16 + T17–T26 aktualisiert)
- Jeder Test verwendet `click`+`expect` (I10), nicht nur `toBeVisible` (I11)
- Alle Selektoren nutzen `data-testid` (I13)
- **KEINE** `data-filter-period`, **KEINE** numerischen Jahr-Werte, **KEINE** „BC"-Toasts

## REVIEWER-BEGRUENDUNG
- **@code-reviewer**: Playwright-Tests laufen grün, I10/I11/I13 eingehalten, 200-Zeilen-Limit, keine `data-filter-period`/Jahr-Werte/BC-Toasts
- **@game-designer**: NEIN — reine Test-Implementierung (kein neuer UI-Code)
- **@visual-artist**: NEIN — keine neuen DOM/CSS-Änderungen
- **@rules-reviewer**: NEIN — keine @rule factIds

## 24GB-VRAM-CHECK
- Kontext: ~8K Token (INTERACTION_BRIEF §UI-FLOW + §DOM-ATTRIBUTE + §POPUP + SPEC_BRIEF §D + bestehende Testdateien lesen)
- Output: ~590 Z total über 3 Dateien; max ~195 Z pro Datei (army-selection.spec.ts ~195 Z, rework.spec.ts ~195 Z, popup.spec.ts minimal ~200 Z mit Selector-Tausch) ✅
- Features: 2 (Dreistufen-Core-Tests + Rework/Popup-Minimal) — Test Coverage, Limit 2 ✅
- Kein Splitting nötig ✅
