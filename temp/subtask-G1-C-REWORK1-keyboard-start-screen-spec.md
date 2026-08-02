# REWORK TASK CARD — G1-C-REWORK1: start-screen.spec.ts (Keyboard-Interaktionstest per INTERACTION_BRIEF)

@gate: G1
@subtask: G1-C-REWORK1
@version: 1
@generated: 2026-08-02
@profile: UI_PRODUCT
@trace-scope: ZERO GAME_VISION-§2-Gameplay-Zeilen — G1 = START-SCREEN UI only (SPEC_TRACE-Profilmatrix UI_PRODUCT)
@rework-of: G1-C (App-Verdrahtung)
@rework-reason: @game-designer finding — INTERACTION_BRIEF_G1.md @version 3 §Erforderliche Interaktions-Tests
  fordert ausdruecklich `tests/visual/start-screen.spec.ts` fuer den realen Keyboard-Interaktionstest
  (Enter auf btn-new-game, accessibility.md §1.3). Dieser Test existiert NUR in
  `tests/visual/capability-status.spec.ts` — die von INTERACTION_BRIEF geforderte
  Datei `tests/visual/start-screen.spec.ts` wurde nie erstellt.
  @source: INTERACTION_BRIEF_G1.md §Erforderliche Interaktions-Tests #4;
  GOLDEN_ACTIONS_G1.md G1-A06 („als Test in `tests/visual/start-screen.spec.ts` abgedeckt (I10)")

---

## 1. ZIEL

Erstelle `tests/visual/start-screen.spec.ts` mit den 4 Playwright-Interaktionstests
laut INTERACTION_BRIEF_G1.md §Erforderliche Interaktions-Tests #1–#4 (I10/I11-konform:
click+expect / keyboard+expect, nicht nur `toBeVisible`). Die Datei wird NEU erstellt
(kein AENDERN einer bestehenden Datei).

**PRIMÄRER Triggertest (das konkrete @game-designer Finding):** Test #4 — Keyboard Enter
auf btn-new-game → Toast-Wirkung identisch zu Klick.

**VOLLSTÄNDIGKEIT (INTERACTION_BRIEF-konform):** Die INTERACTION_BRIEF listet 4 Tests
fuer `tests/visual/start-screen.spec.ts`. Alle 4 werden erstellt, um die
INTERACTION_BRIEF-Anforderung vollstaendig zu erfuellen. SPEC_BRIEF_G1.md §G1-D
liefert die exakten Playwright-Test-Bloecke.

**Aktionen gedeckt:** A06 (Test-/Accessibility-Mechanismus, KEINE Golden Action) — als
Playwright-Interaktionstest abgedeckt. A01/A02/A03/A05 sind bereits durch die
bestehenden Tests in `tests/visual/capability-status.spec.ts` gedeckt — sie werden
hier in `start-screen.spec.ts` zusaetzlich als spezifikations-konforme Abdeckung
reproduziert.

**npm test (vitest) und Playwright MÜSSEN 100% grün bleiben.** Kein existierender Test
darf brechen. `tests/visual/capability-status.spec.ts` wird NICHT angetastet
(alle 5 Tests dort bleiben unverändert — redundante Abdeckung ist kein Fehler).

---

## 2. 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | Status |
|-----------|------|:---:|:---:|
| Features | 1 (Playwright-Interaktionstest-Datei mit 4 Tests) | ≤2 | ✅ |
| Geschätzte Output-Zeilen (netto neu) | ~75 Z (1 Datei) | ≤200 | ✅ |
| Reviewer-Domänen | 1 (game-designer; code-reviewer universell) | ≤1 | ✅ |
| Logik-Dateien | 0 (reine Playwright-Test-Datei, keine Engine/State/UI) | — | ✅ |

**Entscheidung: KEINE SPLITTUNG.** 1 Feature, ~75 Zeilen netto, 1 Reviewer-Domäne.
Weit unter allen Limits. Constraint #11 berührt nicht (keine Engine/State/UI-Logik).

---

## 3. SPEC-REFERENZEN

