# TASK CARD — G1-D: START-SCREEN Playwright-E2E-Verifikation (I10/I11)

@gate: G1
@subtask: G1-D
@version: 1
@generated: 2026-08-02
@profile: UI_PRODUCT
@trace-scope: ZERO GAME_VISION-§2-Gameplay-Zeilen — G1 = START-SCREEN UI only (SPEC_TRACE-Profilmatrix UI_PRODUCT)
@task-type: VERIFICATION/COMPLETION — Datei existiert bereits (G1-C-REWORK1-Ergebnis). KEINE Code-Änderung. KEINE Datei-Erstellung.

---

## ⚠️ VORAB-KONTEXT: Datei existiert bereits

Die von SPEC_BRIEF_G1.md §G1-D und GATE_PLAN_G1.md §G1-D geforderte Datei
`tests/visual/start-screen.spec.ts` wurde BEREITS von Subtask G1-C-REWORK1 erstellt
(61 Zeilen, 4 Playwright-Interaktionstests) und von @game-designer reviewed.

@source: temp/subtask-G1-C-REWORK1-keyboard-start-screen-spec.md (Baseline §4.1,
ERWARTETE DATEIEN: `tests/visual/start-screen.spec.ts` NEU, ~75 Z);
INTERACTION_BRIEF_G1.md §Erforderliche Interaktions-Tests #1–#4

**G1-D ist KEINE Erstellungs-Task.** Die Datei existiert. G1-D verifiziert die
existierende Datei gegen die G1-D-Spec, führt alle relevanten Checks aus (tsc,
npm test, npx playwright test), validiert die 4 Test-Blöcke gegen
INTERACTION_BRIEF_G1.md §Erforderliche Interaktions-Tests #1–#4 und bestätigt
den Abschluss des G1-D-Subtasks.

**FALLS die existierende Datei von der Spec abweicht:** Rework-Flag setzen,
Abweichung dokumentieren, NICHT eigenständig ändern.

---

## 1. ZIEL

Verifiziere, dass `tests/visual/start-screen.spec.ts` den SPEC_BRIEF_G1.md §G1-D-Vorgaben
entspricht, alle 4 Playwright-Interaktionstests korrekt implementiert sind (I10/I11-konform:
click+expect / keyboard+expect) und alle Checks (tsc, npm test, npx playwright test) grün sind.

**Aktionen gedeckt:** A06 (Keyboard-Parität — Test-/Accessibility-Mechanismus, KEINE Golden
Action) als Playwright-Interaktionstest T4 abgedeckt. A01/A02/A03/A05 sind bereits durch
`capability-status.spec.ts` (G1-C) und die 4 Tests in dieser Datei gedeckt.

**G1 START-SCREEN-only Scope:** A07–A11 sind G2-Handoff — nicht relevant für G1-D.

---

## 2. 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | Status |
|-----------|------|:---:|:---:|
| Features | 0 (Verifikation, kein neuer Code) | ≤2 | ✅ |
| Geschätzte Output-Zeilen (netto neu) | 0 Z (keine Änderung) | ≤200 | ✅ |
| Reviewer-Domänen | 1 (game-designer; code-reviewer universell) | ≤1 | ✅ |
| Logik-Dateien | 0 (Playwright-Test-Datei, keine Engine/State/UI) | — | ✅ |

**Entscheidung: KEINE SPLITTUNG.** 0 Features, 0 Output-Zeilen, 1 Reviewer-Domäne.
Weit unter allen Limits. Constraint #11 berührt nicht (keine Engine/State/UI-Logik).
Die Datei existiert bereits und muss nur verifiziert werden.

---

## 3. SPEC-REFERENZEN

