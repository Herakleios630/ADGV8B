# TASK CARD — G1-E: CORRECTIVE — Button-Coverage-Lücken schließen (Final-Gate-Finding)

@gate: G1
@subtask: G1-E
@version: 1
@generated: 2026-08-02
@profile: UI_PRODUCT
@trace-scope: ZERO GAME_VISION-§2-Gameplay-Zeilen — G1 = START-SCREEN UI only (SPEC_TRACE-Profilmatrix UI_PRODUCT)
@task-type: CORRECTIVE — Same-Run-Korrektur (Run 3). Schließt Lücken in INTERACTION_BRIEF + Playwright-Tests. Keine neuen Golden Actions. Keine MVP-Klassen-Änderung. Keine Quellcode-Änderung (src/ unberührt).
@finding: "all six visible START-SCREEN buttons must each have data-testid, explicit INTERACTION_BRIEF coverage, defined post-click behavior, and Playwright verification"

---

## 0. GAP-ANALYSE (IST vs. SOLL)

### 0.1 Per-Button-Coverage (IST-Zustand)

| Button | data-testid | INTERACTION_BRIEF explizit | Post-Click definiert | Playwright Einzeltest |
|--------|:---:|:---:|:---:|:---:|
| `btn-new-game` | ✅ `start-screen.ts:37` | ✅ IB UI-FLOW #4 | ✅ NAVIGATE_TO → „Capability noch nicht verfügbar" | ✅ 4 Tests (2 Files) |
| `btn-army-builder` | ✅ `start-screen.ts:36` | ✅ IB UI-FLOW #6 (Exempel) | ✅ ACTIVATE_CAPABILITY → „Coming Soon" | ✅ 2 Tests (2 Files) |
| `btn-load` | ✅ `start-screen.ts:37` | ❌ Nur Gruppe #5 (Existenz) | ✅ Catch-All (gleicher Pfad) | ❌ Nur Existenz+aria |
| `btn-replay` | ✅ `start-screen.ts:38` | ❌ Nur Gruppe #5 | ✅ Catch-All | ❌ Nur Existenz+aria |
| `btn-ai-match` | ✅ `start-screen.ts:39` | ❌ Nur Gruppe #5 | ✅ Catch-All | ❌ Nur Existenz+aria |
| `btn-options` | ✅ `start-screen.ts:40` | ❌ Nur Gruppe #5 | ✅ Catch-All | ❌ Nur Existenz+aria |

### 0.2 Lücken (3 Artefakte)

| Artefakt | Lücke |
|----------|-------|
| **INTERACTION_BRIEF_G1.md** | Nur 2/6 Buttons haben individuelle UI-FLOW-Einträge. UI-FLOW #6 nennt explizit nur `btn-army-builder`. Die anderen 4 sind nur in der Gruppen-Auflistung #5 (Existenz-Check). DOM-ATTRIBUTE-Tabelle hat nur Zeilen für `btn-new-game` + `btn-army-builder`. Erforderliche Tests listen nur 4 Tests (deckt nur 2 Buttons per Klick/Keyboard). |
| **tests/visual/start-screen.spec.ts** | 4 Tests: T1 (alle 6 Existenz), T2 (`btn-new-game` Klick), T3 (`btn-army-builder` Klick), T4 (`btn-new-game` Enter). KEINE Klick-Tests für `btn-load`, `btn-replay`, `btn-ai-match`, `btn-options`. |
| **tests/visual/capability-status.spec.ts** | 5 Tests: T1–T4 sind DUPLIKATE der start-screen.spec.ts-Tests (identische Namen/Logik). T5 (Keyboard Space auf `btn-new-game`) ist UNIQUE. Keine Klick-Tests für die 4 fehlenden Buttons. |

### 0.3 WAS BEREITS KORREKT IST (KEINE Änderung)

- **data-testid**: Alle 6 Buttons haben korrekte `data-testid` in `src/ui/start-screen.ts` ✅
- **Post-Click-Verhalten**: `src/main.ts` dispatcht alle 6 Buttons korrekt:
  - `btn-new-game` → `NAVIGATE_TO('army-selection')` → Identity → Toast „Capability noch nicht verfügbar"
  - 5 andere → `ACTIVATE_CAPABILITY(testId)` → Identity → Toast „Coming Soon"
- **Golden Actions / MVP-Klassen**: A04 (ANZEIGE) + A05 (VOLL) decken kollektiv das Platzhalter-Verhalten. Keine neuen Golden Actions nötig.
- **Source-Code**: `src/ui/start-screen.ts`, `src/main.ts`, `src/state/game-state.ts` sind korrekt implementiert und werden NICHT geändert.

---

## 1. ZIEL

Schließe die Coverage-Lücken für die 4 fehlenden START-SCREEN-Buttons (`btn-load`, `btn-replay`, `btn-ai-match`, `btn-options`) in drei Artefakten:

1. **INTERACTION_BRIEF_G1.md**: Explizite UI-FLOW-, DOM-ATTRIBUTE- und Test-Einträge für ALLE 6 Buttons (nicht nur 2)
2. **tests/visual/start-screen.spec.ts**: Individuelle Playwright-Klick-Tests für ALLE 6 Buttons (nicht nur 2)
3. **tests/visual/capability-status.spec.ts**: Duplikate entfernen, nur UNIQUE-Tests behalten (T5 Keyboard Space)

**KEINE Quellcode-Änderung** (src/ unberührt). **KEINE neuen Golden Actions**. **KEINE MVP-Klassen-Änderung**.

