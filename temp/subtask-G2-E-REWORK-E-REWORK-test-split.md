# G2-E-REWORK-E-REWORK: Test-Split — Playwright T13–T16 in eigene Datei auslagern

@gate: G2
@subtask: G2-E-REWORK-E-REWORK
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee"
@senior-validated: 2026-08-03
@rework-cause: `tests/visual/army-selection.spec.ts` ist nach G2-E-REWORK-E auf 227 Zeilen angewachsen (Limit: 200 für Tests, AGENTS.md Constraints §5). Die ursprüngliche Card G2-E-REWORK-E schätzte +50 Z (136→186), aber die 4 neuen Tests (T13–T16: Spiegelmatch, P2-Confirm-Pflicht ×2, Change-E2E) brachten tatsächlich +91 Z (136→227). Die Tests T13–T16 werden POST-BUILD unverändert in eine co-located Playwright-Datei ausgelagert.

> **@source:** G2-E-REWORK-E (temp/subtask-G2-E-REWORK-E-playwright-spiegelmatch-change.md); AGENTS.md Constraints §5 (Tests: 200 Z Limit); `tests/visual/army-selection.spec.ts` IST 227 Z → nach Split: 136/200 ✅ + neue Datei ~106/200 ✅

---

## 24GB-VRAM-CHECK (Post-Split)

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 1 (Test-Datei-Split — KEINE neue Logik) | ≤2 | ✅ |
| `tests/visual/army-selection.spec.ts` NACHHER | 136 Z | 200 | ✅ |
| `tests/visual/army-selection-rework.spec.ts` NEU | ~106 Z | 200 | ✅ |
| Engine/State/UI atomar | 0 Logik-Dateien (nur Test-Extraktion) | =1 | ✅ |
| Reviewer-Domänen | 2 (@code-reviewer, @game-tester) | ≤3 | ✅ |

---

## ZIEL

Die 4 Playwright-Interaktionstests T13–T16 (Spiegelmatch, P2-Confirm-Pflicht ×2, Change-E2E) aus `tests/visual/army-selection.spec.ts` Z.137–227 unverändert in eine neue co-located Datei `tests/visual/army-selection-rework.spec.ts` extrahieren. KEINE neuen Assertions, KEINE neuen Tests, KEINE Produktionsdatei-Änderung. T1–T12 bleiben unverändert in der Originaldatei (Z.1–136).

**16 Tests insgesamt nach Split:**
- `tests/visual/army-selection.spec.ts`: T1–T12 (12 Tests, 136 Z, ≤200 ✅)
- `tests/visual/army-selection-rework.spec.ts`: T13–T16 (4 Tests, ~106 Z, ≤200 ✅)

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Aktion | Zeilen |
|-------|--------|:---:|
| `tests/visual/army-selection.spec.ts` | AENDERN (Z.137–227 LÖSCHEN → restore 136 Z) | 227 → 136 (-91) |
| `tests/visual/army-selection-rework.spec.ts` | NEU (co-located) | ~106 (NEU) |
| **KEINE Produktionsdateien** | KEINE Änderung | — |

### ERWARTETE EXPORTE/SCHLÜSSEL

Keine — Playwright-Test-Dateien, keine Exporte.

### ERLAUBTE NEBENPRODUKTE

Keine. Nur die zwei Playwright-Test-Dateien werden geändert/erstellt.

### ERWARTETE ÄNDERUNGEN

---

#### 1. `tests/visual/army-selection.spec.ts` — T13–T16-Block (Z.137–227) LÖSCHEN

**VORHER (Z.136–227):**
```
});                                          // Z.136 — Ende T12

// G2-E-REWORK-E: T13–T16 [...]              // Z.138–139
test('T13: Spiegelmatch ...', ...) { ... }   // Z.141–163
test('T14: P2-Confirm-Pflicht ...', ...) { ... }  // Z.165–178
test('T15: P2-Confirm-Pflicht ...', ...) { ... }  // Z.180–195
test('T16: Change-E2E ...', ...) { ... }     // Z.197–227
```

**NACHHER (Z.136 = DATEI-ENDE):**
```
});                                          // Z.136 — Ende T12 — DATEI-ENDE
```