| Spec | § | Relevanz |
|------|---|----------|
| SPEC_BRIEF_G1.md | §G1-D | Vollständige Playwright-Test-Spec (4 Tests, Struktur, Erwartungen) — DAS ist der Soll-Zustand |
| GATE_PLAN_G1.md | §G1-D | Subtask-Definition: 4 Playwright-Interaktionstests, I10/I11/I13 |
| GOLDEN_ACTIONS_G1.md | A06 | „als Test in `tests/visual/start-screen.spec.ts` abgedeckt (I10)" |
| INTERACTION_BRIEF_G1.md | §Erforderliche Interaktions-Tests #1–#4 | Exakte 4 Tests für `tests/visual/start-screen.spec.ts` — autoritative Anforderung |
| INTERACTION_BRIEF_G1.md | §START-SCREEN UI-FLOW #1–#7 | UI-Flow-Schritte, die die Tests abdecken müssen |
| INTERACTION_BRIEF_G1.md | §DOM-ATTRIBUTE | `data-screen`, `data-testid`, `aria-disabled`, `data-read-only` |
| accessibility.md | §1.3 | Keyboard-Navigation, Enter/Space = Klick |
| AGENTS.md | I10, I11, I13 | Interaktionstests (click+expect), 100% grün, data-testid |
| playwright.config.ts | — | testDir = `./tests/visual`, baseURL = `http://localhost:5175` |

---

## 4. BASELINE

### 4.1 ERWARTETE DATEIEN (exakte Liste)

| Datei | Typ | IST-Zeilen | Status |
|-------|:---:|:---:|--------|
| `tests/visual/start-screen.spec.ts` | EXISTIERT BEREITS | 61 | G1-C-REWORK1-Ergebnis; von @game-designer reviewed |

> **Diese Datei wird NICHT erstellt oder geändert.** Sie wird NUR gelesen und
> gegen die Spec verifiziert. Der Worker führt Lese-Checks und Test-Runs aus,
> schreibt aber KEINE Zeile Code.

### 4.2 ERWARTETE EXPORTE / SCHLÜSSEL (verbindlich)

**Keine Exporte** (Playwright-Test-Datei — kein Modul-Export).
Playwright erkennt Tests via `test()`-Funktionsaufrufe.

**4 `test()`-Blöcke MÜSSEN mit folgenden exakten Namen existieren:**

| # | Exakter test()-Name | Aktionstyp | @source |
|---|---------------------|:---:|---------|
| T1 | `G1: START-SCREEN — initialer Render + Titel/Untertitel` | goto + expect (Interaktion via page.goto + dynamische DOM-Prüfung) | INTERACTION_BRIEF_G1.md §Tests #1; SPEC_BRIEF_G1.md §G1-D Test 1 |
| T2 | `G1: "Neues Spiel" klicken → Toast "Capability noch nicht verfügbar"` | click + expect (I10) | INTERACTION_BRIEF_G1.md §Tests #2; SPEC_BRIEF_G1.md §G1-D Test 2 |
| T3 | `G1: Platzhalter-Button klicken → Toast "Coming Soon"` | click + expect (I10) | INTERACTION_BRIEF_G1.md §Tests #3; SPEC_BRIEF_G1.md §G1-D Test 3 |
| T4 | `G1: Keyboard Enter auf "Neues Spiel" → Toast wie Klick (I10/A06)` | keyboard.press + expect (I10) | INTERACTION_BRIEF_G1.md §Tests #4; SPEC_BRIEF_G1.md §G1-D Test 4 |

**Erwartete Selektoren/Keys PRO TEST (verbindlich):**

