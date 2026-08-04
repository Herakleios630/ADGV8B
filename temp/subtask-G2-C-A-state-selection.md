# TASK CARD — G2-C-A: State-Selection (SELECT_ARMY + CONFIRM_ARMY)

@gate: G2
@subtask: G2-C-A
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@split-reason: SIZE-CHECK-FAIL — game-state.test.ts 185/200 Z, G2-C plant +120 Z → 305 Z > 200 Z Limit

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | Status |
|-----------|------|-------|:------:|
| Kontext-Tokens (geschätzt) | ~10K | ~32K | ✅ |
| Output-Zeilen (Summe) | ~135 Z | ~200 Z | ✅ |
| Features | 1 | ≤2 | ✅ |
| Source-Dateien (Logik) | 1 (game-state.ts) + 1 Test (selection.test.ts NEU) | 1 Source + 2 Tests | ✅ |
| Reviewer-Domänen | 1 | — | ✅ |

---

## QUELLEN (SPEC_BRIEF_G2.md §G2-C + GATE_PLAN_G2.md §G2-C)

| # | Quelle | Relevanz |
|---|--------|----------|
| 1 | `SPEC_BRIEF_G2.md` §G2-C (Ziel, Reducer-Cases, Selectors) | Autoritative Kurz-Spec |
| 2 | `GATE_PLAN_G2.md` §G2-C (Dateien, Features, Tests 1-3,7-9) | Subtask-Definition |
| 3 | `INTERACTION_BRIEF_G2.md` §P1-/P2-FLOW (HEADLESS-INTENTS) | SELECT_ARMY + CONFIRM_ARMY Intent→State |
| 4 | `specs/04-product/screen-flows.md` §1, §3 | Screen-Flow ARMY-SELECTION |
| 5 | `specs/01-regelwerk/army-composition.md` §structure, §player-agency | Domain-Logik |
| 6 | `DATA_RULES_G2.md` §1.1 (Modellgrenze) | Roster sind vorvalidiert |
| 7 | `GOLDEN_ACTIONS_G2.md` G2-A3, G2-A4 (VOLL) | P1/P2-Auswahl |

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Typ | Aktion | IST-Zeilen* | SOLL-Zeilen | Δ |
|-------|-----|--------|:---:|:---:|:---:|
| `src/state/game-state.ts` | State (Limit 300 Z) | ÄNDERN | ~185 | ~220 | +35 |
| `src/state/__tests__/game-state.selection.test.ts` | Test (Limit 200 Z) | NEU | 0 | ~100 | +100 |

> *IST-Zeilen nach G2-B (LOAD_ROSTERS-Reducer). G2-B fügt ~50 Z zu game-state.ts hinzu (135→~185).

### ERWARTETE EXPORTE/SCHLUESSEL

**`src/state/game-state.ts` — NEUE Exporte:**
- `selectActivePlayer(state: AppState): 'P1' | 'P2'` — aktiver Spieler basierend auf confirmedP1/confirmedP2

**`src/state/game-state.ts` — GEÄNDERTE Exporte (Verhalten, NICHT Signatur):**
- `reduceAppState(state, action)` — NEUE Reducer-Cases: NAVIGATE_TO `'army-selection'` (kein Identity mehr), `SELECT_ARMY`, `CONFIRM_ARMY`

**`src/state/game-state.ts` — NEUE interne Hilfsfunktion (NICHT exportiert):**
- `getPlayerIndex(playerId: string): number` — 0 für P1, 1 für P2; -1 für ungültig

**BESTEHENDE Exporte, die UNVERÄNDERT bleiben müssen:**
- `CAPABILITY_MANIFEST`, `createInitialState()`
- `selectCurrentScreen()`, `selectCapabilityState()`, `selectIsReadOnly()`, `selectTransientMessage()`
- Alle bestehenden Reducer-Cases (VIEW_CAPABILITY_STATUS, ACTIVATE_CAPABILITY, NAVIGATE_TO start/foundation-capability-status, DISMISS_TRANSIENT, LOAD_ROSTERS)

### ERLAUBTE NEBENPRODUKTE