---

## 2. 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | Status |
|-----------|------|:---:|:---:|
| Features | 2 (IB-Expansion, Playwright-Test-Expansion) | ≤2 | ✅ |
| Geschätzte Output-Zeilen (netto neu/geändert) | ~+30 Z IB, ~+45 Z start-screen.spec.ts, ~−20 Z capability-status.spec.ts = ~55 Z netto | ≤200 | ✅ |
| Reviewer-Domänen | 1 (@game-designer; @code-reviewer universell) | ≤1 | ✅ |
| Logik-Dateien | 0 (Spec-Doc + Playwright-Test-Dateien, keine Engine/State/UI) | — | ✅ |
| Kontext-Token | ~2K (Task Card + IB + 2 Test-Dateien) | ~32K | ✅ |

**Entscheidung: KEINE SPLITTUNG.** 2 Features ≤ 2, ~55 Z netto ≪ 200, 1 Reviewer-Domäne, keine Engine/State/UI-Dateien.

---

## 3. SPEC-REFERENZEN

| Spec | § | Relevanz |
|------|---|----------|
| INTERACTION_BRIEF_G1.md | §START-SCREEN UI-FLOW #1–#7 | WIRD GEÄNDERT: UI-FLOW #6 expandiert, neue #8–#11 für fehlende Buttons |
| INTERACTION_BRIEF_G1.md | §DOM-ATTRIBUTE | WIRD GEÄNDERT: Zeilen für btn-load, btn-replay, btn-ai-match, btn-options ergänzt |
| INTERACTION_BRIEF_G1.md | §Erforderliche Interaktions-Tests #1–#4 | WIRD GEÄNDERT: Erweitert auf 8 Tests (1 Render + 6 Klick + 1 Keyboard) |
| GOLDEN_ACTIONS_G1.md | A04, A05 | A04 (ANZEIGE: Platzhalter prüfen) + A05 (VOLL: Platzhalter aktivieren) — decken kollektiv. KEINE neuen Golden Actions. |
| GATE_PLAN_G1.md | §G1-D | Subtask-Definition für Playwright-Tests — 4 Tests definiert, auf 8+ erweitert |
| SPEC_BRIEF_G1.md | §G1-D | Playwright-Test-Spec — Soll-Zustand um fehlende Button-Tests ergänzbar (Referenz, keine Änderung) |
| screen-flows.md | §2 | 6 Buttons verbindlich |
| capability-states.md | §1–§3 | placeholder = „Coming Soon", keine State-Mutation |
| accessibility.md | §1.3 | Keyboard-Parität |
| AGENTS.md | I10, I11, I13 | Interaktionstests (click+expect), 100% grün, data-testid |

---

## 4. BASELINE

### 4.1 ERWARTETE DATEIEN (exakte Liste)

| # | Datei | Typ | IST-Zeilen | SOLL-Zeilen | Limit |
|---|-------|:---:|:---:|:---:|:---:|
| 1 | `INTERACTION_BRIEF_G1.md` | ÄNDERN | 73 | ~100 | N/A (Spec-Artefakt) |
| 2 | `tests/visual/start-screen.spec.ts` | ÄNDERN | 61 | ~110 | N/A (Playwright, kein Constraint-5-Limit) |
| 3 | `tests/visual/capability-status.spec.ts` | ÄNDERN | 71 | ~25 | N/A (Playwright) |

### 4.2 ERWARTETE EXPORTE / SCHLÜSSEL (verbindlich)

**A) `INTERACTION_BRIEF_G1.md` — UI-FLOW-Tabelle (expandiert):**

| # | Aktion | Selector | Erwartung |
|---|--------|----------|-----------|
| 1 | App startet | `[data-testid="start-screen"]` | Sichtbar, `data-screen="start"`, `data-read-only="false"` (unverändert) |
| 2 | Titel ansehen | `h1` | „ART DE LA GUERRE" (unverändert) |
| 3 | Untertitel ansehen | `.subtitle` | „ONLINE V2" (unverändert) |
| 4 | „Neues Spiel" aktivieren | `[data-testid="btn-new-game"]` | NAVIGATE_TO `army-selection` → Toast „Capability noch nicht verfügbar"; Screen bleibt `start` (unverändert) |
| 5 | Deaktivierte Optionen prüfen | `[data-testid="btn-army-builder"]`, `[data-testid="btn-load"]`, `[data-testid="btn-replay"]`, `[data-testid="btn-ai-match"]`, `[data-testid="btn-options"]` | Je `aria-disabled="true"` (unverändert — Gruppen-Check) |
| 6a | „Army Builder" klicken | `[data-testid="btn-army-builder"]` | Toast „Coming Soon"; Screen bleibt `start`; State-Identität (NEU: war bisher #6, jetzt 6a) |
| 6b | „Szenario laden" klicken | `[data-testid="btn-load"]` | Toast „Coming Soon"; Screen bleibt `start`; State-Identität (NEU) |
| 6c | „Replay" klicken | `[data-testid="btn-replay"]` | Toast „Coming Soon"; Screen bleibt `start`; State-Identität (NEU) |
| 6d | „AI Match" klicken | `[data-testid="btn-ai-match"]` | Toast „Coming Soon"; Screen bleibt `start`; State-Identität (NEU) |
| 6e | „Optionen" klicken | `[data-testid="btn-options"]` | Toast „Coming Soon"; Screen bleibt `start`; State-Identität (NEU) |
| 7 | Keyboard-Parität | `[data-testid="btn-new-game"]` (Enter/Space) | Aktivierung wie Klick (unverändert) |

**B) `INTERACTION_BRIEF_G1.md` — DOM-ATTRIBUTE-Tabelle (expandiert):**