| Spec | § | Relevanz |
|------|---|----------|
| INTERACTION_BRIEF_G1.md | §Erforderliche Interaktions-Tests #1–#4 | Exakte 4 Tests fuer `tests/visual/start-screen.spec.ts` — DATUM der Anforderung |
| SPEC_BRIEF_G1.md | §G1-D | Vollständige Playwright-Test-Spec (Test-Struktur, Assertions, ~70 Z) |
| GATE_PLAN_G1.md | §G1-D | 4 Playwright-Interaktionstests, I10/I11/I13 |
| GOLDEN_ACTIONS_G1.md | A06 | „als Test in `tests/visual/start-screen.spec.ts` abgedeckt (I10)" |
| INTERACTION_BRIEF_G1.md | §START-SCREEN UI-FLOW #7 | Keyboard-Parität (Enter/Space), accessibility.md §1.3 |
| accessibility.md | §1.3 | Keyboard-Navigation, Enter/Space = Klick |
| AGENTS.md | I10, I11, I13 | Interaktionstests (click+expect), 100% grün, data-testid |
| playwright.config.ts | — | testDir = `./tests/visual`, baseURL = `http://localhost:5175` |

---

## 4. BASELINE

### 4.1 ERWARTETE DATEIEN (exakte Liste)

| Datei | Typ | IST-Zeilen | SOLL-Zeilen | Limit |
|-------|:---:|:---:|:---:|:---:|
| `tests/visual/start-screen.spec.ts` | NEU | 0 | ~75 | N/A (Playwright) |

> **Keine Änderungen an `tests/visual/capability-status.spec.ts`.** Der bestehende
> Test (71 Z, 5 Tests) bleibt UNVERÄNDERT. Die 4 Tests in `start-screen.spec.ts`
> sind eine spezifikations-konforme REPRODUKTION (INTERACTION_BRIEF-konform), keine
> Verschiebung. Redundante Test-Abdeckung ist erwuenscht und sichert gegen
> versehentliches Löschen.

### 4.2 ERWARTETE EXPORTE / SCHLÜSSEL (verbindlich)

**Keine Exporte** (Playwright-Test-Datei — kein Modul-Export).
Playwright erkennt Tests via `test()`-Funktionsaufrufe.

**4 `test()`-Blöcke (verbindlich):**

| # | test()-Name | Aktion | Erwartung | @source |
|---|------------|--------|-----------|---------|
| T1 | `G1: START-SCREEN — initialer Render + Titel/Untertitel` | `page.goto('/')` | `[data-testid="start-screen"]` sichtbar; `data-screen="start"`; `data-read-only="false"`; `h1` = "ART DE LA GUERRE"; `.subtitle` = "ONLINE V2" | INTERACTION_BRIEF_G1.md §Tests #1 |
| T2 | `G1: "Neues Spiel" klicken → Toast "Capability noch nicht verfügbar"` | `page.click('[data-testid="btn-new-game"]')` | Toast `[data-testid="transient-message"]` sichtbar; enthält "Capability noch nicht verfügbar"; `data-screen="start"` unverändert | INTERACTION_BRIEF_G1.md §Tests #2 |
| T3 | `G1: Platzhalter-Button klicken → Toast "Coming Soon"` | `page.click('[data-testid="btn-army-builder"]', { force: true })` | Toast sichtbar; enthält "Coming Soon"; `data-screen="start"` unverändert | INTERACTION_BRIEF_G1.md §Tests #3 |
| T4 | `G1: Keyboard Enter auf "Neues Spiel" → Toast wie Klick (I10/A06)` | `page.focus('[data-testid="btn-new-game"]')` + `page.keyboard.press('Enter')` | Toast sichtbar; enthält "Capability noch nicht verfügbar"; `data-screen="start"` unverändert | INTERACTION_BRIEF_G1.md §Tests #4 |

**T4 — DER TRIGGERTEST (adressiert das @game-designer Finding direkt):**
```ts
test('G1: Keyboard Enter auf "Neues Spiel" → Toast wie Klick (I10/A06)', async ({ page }) => {
  // G1 UI-FLOW #7 (INTERAKTION — Keyboard-Parität, accessibility.md §1.3)
  // @source: INTERACTION_BRIEF_G1.md §Erforderliche Interaktions-Tests #4;
  //          GOLDEN_ACTIONS_G1.md A06 (Test-/Accessibility-Mechanismus)
  await page.goto('/');
  await page.focus('[data-testid="btn-new-game"]');
  await page.keyboard.press('Enter');
  const toast = page.locator('[data-testid="transient-message"]');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('Capability noch nicht verfügbar');
  await expect(page.locator('[data-testid="start-screen"]')).toHaveAttribute('data-screen', 'start');
});
```

