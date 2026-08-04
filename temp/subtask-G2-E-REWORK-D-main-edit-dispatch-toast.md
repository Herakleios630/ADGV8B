# G2-E-REWORK-D: Main/Event-Delegation — Change dispatcht EDIT_ARMY + Toast

@gate: G2
@subtask: G2-E-REWORK-D
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee"
@senior-validated: 2026-08-03
@rework-cause: @game-designer-Blocker — `activateButton()` (main.ts Z.296–319) dispatcht für Change-Buttons (`btn-change-p1`/`btn-change-p2`) `SELECT_ARMY` mit derselben `rosterId`. Das setzt weder `confirmedP1`/`confirmedP2` zurück noch löscht es die Auswahl — Change ist wirkungslos. Nach Card A+B existiert `EDIT_ARMY` als Action+Reducer. `activateButton` muss umgestellt werden: Change → `EDIT_ARMY` dispatch. Kein G3-Gameplay.

> **@source:** GATE_PLAN_G2.md §G2-E; SPEC_BRIEF_G2.md §G2-E Z.336–371; INTERACTION_BRIEF_G2.md §P1-/P2-FLOW UI-FLOW #6

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 2 (Change dispatcht EDIT_ARMY + EDIT_ARMY-Toast) | ≤2 | ✅ |
| `src/main.ts` IST | 395 Z | 400 | ✅ |
| `src/main.ts` Addition | +5 Z (→ ~400 Z) | 400 | ⚠️ WARNING (Grenze) |
| `src/__tests__/main.test.ts` IST | 185 Z | 200 | ✅ |
| `src/__tests__/main.test.ts` Addition | +35 Z (→ ~220 Z) | 200 | 🔴 **SPLIT NÖTIG** — neue Testdatei |
| Reviewer-Domänen | 2 (@code-reviewer, @game-designer) | ≤3 | ✅ |
| Engine/State/UI atomar | 1 Main-Datei (App-Verdrahtung) | =1 | ✅ |

---

## ZIEL

1. **Change-Button-Handler umstellen:** Statt `SELECT_ARMY(playerId, currentRosterId)` → `EDIT_ARMY(playerId)` dispatch.
2. **`EDIT_ARMY`-Toast** in `handleTransient()`: "Spieler [N] ändert seine Auswahl."
3. **KEIN** G3-Gameplay. Keine neuen Screen-Routings. Keine neuen Buttons.

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Aktion | Zeilen |
|-------|--------|:---:|
| `src/main.ts` | AENDERN | 395 → ~400 (+5) |
| `src/__tests__/main.test.ts` | AENDERN | 185 → ~220 (+35) |

### ERWARTETE EXPORTE/SCHLUESSEL (UNVERÄNDERT)

| Export | Status |
|--------|--------|
| `renderApp(state)` | ✅ UNVERÄNDERT |
| `handleTransient(action)` | ✅ ERWEITERT (neuer Case) |
| `dispatch(action)` | ✅ UNVERÄNDERT |
| `getAppState()` | ✅ UNVERÄNDERT |

### ERLAUBTE NEBENPRODUKTE

Keine neuen Dateien. Bestehende Test-Datei erweitert.

### ERWARTETE AENDERUNGEN

---

#### 1. `activateButton()` — Change-Buttons (Z.309–316 ERSETZEN)

**VORHER:**
```ts
  const state = getAppState();
  if (testId.startsWith('btn-change-p1') && state.ui.selectedRosterP1 !== null) {
    dispatch({ type: 'SELECT_ARMY', playerId: 'P1', rosterId: state.ui.selectedRosterP1 });
    return;
  }
  if (testId.startsWith('btn-change-p2') && state.ui.selectedRosterP2 !== null) {
    dispatch({ type: 'SELECT_ARMY', playerId: 'P2', rosterId: state.ui.selectedRosterP2 });
    return;
  }
```

**NACHHER:**
```ts
  if (testId.startsWith('btn-change-p1')) { dispatch({ type: 'EDIT_ARMY', playerId: 'P1' }); return; }
  if (testId.startsWith('btn-change-p2')) { dispatch({ type: 'EDIT_ARMY', playerId: 'P2' }); return; }
```