| Datei | Begründung |
|-------|------------|
| `src/state/__tests__/game-state.selection.test.ts` (NEU) | Separation-of-Concerns: Selection-Tests in eigener Datei wegen 200-Z-Limit |

**KEINE weiteren Dateien.** Insbesondere NICHT:
- `src/domain/types.ts` (gehört zu G2-A, bereits erledigt)
- `src/engine/army/roster-loader.ts` (gehört zu G2-B)
- `src/state/__tests__/game-state.test.ts` (185/200 Z — NICHT anfassen, gehört zu G0/G1/G2-A/G2-B)
- `src/ui/army-selection.ts` (gehört zu G2-D)
- `src/main.ts` (gehört zu G2-E)
- `src/state/__tests__/game-state.validation.test.ts` (gehört zu G2-C-B)

### ERWARTETE AENDERUNGEN

**A. `src/state/game-state.ts` (+35 Z) — NACH bestehenden Reducer-Cases einfügen:**

1. **NAVIGATE_TO `'army-selection'`** (KEIN Identity mehr):
   - `case 'NAVIGATE_TO'` im bestehenden switch erweitern: `if (action.screen === 'army-selection')` → `currentScreen: 'army-selection'`, `readOnly: false`, Auswahl-State zurücksetzen (`selectedRosterP1: null`, `selectedRosterP2: null`, `confirmedP1: false`, `confirmedP2: false`, `armyValidation: { status: 'invalid', diagnostics: [] }`)

2. **`SELECT_ARMY` Reducer-Case (NEU):**
   ```ts
   case 'SELECT_ARMY': {
     const playerIndex = getPlayerIndex(action.playerId);
     if (playerIndex === -1) return state; // ungültiger playerId
     // rosterId muss in availableRosters existieren
     if (!state.availableRosters.some(r => r.rosterId === action.rosterId)) return state;
      // Spiegelmatch erlaubt: P1 und P2 dürfen dieselbe rosterId wählen (Hotseat)
     const newPlayers = state.players.map((p, i) =>
       i === playerIndex ? { ...p, armyId: action.rosterId } : p
     );
     return {
       ...state,
       players: newPlayers,
       ui: {
         ...state.ui,
         [playerIndex === 0 ? 'selectedRosterP1' : 'selectedRosterP2']: action.rosterId,
         armyValidation: validateArmies({ ...state, players: newPlayers, ui: { ...state.ui,
           [playerIndex === 0 ? 'selectedRosterP1' : 'selectedRosterP2']: action.rosterId } }),
       },
     };
   }
   ```

3. **`CONFIRM_ARMY` Reducer-Case (NEU):**
   ```ts
   case 'CONFIRM_ARMY': {
     const playerIndex = getPlayerIndex(action.playerId);
     if (playerIndex === -1) return state;
     // Spieler muss eine Auswahl getroffen haben
     const playerKey = playerIndex === 0 ? 'selectedRosterP1' : 'selectedRosterP2';
     if (state.ui[playerKey] === null) return state;
     return {
       ...state,
       ui: {
         ...state.ui,
         [playerIndex === 0 ? 'confirmedP1' : 'confirmedP2']: true,
       },
     };
   }
   ```

4. **`selectActivePlayer` Selector (NEU, exportiert):**
   ```ts
   export function selectActivePlayer(state: AppState): 'P1' | 'P2' {
     if (!state.ui.confirmedP1) return 'P1';
     if (!state.ui.confirmedP2) return 'P2';
     return 'P1'; // beide confirmed → P1 für eventuelle Änderungen
   }
   ```

**B. `src/state/__tests__/game-state.selection.test.ts` (NEU, ~100 Z):**

5. **Testblock: NAVIGATE_TO `'army-selection'` (kein Identity mehr)**
   - `NAVIGATE_TO('army-selection')` von `createInitialState()` → `currentScreen === 'army-selection'`, `readOnly === false`, State-Referenz neu (`not.toBe(oldState)`)
   - `NAVIGATE_TO('army-selection')` von State mit bestehender Auswahl → alle Auswahl-Felder zurückgesetzt (`selectedRosterP1: null`, `selectedRosterP2: null`, `confirmedP1: false`, `confirmedP2: false`)