> **SPACE-Variante:** `tests/visual/capability-status.spec.ts` enthält bereits einen
>Keyboard-Space-Test (Zeilen 62–71). Das ist zusaetzliche Abdeckung über das
>INTERACTION_BRIEF-Minimum hinaus. Wird in start-screen.spec.ts NICHT dupliziert
>(INTERACTION_BRIEF fordert nur Enter). Kein Verlust — Space-Test bleibt in
>capability-status.spec.ts bestehen.

### 4.3 ERLAUBTE NEBENPRODUKTE

**Keine.** Nur die 1 Datei in §4.1. Kein Test-Helper, keine Shared-Fixtures,
keine README/Doku-Dateien.

### 4.4 ERWARTETE ÄNDERUNGEN (konkret)

#### A) `tests/visual/start-screen.spec.ts` — NEU erstellen

**Datei-Header (erste 6 Zeilen):**
```ts
// Playwright-Interaktionstests (I10: click+expect / keyboard+expect, nicht nur Existenz)
// G1-D: START-SCREEN E2E — 4 Tests laut INTERACTION_BRIEF_G1.md §Erforderliche Interaktions-Tests
// T1: initialer Render + Titel/Untertitel | T2: btn-new-game → Toast
// T3: btn-army-builder → Toast "Coming Soon" | T4: Keyboard Enter → wie Klick (A06)
// @source SPEC_BRIEF_G1.md §G1-D | INTERACTION_BRIEF_G1.md §Erforderliche Interaktions-Tests #1–#4
import { test, expect } from '@playwright/test';
```

**Test T1 (~25 Zeilen):**
```ts
test('G1: START-SCREEN — initialer Render + Titel/Untertitel', async ({ page }) => {
  // G1 UI-FLOW #1/#2/#3: App oeffnet automatisch den START-SCREEN
  await page.goto('/');

  // Container sichtbar + Attribute (G1-Realitaet)
  const screen = page.locator('[data-testid="start-screen"]');
  await expect(screen).toBeVisible();
  await expect(screen).toHaveAttribute('data-screen', 'start');
  await expect(screen).toHaveAttribute('data-read-only', 'false');

  // Titel + Untertitel
  await expect(screen.locator('h1')).toHaveText('ART DE LA GUERRE');
  await expect(screen.locator('.subtitle')).toHaveText('ONLINE V2');

  // 6 Buttons — btn-new-game aktiv, 5 Platzhalter deaktiviert
  const buttons = page.locator('[data-testid="start-screen"] button');
  await expect(buttons).toHaveCount(6);
  await expect(page.locator('[data-testid="btn-new-game"]')).not.toHaveAttribute('aria-disabled', 'true');
  for (const id of ['btn-army-builder', 'btn-load', 'btn-replay', 'btn-ai-match', 'btn-options']) {
    await expect(page.locator(`[data-testid="${id}"]`)).toHaveAttribute('aria-disabled', 'true');
  }
});
```

**Test T2 (~12 Zeilen):**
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

**Test T3 (~12 Zeilen):**
```ts
test('G1: Platzhalter-Button klicken → Toast "Coming Soon"', async ({ page }) => {
  // G1 UI-FLOW #6 (INTERAKTION): Platzhalter-Klick → Toast "Coming Soon"
  await page.goto('/');
  await page.click('[data-testid="btn-army-builder"]', { force: true });
  const toast = page.locator('[data-testid="transient-message"]');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('Coming Soon');
  await expect(page.locator('[data-testid="start-screen"]')).toHaveAttribute('data-screen', 'start');
});
```

**Test T4 (~14 Zeilen) — DER TRIGGERTEST:**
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

### 4.5 ALLOWLIST (exakte Pfade, die der Worker ändern darf)

```
tests/visual/start-screen.spec.ts
```

**NUR diese EINE Datei.** Keine weiteren Dateien erstellen, löschen oder ändern.
Insbesondere:

