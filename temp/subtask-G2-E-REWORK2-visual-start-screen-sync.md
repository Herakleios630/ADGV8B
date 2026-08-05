# G2-E-REWORK2: start-screen.spec.ts — Drei G1-Tests (T2/T4/T5) auf G2-Army-Selection-Flow synchronisieren

@gate: G2
@subtask: G2-E-REWORK2
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee"
@senior-validated: 2026-08-03
@rework-cause: G2-E hat „Neues Spiel" von G1-Capability-Toast auf G2-Army-Selection-Navigation umgestellt. Drei Playwright-Tests in `tests/visual/start-screen.spec.ts` (T2, T4, T5) erwarten noch den G1-Toast-Flow und müssen auf G2-E-Realität synchronisiert werden.

> **@source:** GATE_PLAN_G2.md §G2-E; SPEC_BRIEF_G2.md §G2-E; INTERACTION_BRIEF_G2.md §ROSTER-LISTE UI-FLOW #1

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 1 (3 Playwright-Tests auf G2-E-Flow umstellen) | ≤2 | ✅ |
| `tests/visual/start-screen.spec.ts` IST | 123 Z | 200 | ✅ |
| Addition | ~15 Z (Test-Namen + Erwartungen neu) | 200 | ✅ |
| Reviewer-Domänen | 2 (@code-reviewer, @game-tester) | ≤3 | ✅ |
| Engine/State/UI atomar | 1 Playwright-Test-Datei (KEINE Engine/State/UI) | =1 | ✅ |

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Aktion | Zeilen |
|-------|--------|:---:|
| `tests/visual/start-screen.spec.ts` | AENDERN | 123 → ~123 Z (3 Testblöcke ersetzt, keine Netto-Zeilenänderung) |

### ERWARTETE EXPORTE/SCHLUESSEL

Keine — Playwright-Test-Datei, keine Exporte betroffen.

### ERLAUBTE NEBENPRODUKTE

Keine.

### ERWARTETE AENDERUNGEN

Drei Playwright-Tests (T2, T4, T5) von G1-Toast-Erwartung auf G2-E-Army-Selection-Navigation umstellen:

| Test | Vorher (G1) | Nachher (G2-E) |
|------|------------|----------------|
| T2 Click | Toast „Capability noch nicht verfügbar", Screen bleibt `start` | `[data-screen="army-selection"]` sichtbar, KEIN Toast |
| T4 Enter | Toast „Capability noch nicht verfügbar", Screen bleibt `start` | `[data-screen="army-selection"]` sichtbar, KEIN Toast |
| T5 Space | Toast „Capability noch nicht verfügbar", Screen bleibt `start` | `[data-screen="army-selection"]` sichtbar, KEIN Toast |

**Keine neuen Tests. Keine Änderungen an T1 oder T3a–T3e.**

---

## ZIEL

Drei veraltete G1-Playwright-Tests in `tests/visual/start-screen.spec.ts` auf den aktuellen G2-E-Flow synchronisieren:

**Betroffene Tests (Test-Namen aus aktuellem Stand):**
- **T2 (Z. 32–40):** `'G1: "Neues Spiel" klicken → Toast "Capability noch nicht verfügbar"'`
- **T4 (Z. 52–62):** `'G1: Keyboard Enter auf "Neues Spiel" → Toast wie Klick (I10/A06)'`
- **T5 (Z. 113–123):** `'G1: Keyboard Space auf „Neues Spiel" → Toast wie Klick (A06)'`

**Was sich geändert hat (G2-E-Realität):**
- `NAVIGATE_TO 'army-selection'` ist in `handleTransient` (main.ts Z.244) ein ERLAUBTER Screen.
- Click/Enter/Space auf `btn-new-game` dispatcht NICHT mehr `ACTIVATE_CAPABILITY` (→ Toast), sondern `NAVIGATE_TO 'army-selection'` (→ Screen-Wechsel, KEIN Toast).
- Der `army-selection`-Screen existiert und wird via `renderArmySelection()` (G2-D) gerendert.

**Konkrete Änderungen pro Test:**

---

### T2: Click → Army-Selection-Screen (Z. 32–40)

**VORHER (G1):**
```ts
test('G1: "Neues Spiel" klicken → Toast "Capability noch nicht verfügbar"', async ({ page }) => {
  // G1 UI-FLOW #4 (INTERAKTION): Klick auf btn-new-game → Toast, Screen bleibt start
  await page.goto('/');
  await page.click('[data-testid="btn-new-game"]');
  const toast = page.locator('[data-testid="transient-message"]');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('Capability noch nicht verfügbar');
  await expect(page.locator('[data-testid="start-screen"]')).toHaveAttribute('data-screen', 'start');
});
```