⚠️ **KEINE Änderung an Z.1–136.** Kein Refactoring bestehender Tests, keine Umformatierung, keine Import-Änderung. `ASSYRIAN` und `BEDOUIN`-Konstanten bleiben in der Originaldatei (werden von T1–T12 weiterhin verwendet). Die neue Datei deklariert ihre eigenen Konstanten (identische Werte aus Z.10–11).

---

#### 2. `tests/visual/army-selection-rework.spec.ts` — NEUE Datei (Vollständiger Inhalt)

```ts
// Playwright-Interaktionstests (I10: click+expect — NICHT nur toBeVisible; I11: 100% grün; I13: data-testid)
// G2-E-REWORK-E Rework-Tests: T13–T16 (Spiegelmatch, P2-Confirm-Pflicht, Change-E2E)
// Ausgelagert aus tests/visual/army-selection.spec.ts wegen 200-Zeilen-Limit (AGENTS.md Constraints §5).
// T13: Spiegelmatch | T14: P2-Confirm disabled | T15: P2-Confirm enabled | T16: Change-E2E
// @source SPEC_BRIEF_G2.md §G2-E Z.377–389 | GATE_PLAN_G2.md §G2-E | INTERACTION_BRIEF_G2.md §P1-/P2-FLOW + §TRANSIENT-EVENTS
import { test, expect, type Page } from '@playwright/test';

// Reale Roster-IDs aus data/prebuilt-armies/ (SPEC_BRIEF_G2.md §Datenbasis)
const ASSYRIAN = 'roster.09-assyrian-empire-sargonid.200';
const BEDOUIN = 'roster.17-ancient-bedouin.200';

/** Flow: App laden + Army-Selection öffnen. @source INTERACTION_BRIEF_G2.md §ROSTER-LISTE UI-FLOW #1 */
async function openArmySelection(page: Page): Promise<void> {
  await page.goto('/');
  await page.click('[data-testid="btn-new-game"]');
  await expect(page.locator('[data-testid="screen-army-selection"]')).toBeVisible();
}

// G2-E-REWORK-E: T13–T16 (Spiegelmatch, P2-Confirm-Pflicht, Change-E2E)
// @source SPEC_BRIEF_G2.md §G2-E Z.377–389 | GATE_PLAN_G2.md §G2-E | INTERACTION_BRIEF_G2.md §P1-/P2-FLOW + §TRANSIENT-EVENTS

test('T13: Spiegelmatch — P1+P2 wählen denselben Roster (Assyrian), beide bestätigt, Start enabled', async ({ page }) => {
  // INTERACTION_BRIEF P1-P2-FLOW: P2 darf denselben Roster wählen wie P1 (Hotseat-Spiegelmatch)
  await openArmySelection(page);
  // P1: Assyrian wählen + bestätigen
  await page.click(`[data-testid="btn-select-roster-${ASSYRIAN}"]`);
  await page.click('[data-testid="btn-confirm-p1"]');
  await expect(page.locator('[data-testid="transient-message"]')).toContainText('Spieler 1 hat Assyrian Empire and Sargonid gewählt');

  // P2: DENSELBEN Roster wählen (Spiegelmatch) — Select-Button MUSS sichtbar sein
  const assyrianSelectBtn = page.locator(`[data-testid="btn-select-roster-${ASSYRIAN}"]`);
  await expect(assyrianSelectBtn).toBeVisible();
  await assyrianSelectBtn.click();
  await expect(page.locator(`[data-testid="roster-card-${ASSYRIAN}"]`)).toHaveAttribute('data-selection-state', 'confirmed');
  // P2-Marker zeigt selected an (P2 hat denselben Roster gewählt, noch nicht confirmed)
  await expect(page.locator('[data-testid="player-indicator-p2"]')).toHaveAttribute('data-active-player', 'true');

  // P2 bestätigen
  await page.click('[data-testid="btn-confirm-p2"]');

  // Beide confirmed → Start-Setup enabled
  await expect(page.locator('[data-testid="btn-start-setup"]')).toBeEnabled();
  await expect(page.locator('[data-testid="btn-start-setup"]')).toHaveAttribute('data-validation-status', 'valid');
});

test('T14: P2-Confirm-Pflicht — Start-Setup disabled solange P2 nicht bestätigt hat (nur selected)', async ({ page }) => {
  // Card B: selectCanStartSetup prüft confirmedP1 && confirmedP2.
  // P2 hat selected aber NICHT confirmed → Start MUSS disabled bleiben.
  await openArmySelection(page);
  // P1: select + confirm
  await page.click(`[data-testid="btn-select-roster-${ASSYRIAN}"]`);
  await page.click('[data-testid="btn-confirm-p1"]');
  // P2: select (NICHT confirm)
  await page.click(`[data-testid="btn-select-roster-${BEDOUIN}"]`);
  // P2 hat selected, aber confirmedP2=false → Start-Setup disabled
  await expect(page.locator('[data-testid="btn-start-setup"]')).toBeDisabled();
  // Toast "Beide Armeen bestätigt" darf NICHT erscheinen
  await expect(page.locator('[data-testid="transient-message"]')).not.toContainText('Beide Armeen bestätigt');
});

test('T15: P2-Confirm-Pflicht — Start-Setup enabled NACH P2 bestätigt', async ({ page }) => {
  // Positiv-Test zu T14: nach P2-Confirm wird Start enabled
  await openArmySelection(page);
  await page.click(`[data-testid="btn-select-roster-${ASSYRIAN}"]`);
  await page.click('[data-testid="btn-confirm-p1"]');
  await page.click(`[data-testid="btn-select-roster-${BEDOUIN}"]`);
  // Noch NICHT bestätigt → disabled (siehe T14)
  await expect(page.locator('[data-testid="btn-start-setup"]')).toBeDisabled();

  // JETZT P2 bestätigen
  await page.click('[data-testid="btn-confirm-p2"]');
  // Nach Confirm → enabled
  await expect(page.locator('[data-testid="btn-start-setup"]')).toBeEnabled();
  await expect(page.locator('[data-testid="btn-start-setup"]')).toHaveAttribute('data-validation-status', 'valid');
  await expect(page.locator('[data-testid="transient-message"]')).toContainText('Spieler 2 hat Ancient Bedouin gewählt');
});

test('T16: Change-E2E — P1 bestätigt Assyrian → Change → wählt Bedouin → bestätigt → Start enabled', async ({ page }) => {
  // Card A/B/D: Change-Button dispatcht EDIT_ARMY, dann P1 kann neu wählen
  await openArmySelection(page);
  // P1: Assyrian wählen + bestätigen
  await page.click(`[data-testid="btn-select-roster-${ASSYRIAN}"]`);
  await page.click('[data-testid="btn-confirm-p1"]');
  await expect(page.locator(`[data-testid="roster-card-${ASSYRIAN}"]`)).toHaveAttribute('data-selection-state', 'confirmed');
  // P1 confirmed → Change-Button sichtbar
  await expect(page.locator('[data-testid="btn-change-p1"]')).toBeVisible();

  // P1 klickt Change
  await page.click('[data-testid="btn-change-p1"]');
  // Toast: "Spieler 1 ändert seine Auswahl."
  await expect(page.locator('[data-testid="transient-message"]')).toContainText('Spieler 1 ändert seine Auswahl');

  // Nach Change: P1 kann ANDEREN Roster wählen (Bedouin)
  const bedouinSelectBtn = page.locator(`[data-testid="btn-select-roster-${BEDOUIN}"]`);
  await expect(bedouinSelectBtn).toBeVisible();
  await bedouinSelectBtn.click();
  await expect(page.locator(`[data-testid="roster-card-${BEDOUIN}"]`)).toHaveAttribute('data-selection-state', 'selected');

  // P1 bestätigt neuen Roster
  await page.click('[data-testid="btn-confirm-p1"]');
  await expect(page.locator(`[data-testid="roster-card-${BEDOUIN}"]`)).toHaveAttribute('data-selection-state', 'confirmed');

  // P2 wählt + bestätigt → Start enabled
  await page.click(`[data-testid="btn-select-roster-${ASSYRIAN}"]`);
  await page.click('[data-testid="btn-confirm-p2"]');
  await expect(page.locator('[data-testid="btn-start-setup"]')).toBeEnabled();
  await expect(page.locator('[data-testid="btn-start-setup"]')).toHaveAttribute('data-validation-status', 'valid');
});
```