**Änderungen:**
- Kein `state`-Zugriff mehr nötig (EDIT_ARMY braucht keine rosterId)
- Kein Guard `selectedRosterP1 !== null` mehr nötig (EDIT_ARMY-Reducer hat eigenen Identity-Guard für bereits leere Auswahl)
- `const state = getAppState();` auf Z.308 kann ENTFALLEN (letzter Nutzer war Change-Buttons) → aber VORSICHT: Z.308 könnte noch anderweitig genutzt werden? Prüfen. Z.308: `const state = getAppState();` — NUR von Change-Buttons genutzt (Z.309, 313). Nach Ersatz → Zeile löschen → **-1 Zeile**.

**Netto-Änderung `activateButton`: -3 Zeilen (state-Deklaration + 2 if-Blöcke) + 2 Zeilen (neue if-Blöcke) = -1 Zeile.**

---

#### 2. `handleTransient()` — EDIT_ARMY-Toast (NEUER Case, NACH `CONFIRM_ARMY`-Case Z.254–261)

```ts
    case 'EDIT_ARMY': {
      const playerName = getAppState().players.find((p) => p.id === action.playerId)?.name ?? action.playerId;
      showToast(`${playerName} ändert seine Auswahl.`);
      break;
    }
```

**~5 Zeilen** (Case-Label + 3 Code-Zeilen + Break). In `handleTransient`-Switch einfügen (alphabetisch/logisch nach `DISMISS_TRANSIENT`/vor `default`).

---

#### 3. `handleTransient()` — `NAVIGATE_TO`-Allowlist (Z.241–247 UNVERÄNDERT)

Bereits korrekt (`'army-selection'` ist erlaubt). Keine Änderung.

---

#### 4. Tests: `src/__tests__/main.test.ts` — EDIT_ARMY-Dispatch + Toast

**Neue `describe('EDIT_ARMY (G2-E-REWORK)', ...)` Sektion (am Ende der Datei, vor schließendem Kontext):**

```ts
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
    const toast = document.querySelector('[data-testid="transient-message"]');
    expect(toast).not.toBeNull();
    expect(toast?.textContent).toContain('Spieler 1 ändert seine Auswahl');
  });
});
```

> **⚠️ Import-Prüfung:** `getAppState` ist bereits importiert (Z.9 im Test). `dispatch` bereits importiert. Keine neuen Imports nötig.

> **⚠️ `rosterId`-Validierung:** Die echten Roster-IDs (`roster.09-assyrian-empire-sargonid.200` etc.) sind nur verfügbar wenn `LOAD_ROSTERS` erfolgreich war. Setup-Funktion dispatched `LOAD_ROSTERS` vor `SELECT_ARMY`.

---

## ALLOWLIST (exakte Pfade — Worker darf NUR diese ändern)

```
src/main.ts
src/__tests__/main.test.ts
```

⚠️ **KEINE anderen Dateien anfassen.** Kein `src/state/`, kein `src/domain/`, kein `src/ui/`, kein `src/engine/`, keine Spec-Artefakte, keine Playwright-Tests.

---

## QUELLEN (liest @worker — autoritativ)

| Quelle | Relevanz |
|--------|----------|
| `SPEC_BRIEF_G2.md` §G2-E Z.336–371 | Screen-Routing, Event-Delegation, handleTransient, Transient-Messages |
| `GATE_PLAN_G2.md` §G2-E Z.373–381 | Change-Button-Handler, handleTransient-Erweiterung |
| `INTERACTION_BRIEF_G2.md` §P1-/P2-FLOW UI-FLOW #6, TRANSIENT-EVENTS | „Auswahl ändern" → Change-Flow, Toast-Dringlichkeit HINWEIS |
| `src/main.ts` Z.296–319 | `activateButton()` — bestehende Change-Button-Logik |
| `src/main.ts` Z.236–274 | `handleTransient()` — bestehende Toast-Cases |
| `src/state/game-state.ts` (Card B) | `EDIT_ARMY`-Reducer-Semantik, `selectCanStartSetup` confirmed-Pflicht |