**NACHHER (G2-E):**
```ts
test('G2: "Neues Spiel" klicken → Screen wechselt zu army-selection', async ({ page }) => {
  // G2-E: btn-new-game dispatcht NAVIGATE_TO 'army-selection' → Screen-Wechsel, KEIN Toast.
  // @source INTERACTION_BRIEF_G2.md §ROSTER-LISTE UI-FLOW #1 | SPEC_BRIEF_G2.md §G2-E Z.365–369
  await page.goto('/');
  await page.click('[data-testid="btn-new-game"]');
  await expect(page.locator('[data-screen="army-selection"]')).toBeVisible();
  await expect(page.locator('[data-testid="transient-message"]')).not.toBeVisible();
});
```

---

### T4: Enter → Army-Selection-Screen (Z. 52–62)

**VORHER (G1):**
```ts
test('G1: Keyboard Enter auf "Neues Spiel" → Toast wie Klick (I10/A06)', async ({ page }) => {
  // G1 UI-FLOW #7 (INTERAKTION — Keyboard-Parität, accessibility.md §1.3)
  // @source: INTERACTION_BRIEF_G1.md §Erforderliche Interaktions-Tests #4
  await page.goto('/');
  await page.focus('[data-testid="btn-new-game"]');
  await page.keyboard.press('Enter');
  const toast = page.locator('[data-testid="transient-message"]');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('Capability noch nicht verfügbar');
  await expect(page.locator('[data-testid="start-screen"]')).toHaveAttribute('data-screen', 'start');
});
```

**NACHHER (G2-E):**
```ts
test('G2: Keyboard Enter auf "Neues Spiel" → Screen wechselt zu army-selection (I10/A06)', async ({ page }) => {
  // G2-E: Enter auf btn-new-game dispatcht NAVIGATE_TO 'army-selection' (activateButton in main.ts).
  // Keyboard-Parität (A06) bleibt erhalten — Enter verhält sich identisch zum Click.
  // @source INTERACTION_BRIEF_G2.md §ROSTER-LISTE UI-FLOW #1 | SPEC_BRIEF_G2.md §G2-E Z.358–359
  await page.goto('/');
  await page.focus('[data-testid="btn-new-game"]');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-screen="army-selection"]')).toBeVisible();
  await expect(page.locator('[data-testid="transient-message"]')).not.toBeVisible();
});
```

---

### T5: Space → Army-Selection-Screen (Z. 113–123)

**VORHER (G1):**
```ts
test('G1: Keyboard Space auf „Neues Spiel" → Toast wie Klick (A06)', async ({ page }) => {
  // G1 UI-FLOW #7 (INTERAKTION — Keyboard-Parität, accessibility.md §1.3)
  // @source: INTERACTION_BRIEF_G1.md §Erforderliche Interaktions-Tests #5 (migriert aus capability-status.spec.ts)
  await page.goto('/');
  await page.focus('[data-testid="btn-new-game"]');
  await page.keyboard.press('Space');
  const toast = page.locator('[data-testid="transient-message"]');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('Capability noch nicht verfügbar');
  await expect(page.locator('[data-testid="start-screen"]')).toHaveAttribute('data-screen', 'start');
});
```

**NACHHER (G2-E):**
```ts
test('G2: Keyboard Space auf „Neues Spiel" → Screen wechselt zu army-selection (A06)', async ({ page }) => {
  // G2-E: Space auf btn-new-game dispatcht NAVIGATE_TO 'army-selection' (activateButton in main.ts).
  // Keyboard-Parität (A06) bleibt erhalten — Space verhält sich identisch zum Click.
  // @source INTERACTION_BRIEF_G2.md §ROSTER-LISTE UI-FLOW #1 | SPEC_BRIEF_G2.md §G2-E Z.358–359
  await page.goto('/');
  await page.focus('[data-testid="btn-new-game"]');
  await page.keyboard.press('Space');
  await expect(page.locator('[data-screen="army-selection"]')).toBeVisible();
  await expect(page.locator('[data-testid="transient-message"]')).not.toBeVisible();
});
```

---

## ALLOWLIST (exakte Pfade — Worker darf NUR diese ändern)

```
tests/visual/start-screen.spec.ts
```

⚠️ **KEINE anderen Dateien anfassen.** Kein `src/main.ts`, kein `src/state/`, kein `src/domain/`, kein `src/ui/`, kein `tests/visual/army-selection.spec.ts`, keine G1-Spec-Artefakte (`INTERACTION_BRIEF_G1.md`, `SPEC_BRIEF_G1.md`, `GATE_PLAN_G1.md`).

---

## QUELLEN (liest @worker — autoritativ)

