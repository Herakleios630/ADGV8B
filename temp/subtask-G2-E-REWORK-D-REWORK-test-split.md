# G2-E-REWORK-D-REWORK: Test-Split — EDIT_ARMY-Tests in eigene Datei auslagern

@gate: G2
@subtask: G2-E-REWORK-D-REWORK
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee"
@senior-validated: 2026-08-03
@rework-cause: `src/__tests__/main.test.ts` ist nach Card D auf 241 Zeilen angewachsen (Limit: 200 für Tests, AGENTS.md Constraints §5). Die ursprüngliche Card G2-E-REWORK-D (ZK 22–24, 24GB-VRAM-CHECK) hatte bereits „SPLIT NÖTIG — neue Testdatei" identifiziert, wurde aber in der BASELINE/ALLOWLIST auf „Keine neuen Dateien. Bestehende Test-Datei erweitert." festgelegt. Die 4 neuen EDIT_ARMY-Tests werden jetzt POST-BUILD in eine co-located Testdatei ausgelagert, um das 200-Zeilen-Limit einzuhalten.

> **@source:** G2-E-REWORK-D (temp/subtask-G2-E-REWORK-D-main-edit-dispatch-toast.md); AGENTS.md Constraints §5 (Tests: 200 Z Limit); `src/__tests__/main.test.ts` IST 241 Z (185 bestehend + 56 EDIT_ARMY-Tests) → nach Split: 185/200 ✅ + neue Datei ~70/200 ✅

---

## 24GB-VRAM-CHECK (Post-Split)

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 1 (Test-Datei-Split — KEINE neue Logik) | ≤2 | ✅ |
| `src/__tests__/main.test.ts` NACHHER | 185 Z | 200 | ✅ |
| `src/__tests__/main-edit-army.test.ts` NEU | ~70 Z | 200 | ✅ |
| `src/main.ts` | 399 Z — UNVERÄNDERT | 400 | ✅ |
| Engine/State/UI atomar | 0 Logik-Dateien (nur Test-Extraktion) | =1 | ✅ |
| Reviewer-Domänen | 2 (@code-reviewer, @game-designer) | ≤3 | ✅ |

---

## ZIEL

Die 4 EDIT_ARMY-Tests aus `src/__tests__/main.test.ts` Z.186–241 in eine neue co-located Datei `src/__tests__/main-edit-army.test.ts` extrahieren. `src/main.ts` bleibt UNVERÄNDERT (399/400). KEINE neue Logik, KEINE neuen Assertions — exakt dieselben 4 Tests, nur in separater Datei.

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Aktion | Zeilen |
|-------|--------|:---:|
| `src/__tests__/main.test.ts` | AENDERN (Lines 186–241 LÖSCHEN → restore 185 Z) | 241 → 185 (-56) |
| `src/__tests__/main-edit-army.test.ts` | NEU (co-located) | ~70 (NEU) |
| `src/main.ts` | KEINE Änderung | 399 (UNVERÄNDERT) |

### ERWARTETE EXPORTE/SCHLUESSEL (UNVERÄNDERT)

| Export | Status |
|--------|--------|
| `dispatch(action)` | ✅ UNVERÄNDERT (Import in neuer Datei) |
| `getAppState()` | ✅ UNVERÄNDERT (Import in neuer Datei) |
| `renderApp(state)` | ✅ UNVERÄNDERT |
| `handleTransient(action)` | ✅ UNVERÄNDERT |

### ERLAUBTE NEBENPRODUKTE

Keine. Nur die zwei Test-Dateien werden geändert/erstellt.

### ERWARTETE ÄNDERUNGEN

---

#### 1. `src/__tests__/main.test.ts` — EDIT_ARMY-Block (Z.186–241) LÖSCHEN

**VORHER (Z.185–241):**
```
});                              // Z.185 — Ende Code-Conventionen

describe('EDIT_ARMY (G2-E-REWORK)', () => {   // Z.187
  function setupP1Confirmed(): void { ... }    // Z.189–194
  it('EDIT_ARMY("P1") dispatch → ...', () => { ... });   // Z.196–208
  it('EDIT_ARMY("P1") Toast: ...', () => { ... });       // Z.210–216
  it('Nach EDIT_ARMY + neuer SELECT_ARMY → ...', () => { ... }); // Z.218–229
  it('EDIT_ARMY("P1") vor Auswahl ...', () => { ... });  // Z.231–240
});                                             // Z.241
```

**NACHHER (Z.185):**
```
});                              // Z.185 — Ende Code-Conventionen — DATEI-ENDE
```

**⚠️ KEINE Änderung an Z.1–185.** Kein Refactoring bestehender Tests, keine Umformatierung, keine Import-Änderung.

---

#### 2. `src/__tests__/main-edit-army.test.ts` — NEUE Datei (Vollständiger Inhalt)