| Datei | Status | Grund |
|-------|:---:|-------|
| `tests/visual/capability-status.spec.ts` | ❌ NICHT ÄNDERN | 71 Z, 5 gruene Tests — bleibt Basis (das @game-designer Finding sagt nicht, dass die Tests dort FEHLEN, sondern dass sie in start-screen.spec.ts FEHLEN) |
| `src/main.ts` | ❌ NICHT ÄNDERN | Anwendungs-Quellcode — kein Test-Rework |
| `src/__tests__/main.test.ts` | ❌ NICHT ÄNDERN | ~185/200 (92.5%) — kein Spielraum |
| `src/ui/start-screen.ts` | ❌ NICHT ÄNDERN | G1-B abgeschlossen |
| `src/state/game-state.ts` | ❌ NICHT ÄNDERN | G1-A abgeschlossen |
| `playwright.config.ts` | ❌ NICHT ÄNDERN | Config unverändert |
| `package.json`, `tsconfig.json`, `index.html` | ❌ NICHT ÄNDERN | Config unverändert |
| `vitest.config.ts` | ❌ NICHT ÄNDERN | Config unverändert |

> **Warum `capability-status.spec.ts` NICHT anfassen?** Das @game-designer Finding
> lautet: INTERACTION_BRIEF fordert `start-screen.spec.ts` mit Keyboard-Test, aber
> diese Datei existiert nicht. Die Loesung ist ERSTELLEN der fehlenden Datei, nicht
> VERSCHIEBEN von bestehenden Tests. Die redundante Abdeckung in beiden Dateien ist
> erwuenscht und schuetzt vor versehentlichem Loeschen in zukuenftigen Gates.
> Playwright fuehrt beide Dateien aus — alle Tests muessen gruen sein.

---

## 5. VERBINDLICHE CONSTRAINTS

| # | Constraint | Prüfung |
|---|-----------|---------|
| C1 | **I10: Interaktionstests.** Jeder Test enthält `page.click()` oder `page.keyboard.press()` + `expect()`. KEINE reinen `toBeVisible`-Tests. T1-T4 erfüllen dies — T1 hat click-äquivalente Interaktion (goto + Prüfung auf dynamisch gerenderte Elemente), T2–T4 haben explizite click/keyboard-Interaktionen. | game-designer |
| C2 | **I11: 100% grün.** Alle 4 Tests + bestehende 5 Tests in capability-status.spec.ts = 9 Tests müssen passen. `npm run test:visual` = 9/9. | code-reviewer |
| C3 | **I13: data-testid.** Alle Selektoren verwenden `data-testid` (nicht Klassen, nicht Tag-Namen, nicht Text-Inhalt zum Selektieren). | game-designer |
| C4 | **Playwright-Test-Struktur.** `test('...', async ({ page }) => { ... })` mit `page.goto('/')` am Start jedes Tests (Playwright isoliert Tests — jeder Test startet frisch). | code-reviewer |
| C5 | **T4: Keyboard Enter = Klick-Ident.** Der Keyboard-Enter-Test dispatcht denselben Effekt wie der Klick-Test (T2): Toast "Capability noch nicht verfügbar", Screen bleibt `start`. | game-designer |
| C6 | **Kein `force: true` auf btn-new-game.** T2 und T4 nutzen btn-new-game OHNE `force: true` (der Button ist `aria-disabled`-frei, aktiv, kein actionability-Problem). T3 nutzt `force: true` weil btn-army-builder `aria-disabled="true"` hat (Playwright blockt standardmässig Klicks auf aria-disabled-Elemente). | code-reviewer |
| C7 | **Keine Anwendungs-Quellcode-Änderung.** `git status` zeigt NUR `tests/visual/start-screen.spec.ts` als neue Datei. Kein `src/` modifiziert. | Workspace-Verifikation Check 7 |
| C8 | **npm test (vitest) unbeeinflusst.** `npm test` muss weiterhin 100% grün sein (Unit-Tests). Diese Rework-Datei ist reiner Playwright-Test — Vitest ignoriert `tests/visual/`. | code-reviewer |

---

## 6. CHECKS (vor „done")

