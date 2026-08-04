# REWORK TASK CARD — G2-C-A-REWORK2: main.test.ts G1-C→G2-C-A Sync

@gate: G2
@subtask: G2-C-A-REWORK2
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@rework-for: G2-C-A (State-Selection)
@rework-reason: npm test 2/163 Fehlschläge in main.test.ts — T4 und T6 erwarten noch G1-C Identity+Toast für btn-new-game/Enter. NAVIGATE_TO('army-selection') ist nach G2-C-A KEIN Identity mehr. Tests müssen auf den aktivierten G2-Handoff synchronisiert werden.
@rework-scope: NUR main.test.ts T4 (Zeile 58–68) und T6 (Zeile 122–131) ersetzen. Alle anderen 15 Tests unverändert lassen. KEINE main.ts-Änderungen.

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | Status |
|-----------|------|-------|:------:|
| Kontext-Tokens (geschätzt) | ~7K | ~32K | ✅ |
| Output-Zeilen (geschätzt) | ~20 Z | ~200 Z | ✅ |
| Features | 1 (Test-Assertion-Update: T4+T6 sync) | ≤2 | ✅ |
| Source-Dateien | 1 Test-Datei (`main.test.ts`) | 1 Test | ✅ |
| Reviewer-Domänen | 1 | — | ✅ |

---

## QUELLEN

| # | Quelle | Relevanz |
|---|--------|----------|
| 1 | `SPEC_BRIEF_G2.md` §G2-C-A (NAVIGATE_TO 'army-selection' → KEIN Identity) | Autoritative Kurz-Spec |
| 2 | `GATE_PLAN_G2.md` §G2-C-A Zeile 211: "NAVIGATE_TO 'army-selection' → State-Mutation (kein Identity mehr)" | Subtask-Definition |
| 3 | `src/main.ts` Zeile 219–225 (`handleTransient` — Toast-Logik, NOCH NICHT für G2 aktualisiert) | IST-Verhalten (G2-E-Task steht aus) |
| 4 | `src/main.ts` Zeile 263–264 (Click-Handler: `btn-new-game` → `dispatch(NAVIGATE_TO, 'army-selection')`) | IST-Verhalten (unverändert seit G1) |
| 5 | `GOLDEN_ACTIONS_G2.md` G2-A3 (VOLL: P1-ARMEE WÄHLEN) — army-selection ist playable | MVP-Bestätigung |
| 6 | `SPEC_BRIEF_G2.md` §G2-E Zeile 365–369 (`handleTransient` muss Toast-Logik anpassen) | G2-E-Spec (Zukunft, NICHT in diesem Rework) |
| 7 | `GATE_PLAN_G2.md` §G2-E Zeile 349–394 (Main.ts Integration + Screen-Routing) | G2-E-Spec (Zukunft) |

---

## FEHLERANALYSE

**Betroffene Tests (2 von 17):**

**T4** (`src/__tests__/main.test.ts` Zeile 58–68):
```ts
it('T4: Klick btn-new-game → Toast "Capability noch nicht verfügbar", State-Identität', () => {
    const before = getAppState();
    // Klick auf btn-new-game
    expect(getAppState()).toBe(before);           // ← FAILS: State ändert sich jetzt!
    const toast = document.querySelector('[data-testid="transient-message"]');
    expect(toast).not.toBeNull();                  // OK: Toast erscheint noch (handleTransient unverändert)
    expect(toast?.textContent).toBe('Capability noch nicht verfügbar'); // OK
    expect(...data-screen...).toBe('start');       // ← FAILS: start-screen DOM existiert nicht mehr nach Re-Render
  });
```

**T6** (`src/__tests__/main.test.ts` Zeile 122–131):
```ts
it('T6: Enter auf btn-new-game → Toast wie Klick, State-Identität', () => {
    const before = getAppState();
    // Enter auf btn-new-game
    expect(getAppState()).toBe(before);           // ← FAILS: State ändert sich jetzt!
    // ... Toast-Assertions wie T4
  });
```

**Ursache:** G2-C-A hat `NAVIGATE_TO('army-selection')` im Reducer von Identity auf State-Mutation umgestellt. Der btn-new-game Click-/Key-Handler in `main.ts` dispatcht `NAVIGATE_TO('army-selection')` (Zeile 264, 301). Der Reducer akzeptiert dies nun und mutiert den State (`currentScreen → 'army-selection'`).