> **⚠️ EXAKTE 1:1-Übernahme.** Die 4 Test-Blöcke sind IDENTISCH zu den aktuellen in `army-selection.spec.ts` Z.141–227. Keine Assertion geändert, keine Test-Logik geändert, keine Roster-IDs geändert. Einzige Anpassung: Datei-Header-Kommentar (jetzt eigenständige Datei), Boilerplate (Imports, Konstanten, `openArmySelection`-Helper) aus `army-selection.spec.ts` Z.7–18 kopiert (identisch).

> **⚠️ `openArmySelection`-Duplikation:** Der Helper ist absichtlich dupliziert — Playwright-Testdateien teilen keine Imports via Barrel; jede Testdatei ist autark. Der Helper ist 6 Zeilen lang und rein infrastrukturell. Keine Abstraktion nötig.

---

## ALLOWLIST (exakte Pfade — Worker darf NUR diese ändern)

```
tests/visual/army-selection.spec.ts              (LÖSCHEN: Zeilen 137–227 → restore 136 Z)
tests/visual/army-selection-rework.spec.ts        (NEU — vollständiger Inhalt wie oben)
```

⚠️ **KEINE anderen Dateien anfassen.** Kein `src/main.ts`, kein `src/state/`, kein `src/domain/`, kein `src/ui/`, kein `src/engine/`, keine Spec-Artefakte, keine anderen Playwright-Tests, kein `playwright.config.ts`, kein `package.json`.