6. **Testblock: `SELECT_ARMY` Valid Selection**
   - `SELECT_ARMY('P1', validRosterId)` → `state.ui.selectedRosterP1 === rosterId` + `state.players[0].armyId === rosterId`
   - `SELECT_ARMY('P2', validRosterId)` → `state.ui.selectedRosterP2 === rosterId` + `state.players[1].armyId === rosterId`
   - State-Referenz ist NEU (Immutability: `not.toBe(oldState)`)

7. **Testblock: `SELECT_ARMY` Defensive Cases**
   - `SELECT_ARMY('P3', ...)` → Identity (ungültiger playerId)
   - `SELECT_ARMY('P1', rosterIdNotInAvailableRosters)` → Identity
    - `SELECT_ARMY('P2', sameRosterAsP1)` → `state.ui.selectedRosterP2 === rosterId`, `state.players[1].armyId === rosterId` (Spiegelmatch erlaubt)

8. **Testblock: `CONFIRM_ARMY` Flow**
   - `CONFIRM_ARMY('P1')` nach P1-Auswahl → `confirmedP1 === true`, `selectActivePlayer === 'P2'`
   - `CONFIRM_ARMY('P2')` nach P2-Auswahl → `confirmedP2 === true`
   - `CONFIRM_ARMY('P1')` ohne Auswahl → Identity

9. **Testblock: Change-Flow (Auswahl ändern nach Confirm)**
   - P1 confirmed + erneutes `SELECT_ARMY('P1', otherRosterId)` → Auswahl geändert (nicht blockiert)
   - Nach Change: `selectedRosterP1 === newRosterId`, `players[0].armyId === newRosterId`

10. **Testblock: NAVIGATE_TO Reset**
    - State mit P1-Auswahl → `NAVIGATE_TO 'army-selection'` → `selectedRosterP1/P2: null`, `confirmedP1/P2: false`

11. **Testblock: selectActivePlayer**
    - Vor Confirm → `'P1'`
    - Nach P1-Confirm → `'P2'`
    - Nach P2-Confirm → `'P1'`

### ALLOWLIST (exakt — NUR diese Pfade darf der Worker ändern)

```
src/state/game-state.ts
src/state/__tests__/game-state.selection.test.ts
```

**KEINE weiteren Dateien.** Insbesondere NICHT:
- `src/domain/types.ts` (G2-A, unverändert lassen)
- `src/engine/army/roster-loader.ts` (G2-B, unverändert lassen)
- `src/ui/army-selection.ts` (G2-D)
- `src/main.ts` (G2-E)
- `src/state/__tests__/game-state.validation.test.ts` (gehört zu G2-C-B)
- `data/`, `schemas/`, `contracts/`, `specs/` (Spec-Artefakte)
- `package.json`, `tsconfig.json`, `vitest.config.ts`

---

## RELEVANTE CHECKS

| Check | Wer? | Kriterium |
|-------|------|-----------|
| `npm run typecheck` | @code-reviewer | 0 Fehler (I2) |
| `npm test` — game-state.selection.test.ts + game-state.test.ts (unverändert, Bestand) | @code-reviewer | 100% grün (I3) |
| Dateigrößen | @code-reviewer | game-state.ts ≤300 Z, selection.test.ts ≤200 Z |
| Immutability | @code-reviewer | Reducer geben NEUES Objekt zurück, `...state` Spread |
| Keine toten Code-Pfade (I6) | @code-reviewer | Alle neuen Cases erreichbar |
| Bestehende Tests weiterhin grün | @code-reviewer | game-state.test.ts 100% grün, keine Regression |
| I12-Verdrahtung | @code-reviewer | `selectActivePlayer` ist exportiert → UI verwendet in G2-D |
| I13 (data-testid) | — | N/A (kein UI-Code) |

---

## REVIEWER-LISTE