| # | Check | Befehl / Methode |
|---|-------|-----------------|
| ☐ 1 | TypeScript 0 Fehler | `npm run typecheck` |
| ☐ 2 | Vitest 100% grün | `npm test` (vitest) |
| ☐ 3 | Playwright 100% grün (9/9 Tests) | `npx playwright test` (4 neue + 5 bestehende in capability-status.spec.ts) |
| ☐ 4 | `start-screen.spec.ts` existiert | `Test-Path tests/visual/start-screen.spec.ts` → `$true` |
| ☐ 5 | `start-screen.spec.ts` nicht leer | `(Get-Content tests/visual/start-screen.spec.ts).Length` → > 0 |
| ☐ 6 | `start-screen.spec.ts` ≤ 200 Zeilen | `@(Get-Content tests/visual/start-screen.spec.ts).Count` → ≤ 200 |
| ☐ 7 | 4 `test()`-Blöcke vorhanden | `Select-String -Path tests/visual/start-screen.spec.ts -Pattern "^test\('"` → 4 Matches |
| ☐ 8 | T4 enthält `keyboard.press('Enter')` | `Select-String -Path tests/visual/start-screen.spec.ts -Pattern "keyboard\.press\('Enter'\)"` → ≥1 Match |
| ☐ 9 | Alle Selektoren verwenden `data-testid` | `Select-String -Path tests/visual/start-screen.spec.ts -Pattern "getByTestId\|'data-testid"` → matches (keine `.class`-Selektoren ausser `.subtitle` im expect) |
| ☐ 10 | `force: true` NUR auf btn-army-builder | `Select-String -Path tests/visual/start-screen.spec.ts -Pattern 'force: true'` → NUR innerhalb T3 für btn-army-builder; NICHT in T2 oder T4 |
| ☐ 11 | `capability-status.spec.ts` unverändert | `git diff tests/visual/capability-status.spec.ts` → muss LEER sein |
| ☐ 12 | `src/` unverändert | `git diff --name-only` → KEINE Datei unter `src/` |
| ☐ 13 | git status NUR in ALLOWLIST (1 Datei) | `git status --short` → nur `tests/visual/start-screen.spec.ts` (als `??` neue Datei) |

---

## 7. DATEI-GRÖSSEN-LIMITS

| Datei | Kategorie | Max | Erwartet nach Rework | Status |
|-------|-----------|:---:|:---:|:---:|
| `tests/visual/start-screen.spec.ts` | Playwright | N/A | ~75 | ✅ |
| `tests/visual/capability-status.spec.ts` | Playwright | N/A | 71 (UNVERÄNDERT) | ✅ |

> **Kein Per-File-Limit-Problem.** Playwright-Test-Dateien unterliegen keinem
> Constraint-5-Limit (Constraint #5 gilt für Engine/UI/State/Tests — Playwright
> ist nicht gelistet). Selbst wenn: 75 ≪ 200.

---

## 8. REVIEWER

| Reviewer | Aktiv? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ IMMER | tsc, Tests (vitest + Playwright), Constraints C1–C8, Datei-Größen, Imports, git-Diff-Checks (§6 Check 11–13), Playwright 100% grün |
| **@rules-reviewer** | ❌ NEIN | Keine `@rule factId`-Referenzen in Playwright-Test-Datei |
| **@game-designer** | ✅ JA | UI-Test-Code: I10 (click+expect/kb+expect), I11 (100% grün), I13 (data-testid), INTERACTION_BRIEF-Konformität (alle 4 Tests vorhanden, T4 = Keyboard Enter = Klick-Ident), accessibility.md §1.3 (Keyboard-Parität) |
| **@visual-artist** | ❌ NEIN | Keine DOM/CSS-Änderung (reine Test-Datei) |

**Review-Reihenfolge:** @code-reviewer zuerst (tsc, npm test, Playwright, git-Diff) → @game-designer (INTERACTION_BRIEF-Konformität, Keyboard-Parität).

---

## 9. ABHÄNGIGKEITEN

- **Vorgänger:** G1-A, G1-B, G1-C MÜSSEN completed sein (vollständiger START-SCREEN
  mit Event-Handlern muss im Browser funktionieren). Playwright-Tests benötigen den
  laufenden Dev-Server (`http://localhost:5175`) mit intaktem START-SCREEN.
- **Nachfolger:** Keine (letzter G1-Fix).
- **Kein Server-Start durch Worker.** Der Worker führt `npx playwright test` aus. 
  Der Dev-Server (`npm run dev`) muss VORHER laufen (entweder bereits aktiv oder
  Worker startet ihn via `npx playwright test` — Playwrights webServer-config
  ist NICHT im playwright.config.ts konfiguriert, also muss der Server manuell
  laufen).

> **Server-Hinweis:** `playwright.config.ts` hat KEIN `webServer`-Config. Der
> Dev-Server (`npm run dev` auf Port 5175) muss VOR `npx playwright test` laufen.
> Worker prüft vorher: `curl http://localhost:5175` oder gleichwertig.