| Test | Erwartete Selektoren / Keys | Erwartete Assertions |
|------|----------------------------|---------------------|
| T1 | `page.goto('/')`, `page.locator('[data-testid="start-screen"]')`, `screen.locator('h1')`, `screen.locator('.subtitle')`, `page.locator('[data-testid="start-screen"] button')`, `page.locator('[data-testid="btn-new-game"]')`, 5× `page.locator('[data-testid="btn-*"]')` | `toBeVisible()`, `toHaveAttribute('data-screen', 'start')`, `toHaveAttribute('data-read-only', 'false')`, `toHaveText('ART DE LA GUERRE')`, `toHaveText('ONLINE V2')`, `toHaveCount(6)`, `not.toHaveAttribute('aria-disabled', 'true')`, 5× `toHaveAttribute('aria-disabled', 'true')` |
| T2 | `page.goto('/')`, `page.click('[data-testid="btn-new-game"]')`, `page.locator('[data-testid="transient-message"]')`, `page.locator('[data-testid="start-screen"]')` | `toBeVisible()`, `toContainText('Capability noch nicht verfügbar')`, `toHaveAttribute('data-screen', 'start')` |
| T3 | `page.goto('/')`, `page.click('[data-testid="btn-army-builder"]', { force: true })`, `page.locator('[data-testid="transient-message"]')`, `page.locator('[data-testid="start-screen"]')` | `toBeVisible()`, `toContainText('Coming Soon')`, `toHaveAttribute('data-screen', 'start')` |
| T4 | `page.goto('/')`, `page.focus('[data-testid="btn-new-game"]')`, `page.keyboard.press('Enter')`, `page.locator('[data-testid="transient-message"]')`, `page.locator('[data-testid="start-screen"]')` | `toBeVisible()`, `toContainText('Capability noch nicht verfügbar')`, `toHaveAttribute('data-screen', 'start')` |

**Erwartete Literal-Strings in der Datei:**
- `'ART DE LA GUERRE'`
- `'ONLINE V2'`
- `'Capability noch nicht verfügbar'`
- `'Coming Soon'`
- `keyboard.press('Enter')`
- `import { test, expect } from '@playwright/test';` (Header-Zeile 6)

**I10-Konformität:** Alle 4 Tests sind Interaktionstests:
- T1: `page.goto('/')` + `expect()` auf dynamisch gerenderte DOM-Elemente (Interaktion)
- T2: `page.click()` + `expect()` (click-Interaktion)
- T3: `page.click()` + `expect()` (click-Interaktion)
- T4: `page.keyboard.press()` + `expect()` (keyboard-Interaktion)

**I13-Konformität:** Alle Selektoren verwenden `data-testid`:
- `[data-testid="start-screen"]`
- `[data-testid="btn-new-game"]`
- `[data-testid="btn-army-builder"]`
- `[data-testid="btn-load"]`, `[data-testid="btn-replay"]`, `[data-testid="btn-ai-match"]`, `[data-testid="btn-options"]`
- `[data-testid="transient-message"]`

### 4.3 ERLAUBTE NEBENPRODUKTE

**Keine.** Es dürfen KEINE weiteren Dateien erstellt werden. Die einzige relevante
Datei (`tests/visual/start-screen.spec.ts`) existiert bereits. Keine Test-Helper,
keine Shared-Fixtures, keine README/Doku-Dateien, keine Config-Änderungen.

### 4.4 ERWARTETE ÄNDERUNGEN (konkret)

**KEINE.** Dies ist eine reine VERIFIKATIONS-Task. Die Datei wurde von G1-C-REWORK1
erstellt und von @game-designer reviewed. G1-D liest die Datei, verifiziert sie
gegen die Spec und führt Checks aus — schreibt aber KEINE Code-Änderung.