| Reviewer | Erforderlich? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ | tsc, tests, 200/300-Z-Limit, Immutability, bestehende Exporte |
| @rules-reviewer | ❌ | Keine `@rule factId`-Referenzen — keine Regel-Logik, nur State-Flow |
| @game-designer | ❌ | Kein UI-Code in G2-C-A |
| @visual-artist | ❌ | Kein DOM/CSS-Code |

---

## TEST-SZENARIEN (11 — alle in `game-state.selection.test.ts`)

> ⚠️ `src/state/__tests__/game-state.test.ts` (185 Z) wird NICHT geändert. Alle neuen Tests + der NAVIGATE_TO-Test (der den veralteten Identity-Test ablöst) gehen in die neue Datei.

1. **NAVIGATE_TO** `'army-selection'` von `createInitialState()` → `currentScreen === 'army-selection'`, `readOnly === false`, State-Referenz neu
2. **NAVIGATE_TO-Reset:** State mit bestehender Auswahl → `NAVIGATE_TO 'army-selection'` → `selectedRosterP1/P2: null`, `confirmedP1/P2: false`
3. `SELECT_ARMY('P1', validRosterId)` → `state.ui.selectedRosterP1 === rosterId`, `state.players[0].armyId === rosterId`, State-Referenz neu
4. `SELECT_ARMY('P2', validRosterId)` → `state.ui.selectedRosterP2 === rosterId`, `state.players[1].armyId === rosterId`
5. `SELECT_ARMY('P3', validRosterId)` → Identity (ungültiger playerId)
6. `SELECT_ARMY('P1', nonExistentRosterId)` → Identity (rosterId nicht in availableRosters)
7. `SELECT_ARMY('P2', sameRosterAsP1)` → `state.ui.selectedRosterP2 === rosterId`, `state.players[1].armyId === rosterId` (Spiegelmatch erlaubt)
8. `CONFIRM_ARMY('P1')` nach Auswahl → `confirmedP1 === true`, `selectActivePlayer === 'P2'`
9. `CONFIRM_ARMY('P1')` ohne vorherige Auswahl → Identity
10. P1 confirmed + `SELECT_ARMY('P1', otherRosterId)` → Auswahl ändert sich (Change-Flow)
11. `selectActivePlayer` → Vor Confirm `'P1'`, nach P1-Confirm `'P2'`, nach P2-Confirm `'P1'`

---

## ABHÄNGIGKEITEN

- **Benötigt:** G2-A (Types: SELECT_ARMY, CONFIRM_ARMY Actions, PrebuiltRoster, AppState.ui-Felder) + G2-B (Reducer `LOAD_ROSTERS` → `availableRosters` befüllt)
- **Sequentiell NACH:** G2-B
- **Benötigt von:** G2-C-B (START_SETUP hängt von SELECT_ARMY + CONFIRM_ARMY ab), G2-D (UI dispatched diese Actions), G2-E (Click-Handler vergibt diese Actions)

---

## DEFINITION OF DONE

- [ ] `npm run typecheck` = 0 Fehler
- [ ] `npm test` = 100% grün (game-state.test.ts unverändert grün + game-state.selection.test.ts 11 neue Tests grün)
- [ ] `src/state/__tests__/game-state.selection.test.ts` ≤ 200 Z (SOLL: ~100 Z)
- [ ] `src/state/game-state.ts` ≤ 300 Z (SOLL: ~220 Z)
- [ ] `reduceAppState` hat neue Cases `SELECT_ARMY` + `CONFIRM_ARMY`
- [ ] `NAVIGATE_TO 'army-selection'` ist KEIN Identity mehr (neuer Arm im bestehenden Case)
- [ ] `selectActivePlayer` exportiert und funktionsfähig
- [ ] Alle bestehenden Reducer-Cases + Selectoren unverändert
- [ ] Immutability: jeder mutierende Case gibt NEUES Objekt via Spread zurück
- [ ] Identity-Cases (invalid input) geben unveränderten State zurück
- [ ] `src/state/__tests__/game-state.test.ts` wurde NICHT geändert (git diff bestätigt 0 Änderungen)
- [ ] Keine neuen Dateien ausserhalb ALLOWLIST
- [ ] Keine Änderung an `src/domain/types.ts`, `src/engine/`, `src/ui/`