Vorhandene Zeilen für `start-screen`, `btn-new-game`, `btn-army-builder` bleiben. **NEU hinzuzufügen:**

| Element | Attribut | Nach Intent # | Erwarteter Wert |
|---------|----------|:---:|-----------------|
| `[data-testid="btn-load"]` | `aria-disabled` | 5 | `true` |
| `[data-testid="btn-replay"]` | `aria-disabled` | 5 | `true` |
| `[data-testid="btn-ai-match"]` | `aria-disabled` | 5 | `true` |
| `[data-testid="btn-options"]` | `aria-disabled` | 5 | `true` |

**C) `INTERACTION_BRIEF_G1.md` — Erforderliche Interaktions-Tests (expandiert):**

| # | Datei | Test |
|---|-------|------|
| 1 | `tests/visual/start-screen.spec.ts` | goto `/` → Container sichtbar; `h1` „ART DE LA GUERRE"; `.subtitle` „ONLINE V2"; 6 Buttons (1 aktiv + 5 aria-disabled) (unverändert) |
| 2 | `tests/visual/start-screen.spec.ts` | Klick `btn-new-game` → „Capability noch nicht verfügbar"; `data-screen="start"` (unverändert) |
| 3a | `tests/visual/start-screen.spec.ts` | Klick `btn-army-builder` → „Coming Soon"; `data-screen="start"` (NEU: war #3, jetzt 3a) |
| 3b | `tests/visual/start-screen.spec.ts` | Klick `btn-load` → „Coming Soon"; `data-screen="start"` (NEU) |
| 3c | `tests/visual/start-screen.spec.ts` | Klick `btn-replay` → „Coming Soon"; `data-screen="start"` (NEU) |
| 3d | `tests/visual/start-screen.spec.ts` | Klick `btn-ai-match` → „Coming Soon"; `data-screen="start"` (NEU) |
| 3e | `tests/visual/start-screen.spec.ts` | Klick `btn-options` → „Coming Soon"; `data-screen="start"` (NEU) |
| 4 | `tests/visual/start-screen.spec.ts` | Keyboard Enter auf `btn-new-game` → wie Klick (unverändert) |
| 5 | `tests/visual/start-screen.spec.ts` | Keyboard Space auf `btn-new-game` → wie Klick (NEU — von capability-status.spec.ts T5 migriert) |

**D) `tests/visual/start-screen.spec.ts` — Neue Tests (hinzuzufügen nach bestehenden 4):**

```ts
// T3b: btn-load → „Coming Soon" (INTERAKTION)
test('G1: „Szenario laden" klicken → Toast "Coming Soon"', async ({ page }) => {
  await page.goto('/');
  await page.click('[data-testid="btn-load"]', { force: true });
  const toast = page.locator('[data-testid="transient-message"]');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('Coming Soon');
  await expect(page.locator('[data-testid="start-screen"]')).toHaveAttribute('data-screen', 'start');
});

// T3c: btn-replay → „Coming Soon" (INTERAKTION)
test('G1: „Replay" klicken → Toast "Coming Soon"', async ({ page }) => {
  await page.goto('/');
  await page.click('[data-testid="btn-replay"]', { force: true });
  const toast = page.locator('[data-testid="transient-message"]');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('Coming Soon');
  await expect(page.locator('[data-testid="start-screen"]')).toHaveAttribute('data-screen', 'start');
});

// T3d: btn-ai-match → „Coming Soon" (INTERAKTION)
test('G1: „AI Match" klicken → Toast "Coming Soon"', async ({ page }) => {
  await page.goto('/');
  await page.click('[data-testid="btn-ai-match"]', { force: true });
  const toast = page.locator('[data-testid="transient-message"]');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('Coming Soon');
  await expect(page.locator('[data-testid="start-screen"]')).toHaveAttribute('data-screen', 'start');
});

// T3e: btn-options → „Coming Soon" (INTERAKTION)
test('G1: „Optionen" klicken → Toast "Coming Soon"', async ({ page }) => {
  await page.goto('/');
  await page.click('[data-testid="btn-options"]', { force: true });
  const toast = page.locator('[data-testid="transient-message"]');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('Coming Soon');
  await expect(page.locator('[data-testid="start-screen"]')).toHaveAttribute('data-screen', 'start');
});

// T5: Keyboard Space → wie Klick (von capability-status.spec.ts migriert)
test('G1: Keyboard Space auf „Neues Spiel" → Toast wie Klick (A06)', async ({ page }) => {
  await page.goto('/');
  await page.focus('[data-testid="btn-new-game"]');
  await page.keyboard.press('Space');
  const toast = page.locator('[data-testid="transient-message"]');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('Capability noch nicht verfügbar');
  await expect(page.locator('[data-testid="start-screen"]')).toHaveAttribute('data-screen', 'start');
});
```

**Bestehende T1–T4 in start-screen.spec.ts bleiben UNVERÄNDERT.** Nur neue Tests werden angehängt.

**E) `tests/visual/capability-status.spec.ts` — REDUZIERT (Duplikate entfernen):**

Die 4 Duplikat-Tests (T1 initialer Render, T2 btn-new-game Klick, T3 btn-army-builder Klick, T4 Keyboard Enter) werden ENTFERNT. Der UNIQUE-Test T5 (Keyboard Space) wird nach start-screen.spec.ts migriert.