**IST-Verhalten nach G2-C-A (vor G2-E):**
| Schritt | Verhalten | Status |
|---------|-----------|:---:|
| 1. Click/Enter btn-new-game | dispatches `NAVIGATE_TO('army-selection')` | ✅ unverändert |
| 2. `reduceAppState` | State mutiert → `currentScreen: 'army-selection'` | ✅ G2-C-A-Fix |
| 3. `renderApp` | Kein `'army-selection'`-Case → fällt auf Foundation-Legacy zurück | ⚠️ G2-E fehlt |
| 4. `handleTransient` | `'army-selection'` nicht in erlaubter Liste → Toast "Capability noch nicht verfügbar" | ⚠️ G2-E fehlt |
| 5. DOM nach Re-Render | `[data-testid="foundation-capability-status"]` statt `[data-testid="start-screen"]` | ⚠️ G2-E fehlt |

**Konsequenz für Tests:**
- `expect(getAppState()).toBe(before)` → MUSS zu `expect(getAppState()).not.toBe(before)` werden
- `expect(...data-screen...).toBe('start')` → MUSS entfernt werden (start-screen DOM weg)
- Toast-Assertion → bleibt VORERST bestehen (handleTransient noch nicht aktualisiert), **G2-E HANDOFF: G2-E MUSS diese Assertion entfernen/ändern**
- Neues Assertion: `getAppState().ui.currentScreen === 'army-selection'` (State-Ebene korrekt)

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Typ | Aktion | IST-Zeilen | SOLL-Zeilen | Δ |
|-------|-----|--------|:---:|:---:|:---:|
| `src/__tests__/main.test.ts` | Test (Limit 200 Z) | ÄNDERN (NUR T4 + T6) | 181 | ~180 | ~−1 |

### ERWARTETE EXPORTE/SCHLUESSEL

**Keine neuen Imports.** Bestehende Imports bleiben unverändert:
- `dispatch`, `getAppState` aus `'../main'`
- `readFileSync`, `resolve` aus `node:fs`/`node:path`

**BESTEHENDE Tests, die UNVERÄNDERT bleiben müssen (15 von 17):**
- `START-SCREEN Initialer Render (G1-C)` — T1, T2, T3 (Zeile 32–55)
- `Dispatch + Transiente Events (G1-C)` — ALLE AUSSER T4 (T5, ACTIVATE_CAPABILITY-Test, NAVIGATE_TO("battle")-Test, NAVIGATE_TO("start")-Test, T7, VIEW_CAPABILITY_STATUS-Test)
- `Keyboard-Parität (A06 — START-SCREEN Buttons)` — ALLE AUSSER T6 (Space-Test, Tab-Test)
- `Code-Conventionen (I13)` — T9, T10, T8, T11 (Zeile 152–181)

### ERLAUBTE NEBENPRODUKTE

**KEINE.** Keine neuen Dateien. Keine Änderung an:
- `src/main.ts` (gehört zu G2-E)
- `src/state/game-state.ts` (korrekt, unverändert)
- `src/state/__tests__/game-state.test.ts` (gehört zu REWORK1)
- `src/state/__tests__/game-state.selection.test.ts`
- `src/ui/start-screen.ts`
- `src/domain/types.ts`
- `data/`, `schemas/`, `contracts/`, `specs/`
- `package.json`, `tsconfig.json`, `vitest.config.ts`

### ERWARTETE AENDERUNGEN

**A. `src/__tests__/main.test.ts` Zeile 58–68 (T4) ERSETZEN durch:**

```ts
  it('T4: Klick btn-new-game → State wechselt zu army-selection (G2-C-A aktiv, G2-E-Handoff)', () => {
    const before = getAppState();
    document.querySelector('[data-testid="btn-new-game"]')!.dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    );
    // G2-C-A: NAVIGATE_TO('army-selection') ist KEIN Identity mehr — State mutiert
    expect(getAppState()).not.toBe(before);
    expect(getAppState().ui.currentScreen).toBe('army-selection');
    // G2-E-HANDOFF: handleTransient() in main.ts noch nicht für G2 aktualisiert
    // → Toast "Capability noch nicht verfügbar" erscheint weiterhin.
    // G2-E MUSS: handleTransient um 'army-selection' erweitern + diese Assertion ENTFERNEN.
    const toast = document.querySelector('[data-testid="transient-message"]');
    expect(toast).not.toBeNull();
    expect(toast?.textContent).toBe('Capability noch nicht verfügbar');
  });
```