**FALLS ABWEICHUNGEN:**
- Abweichung dokumentieren (z.B. „T4 fehlt keyboard.press('Enter')" oder
  „data-screen-Attribut wird nicht geprüft")
- Rework-Flag im Report setzen
- Manager entscheidet über Rework oder Akzeptanz

**ERWARTETER NORMALFALL (keine Abweichung):**
- Alle 4 Tests vorhanden ✅
- Alle Selektoren/Keys/Assertions korrekt ✅
- tsc 0 Fehler ✅
- npm test 100% grün ✅
- npx playwright test 100% grün (4/4 in start-screen.spec.ts + 5/5 in capability-status.spec.ts = 9/9) ✅
- I10/I11/I13 erfüllt ✅

### 4.5 ALLOWLIST (exakte Pfade, die der Worker ändern darf)

```
tests/visual/start-screen.spec.ts   ← NUR LESEN. KEINE Änderung ohne explizites Rework-Flag.
```

**NUR diese EINE Datei ist relevant.** Keine anderen Dateien werden gelesen, geändert,
erstellt oder gelöscht. Insbesondere:

| Datei | Status | Grund |
|-------|:---:|-------|
| `tests/visual/capability-status.spec.ts` | ❌ NICHT ÄNDERN | 71 Z, 5 grüne Tests — separate Datei, nicht G1-D-Scope |
| `tests/visual/start-screen.spec.ts` | 👁️ NUR LESEN + VERIFIZIEREN | Bereits von G1-C-REWORK1 erstellt; G1-D verifiziert, ändert nicht |
| `src/main.ts` | ❌ NICHT ÄNDERN | Anwendungs-Quellcode — nicht G1-D-Scope |
| `src/__tests__/main.test.ts` | ❌ NICHT ÄNDERN | ~185/200 (92.5%) — nicht G1-D-Scope |
| `src/ui/start-screen.ts` | ❌ NICHT ÄNDERN | G1-B abgeschlossen |
| `src/state/game-state.ts` | ❌ NICHT ÄNDERN | G1-A abgeschlossen |
| `playwright.config.ts` | ❌ NICHT ÄNDERN | Config unverändert |
| `package.json`, `tsconfig.json`, `index.html` | ❌ NICHT ÄNDERN | Config unverändert |
| `vitest.config.ts` | ❌ NICHT ÄNDERN | Config unverändert |

---

## 5. VERBINDLICHE CONSTRAINTS

| # | Constraint | Prüfung |
|---|-----------|---------|
| C1 | **I10: Interaktionstests.** Alle 4 Tests enthalten Interaktion: T1: `page.goto()` + `expect()` auf dynamisches DOM; T2+T3: `page.click()` + `expect()`; T4: `page.keyboard.press()` + `expect()`. KEINE reinen `toBeVisible`-Tests ohne Aktion. | game-designer |
| C2 | **I11: 100% grün.** `npx playwright test` = 9/9 Tests grün (4 in start-screen.spec.ts + 5 in capability-status.spec.ts). Kein skip, kein todo, kein fail. | code-reviewer |
| C3 | **I13: data-testid.** Alle Selektoren verwenden `data-testid` (nicht Klassen, nicht Tag-Namen, nicht Text-Inhalt zum Selektieren). Einzige Ausnahme: `.subtitle`-Klasse (ist ein expect-Ziel, kein Selektor). | game-designer |
| C4 | **Playwright-Test-Struktur.** `test('...', async ({ page }) => { ... })` mit `page.goto('/')` am Start jedes Tests. | code-reviewer |
| C5 | **T4: Keyboard Enter = Klick-Ident.** Dispatched denselben Effekt wie T2-Klick: Toast „Capability noch nicht verfügbar", Screen bleibt `start`. | game-designer |
| C6 | **Kein `force: true` auf btn-new-game.** T2 und T4 nutzen btn-new-game OHNE `force: true` (Button ist `aria-disabled`-frei, aktiv). T3 nutzt `force: true` auf btn-army-builder (hat `aria-disabled="true"`). | code-reviewer |
| C7 | **Keine Quellcode-Änderung.** `git status` zeigt KEINE Änderung an `tests/visual/start-screen.spec.ts` (Datei ist bereits committed oder unverändert seit G1-C-REWORK1). | Workspace-Verifikation Check 7 |
| C8 | **npm test (vitest) unbeeinflusst.** `npm test` muss 100% grün sein. | code-reviewer |
| C9 | **tsc 0 Fehler.** `npm run typecheck` muss 0 Fehler zeigen. | code-reviewer |
| C10 | **G1 START-SCREEN-only Scope.** Keine Army-Selection, Mode-Selection, Roster-Daten. A07–A11 sind G2-Handoff. | Scope-Verifikation |

---

## 6. CHECKS (vor „done")

| # | Check | Befehl / Methode |
|---|-------|-----------------|
| ☐ 1 | TypeScript 0 Fehler | `npm run typecheck` |
| ☐ 2 | Vitest 100% grün | `npm test` (vitest) |
| ☐ 3 | Playwright 100% grün (9/9 Tests) | `npx playwright test` (4 in start-screen.spec.ts + 5 in capability-status.spec.ts) |
| ☐ 4 | `start-screen.spec.ts` existiert | `Test-Path tests/visual/start-screen.spec.ts` → `$true` |
| ☐ 5 | `start-screen.spec.ts` nicht leer | `(Get-Content tests/visual/start-screen.spec.ts).Length` → > 0 |
| ☐ 6 | `start-screen.spec.ts` ≤ 200 Zeilen | `@(Get-Content tests/visual/start-screen.spec.ts).Count` → ≤ 200 |
| ☐ 7 | 4 `test()`-Blöcke vorhanden | `Select-String -Path tests/visual/start-screen.spec.ts -Pattern "^test\('"` → 4 Matches |
| ☐ 8 | T1-Name exakt: „initialer Render + Titel/Untertitel" | `Select-String -Path tests/visual/start-screen.spec.ts -Pattern "initialer Render \+ Titel/Untertitel"` → ≥1 Match |
| ☐ 9 | T2 enthält `Capability noch nicht verfügbar` | `Select-String -Path tests/visual/start-screen.spec.ts -Pattern "Capability noch nicht verfügbar"` → ≥1 Match |
| ☐ 10 | T3 enthält `Coming Soon` | `Select-String -Path tests/visual/start-screen.spec.ts -Pattern "Coming Soon"` → ≥1 Match |
| ☐ 11 | T4 enthält `keyboard.press('Enter')` | `Select-String -Path tests/visual/start-screen.spec.ts -Pattern "keyboard\.press\('Enter'\)"` → ≥1 Match |
| ☐ 12 | Alle Selektoren verwenden `data-testid` | `Select-String -Path tests/visual/start-screen.spec.ts -Pattern "getByTestId\|'data-testid"` → Matches (keine `.class`-Selektoren ausser `.subtitle` im expect) |
| ☐ 13 | `force: true` NUR auf btn-army-builder | `Select-String -Path tests/visual/start-screen.spec.ts -Pattern 'force: true'` → NUR innerhalb T3 für btn-army-builder; NICHT in T2 oder T4 |
| ☐ 14 | `toHaveAttribute('data-screen', 'start')` in jedem Test | `Select-String -Path tests/visual/start-screen.spec.ts -Pattern "toHaveAttribute\('data-screen', 'start'\)"` → 4 Matches (1 pro Test) |
| ☐ 15 | `ART DE LA GUERRE` + `ONLINE V2` in T1 | `Select-String -Path tests/visual/start-screen.spec.ts -Pattern "ART DE LA GUERRE"` → ≥1; `Select-String -Path tests/visual/start-screen.spec.ts -Pattern "ONLINE V2"` → ≥1 |
| ☐ 16 | `capability-status.spec.ts` unverändert | `git diff tests/visual/capability-status.spec.ts` → LEER |
| ☐ 17 | `src/` unverändert | `git diff --name-only` → KEINE Datei unter `src/` |
| ☐ 18 | git status sauber (NUR unveränderte Dateien) | `git status --short` → LEER oder nur diese Datei als unmodified |

---

## 7. DATEI-GRÖSSEN-LIMITS

| Datei | Kategorie | IST-Zeilen | Limit | Status |
|-------|-----------|:---:|:---:|:---:|
| `tests/visual/start-screen.spec.ts` | Playwright | 61 | N/A (kein Constraint-5-Limit) | ✅ |
| `tests/visual/capability-status.spec.ts` | Playwright | 71 (UNVERÄNDERT) | N/A | ✅ |

> **Kein Per-File-Limit-Problem.** Playwright-Test-Dateien unterliegen keinem
> Constraint-5-Limit (Constraint #5 gilt für Engine/UI/State/Tests —
> Playwright ist nicht gelistet). Selbst wenn: 61 ≪ 200.

---

## 8. REVIEWER

| Reviewer | Aktiv? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ IMMER | tsc, npm test, npx playwright test, Constraints C1–C10, Datei-Größen, Imports, git-Diff-Checks (§6 Check 16–18), Playwright 100% grün |
| **@rules-reviewer** | ❌ NEIN | Keine `@rule factId`-Referenzen in Playwright-Test-Datei |
| **@game-designer** | ✅ JA | UI-Test-Code: I10 (click+expect/kb+expect), I11 (100% grün), I13 (data-testid), INTERACTION_BRIEF-Konformität (alle 4 Tests vorhanden, T4 = Keyboard Enter = Klick-Ident), accessibility.md §1.3 (Keyboard-Parität) |
| **@visual-artist** | ❌ NEIN | Keine DOM/CSS-Änderung (reine Test-Datei, nur Verifikation) |

**Review-Reihenfolge:** @code-reviewer zuerst (tsc, npm test, Playwright, git-Diff) → @game-designer (INTERACTION_BRIEF-Konformität, Keyboard-Parität).

---

## 9. ABHÄNGIGKEITEN

- **Vorgänger:** G1-A, G1-B, G1-C, G1-C-REWORK1 MÜSSEN completed sein.
  - Die Datei `tests/visual/start-screen.spec.ts` wurde von G1-C-REWORK1 erstellt.
  - Der vollständige START-SCREEN mit Event-Handlern muss im Browser funktionieren
    (Playwright-Tests benötigen `http://localhost:5175`).
- **Nachfolger:** Keine (letzter G1-Subtask).
- **Server-Hinweis:** `playwright.config.ts` hat KEIN `webServer`-Config. Der
  Dev-Server (`npm run dev` auf Port 5175) muss VOR `npx playwright test` laufen.
  Worker prüft vorher die Server-Erreichbarkeit.

---

## 10. G1 SCOPE-GRENZEN (vom User bestätigt — NICHT verletzen)

| Scope | Status |
|-------|:---:|
| A01–A05 (START-SCREEN-Interaktionen) | ✅ Von den 4 Tests abgedeckt |
| A06 (Keyboard-Parität) | ✅ Test-only — T4 (keyboard.press Enter) deckt ab |
| A07–A11 (Army-Selection, Roster, Mode-Select) | ❌ G2-Handoff — NICHT in G1-D |
| `src/` Quellcode | ❌ NICHT ANFASSEN |
| `capability-status.spec.ts` | ❌ NICHT ANFASSEN (separate Datei) |
| `start-screen.spec.ts` | 👁️ NUR VERIFIZIEREN (existiert bereits, G1-C-REWORK1-Ergebnis) |

---

## 11. SENIOR-VALIDIERUNG

```
☐ Features: 0 (Verifikation, kein neuer Code) — ≤2 ✅
☐ Output: 0 Z netto (keine Änderung) — ≤200 ✅
☐ Reviewer-Domänen: 1 (game-designer; code-reviewer universell) — ≤1 ✅
☐ SPEC_BRIEF-Referenz: SPEC_BRIEF_G1.md §G1-D ✅
☐ INTERACTION_BRIEF-Referenz: §Erforderliche Interaktions-Tests #1–#4 ✅
☐ GATE_PLAN-Referenz: GATE_PLAN_G1.md §G1-D ✅
☐ @profile: UI_PRODUCT (aus erlaubter Menge) ✅
☐ Trace-Scope: ZERO GAME_VISION-§2 (konsistent mit SPEC_TRACE-Profilmatrix UI_PRODUCT) ✅
☐ Kein FOUNDATION-Gate → FOUNDATION-Gameplay-Check N/A ✅
☐ Engine/State/UI atomar: N/A (keine Engine/State/UI-Logik — reine Test-Datei) ✅
☐ Baseline komplett: ERWARTETE DATEIEN (existiert) / EXPORTE (4 test-Blöcke) / NEBENPRODUKTE (keine) / ÄNDERUNGEN (keine) / ALLOWLIST (1 Datei, nur lesen) ✅
☐ T4 = Triggertest: Keyboard Enter auf btn-new-game ✅
☐ A06-Test-only: Keyboard-Handling als Playwright-Test (keine Golden Action) ✅
☐ A07–A11 G2-Handoff: Keine Army-Selection/Mode-Selection/Roster-Logik ✅
☐ G1 START-SCREEN-only Scope: NUR START-SCREEN Playwright-Tests ✅
☐ capability-status.spec.ts: NICHT in ALLOWLIST, UNVERÄNDERT ✅
☐ src/: NICHT in ALLOWLIST, UNVERÄNDERT ✅
☐ npm test (vitest): unbeeinflusst, bleibt 100% ✅
☐ Playwright: 4 + 5 = 9 Tests, alle grün ✅
☐ Datei existiert bereits (G1-C-REWORK1-Ergebnis): KEINE Neuerstellung ✅
☐ KEINE Code-Änderung: Reine Verifikation + Check-Run ✅
```

**KEINE SPLITTUNG — Task ist eine reine Verifikation.**
0 Features, 0 Output-Zeilen, 1 Reviewer-Domäne, keine Engine/State/UI-Datei berührt.
Die Datei existiert bereits (G1-C-REWORK1-Ergebnis, 61 Zeilen, 4 Tests).
G1-D verifiziert nur und führt Checks aus.

---

## 12. WARUM KEINE SPLITTUNG (ausführliche Begründung)

| Kriterium | Wert | Limit | Erklärung |
|-----------|------|:---:|-----------|
| Features | 0 | ≤2 | Verifikation erzeugt keinen neuen Code. Keine Feature-Implementierung. |
| Output-Zeilen | 0 | ≤200 | Keine Änderung an der Datei. Keine neue Datei. |
| Reviewer-Domänen | 1 | ≤1 (Erstmalig) | Nur @game-designer (zusätzlich zu universellem @code-reviewer). Der code-reviewer zählt nicht als Reviewer-Domäne im Sinne von Constraint #11/Domain-Limit — er ist IMMER aktiv. |
| Logik-Dateien | 0 | — | Playwright-Test-Datei ist keine Engine/State/UI-Datei. Constraint #11 (1 Logik-Datei = 1 Task Card) greift nicht. |
| Per-File-Limit | 61 Z | 200 | 61 ≪ 200. Selbst bei hypothetischer Limit-Anwendung: weit darunter. |
| 24GB-VRAM-Kontext | ~1K Token | ~32K | Die gesamte Task Card + Spec + Datei passt in <2K Token. |
| Abhängigkeiten | Keine | — | G1-D ist der letzte Subtask. Keine weiteren Subtasks hängen von G1-D ab. |

**Fazit:** Ein Split würde eine 1-Datei-Verifikations-Task in mehrere künstliche
Sub-Verifikationen aufteilen — das wäre reine Prozess-Bürokratie ohne fachlichen
Nutzen. 24GB-VRAM-Regel, Feature-Limit, Domain-Limit und Output-Limit werden alle
weit unterschritten. Die Task ist atomar und abschließend.

---

## 13. VERIFIKATIONS-ABLAUF (für @worker)

Der Worker führt AUSSCHLIESSLICH folgende Schritte aus:

1. **Datei lesen:** `tests/visual/start-screen.spec.ts` vollständig einlesen.
2. **Spec-Abgleich (strukturell):**
   - 4 `test()`-Blöcke vorhanden?
   - Test-Namen enthalten die erwarteten Substrings („initialer Render", „Neues Spiel", „Platzhalter-Button", „Keyboard Enter")?
   - Jeder Test hat `page.goto('/')`?
   - T2+T3 haben `page.click(...)` + `expect(...)`?
   - T4 hat `page.keyboard.press('Enter')` + `expect(...)`?
   - Alle Assertions prüfen `data-screen="start"` nach der Interaktion?
3. **Checks ausführen (automatisiert):**
   - `npm run typecheck`
   - `npm test`
   - `npx playwright test` (Dev-Server muss laufen)
4. **Git-Status prüfen:**
   - `git diff tests/visual/start-screen.spec.ts` → LEER (keine Änderung)
   - `git diff --name-only` → KEINE `src/`-Dateien
5. **Report an Manager:**
   - Alle Checks bestanden? → „G1-D VERIFIED. Alle 4 Tests konform, Playwright 9/9 grün."
   - Check fehlgeschlagen? → „G1-D CHECK FAILED: [Details]. Rework empfohlen."
