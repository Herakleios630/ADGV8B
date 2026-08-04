# G2-E-REWORK-E: Playwright — Spiegelmatch, P2-Confirm-Pflicht, Change-E2E

@gate: G2
@subtask: G2-E-REWORK-E
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee"
@senior-validated: 2026-08-03
@rework-cause: @game-designer-Blocker — Playwright-Tests (`tests/visual/army-selection.spec.ts`) decken nicht die G2-E-REWORK-Szenarien ab:
  1. Kein Spiegelmatch-Test (P1+P2 wählen denselben Roster)
  2. Kein Test für Start-Setup disabled nach P1-Confirm + P2-Select (OHNE P2-Confirm)
  3. Kein Test für P2-Confirm-Pflicht (Start wird erst nach P2-Confirm enabled)
  4. Kein Change-E2E-Test (Change → anderer Roster → Confirm → valid)

> **@source:** GATE_PLAN_G2.md §G2-E Playwright-Tests; SPEC_BRIEF_G2.md §G2-E Z.377–389; INTERACTION_BRIEF_G2.md §P1-/P2-FLOW UI-FLOW #1–#6

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 2 (Spiegelmatch-E2E + Change-E2E / confirmed-Pflicht) | ≤2 | ✅ |
| `tests/visual/army-selection.spec.ts` IST | 136 Z | 200 | ✅ |
| `tests/visual/army-selection.spec.ts` Addition | +50 Z (→ ~186 Z) | 200 | ✅ |
| Reviewer-Domänen | 2 (@code-reviewer, @game-tester) | ≤3 | ✅ |
| Engine/State/UI atomar | 1 Playwright-Test-Datei (KEINE Engine/State/UI) | =1 | ✅ |

---

## ZIEL

`tests/visual/army-selection.spec.ts` um 4 neue Playwright-Interaktionstests erweitern (I10: click+expect, NICHT nur toBeVisible):

| # | Test-Name | Interaktion | Erwartung |
|:--:|-----------|------------|-----------|
| T13 | **Spiegelmatch:** P1+P2 wählen denselben Roster | P1 select+confirm Assyrian → P2 select Assyrian → P2 confirm | Beide confirmed, `data-selection-state="confirmed"` auf BEIDEN Spielern für denselben Roster, Start-Setup enabled |
| T14 | **P2-Confirm-Pflicht:** Start disabled nach P2-Select OHNE Confirm | P1 select+confirm → P2 select (nicht confirm) | `btn-start-setup` disabled, Toast NICHT "Setup beginnt" |
| T15 | **P2-Confirm-Pflicht:** Start enabled NACH P2-Confirm | P1 confirm → P2 select → P2 confirm | `btn-start-setup` enabled, `data-validation-status="valid"` |
| T16 | **Change-E2E:** P1 confirmed → Change → anderen Roster wählen → Confirm | P1 confirm Assyrian → Change → select Bedouin → confirm | P1 hat neuen Roster, `data-selection-state="confirmed"` auf Bedouin, Toast "Spieler 1 ändert" |

**Keine neuen Roster-IDs.** Bestehende Konstanten `ASSYRIAN`, `BEDOUIN` (Z.10–11) wiederverwenden.

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Aktion | Zeilen |
|-------|--------|:---:|
| `tests/visual/army-selection.spec.ts` | AENDERN | 136 → ~186 (+50) |

### ERWARTETE EXPORTE/SCHLUESSEL

Keine — Playwright-Test-Datei, keine Exporte.

### ERLAUBTE NEBENPRODUKTE

Keine.

### ERWARTETE AENDERUNGEN

---

#### Test T13: Spiegelmatch (P1+P2 gleicher Roster)

```ts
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
```

---

#### Test T14: Start disabled nach P2-Select OHNE P2-Confirm

```ts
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
```

---

#### Test T15: Start enabled NACH P2-Confirm

```ts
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
```

---

#### Test T16: Change-E2E (P1 confirmed → Change → anderen Roster → Confirm)