**B. `src/__tests__/main.test.ts` Zeile 122–131 (T6) ERSETZEN durch:**

```ts
  it('T6: Enter auf btn-new-game → State wechselt zu army-selection (G2-C-A aktiv, G2-E-Handoff)', () => {
    const before = getAppState();
    document.querySelector('[data-testid="btn-new-game"]')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    // G2-C-A: State mutiert, KEIN Identity mehr
    expect(getAppState()).not.toBe(before);
    expect(getAppState().ui.currentScreen).toBe('army-selection');
    // G2-E-HANDOFF: handleTransient noch nicht aktualisiert → Toast erscheint weiterhin.
    // G2-E MUSS: handleTransient um 'army-selection' erweitern + diese Assertion ENTFERNEN.
    const toast = document.querySelector('[data-testid="transient-message"]');
    expect(toast).not.toBeNull();
    expect(toast?.textContent).toBe('Capability noch nicht verfügbar');
  });
```

**Δ-Zeilen:** T4 ~11→~14 (+3), T6 ~10→~14 (+4), netto ~+7 → Datei bei ~188 Z. WEIT unter 200-Z-Limit.

**Wichtigste Änderung gegenüber G1-C:**
| Alt (G1-C) | Neu (G2-C-A) | Grund |
|-------------|--------------|-------|
| `expect(getAppState()).toBe(before)` — Identity | `expect(getAppState()).not.toBe(before)` — Mutation | G2-C-A Reducer-Fix |
| `expect(…data-screen…).toBe('start')` | ENTFERNT | start-screen DOM existiert nach Re-Render nicht mehr (renderApp hat keinen 'army-selection'-Case) |
| Kein currentScreen-Check | `expect(getAppState().ui.currentScreen).toBe('army-selection')` | Verifiziert State-Ebene korrekt |
| Toast-Blocked-Assertion | Toast-Blocked-Assertion mit G2-E-HANDOFF-Kommentar | handleTransient noch nicht aktualisiert — G2-E HOLE DIES AB |

### ALLOWLIST (exakt — NUR dieser Pfad darf geändert werden)

```
src/__tests__/main.test.ts
```

**KEINE weiteren Dateien.** Insbesondere NICHT:
- `src/main.ts` (gehört zu G2-E — NICHT in diesem Rework anfassen!)
- `src/state/game-state.ts` (korrekt implementiert, unverändert lassen)
- `src/state/__tests__/game-state.test.ts` (gehört zu REWORK1)
- `src/state/__tests__/game-state.selection.test.ts` (unverändert lassen)
- `src/ui/start-screen.ts` (unverändert lassen)
- `src/ui/army-selection.ts` (existiert noch nicht — G2-D)
- `tests/visual/` (Playwright — G2-E)
- `data/`, `schemas/`, `contracts/`, `specs/` (Spec-Artefakte)
- `package.json`, `tsconfig.json`, `vitest.config.ts`

---

## RELEVANTE CHECKS

| Check | Wer? | Kriterium |
|-------|------|-----------|
| `npm run typecheck` | @code-reviewer | 0 Fehler (I2) |
| `npm test` — main.test.ts | @code-reviewer | 17/17 Tests grün (I3) |
| `npm test` — ALLE Test-Dateien | @code-reviewer | 163/163 Tests grün (keine Fehlschläge mehr) |
| Dateigrößen | @code-reviewer | main.test.ts ≤200 Z (SOLL: ~188 Z) |
| Keine toten Code-Pfade (I6) | @code-reviewer | Kein unerreichbarer Test-Code |
| I13 (data-testid) | @code-reviewer | Keine neuen data-testid-Änderungen (nur Assertion-Update) |
| I10 (Playwright-Interaktionstests) | — | N/A (kein Playwright-Code in diesem Rework) |

---

## TEST-SZENARIEN (2 ersetzte Tests)

> **ALT (ENTFERNEN):** T4: Klick btn-new-game → Identity + Toast + data-screen='start'
> **ALT (ENTFERNEN):** T6: Enter btn-new-game → Identity + Toast
>
> **NEU (EINSETZEN):**
>
> 1. **T4: Klick btn-new-game → State mutiert:** `getAppState() !== before` (Mutation), `ui.currentScreen === 'army-selection'`, Toast erscheint weiterhin ("Capability noch nicht verfügbar" — bis G2-E handleTransient aktualisiert)
>
> 2. **T6: Enter btn-new-game → State mutiert:** Gleiche Assertions wie T4 (Mutation + currentScreen + Toast)