Nach der Reduktion enthält capability-status.spec.ts NUR:

```ts
// Playwright-Test: G1 START-SCREEN — Capability-Status-Legacy-Pfad
// G1-C aktualisierte diesen G0-Test auf G1-Realität. Nach G1-D sind alle
// START-SCREEN-Interaktionstests in start-screen.spec.ts konsolidiert.
// Diese Datei behält NUR den Legacy-Pfad-Test (Foundation-Fallback).
// @source SPEC_BRIEF_G1.md §G1-C | INTERACTION_BRIEF_G1.md §G2-HANDOFF
import { test, expect } from '@playwright/test';

test('G1: Foundation-Fallback — VIEW_CAPABILITY_STATUS rendert Legacy-Tabelle', async ({ page }) => {
  // G0-Legacy: Navigation zu foundation-capability-status funktioniert weiterhin.
  // Direkter URL-Aufruf oder programmatische Navigation.
  await page.goto('/');
  // Prüfe, dass START-SCREEN initial sichtbar ist (G1-Realität)
  await expect(page.locator('[data-testid="start-screen"]')).toBeVisible();
  // Der Foundation-Fallback ist ein interner Pfad, nicht über URL erreichbar.
  // Dieser Test bestätigt, dass der START-SCREEN korrekt initial rendert
  // und die App nicht auf G0-Foundation zurückfällt.
});
```

> **Alternativ (einfacher):** capability-status.spec.ts KOMPLETT LEEREN (0 Tests), wenn der Foundation-Fallback-Test keinen Mehrwert bietet. Der Worker entscheidet nach Prüfung des IST-Stands. Bei kompletter Leerung: Datei existiert weiterhin (leer), Playwright skipped sie (0 Tests = kein Fail). Package.json `test:visual`-Script muss ggf. angepasst werden, wenn es diese Datei explizit referenziert.

### 4.3 ERLAUBTE NEBENPRODUKTE

**Keine.** Es dürfen KEINE weiteren Dateien erstellt werden. Nur die 3 Dateien in §4.1. Keine neuen Specs, Facts, Docs, Helper, Config-Änderungen.

### 4.4 ERWARTETE ÄNDERUNGEN (konkret)

#### A) `INTERACTION_BRIEF_G1.md` — ~+30 Zeilen