---

## QUELLEN (liest @worker — autoritativ)

| Quelle | Relevanz |
|--------|----------|
| `tests/visual/army-selection.spec.ts` Z.137–227 | Die 4 Playwright-Tests T13–T16, die extrahiert werden (exakt derselbe Code) |
| `tests/visual/army-selection.spec.ts` Z.1–136 | Bestehende Tests T1–T12 + Boilerplate — UNVERÄNDERT lassen |
| `tests/visual/army-selection.spec.ts` Z.7–18 | Imports, Roster-Konstanten, `openArmySelection`-Helper — für neue Datei kopieren (identisch) |
| `SPEC_BRIEF_G2.md` §G2-E Z.377–389 | Playwright-Testfälle (12 bestehende + 4 neue aus REWORK-E) |
| `INTERACTION_BRIEF_G2.md` §P1-/P2-FLOW UI-FLOW #1–#6 | Spiegelmatch, Select→Confirm→Change→P2 bestätigt→Start |
| `INTERACTION_BRIEF_G2.md` §TRANSIENT-EVENTS | Toast: „Spieler 1 ändert seine Auswahl", „Spieler 2 hat … gewählt" |
| `GATE_PLAN_G2.md` §G2-E | Playwright-Tests G2-E |
| `INTERACTION_BRIEF_G2.md` §ROSTER-LISTE | `openArmySelection`-Helper Quelle |
| AGENTS.md Constraints §5 | Test-Datei-Limit 200 Zeilen |
| AGENTS.md I10, I11, I13 | Playwright-Interaktionstests (click+expect), 100% grün, data-testid |

---

## WAS DIESER SUBTASK NICHT DARF

- ❌ Keine Änderung an Produktionsdateien (`src/`-Dateien, `data/`, `package.json`, `playwright.config.ts`)
- ❌ Keine neuen Tests hinzufügen (nur die 4 bestehenden T13–T16 verschieben)
- ❌ Keine bestehenden Assertions ändern (kein Refactoring, keine Test-Logik-Änderung)
- ❌ Keine bestehenden Tests T1–T12 in `army-selection.spec.ts` Z.1–136 ändern (kein Umformatieren, kein Umbennen)
- ❌ Keine Import-Änderung in `army-selection.spec.ts` (Alle Imports werden weiterhin von T1–T12 verwendet)
- ❌ Keine neuen `data-testid`-Attribute
- ❌ Keine neuen Roster-IDs (nur `ASSYRIAN`, `BEDOUIN`)
- ❌ Kein G3-Gameplay
- ❌ KEINEN @worker starten (das macht der @build-manager)
- ❌ **NICHT** `tests/visual/army-selection.spec.ts` und `tests/visual/army-selection-rework.spec.ts` in EINEM `playwright.config.ts`-Projekt verschmelzen oder `playwright.config.ts` ändern. Playwright discovered automatisch alle `*.spec.ts`-Dateien im `tests/`-Verzeichnis. Keine Config-Änderung nötig.