**Keine neuen Tests über T4/T6 hinaus.**

---

## G2-E-HANDOFF (KRITISCH — VERMEIDET DOPPELTES ÄNDERN)

⚠️ **G2-E (Main.ts Integration) MUSS folgende Tests in main.test.ts AKTUALISIEREN:**

| Was G2-E in main.ts macht | Was G2-E in main.test.ts ändern muss |
|---------------------------|--------------------------------------|
| `handleTransient`: `'army-selection'` in erlaubte Screens aufnehmen → Toast ENTFÄLLT für gültige Navigation | T4 + T6: `expect(toast).not.toBeNull()` → `expect(toast).toBeNull()` oder ENTFERNEN |
| `renderApp`: Routing-Case für `'army-selection'` hinzufügen → `renderArmySelection()` wird aufgerufen | T4 + T6 (optional): DOM-Assertions für army-selection-Screen ergänzen (G2-D-Elemente) |
| Neue Click-Handler für army-selection-Buttons | NEUE Tests für army-selection-Button-Dispatching (T12+) |

**WAS DIESER REWORK TUT:** State-Identity-Assertion entfernen + durch Mutation ersetzen + currentScreen-Prüfung.
**WAS DIESER REWORK NICHT TUT:** handleTransient nicht anfassen, main.ts nicht anfassen, keine neuen DOM-Assertions für G2-D.

**GRUND:** G2-E IST der korrekte Zeitpunkt für handleTransient-Update + Routing-Integration. Dieser Rework synchronisiert die Tests NUR mit dem aktuellen IST-Zustand nach G2-C-A (State-Ebene korrekt, UI-Ebene noch nicht) und markiert die G2-E-Übergabepunkte mit `G2-E-HANDOFF`-Kommentaren.

---

## ABHÄNGIGKEITEN

- **Benötigt:** G2-C-A (Reducer-Code ist bereits korrekt implementiert)
- **Sequentiell NACH:** G2-C-A
- **Parallel mit:** REWORK1 (game-state.test.ts) — keine Datei-Überschneidung, beide können parallel laufen
- **WIRD WEITER BEARBEITET VON:** G2-E (Main.ts Integration) — siehe G2-E-HANDOFF oben
- **Benötigt von:** G2-E (muss nach diesem Rework die Toast-Assertion in T4/T6 finalisieren)

---

## REVIEWER-LISTE

| Reviewer | Erforderlich? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ | tsc, npm test 100% grün, 200-Z-Limit, bestehende Tests unverändert |
| @rules-reviewer | ❌ | Keine `@rule factId`-Referenzen — nur Test-Assertions |
| @game-designer | ❌ | Kein UI-Code — nur Test-Assertions |
| @visual-artist | ❌ | Kein DOM/CSS-Code — nur Test-Assertions |

---

## DEFINITION OF DONE

- [ ] `npm run typecheck` = 0 Fehler
- [ ] `npm test` = 163/163 Tests grün (KEINE Fehlschläge mehr)
- [ ] `src/__tests__/main.test.ts` ≤ 200 Z (SOLL: ~188 Z)
- [ ] T4: `expect(getAppState()).not.toBe(before)` — State mutiert
- [ ] T4: `expect(getAppState().ui.currentScreen).toBe('army-selection')` — korrekter Screen
- [ ] T4: Toast "Capability noch nicht verfügbar" erscheint weiterhin (IST: handleTransient unverändert)
- [ ] T4: `G2-E-HANDOFF`-Kommentar vorhanden (Hinweis für G2-E)
- [ ] T6: gleiche Assertions wie T4 (Mutation + currentScreen + Toast + Handoff-Kommentar)
- [ ] T4: KEIN `data-screen='start'`-Check mehr (start-screen DOM existiert nicht nach Re-Render)
- [ ] Alle anderen 15 Tests in main.test.ts UNVERÄNDERT und weiterhin grün
- [ ] `src/main.ts` wurde NICHT geändert (git diff bestätigt 0 Änderungen)
- [ ] Keine neuen Dateien ausserhalb ALLOWLIST
- [ ] Keine Änderung an game-state.ts, types.ts, roster-loader.ts, start-screen.ts