```ts
// @vitest-environment jsdom
// Unit-Tests für EDIT_ARMY-Dispatch + Toast (G2-E-REWORK-D): Change-Flow via
// activateButton() in main.ts — Change-Button dispatcht EDIT_ARMY, kein SELECT_ARMY.
// Co-located mit main.test.ts nach Test-Split (Post-Build-Rework: 241→185+~70 Z).
// @source SPEC_BRIEF_G2.md §G2-E Z.336–371 | INTERACTION_BRIEF_G2.md §P1-/P2-FLOW UI-FLOW #6
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { dispatch, getAppState } from '../main';

function mountApp(): void {
  document.getElementById('app')?.remove();
  const app = document.createElement('div');
  app.id = 'app';
  document.body.appendChild(app);
}

beforeEach(() => {
  mountApp();
  dispatch({ type: 'NAVIGATE_TO', screen: 'start' });
  document.dispatchEvent(new Event('DOMContentLoaded'));
});

afterEach(() => {
  dispatch({ type: 'DISMISS_TRANSIENT' });
});

describe('EDIT_ARMY (G2-E-REWORK)', () => {
  // Setup: P1 auswählen + bestätigen → dann Change testen
  function setupP1Confirmed(): void {
    dispatch({ type: 'NAVIGATE_TO', screen: 'army-selection' });
    dispatch({ type: 'LOAD_ROSTERS' });
    dispatch({ type: 'SELECT_ARMY', playerId: 'P1', rosterId: 'roster.09-assyrian-empire-sargonid.200' });
    dispatch({ type: 'CONFIRM_ARMY', playerId: 'P1' });
  }

  it('EDIT_ARMY("P1") dispatch → confirmedP1=false + selectedRosterP1=null', () => {
    setupP1Confirmed();
    const before = getAppState();
    expect(before.ui.confirmedP1).toBe(true);
    expect(before.ui.selectedRosterP1).not.toBeNull();

    dispatch({ type: 'EDIT_ARMY', playerId: 'P1' });
    const after = getAppState();
    expect(after).not.toBe(before);
    expect(after.ui.confirmedP1).toBe(false);
    expect(after.ui.selectedRosterP1).toBeNull();
    expect(after.players[0].armyId).toBeNull();
  });

  it('EDIT_ARMY("P1") Toast: "Spieler 1 ändert seine Auswahl."', () => {
    setupP1Confirmed();
    dispatch({ type: 'EDIT_ARMY', playerId: 'P1' });
    const toast = document.querySelector('[data-testid="transient-message"]');
    expect(toast).not.toBeNull();
    expect(toast?.textContent).toContain('Spieler 1 ändert seine Auswahl');
  });

  it('Nach EDIT_ARMY + neuer SELECT_ARMY → P1 kann anderen Roster wählen', () => {
    setupP1Confirmed();
    dispatch({ type: 'EDIT_ARMY', playerId: 'P1' });
    // Nach EDIT_ARMY: activePlayer = P1 (confirmedP1=false)
    dispatch({ type: 'SELECT_ARMY', playerId: 'P1', rosterId: 'roster.17-ancient-bedouin.200' });
    const state = getAppState();
    expect(state.ui.selectedRosterP1).toBe('roster.17-ancient-bedouin.200');
    expect(state.players[0].armyId).toBe('roster.17-ancient-bedouin.200');
    // P1 kann jetzt neu bestätigen
    dispatch({ type: 'CONFIRM_ARMY', playerId: 'P1' });
    expect(getAppState().ui.confirmedP1).toBe(true);
  });

  it('EDIT_ARMY("P1") vor Auswahl (kein Confirm) → Identity, Toast trotzdem', () => {
    dispatch({ type: 'NAVIGATE_TO', screen: 'army-selection' });
    const before = getAppState();
    dispatch({ type: 'EDIT_ARMY', playerId: 'P1' });
    // State unverändert (selectedRosterP1 bereits null, confirmedP1 bereits false)
    expect(getAppState()).toBe(before);
    const toast = document.querySelector('[data-testid="transient-message"]');
    expect(toast).not.toBeNull();
    expect(toast?.textContent).toContain('Spieler 1 ändert seine Auswahl');
  });
});
```

> **⚠️ EXAKTE 1:1-Übernahme.** Die 4 Test-Blöcke sind IDENTISCH zu den aktuellen in `main.test.ts` Z.187–241. Keine Assertion geändert, keine Test-Logik geändert. Einzige Anpassung: Header-Kommentar (jetzt eigenständige Datei), Boilerplate (mountApp, beforeEach, afterEach) aus `main.test.ts` kopiert (identisch).

> **⚠️ `rosterId`-Validierung:** Die echten Roster-IDs (`roster.09-assyrian-empire-sargonid.200`, `roster.17-ancient-bedouin.200`) existieren in den 6 Prebuilt-Rostern (via `LOAD_ROSTERS`). In `main.test.ts` werden sie über den `beforeEach` (DOMContentLoaded → `startApp()` → `LOAD_ROSTERS`) geladen — identisch in dieser neuen Datei.

---

## ALLOWLIST (exakte Pfade — Worker darf NUR diese ändern)