---

## ABHÄNGIGKEITEN

- **G2-E-REWORK-A** (Domain EDIT_ARMY-Type): `EDIT_ARMY` in Action-Union ✅
- **G2-E-REWORK-B** (State EDIT_ARMY + confirmed-Pflicht): Reducer verarbeitet `EDIT_ARMY` ✅
- **G2-E-REWORK-C** (UI): Same-Roster-Select sichtbar, Change-Flow-Rendering ✅
- **G2-E** (Main.ts Integration): `activateButton`, `handleTransient`, `dispatch` existieren ✅

---

## WAS DIESER SUBTASK NICHT DARF

- ❌ Keine neuen Screen-Routings (nur `'army-selection'` und `'start'`)
- ❌ Keine neuen Buttons oder `data-testid`-Attribute
- ❌ Keine Änderungen an `renderApp()`-Logik
- ❌ Keine Änderungen an Keyboard-Handlern (Enter/Space auf Change-Button → gleicher `activateButton`-Pfad → automatisch abgedeckt)
- ❌ Keine Änderungen an `startApp()`
- ❌ Keine Änderungen an `src/ui/army-selection.ts` (Card C)
- ❌ Keine Änderungen an `src/state/game-state.ts` (Card B)
- ❌ Kein G3-Gameplay (Setup-Screen, Terrain, Initiative, Deployment)
- ❌ KEINEN @worker starten (das macht der @build-manager)

---

## REVIEWER

| Reviewer | Benötigt? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ | tsc, `npm test` 100% grün, main.ts ≤400 Z (⚠️ ~400 Z), data-testid (I13), keine toten Code-Pfade (I6), kein Fremd-Datei-Zugriff |
| **@rules-reviewer** | ❌ | Keine @rule factIds |
| **@game-designer** | ✅ | Change-Flow gegen `INTERACTION_BRIEF_G2.md` §P1-/P2-FLOW UI-FLOW #6: Change-Button dispatcht EDIT_ARMY, Toast „Spieler ändert seine Auswahl", Change ermöglicht echte Neu-Auswahl |
| **@visual-artist** | ❌ | Kein DOM/CSS — nur Event-Delegation + Toast-Logik. Toast verwendet bestehende `showToast()`-Infrastruktur (`.toast-hint` CSS existiert). |

---

## POST-REWORK VERIFIKATION

- [ ] `npm run typecheck` = 0 Fehler
- [ ] `npm test` = 100% grün (4 neue EDIT_ARMY-Tests + alle bestehenden)
- [ ] `git diff --stat` NUR `src/main.ts` + `src/__tests__/main.test.ts`
- [ ] Change-Button (`btn-change-p1`) dispatcht `EDIT_ARMY`, NICHT `SELECT_ARMY`
- [ ] Nach Change: `confirmedP1=false`, `selectedRosterP1=null`, `activePlayer=P1`
- [ ] Nach Change: P1 kann neuen Roster wählen → `SELECT_ARMY` dispatch → P1 neu bestätigen
- [ ] Toast "Spieler 1 ändert seine Auswahl." erscheint nach Change-Klick
- [ ] `const state = getAppState()` auf Z.308 entfernt (kein dead code)
- [ ] Keyboard Enter/Space auf Change-Button → gleicher EDIT_ARMY-Dispatch (via `activateButton`)
- [ ] `src/main.ts` ≤ 400 Z (IST nach Change: ~400 Z ⚠️)
- [ ] Keine bestehenden Tests gebrochen (T4/T6 Toast-Assertions weiterhin grün)

---

## SEQUENZIELLE REIHENFOLGE

Dies ist **Card D von 5** (A→B→C→**D**→E). Voraussetzung: Cards A+B+C abgeschlossen. Nächste Card: **G2-E-REWORK-E** (Playwright — Spiegelmatch, P2-Confirm-Pflicht, Change-E2E).