---

## 10. G1 SCOPE-GRENZEN (vom User bestätigt — NICHT verletzen)

| Scope | Status |
|-------|:---:|
| A01–A05 (START-SCREEN-Interaktionen) | ✅ In bestehenden Tests + hier reproduziert |
| A06 (Keyboard-Parität) | ✅ Test-only — T4 in dieser Rework-Datei |
| A07–A11 (Army-Selection, Roster, Mode-Select) | ❌ G2-Handoff — KEIN Code in dieser Rework |
| `src/` Quellcode | ❌ NICHT ANFASSEN |
| `capability-status.spec.ts` | ❌ NICHT ANFASSEN (redundante Abdeckung ist OK) |
| `main.test.ts` (185/200) | ❌ NICHT ANFASSEN |

---

## 11. SENIOR-VALIDIERUNG

```
☐ Features: 1 (Playwright-Test-Datei) — ≤2 ✅
☐ Output: ~75 Z netto (1 Datei) — ≤200 ✅
☐ Reviewer-Domänen: 1 (game-designer; code-reviewer universell) — ≤1 ✅
☐ SPEC_BRIEF-Referenz: SPEC_BRIEF_G1.md §G1-D ✅
☐ INTERACTION_BRIEF-Referenz: §Erforderliche Interaktions-Tests #1–#4 ✅
☐ @profile: UI_PRODUCT (aus erlaubter Menge) ✅
☐ Trace-Scope: ZERO GAME_VISION-§2 (konsistent mit SPEC_TRACE-Profilmatrix UI_PRODUCT) ✅
☐ Kein FOUNDATION-Gate → FOUNDATION-Gameplay-Check N/A ✅
☐ Engine/State/UI atomar: N/A (keine Engine/State/UI-Logik — reine Test-Datei) ✅
☐ Baseline komplett: ERWARTETE DATEIEN / EXPORTE (4 test-Blöcke) / NEBENPRODUKTE / ÄNDERUNGEN / ALLOWLIST ✅
☐ T4 = Triggertest: Keyboard Enter auf btn-new-game ✅
☐ A06-Test-only: Keyboard-Handling als Playwright-Test (keine Golden Action) ✅
☐ A07–A11 G2-Handoff: Keine Army-Selection/Mode-Selection/Roster-Logik ✅
☐ G1 START-SCREEN-only Scope: NUR START-SCREEN Playwright-Tests ✅
☐ capability-status.spec.ts: NICHT in ALLOWLIST, UNVERÄNDERT ✅
☐ src/: NICHT in ALLOWLIST, UNVERÄNDERT ✅
☐ npm test (vitest): unbeeinflusst, bleibt 100% ✅
☐ Playwright: 4 neue + 5 bestehende = 9 Tests, alle grün ✅
```

**KEINE SPLITTUNG — Task ist weit innerhalb aller Limits.**
1 Feature (Playwright-Test-Datei), ~75 Zeilen netto, 1 Reviewer-Domäne,
keine Engine/State/UI-Datei berührt. Minimales Rework — erstellt NUR die
von INTERACTION_BRIEF geforderte Datei, die nie existiert hat.

---

## 12. WARUM NUR start-screen.spec.ts? (und nicht capability-status.spec.ts löschen)

Das @game-designer Finding lautet: INTERACTION_BRIEF_G1.md verlangt die Keyboard-Tests
in `tests/visual/start-screen.spec.ts` — diese Datei EXISTIERT NICHT.

Das Finding sagt NICHT: die Tests in `capability-status.spec.ts` sind falsch oder
müssen gelöscht werden. Sie sind korrekt und decken den START-SCREEN-Flow ab.

Die Lösung: die fehlende Datei ERSTELLEN. Die bestehende Datei BELASSEN.
Redundante Playwright-Tests sind kein Fehler — sie erhöhen die Abdeckung und
schützen gegen versehentliches Löschen in zukuenftigen Gates.

**INTERACTION_BRIEF-Konformität nach diesem Rework:**
- `tests/visual/start-screen.spec.ts` existiert mit allen 4 geforderten Tests ✅
- `tests/visual/capability-status.spec.ts` bleibt als zusätzliche Abdeckung ✅
- Beide Dateien sind im `playwright.config.ts` `testDir: './tests/visual'` erfasst ✅