```
src/__tests__/main.test.ts       (LÖSCHEN: Zeilen 186–241 → restore 185 Z)
src/__tests__/main-edit-army.test.ts  (NEU — vollständiger Inhalt wie oben)
```

⚠️ **KEINE anderen Dateien anfassen.** Kein `src/main.ts`, kein `src/state/`, kein `src/domain/`, kein `src/ui/`, kein `src/engine/`, keine Spec-Artefakte, keine Playwright-Tests.

---

## QUELLEN (liest @worker — autoritativ)

| Quelle | Relevanz |
|--------|----------|
| `src/__tests__/main.test.ts` Z.187–241 | Die 4 EDIT_ARMY-Tests, die extrahiert werden (exakt derselbe Code) |
| `src/__tests__/main.test.ts` Z.1–185 | Bestehende G1/G2-Tests — UNVERÄNDERT lassen |
| `src/__tests__/main.test.ts` Z.1–30 | Boilerplate (mountApp, beforeEach, afterEach, imports) — für neue Datei kopieren |
| `SPEC_BRIEF_G2.md` §G2-E Z.336–371 | Screen-Routing, Event-Delegation, handleTransient, Transient-Messages |
| `INTERACTION_BRIEF_G2.md` §P1-/P2-FLOW UI-FLOW #6 | Change-Flow: „Auswahl ändern" → Change-Button |
| AGENTS.md Constraints §5 | Test-Datei-Limit 200 Zeilen |

---

## WAS DIESER SUBTASK NICHT DARF

- ❌ Keine Änderung an `src/main.ts` (bleibt 399/400, UNVERÄNDERT)
- ❌ Keine neuen Tests hinzufügen (nur die 4 bestehenden verschieben)
- ❌ Keine bestehenden Assertions ändern (kein Refactoring)
- ❌ Keine bestehenden Tests in `main.test.ts` Z.1–185 ändern (kein Umformatieren, kein Umbennen)
- ❌ Keine Import-Änderung in `main.test.ts` (dispatch + getAppState bleiben importiert, sie werden weiterhin in Code-Conventionen-Tests verwendet)
- ❌ Keine neuen Buttons, keine neuen data-testid-Attribute
- ❌ Keine Änderungen an `src/ui/`, `src/state/`, `src/domain/`, `src/engine/`
- ❌ Kein G3-Gameplay
- ❌ KEINEN @worker starten (das macht der @build-manager)

---

## REVIEWER

| Reviewer | Benötigt? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ | tsc, `npm test` 100% grün (215 Tests → 215 Tests nach Split — 4 Tests verschoben, gleiche Anzahl), main.test.ts ≤200 Z (185 ✅), main-edit-army.test.ts ≤200 Z (~70 ✅), main.ts ≤400 Z (399 ✅), keine zirkulären Imports, noUnusedLocals, kein Fremd-Datei-Zugriff |
| **@rules-reviewer** | ❌ | Keine @rule factIds |
| **@game-designer** | ✅ | Change-Flow: `EDIT_ARMY` Dispatch + Toast in neuer Testdatei identisch zu vorher — `INTERACTION_BRIEF_G2.md` §P1-/P2-FLOW UI-FLOW #6 weiterhin abgedeckt (gleiche 4 Tests, gleiche Assertions). Prüft NUR: sind die Tests unverändert? Deckt die neue Datei denselben Flow ab wie vorher? |
| **@visual-artist** | ❌ | Kein DOM/CSS — nur Test-Datei-Split |

---

## POST-REWORK VERIFIKATION

- [ ] `npm run typecheck` = 0 Fehler
- [ ] `npm test` = 100% grün (215 Tests: 211 bestehende + 4 EDIT_ARMY-Tests in NEUER Datei — gleiche Anzahl wie vorher)
- [ ] `git diff --stat` NUR `src/__tests__/main.test.ts` (geändert: Z.186–241 gelöscht) + `src/__tests__/main-edit-army.test.ts` (neu)
- [ ] `src/__tests__/main.test.ts` = 185 Zeilen (≤200 ✅)
- [ ] `src/__tests__/main-edit-army.test.ts` = ~70 Zeilen (≤200 ✅)
- [ ] `src/main.ts` = 399 Zeilen, UNVERÄNDERT — KEIN Diff
- [ ] Keine bestehenden G1/G2-Tests gebrochen (T1–T11 + alle weiteren)
- [ ] Alle 4 EDIT_ARMY-Assertions unverändert (1:1 Kopie)
- [ ] Keine toten Imports in main.test.ts (dispatch + getAppState weiterhin genutzt in Code-Conventionen-Tests)
- [ ] `npx madge --circular src/` = clean (keine Zirkelimporte — main-edit-army.test.ts importiert nur aus `../main`)

---

## SEQUENZIELLE REIHENFOLGE

Dies ist der **POST-BUILD-Test-Split** für Card **G2-E-REWORK-D**. Keine anderen Cards betroffen. `src/main.ts` bleibt unverändert — keine Abhängigkeit von anderen Cards.