| Quelle | Relevanz |
|--------|----------|
| `INTERACTION_BRIEF_G2.md` §ROSTER-LISTE UI-FLOW #1 | „Army-Selection öffnen" — `[data-testid="screen-army-selection"]` sichtbar |
| `INTERACTION_BRIEF_G2.md` §ROSTER-LISTE TRANSIENT-EVENTS | Kein Toast für Army-Selection-Öffnen; Toast nur für Roster-Auswahl/Bestätigung/Start |
| `SPEC_BRIEF_G2.md` §G2-E Z.365–369 | Transient-Messages: `NAVIGATE_TO`-Toast entfällt für `army-selection` |
| `GATE_PLAN_G2.md` §G2-E Z.379–380 | `handleTransient()`: `'army-selection'` zur erlaubten Liste hinzugefügt |
| `src/main.ts` Z.244 | `handleTransient`-Allowlist: `action.screen !== 'army-selection'` = erlaubt |
| `src/main.ts` Z.296–297 | `activateButton('btn-new-game')` → `dispatch(NAVIGATE_TO, 'army-selection')` |

---

## ABHÄNGIGKEITEN

- **G2-E** (Main.ts Integration): `handleTransient`-Allowlist enthält `'army-selection'` ✅
- **G2-D** (Army-Selection UI): `renderArmySelection()` rendert `[data-screen="army-selection"]` ✅
- **G2-E** Playwright-Server: `npx playwright test`-Infrastruktur existiert (G1-E geerbt) ✅

---

## WAS DIESER SUBTASK NICHT DARF

- ❌ Keine anderen Tests in `start-screen.spec.ts` ändern (T1, T3a–T3e bleiben unverändert)
- ❌ Keine neuen Tests hinzufügen
- ❌ Keine `tests/visual/army-selection.spec.ts`-Änderungen
- ❌ Keine `src/`-Dateien ändern
- ❌ Keine G1-Spec-Artefakte (`INTERACTION_BRIEF_G1.md`, `SPEC_BRIEF_G1.md`, `GATE_PLAN_G1.md`) anfassen
- ❌ Keine `package.json`- oder `playwright.config.*`-Änderungen
- ❌ Keine `data-testid`-Attribute ändern oder neue verlangen
- ❌ KEINEN @worker starten (das macht der @build-manager)

---

## REVIEWER

| Reviewer | Benötigt? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ | tsc, `npx playwright test tests/visual/start-screen.spec.ts` 100% grün, I10 (click+expect/keyboard+expect), I13 (data-testid), keine toten Code-Pfade (I6) |
| **@rules-reviewer** | ❌ | Keine @rule factIds |
| **@game-designer** | ❌ | Playwright-Tests sind E2E-Verifikation, nicht UI-Layout-Design. Screen-Flow wird via INTERACTION_BRIEF_G2.md verifiziert (mechanischer Check). |
| **@game-tester** | ✅ | Playwright-Interaktionstests (I11): 3 geänderte Tests + alle bestehenden Tests müssen 100% grün sein. Visuelles Gate G2: `[data-screen="army-selection"]` muss nach „Neues Spiel" sichtbar sein (I5). |

---

## POST-REWORK VERIFIKATION

- [ ] `npm run typecheck` = 0 Fehler
- [ ] `npx playwright test tests/visual/start-screen.spec.ts` = alle Tests 100% grün (9/9)
- [ ] T2: Click „Neues Spiel" → `[data-screen="army-selection"]` sichtbar, KEIN Toast
- [ ] T4: Keyboard Enter → `[data-screen="army-selection"]` sichtbar, KEIN Toast
- [ ] T5: Keyboard Space → `[data-screen="army-selection"]` sichtbar, KEIN Toast
- [ ] T1, T3a–T3e: unverändert und weiterhin grün
- [ ] `git diff --stat` NUR `tests/visual/start-screen.spec.ts`
- [ ] Alle geänderten Tests haben @source auf `INTERACTION_BRIEF_G2.md` + `SPEC_BRIEF_G2.md`
- [ ] Playwright-Output: I10 (click+expect / keyboard+expect, nicht nur toBeVisible) ✅
- [ ] Playwright-Output: I11 (100% grün) ✅

---

## DOKUMENTATION

Dieser Rework ist notwendig, weil G2-E die Semantik von „Neues Spiel" grundlegend geändert hat:

| Aspekt | G1 | G2-E |
|--------|----|------|
| Klick auf „Neues Spiel" | `ACTIVATE_CAPABILITY` → Toast „Capability noch nicht verfügbar" | `NAVIGATE_TO 'army-selection'` → Army-Selection-Screen |
| `handleTransient` für `army-selection` | Nicht in Allowlist → Toast | In Allowlist → KEIN Toast |
| Screen nach Klick | `start` (unverändert) | `army-selection` |

Die drei Playwright-Tests T2, T4, T5 waren G1-Relikte, die noch den Toast-Flow erwarteten. Sie werden nun auf den G2-E-Flow synchronisiert: Click/Enter/Space auf „Neues Spiel" → `[data-screen="army-selection"]` sichtbar, KEIN Toast.

**KEINE G1-Code- oder Artefaktänderung.** Der Rework betrifft ausschliesslich Playwright-Test-Erwartungen. `INTERACTION_BRIEF_G1.md` und andere G1-Artefakte bleiben unverändert — sie dokumentieren den historischen G1-Zustand. Der G2-E-Flow ist die aktuelle Realität, die Tests müssen dieser folgen.