```ts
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

---

**Keine Änderungen an bestehenden Tests T1–T12.** Alle 12 bestehenden Tests bleiben unverändert.

---

## ALLOWLIST (exakte Pfade — Worker darf NUR diese ändern)

```
tests/visual/army-selection.spec.ts
```

⚠️ **KEINE anderen Dateien anfassen.** Kein `src/main.ts`, kein `src/state/`, kein `src/domain/`, kein `src/ui/`, keine anderen Playwright-Tests, keine Spec-Artefakte.

---

## QUELLEN (liest @worker — autoritativ)

| Quelle | Relevanz |
|--------|----------|
| `INTERACTION_BRIEF_G2.md` §P1-/P2-FLOW UI-FLOW #1–#6 | Select → Confirm → Change → P2 wählt → P2 bestätigt → Start |
| `INTERACTION_BRIEF_G2.md` §TRANSIENT-EVENTS | Toast: „P1 bestätigt", „P2 bestätigt", „Setup gestartet" |
| `SPEC_BRIEF_G2.md` §G2-E Z.377–389 | Playwright-Testfälle (12 bestehende + 4 neue) |
| `GATE_PLAN_G2.md` §G2-E Z.382–395 | Playwright-Test-Szenarien |
| `tests/visual/army-selection.spec.ts` Z.1–136 | Bestehende Tests (T1–T12), Roster-Konstanten, `openArmySelection`-Helper |

---

## ABHÄNGIGKEITEN

- **G2-E-REWORK-A** (Domain EDIT_ARMY-Type): `EDIT_ARMY` in Action-Union ✅
- **G2-E-REWORK-B** (State EDIT_ARMY + confirmed-Pflicht): `selectCanStartSetup` prüft confirmed ✅
- **G2-E-REWORK-C** (UI): Same-Roster-Select sichtbar, Change-Flow-Rendering ✅
- **G2-E-REWORK-D** (Main): Change-Button dispatcht `EDIT_ARMY`, Toast „ändert seine Auswahl" ✅
- **G2-E** (Main.ts Integration): Playwright-Infrastruktur, `openArmySelection`-Helper ✅
- **G2-D** (Army-Selection UI): `renderArmySelection` mit allen `data-testid`-Attributen ✅

---

## WAS DIESER SUBTASK NICHT DARF

- ❌ Keine Änderungen an bestehenden Tests T1–T12 (nur NEUE Tests hinzufügen)
- ❌ Keine neuen `data-testid`-Attribute verlangen (nur bestehende verwenden)
- ❌ Keine neuen Roster-IDs (nur `ASSYRIAN`, `BEDOUIN` aus bestehenden Konstanten)
- ❌ Keine `src/`-Dateien ändern
- ❌ Keine `package.json`- oder `playwright.config.*`-Änderungen
- ❌ Keine Spec-Artefakte ändern
- ❌ Kein G3-Gameplay (T10 testet Setup-Handoff bereits — unverändert)
- ❌ KEINEN @worker starten (das macht der @build-manager)

---

## REVIEWER

| Reviewer | Benötigt? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ | tsc, `npx playwright test tests/visual/army-selection.spec.ts` 16/16 grün, I10 (click+expect, nicht nur toBeVisible), I13 (data-testid), keine toten Code-Pfade (I6) |
| **@rules-reviewer** | ❌ | Keine @rule factIds |
| **@game-designer** | ❌ | Playwright-Tests sind E2E-Verifikation, nicht UI-Layout-Design. Screen-Flow wird via INTERACTION_BRIEF_G2.md verifiziert. |
| **@game-tester** | ✅ | Playwright-Interaktionstests (I11): 4 neue + 12 bestehende müssen 100% grün sein. I5: Visuelles Gate G2 zeigt Aenderung — Change-Flow sichtbar. |

---

## POST-REWORK VERIFIKATION

- [ ] `npm run typecheck` = 0 Fehler
- [ ] `npx playwright test tests/visual/army-selection.spec.ts` = 16/16 grün (T1–T12 + T13–T16)
- [ ] T13: P1+P2 wählen denselben Roster → beide confirmed, Select-Button für Assyrian sichtbar nach P1-Confirm
- [ ] T14: P1 confirm + P2 select (nicht confirm) → Start-Setup disabled
- [ ] T15: P1 confirm + P2 select + P2 confirm → Start-Setup enabled, `data-validation-status="valid"`
- [ ] T16: P1 confirm → Change → Toast „ändert" → P1 wählt anderen Roster → P1 confirm → P2 confirm → Start enabled
- [ ] `git diff --stat` NUR `tests/visual/army-selection.spec.ts`
- [ ] Keine bestehenden Tests T1–T12 gebrochen
- [ ] I10: Alle neuen Tests sind Interaktionstests (click+expect), nicht nur toBeVisible
- [ ] I11: 16/16 Playwright-Tests 100% grün

---

## SEQUENZIELLE REIHENFOLGE

Dies ist **Card E von 5** (A→B→C→D→**E**). Voraussetzung: Cards A+B+C+D abgeschlossen. **LETZTE Card im Rework-Zyklus.**