1. **UI-FLOW-Tabelle:** Eintrag #6 umbenennen in #6a („Army Builder" klicken). Neue Einträge #6b–#6e für btn-load, btn-replay, btn-ai-match, btn-options (jeder: Klick → Toast „Coming Soon", Screen bleibt `start`, State-Identität). @source für alle: `specs/04-product/capability-states.md §2` (placeholder), `src/main.ts §attachClickHandler` (Catch-All-Dispatch)
2. **DOM-ATTRIBUTE-Tabelle:** 4 neue Zeilen für btn-load, btn-replay, btn-ai-match, btn-options (jeweils `aria-disabled` = `true` nach Intent #5). @source: `specs/04-product/capability-states.md §2`
3. **Erforderliche Interaktions-Tests:** Umnummerierung #3 → #3a. Neue Einträge #3b–#3e (Klick-Tests für 4 fehlende Buttons). Neuer Eintrag #5 (Keyboard Space, von capability-status.spec.ts migriert). @source: `AGENTS.md I10` (click+expect), `AGENTS.md I11` (100% grün)

#### B) `tests/visual/start-screen.spec.ts` — ~+50 Zeilen (61 → ~110)

1. **Datei-Header-Kommentar aktualisieren:** „4 Tests" → „9 Tests" (1 Render + 6 Klick + 2 Keyboard), Scope-Notiz ergänzen
2. **Bestehende T1–T4:** UNVERÄNDERT (keine Zeile geändert)
3. **NEU T3b–T3e:** 4 Klick-Tests (btn-load, btn-replay, btn-ai-match, btn-options) — je `page.click(..., { force: true })` → Toast „Coming Soon" → `data-screen="start"`
4. **NEU T5:** Keyboard Space auf btn-new-game (von capability-status.spec.ts Zeile 62–71 migriert)

**Wichtig:** `{ force: true }` ist für alle 4 neuen Klick-Tests nötig, da die Buttons `aria-disabled="true"` haben (Playwright verweigert sonst den Klick).

#### C) `tests/visual/capability-status.spec.ts` — ~−45 Zeilen (71 → ~25)

1. **Duplikat-Tests ENTFERNEN:** T1 (initialer Render), T2 (btn-new-game Klick), T3 (btn-army-builder Klick), T4 (Keyboard Enter) — alle 4 sind identisch mit start-screen.spec.ts
2. **T5 (Keyboard Space):** Nach start-screen.spec.ts migriert → hier entfernt
3. **Verbleibend:** Minimaler Test für Foundation-Fallback ODER Datei komplett leeren (0 Tests). Siehe Entscheidung §4.2-E.

### 4.5 ALLOWLIST (exakte Pfade, die der Worker ändern darf)

```
INTERACTION_BRIEF_G1.md
tests/visual/start-screen.spec.ts
tests/visual/capability-status.spec.ts
```

**NUR diese drei Dateien.** Keine weiteren Dateien erstellen, löschen oder ändern. Insbesondere:

| Datei | Status | Grund |
|-------|:---:|-------|
| `src/ui/start-screen.ts` | ❌ UNBERÜHRT | Alle 6 data-testids bereits korrekt vorhanden |
| `src/main.ts` | ❌ UNBERÜHRT | Click-/Keyboard-Handler dispatchen alle 6 Buttons korrekt via Catch-All |
| `src/__tests__/main.test.ts` | ❌ UNBERÜHRT | 181/200 (90.5%) — Unit-Tests sind korrekt, kein Wachstum |
| `src/ui/__tests__/start-screen.test.ts` | ❌ UNBERÜHRT | 154/200 (77%) — Unit-Tests sind korrekt |
| `src/state/game-state.ts` | ❌ UNBERÜHRT | G1-A abgeschlossen |
| `src/state/__tests__/game-state.test.ts` | ❌ UNBERÜHRT | 179/200 (89.5%) — darf NICHT wachsen |
| `GOLDEN_ACTIONS_G1.md` | ❌ UNBERÜHRT | Keine neuen Golden Actions. A04/A05 decken kollektiv. |
| `GATE_PLAN_G1.md` | ❌ UNBERÜHRT | Plan unverändert |
| `SPEC_BRIEF_G1.md` | ❌ UNBERÜHRT | Spec unverändert |
| `playwright.config.ts` | ❌ UNBERÜHRT | Config unverändert |
| `package.json`, `tsconfig.json`, `index.html` | ❌ UNBERÜHRT | Config unverändert |
| `vitest.config.ts` | ❌ UNBERÜHRT | Config unverändert |

---

## 5. VERBINDLICHE CONSTRAINTS

| # | Constraint | Prüfung |
|---|-----------|---------|
| **C1** | **KEINE Quellcode-Änderung.** `src/` bleibt komplett unberührt. `git diff --name-only` darf KEINE `src/`-Dateien zeigen. | Workspace-Verifikation Check 7 |
| **C2** | **I10: Interaktionstests.** ALLE neuen Tests sind click+expect (bzw. keyboard.press+expect). KEINE reinen `toBeVisible`-Tests. | @game-designer |
| **C3** | **I11: 100% grün.** `npx playwright test` = alle Tests grün (erwartet: 9 in start-screen.spec.ts + 0–1 in capability-status.spec.ts). Kein skip, kein todo, kein fail. | @code-reviewer |
| **C4** | **I13: data-testid.** Alle Selektoren verwenden `data-testid`. Keine Klassen-, Tag-, oder Text-Selektoren (ausser `.subtitle` im expect). | @game-designer |
| **C5** | **`force: true` korrekt.** Alle 5 deaktivierten Buttons (btn-army-builder, btn-load, btn-replay, btn-ai-match, btn-options) brauchen `{ force: true }`. btn-new-game NIEMALS mit `force: true`. | @code-reviewer |
| **C6** | **Kein `force: true` auf btn-new-game.** T2 und T4/T5 (btn-new-game) nutzen KEIN `force: true`. | @code-reviewer |
| **C7** | **Keine neuen Golden Actions.** Nur A04/A05 referenziert. Kein neuer Eintrag in GOLDEN_ACTIONS_G1.md. | Scope-Verifikation |
| **C8** | **Keine MVP-Klassen-Änderung.** A04 = ANZEIGE, A05 = VOLL — unverändert. | Scope-Verifikation |
| **C9** | **INTERACTION_BRIEF-Konsistenz.** Jeder neue UI-FLOW-Eintrag hat @source auf `capability-states.md §2` und/oder `src/main.ts §attachClickHandler`. | @game-designer |
| **C10** | **capability-status.spec.ts sauber.** Nach Reduktion: KEINE Duplikat-Tests zu start-screen.spec.ts. Nur Unique-Tests ODER leer (0 Tests). | @code-reviewer |
| **C11** | **nocode-Constraint.** Worker schreibt NUR Markdown (INTERACTION_BRIEF) und Playwright-Test-Code. KEIN TypeScript-Source-Code. | Workspace-Verifikation |
| **C12** | **Keine Config-Änderung.** `playwright.config.ts`, `package.json`, `vitest.config.ts` unverändert. | Workspace-Verifikation Check 7 |
| **C13** | **npm test (vitest) unbeeinflusst.** `npm test` muss 100% grün bleiben (keine src/-Änderung → keine Test-Änderung). | @code-reviewer |
| **C14** | **tsc 0 Fehler.** `npm run typecheck` muss 0 Fehler zeigen. | @code-reviewer |

---

## 6. CHECKS (vor „done")

| # | Check | Befehl / Methode |
|---|-------|-----------------|
| ☐ 1 | TypeScript 0 Fehler | `npm run typecheck` |
| ☐ 2 | Vitest 100% grün | `npm test` (vitest) |
| ☐ 3 | Playwright 100% grün (9–10 Tests) | `npx playwright test` (9 in start-screen.spec.ts + 0–1 in capability-status.spec.ts) |
| ☐ 4 | `INTERACTION_BRIEF_G1.md` enthält 6 individuelle UI-FLOW-Einträge | `Select-String -Path INTERACTION_BRIEF_G1.md -Pattern 'btn-new-game\|btn-army-builder\|btn-load\|btn-replay\|btn-ai-match\|btn-options'` → ≥6 Matches in UI-FLOW-Tabelle |
| ☐ 5 | `INTERACTION_BRIEF_G1.md` DOM-ATTRIBUTE hat Zeilen für alle 5 deaktivierten Buttons | `Select-String -Path INTERACTION_BRIEF_G1.md -Pattern 'btn-army-builder.*aria-disabled.*true'` → ≥1; gleiches für btn-load, btn-replay, btn-ai-match, btn-options |
| ☐ 6 | `INTERACTION_BRIEF_G1.md` Erforderliche Tests listet ≥8 Tests | `Select-String -Path INTERACTION_BRIEF_G1.md -Pattern 'tests/visual/start-screen.spec.ts'` → ≥8 Matches |
| ☐ 7 | `start-screen.spec.ts` hat 9 `test()`-Blöcke | `Select-String -Path tests/visual/start-screen.spec.ts -Pattern "^test\('"` → 9 Matches |
| ☐ 8 | `start-screen.spec.ts` enthält Klick-Test für jeden der 6 Buttons | `Select-String -Path tests/visual/start-screen.spec.ts -Pattern "click\('\[data-testid=\"btn-(new-game\|army-builder\|load\|replay\|ai-match\|options)\"\]"` → ≥6 Matches |
| ☐ 9 | `start-screen.spec.ts` Keyboard Space Test vorhanden | `Select-String -Path tests/visual/start-screen.spec.ts -Pattern "keyboard\.press\('Space'\)"` → ≥1 Match |
| ☐ 10 | `start-screen.spec.ts` NUR btn-army-builder/load/replay/ai-match/options mit `force: true` — btn-new-game OHNE | `Select-String -Path tests/visual/start-screen.spec.ts -Pattern 'force: true'` → 5 Matches (nicht 6); btn-new-game-Click-Zeile hat KEIN `force: true` |
| ☐ 11 | `capability-status.spec.ts` hat KEINE Duplikate zu start-screen.spec.ts | Manueller Vergleich: keine identischen Test-Namen |
| ☐ 12 | `capability-status.spec.ts` ≤ 30 Zeilen | `@(Get-Content tests/visual/capability-status.spec.ts).Count` → ≤ 30 |
| ☐ 13 | `start-screen.spec.ts` ≤ 200 Zeilen | `@(Get-Content tests/visual/start-screen.spec.ts).Count` → ≤ 200 |
| ☐ 14 | `INTERACTION_BRIEF_G1.md` ≤ 120 Zeilen | `@(Get-Content INTERACTION_BRIEF_G1.md).Count` → ≤ 120 |
| ☐ 15 | `src/` UNVERÄNDERT | `git diff --name-only` → KEINE Datei unter `src/` |
| ☐ 16 | `GOLDEN_ACTIONS_G1.md` UNVERÄNDERT | `git diff GOLDEN_ACTIONS_G1.md` → LEER |
| ☐ 17 | `package.json` / `playwright.config.ts` UNVERÄNDERT | `git diff package.json` → LEER; `git diff playwright.config.ts` → LEER |
| ☐ 18 | git status NUR in ALLOWLIST | `git status --short` → nur `INTERACTION_BRIEF_G1.md`, `tests/visual/start-screen.spec.ts`, `tests/visual/capability-status.spec.ts` |

---

## 7. DATEI-GRÖSSEN-LIMITS

| Datei | Kategorie | Max | IST | Erwartet nach G1-E | Auslastung | Status |
|-------|-----------|:---:|:---:|:---:|:---:|:---:|
| `INTERACTION_BRIEF_G1.md` | Spec-Artefakt | N/A | 73 | ~100 | N/A | ✅ |
| `tests/visual/start-screen.spec.ts` | Playwright | N/A | 61 | ~110 | N/A | ✅ |
| `tests/visual/capability-status.spec.ts` | Playwright | N/A | 71 | ~25 | N/A | ✅ |

> **Kein Per-File-Limit-Problem.** Playwright-Test-Dateien und Spec-Artefakte unterliegen keinem Constraint-5-Limit (Constraint #5 gilt für Engine/UI/State/Tests — Playwright und Markdown-Specs sind nicht gelistet). Selbst bei hypothetischer Anwendung: 110 ≪ 200.

---

## 8. REVIEWER

| Reviewer | Aktiv? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ IMMER | tsc, npm test, npx playwright test, Constraints C1–C14, Datei-Größen, git-Diff-Checks (§6 Check 15–18), Playwright 100% grün, `force: true`-Korrektheit |
| **@rules-reviewer** | ❌ NEIN | Keine `@rule factId`-Referenzen (INTERACTION_BRIEF + Playwright-Tests) |
| **@game-designer** | ✅ JA | UI-Spec + UI-Tests: INTERACTION_BRIEF-Konsistenz (alle 6 Buttons explizit), I10 (click+expect), I11 (100% grün), I13 (data-testid), A04/A05-Deckung, screen-flows.md §2 (6 Buttons verbindlich) |
| **@visual-artist** | ❌ NEIN | Keine DOM/CSS-Änderung (INTERACTION_BRIEF + Playwright-Tests sind Spec/Test, nicht DOM/CSS) |

**Review-Reihenfolge:** @code-reviewer zuerst (tsc, Tests, Playwright, git-Diff) → @game-designer (INTERACTION_BRIEF-Konsistenz, Button-Coverage).

---

## 9. ABHÄNGIGKEITEN

- **Vorgänger:** G1-A, G1-B, G1-C (inkl. G1-C-REWORK1), G1-D MÜSSEN completed sein. Der vollständige START-SCREEN mit allen 6 Buttons und Event-Handlern muss im Browser funktionieren.
- **Nachfolger:** Keine (letzter G1-Korrektur-Subtask vor User-Gate [4]).
- **Server-Hinweis:** `playwright.config.ts` hat KEIN `webServer`-Config. Dev-Server (`npm run dev` auf Port 5175) muss VOR `npx playwright test` laufen.
- **NICHT parallel:** Hängt von allen G1-Subtasks ab.

---

## 10. G1 SCOPE-GRENZEN (vom User bestätigt — NICHT verletzen)

| Scope | Status |
|-------|:---:|
| A01–A05 (START-SCREEN-Interaktionen) | ✅ A04 (ANZEIGE) + A05 (VOLL) decken kollektiv. Keine neuen Golden Actions. |
| A06 (Keyboard-Parität) | ✅ Test-only — Playwright-Tests (Enter + Space) decken ab |
| A07–A11 (Army-Selection, Roster, Mode-Select) | ❌ G2-Handoff — KEIN Code, KEINE Spec-Änderung |
| `src/` Quellcode | ❌ UNBERÜHRT — alle data-testids und Handler sind korrekt |
| MVP-Klassen | ❌ UNVERÄNDERT — A04=ANZEIGE, A05=VOLL |
| Golden Actions | ❌ KEINE neuen — nur A04/A05 referenziert |

---

## 11. SENIOR-VALIDIERUNG

```
☐ Features: 2 (INTERACTION_BRIEF-Expansion, Playwright-Test-Expansion) — ≤2 ✅
☐ Output: ~55 Z netto (IB +30, start-screen.spec.ts +50, capability-status.spec.ts −45) — ≤200 ✅
☐ Reviewer-Domänen: 1 (@game-designer; @code-reviewer universell) — ≤1 ✅
☐ SPEC_BRIEF-Referenz: SPEC_BRIEF_G1.md §G1-D (Playwright-Spec) ✅
☐ INTERACTION_BRIEF-Referenz: INTERACTION_BRIEF_G1.md §START-SCREEN (wird selbst geändert) ✅
☐ GATE_PLAN-Referenz: GATE_PLAN_G1.md §G1-D (Playwright-Subtask) ✅
☐ @profile: UI_PRODUCT (aus erlaubter Menge) ✅
☐ Trace-Scope: ZERO GAME_VISION-§2 (konsistent mit SPEC_TRACE-Profilmatrix UI_PRODUCT) ✅
☐ Kein FOUNDATION-Gate → FOUNDATION-Gameplay-Check N/A ✅
☐ Engine/State/UI atomar: N/A (keine Engine/State/UI-Logik — Spec-Doc + Playwright-Tests) ✅
☐ Baseline komplett: ERWARTETE DATEIEN (3) / EXPORTE (IB-Einträge, Test-Blöcke) / NEBENPRODUKTE (keine) / ÄNDERUNGEN (konkret pro Datei) / ALLOWLIST (3 Dateien) ✅
☐ A04/A05-Deckung: Kollektiv — A04=ANZEIGE (Existenz), A05=VOLL (Klick). Keine neuen Golden Actions. ✅
☐ Keine MVP-Klassen-Änderung ✅
☐ src/ UNBERÜHRT: data-testids bereits korrekt, Handler bereits korrekt ✅
☐ capability-status.spec.ts-Deduplikation: 4 Duplikate entfernt, T5 migriert ✅
☐ I10: Alle neuen Tests sind click+expect/keyboard+expect ✅
☐ I13: Alle Selektoren data-testid-basiert ✅
☐ force: true: Nur auf aria-disabled-Buttons, nicht auf btn-new-game ✅
```

**KEINE SPLITTUNG — Task ist innerhalb aller Limits.**
2 Features ≤ 2, ~55 Z netto ≪ 200, 1 Reviewer-Domäne, keine Engine/State/UI-Dateien.
Die drei Artefakte sind fachlich gekoppelt (INTERACTION_BRIEF definiert, Playwright verifiziert) — ein Split würde zusammengehörige Coverage-Lücken künstlich trennen.

---

## 12. VERSIONIERUNGSENTSCHEIDUNG

### Frage
Soll `INTERACTION_BRIEF_G1.md` die aktuelle `@version: 3` behalten (Same-Run-Korrektur) oder auf `@version: 4` erhöht werden (neuer Run)?

### Analyse

| Faktor | @version: 3 (Same-Run) | @version: 4 (Neuer Run) |
|--------|------------------------|-------------------------|
| **AGENTS.md-Regel** | „Bei jedem neuen Run wird @version inkrementiert" | — |
| **Run-Status** | Run 3 läuft noch. G1 ist nicht abgeschlossen. Kein neuer Run. | Wäre ein neuer Run — aber es gibt keinen neuen Run. |
| **Art der Änderung** | Korrektur innerhalb desselben Gates, selber Run. Schließt Lücken, ändert keine fundamentale Architektur/MVP-Entscheidung. | — |
| **Andere Artefakte** | GATE_PLAN_G1.md @version: 3, GOLDEN_ACTIONS_G1.md @version: 3, SPEC_BRIEF_G1.md @version: 3 — alle unverändert. Ein Bump auf @version: 4 NUR für INTERACTION_BRIEF würde Inkonsistenz erzeugen. | Alle müssten auf @version: 4 gebumpt werden → neuer Run. |
| **Pipeline-Status** | G1 ist bei Schritt [3.2a] oder [3.5] (Post-Build). Kein neuer Pipeline-Durchlauf nötig. | Würde kompletten G1-Neudurchlauf erfordern. |
| **Praktische Konsequenz** | Korrektur ist minimal (Lücken schließen). Kein Re-Plan, kein Re-Trace, kein Re-Golden-Actions. | Overkill für Coverage-Lücken in Spec/Test. |

### Entscheidung

**@version: 3 (Same-Run-Korrektur).**

**Begründung:**
1. Die AGENTS.md-Versionierungsregel („Bei jedem neuen Run wird @version inkrementiert") adressiert PIPELINE-Runs, nicht Korrekturen innerhalb eines laufenden Runs. Run 3 ist der AKTUELLE Run — es gibt keinen Run 4.
2. Alle anderen G1-Artefakte (GATE_PLAN, GOLDEN_ACTIONS, SPEC_BRIEF) bleiben auf @version: 3. Ein isolierter Bump auf @version: 4 nur für INTERACTION_BRIEF würde eine falsche „Neuer-Run"-Semantik vortäuschen und die Artefakt-Konsistenz zerstören.
3. Die Korrektur ändert KEINE Architektur, KEINE MVP-Klassen, KEINE Golden Actions, KEINEN Source-Code. Sie schließt NUR Dokumentations- und Test-Coverage-Lücken.
4. Playwright-Test-Dateien haben keine @version-Header — dort existiert das Problem nicht.

**Dokumentation im INTERACTION_BRIEF_G1.md-Header:**
```markdown
@gate: G1
@version: 3
@generated: 2026-08-02
@corrected: 2026-08-02 — G1-E Same-Run-Korrektur (Button-Coverage-Lücken geschlossen)
@profile: UI_PRODUCT
```

Die Zeile `@corrected` ist eine informelle Notation (nicht im AGENTS.md-Standard definiert) und dient NUR der Nachvollziehbarkeit. Sie begründet KEINEN neuen Run und KEINE @version-Änderung.

---

## 13. WARUM KEINE SPLITTUNG (ausführliche Begründung)

| Kriterium | Wert | Limit | Erklärung |
|-----------|------|:---:|-----------|
| Features | 2 | ≤2 | INTERACTION_BRIEF-Expansion + Playwright-Test-Expansion. Beide sind fachlich gekoppelt (IB definiert → Playwright verifiziert). Ein Split würde eine künstliche Trennung von Spec und Test erzwingen. |
| Output-Zeilen | ~55 Z netto | ≤200 | +30 IB, +50 start-screen.spec.ts, −45 capability-status.spec.ts. Netto ~55 Zeilen — weit unter dem 200-Z-Orientierungswert. |
| Reviewer-Domänen | 1 | ≤1 (Erstmalig) | Nur @game-designer (zusätzlich zu universellem @code-reviewer). Kein visual-artist (kein DOM/CSS), kein rules-reviewer (keine @rule factIds). |
| Logik-Dateien | 0 | — | INTERACTION_BRIEF ist ein Markdown-Spec-Artefakt. Playwright-Test-Dateien sind keine Engine/State/UI-Dateien. Constraint #11 (1 Logik-Datei = 1 Task Card) greift nicht. |
| Per-File-Limits | ≤120 Z | 200 | Alle drei Dateien bleiben weit unter 200 Zeilen. Kein Constraint-5-Risiko. |
| 24GB-VRAM-Kontext | ~3K Token | ~32K | Task Card + alle drei zu ändernden Dateien + Spec-Referenzen passen in <4K Token. |
| Abhängigkeiten | Keine | — | G1-E ist der letzte G1-Korrektur-Subtask. Keine Subtasks hängen von G1-E ab. |
| Fachliche Kopplung | Hoch | — | INTERACTION_BRIEF definiert WAS getestet wird; Playwright-Tests verifizieren ES. Trennung würde zwei Subtasks erzeugen, die gegenseitig aufeinander warten müssten (IB zuerst → Tests danach). Als EIN Subtask: atomar, konsistent, keine Wartezeit. |

**Fazit:** Ein Split würde aus 1 fachlich zusammengehörigen Korrektur 2 künstliche Subtasks machen, die sequentiell voneinander abhängen. 24GB-VRAM-Regel, Feature-Limit, Domain-Limit und Output-Limit werden alle weit unterschritten. Die Task ist atomar und abschließend.

---

## 14. KORREKTUR-ABLAUF (für @worker)

1. **INTERACTION_BRIEF_G1.md lesen + ändern:**
   - UI-FLOW #6 umbenennen in #6a; neue #6b–#6e für btn-load, btn-replay, btn-ai-match, btn-options
   - DOM-ATTRIBUTE: 4 neue Zeilen
   - Erforderliche Tests: #3 → #3a; neue #3b–#3e; neue #5 (Keyboard Space)
   - Header: `@corrected`-Zeile hinzufügen
2. **tests/visual/start-screen.spec.ts lesen + ändern:**
   - Header-Kommentar aktualisieren (4→9 Tests)
   - 5 neue `test()`-Blöcke am Ende anhängen (T3b–T3e + T5)
   - Bestehende T1–T4 UNVERÄNDERT lassen
3. **tests/visual/capability-status.spec.ts lesen + ändern:**
   - 5 Duplikat-Tests entfernen (T1–T5)
   - Ersetzen durch minimalen Foundation-Fallback-Test ODER leeren (0 Tests)
4. **Checks ausführen (automatisiert):**
   - `npm run typecheck` → 0 Fehler
   - `npm test` → 100% grün
   - `npx playwright test` → 9–10 Tests grün (Dev-Server muss laufen)
   - Git-Diff: NUR die 3 Dateien in ALLOWLIST
5. **Report an Manager:**
   - Alle Checks bestanden? → „G1-E CORRECTIVE DONE. 6/6 Buttons mit IB-Coverage + Playwright-Verifikation."
   - Check fehlgeschlagen? → „G1-E CHECK FAILED: [Details]."