---

## REVIEWER

| Reviewer | Benötigt? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ | tsc, `npx playwright test tests/visual/army-selection.spec.ts tests/visual/army-selection-rework.spec.ts` 16/16 grün (12+4 — gleiche Anzahl wie vorher), beide Dateien ≤200 Z, I10 (click+expect), I13 (data-testid), I6 (keine toten Code-Pfade), keine zirkulären Imports, kein Fremd-Datei-Zugriff |
| **@rules-reviewer** | ❌ | Keine @rule factIds |
| **@game-designer** | ❌ | Playwright-Tests sind E2E-Verifikation, nicht UI-Layout-Design. Keine DOM/CSS-Änderung. |
| **@game-tester** | ✅ | Playwright-Interaktionstests (I11): 16/16 müssen 100% grün sein (12 in Originaldatei + 4 in neuer Datei). I5: Visuelles Gate G2 zeigt Änderung — Spiegelmatch + Change-Flow + P2-Confirm-Pflicht sichtbar. |

---

## POST-REWORK VERIFIKATION

- [ ] `npm run typecheck` = 0 Fehler
- [ ] `npx playwright test tests/visual/army-selection.spec.ts` = 12/12 grün (T1–T12)
- [ ] `npx playwright test tests/visual/army-selection-rework.spec.ts` = 4/4 grün (T13–T16)
- [ ] `npx playwright test tests/visual/` = 16/16 grün (Summe aller visual tests)
- [ ] `tests/visual/army-selection.spec.ts` = 136 Zeilen (≤200 ✅)
- [ ] `tests/visual/army-selection-rework.spec.ts` = ~106 Zeilen (≤200 ✅)
- [ ] `git diff --stat` NUR `tests/visual/army-selection.spec.ts` (geändert: Z.137–227 gelöscht) + `tests/visual/army-selection-rework.spec.ts` (neu)
- [ ] Keine bestehenden Tests T1–T12 gebrochen
- [ ] Alle 4 T13–T16-Assertions unverändert (1:1 Kopie)
- [ ] T13: P1+P2 wählen denselben Roster → beide confirmed, Select-Button für Assyrian sichtbar nach P1-Confirm
- [ ] T14: P1 confirm + P2 select (nicht confirm) → Start-Setup disabled, Toast NICHT "Setup beginnt"
- [ ] T15: P1 confirm + P2 select + P2 confirm → Start-Setup enabled, `data-validation-status="valid"`
- [ ] T16: P1 confirm → Change → Toast „ändert" → P1 wählt anderen Roster → P1 confirm → P2 confirm → Start enabled
- [ ] I10: Alle Tests sind Interaktionstests (click+expect), nicht nur toBeVisible
- [ ] I11: 16/16 Playwright-Tests 100% grün
- [ ] I13: Alle verwendeten Selektoren haben `data-testid`-Attribute
- [ ] Keine Produktionsdatei geändert (`git diff --stat` zeigt NUR die zwei Testdateien)

---

## SEQUENZIELLE REIHENFOLGE

Dies ist der **POST-BUILD-Test-Split** für Card **G2-E-REWORK-E**. Die originale Card G2-E-REWORK-E wurde bereits gebaut — die Tests T13–T16 existieren und sind grün, aber in einer Datei die 227/200 Zeilen hat. Keine anderen Cards betroffen. `src/`-Dateien bleiben unverändert — keine Abhängigkeit von anderen Cards. Kein Rerun der REWORK-E-Cards nötig.
