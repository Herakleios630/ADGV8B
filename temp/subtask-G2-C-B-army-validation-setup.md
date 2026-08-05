# TASK CARD — G2-C-B: Army-Validation + START_SETUP

@gate: G2
@subtask: G2-C-B
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@split-reason: SIZE-CHECK-FAIL — game-state.test.ts 185/200 Z, G2-C plant +120 Z → 305 Z > 200 Z Limit

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | Status |
|-----------|------|-------|:------:|
| Kontext-Tokens (geschätzt) | ~8K | ~32K | ✅ |
| Output-Zeilen (Summe) | ~115 Z | ~200 Z | ✅ |
| Features | 1 | ≤2 | ✅ |
| Source-Dateien (Logik) | 1 (game-state.ts) | 1 | ✅ |
| Reviewer-Domänen | 1 | — | ✅ |

---

## QUELLEN (SPEC_BRIEF_G2.md §G2-C + GATE_PLAN_G2.md §G2-C)

| # | Quelle | Relevanz |
|---|--------|----------|
| 1 | `SPEC_BRIEF_G2.md` §G2-C (START_SETUP, validateArmies, Selectors) | Autoritative Kurz-Spec |
| 2 | `GATE_PLAN_G2.md` §G2-C (Tests 4-6, Validierungslogik) | Subtask-Definition |
| 3 | `INTERACTION_BRIEF_G2.md` §P1-/P2-FLOW (HEADLESS-INTENTS: VALIDATE_ARMIES, START_SETUP) | Validation + Setup Intent→State |
| 4 | `specs/04-product/screen-flows.md` §1, §3 | ARMY-SELECTION → SETUP Transition |
| 5 | `specs/01-regelwerk/army-composition.md` §structure, §budget | Validierungsregeln (200 Pkt, 3 Corps, 1 CiC) |
| 6 | `specs/01-regelwerk/standard-200.md` §project-default | 200-Punkte + 3-Corps-Constraint |
| 7 | `DATA_RULES_G2.md` §1.1 (Modellgrenze) | Roster vorvalidiert, G2-Validation = Struktur-Check |
| 8 | `GOLDEN_ACTIONS_G2.md` G2-A5 (AUTO), G2-A6 (VOLL) | Army-Validierung + Setup-Start |

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Typ | Aktion | IST-Zeilen* | SOLL-Zeilen | Δ |
|-------|-----|--------|:---:|:---:|:---:|
| `src/state/game-state.ts` | State (Limit 300 Z) | ÄNDERN | ~220 | ~245 | +25 |
| `src/state/__tests__/game-state.validation.test.ts` | Test (Limit 200 Z) | NEU | 0 | ~90 | +90 |

> *IST-Zeilen nach G2-C-A. G2-C-A fügt ~35 Z zu game-state.ts hinzu (~185→~220).

### ERWARTETE EXPORTE/SCHLUESSEL

**`src/state/game-state.ts` — NEUE Exporte:**
- `selectArmyValidation(state: AppState): ArmyValidationStatus` — Validierungsstatus + Diagnostik
- `selectCanStartSetup(state: AppState): boolean` — true wenn beide Auswahlen valide

**`src/state/game-state.ts` — GEÄNDERTE Exporte (Verhalten, NICHT Signatur):**
- `reduceAppState(state, action)` — NEUER Reducer-Case: `START_SETUP`

**`src/state/game-state.ts` — NEUE interne Hilfsfunktion (NICHT exportiert):**
- `validateArmies(state: AppState): ArmyValidationStatus` — Prüft beide Auswahlen gegen Roster-Daten

**BESTEHENDE Exporte, die UNVERÄNDERT bleiben müssen:**
- `CAPABILITY_MANIFEST`, `createInitialState()`, `selectActivePlayer()`
- `selectCurrentScreen()`, `selectCapabilityState()`, `selectIsReadOnly()`, `selectTransientMessage()`
- Alle bestehenden Reducer-Cases (VIEW_CAPABILITY_STATUS, ACTIVATE_CAPABILITY, NAVIGATE_TO, DISMISS_TRANSIENT, LOAD_ROSTERS, SELECT_ARMY, CONFIRM_ARMY)

### ERLAUBTE NEBENPRODUKTE

| Datei | Begründung |
|-------|------------|
| `src/state/__tests__/game-state.validation.test.ts` (NEU) | Separation-of-Concerns: Validation/Setup-Tests in eigener Datei wegen 200-Z-Limit |

**KEINE weiteren Dateien.** Insbesondere NICHT:
- `src/domain/types.ts` (G2-A, unverändert)
- `src/engine/army/roster-loader.ts` (G2-B, unverändert)
- `src/state/__tests__/game-state.test.ts` (185/200 Z — wird von KEINEM G2-C-Subtask geändert, NICHT anfassen)
- `src/state/__tests__/game-state.selection.test.ts` (G2-C-A erstellt, in G2-C-B NICHT anfassen)
- `src/ui/army-selection.ts` (G2-D)
- `src/main.ts` (G2-E)

### ERWARTETE AENDERUNGEN

**A. `src/state/game-state.ts` (+25 Z) — NACH G2-C-A-Änderungen:**

1. **`validateArmies` Hilfsfunktion (NEU, NICHT exportiert):**
   ```ts
   function validateArmies(state: AppState): ArmyValidationStatus {
     const p1RosterId = state.ui.selectedRosterP1;
     const p2RosterId = state.ui.selectedRosterP2;
     const p1Roster = state.availableRosters.find(r => r.rosterId === p1RosterId);
     const p2Roster = state.availableRosters.find(r => r.rosterId === p2RosterId);
     const diagnostics: string[] = [];
     if (!p1RosterId || !p1Roster) {
       diagnostics.push('P1 hat keine gültige Armee gewählt');
     } else {
       if (p1Roster.points !== 200) diagnostics.push('P1-Armee hat nicht 200 Punkte');
       if (p1Roster.corps.length !== 3) diagnostics.push('P1-Armee hat nicht 3 Corps');
       const p1CicCount = p1Roster.corps.filter(c => c.commander.isCic).length;
       if (p1CicCount !== 1) diagnostics.push(`P1-Armee hat ${p1CicCount} CiC (erwartet: 1)`);
     }
     if (!p2RosterId || !p2Roster) {
       diagnostics.push('P2 hat keine gültige Armee gewählt');
     } else {
       if (p2Roster.points !== 200) diagnostics.push('P2-Armee hat nicht 200 Punkte');
       if (p2Roster.corps.length !== 3) diagnostics.push('P2-Armee hat nicht 3 Corps');
       const p2CicCount = p2Roster.corps.filter(c => c.commander.isCic).length;
       if (p2CicCount !== 1) diagnostics.push(`P2-Armee hat ${p2CicCount} CiC (erwartet: 1)`);
     }
     // Doppelte Armee-Wahl ist erlaubt (beide Spieler dürfen gleiche Armee wählen —
     // das ist eine Design-Entscheidung für Hotseat)
     return {
       status: diagnostics.length === 0 ? 'valid' : 'invalid',
       diagnostics,
     };
   }
   ```

2. **`START_SETUP` Reducer-Case (NEU):**
   ```ts
   case 'START_SETUP': {
     const validation = validateArmies(state);
     if (validation.status !== 'valid') return state; // Invalid → Identity
     return {
       ...state,
       ui: {
         ...state.ui,
         currentScreen: 'setup',
         readOnly: false,
         armyValidation: validation,
       },
       lifecycle: {
         ...state.lifecycle,
         phase: 'setup',
       },
     };
   }
   ```

3. **`selectArmyValidation` Selector (NEU, exportiert):**
   ```ts
   export function selectArmyValidation(state: AppState): ArmyValidationStatus {
     return state.ui.armyValidation;
   }
   ```

4. **`selectCanStartSetup` Selector (NEU, exportiert):**
   ```ts
   export function selectCanStartSetup(state: AppState): boolean {
     return state.ui.armyValidation.status === 'valid';
   }
   ```

5. **Bestehende `SELECT_ARMY`/`CONFIRM_ARMY` Cases erweitern** (G2-C-A-Code):
   - In `SELECT_ARMY`: `armyValidation`-Update nach State-Änderung muss `validateArmies()` aufrufen (nicht `state.ui.armyValidation` unverändert lassen)
   - ⚠️ G2-C-A hat bereits ein `armyValidation`-Update in SELECT_ARMY — dieser Code muss `validateArmies()` verwenden. Falls G2-C-A einen Stub verwendet hat → hier durch korrekten `validateArmies()`-Aufruf ersetzen.

**B. `src/state/__tests__/game-state.validation.test.ts` (NEU, ~90 Z):**

> ⚠️ Diese Tests benötigen `availableRosters` mit mindestens 2 gültigen PrebuiltRoster-Objekten. Der Test erstellt Mock-Roster-Objekte (nicht echte JSON-Daten) mit den Mindest-Pflichtfeldern (`rosterId`, `points: 200`, `corps: [...]` mit 3 Corps, genau 1 CiC). Die Mock-Roster sind minimal — nur das, was `validateArmies` tatsächlich prüft.

6. **Testblock: `validateArmies` — beide gültig**
   - State mit P1+P2 haben beide eine valide rosterId in `availableRosters` → `status === 'valid'`, `diagnostics === []`

7. **Testblock: `validateArmies` — P1 fehlt**
   - State mit nur P2 gewählt → `status === 'invalid'`, `diagnostics` enthält "P1 hat keine gültige Armee gewählt"

8. **Testblock: `validateArmies` — P2 fehlt**
   - State mit nur P1 gewählt → `status === 'invalid'`, `diagnostics` enthält "P2 hat keine gültige Armee gewählt"

9. **Testblock: `validateArmies` — beide fehlen**
   - State ohne Auswahlen → `status === 'invalid'`, `diagnostics` enthält beide Meldungen

10. **Testblock: `START_SETUP` bei valid**
    - State mit beiden validen Auswahlen → `START_SETUP` → `currentScreen === 'setup'`, `readOnly === false`, `lifecycle.phase === 'setup'`, State-Referenz neu

11. **Testblock: `START_SETUP` bei invalid**
    - State mit nur P1 gewählt → `START_SETUP` → Identity (State unverändert)
    - State ohne Auswahlen → `START_SETUP` → Identity

12. **Testblock: `selectCanStartSetup`**
    - Ohne Auswahlen → `false`
    - Nur P1 → `false`
    - Nur P2 → `false`
    - Beide valide → `true`

13. **Testblock: `selectArmyValidation`**
    - Ohne Auswahlen → `status: 'invalid'`, `diagnostics.length > 0`
    - Beide valide → `status: 'valid'`, `diagnostics.length === 0`

### ALLOWLIST (exakt — NUR diese Pfade darf der Worker ändern)

```
src/state/game-state.ts
src/state/__tests__/game-state.validation.test.ts
```

**KEINE weiteren Dateien.** Insbesondere NICHT:
- `src/domain/types.ts` (G2-A)
- `src/engine/army/roster-loader.ts` (G2-B)
- `src/state/__tests__/game-state.test.ts` (185/200 Z — KEIN G2-C-Subtask ändert es, DARF NICHT anfassen)
- `src/state/__tests__/game-state.selection.test.ts` (G2-C-A erstellt — G2-C-B DARF es NICHT löschen/überschreiben)
- `src/ui/army-selection.ts` (G2-D)
- `src/main.ts` (G2-E)
- `data/`, `schemas/`, `contracts/`, `specs/` (Spec-Artefakte)
- `package.json`, `tsconfig.json`, `vitest.config.ts`

---

## RELEVANTE CHECKS

| Check | Wer? | Kriterium |
|-------|------|-----------|
| `npm run typecheck` | @code-reviewer | 0 Fehler (I2) |
| `npm test` — game-state.validation.test.ts + alle bestehenden Tests weiterhin grün | @code-reviewer | 100% grün (I3) |
| Dateigrößen | @code-reviewer | game-state.ts ≤300 Z, validation.test.ts ≤200 Z |
| Immutability | @code-reviewer | Reducer geben NEUES Objekt zurück; `validateArmies` ist pure function |
| Keine toten Code-Pfade (I6) | @code-reviewer | Alle neuen Cases + Selectoren erreichbar |
| Bestehende Tests weiterhin grün | @code-reviewer | Keine Regression in game-state.test.ts, selection.test.ts |
| I12-Verdrahtung | @code-reviewer | `selectArmyValidation`, `selectCanStartSetup` exportiert → UI verwendet in G2-D |
| I13 (data-testid) | — | N/A (kein UI-Code) |
| G2-C-A-Tests intakt | @code-reviewer | game-state.selection.test.ts weiterhin 100% grün (kein Überschreiben/Löschen) |

---

## REVIEWER-LISTE

| Reviewer | Erforderlich? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ | tsc, tests, 200/300-Z-Limit, Immutability, keine Regression in G2-C-A-Tests |
| @rules-reviewer | ❌ | Keine `@rule factId`-Referenzen im Code; Validierung basiert auf PrebuiltRoster-Typstruktur, nicht auf Regelwerk-Logik |
| @game-designer | ❌ | Kein UI-Code in G2-C-B |
| @visual-artist | ❌ | Kein DOM/CSS-Code |

---

## TEST-SZENARIEN (8 — in game-state.validation.test.ts)

1. `validateArmies` mit beiden validen Auswahlen → `status: 'valid'`, `diagnostics: []`
2. `validateArmies` mit nur P2 gewählt → `status: 'invalid'`, `diagnostics` enthält "P1 hat keine gültige Armee"
3. `validateArmies` mit nur P1 gewählt → `status: 'invalid'`, `diagnostics` enthält "P2 hat keine gültige Armee"
4. `validateArmies` ohne Auswahlen → `status: 'invalid'`, beide Spieler in `diagnostics`
5. `START_SETUP` bei valid → `currentScreen: 'setup'`, `readOnly: false`, `lifecycle.phase: 'setup'`, State-Referenz neu
6. `START_SETUP` bei invalid (nur P1) → Identity, `selectCanStartSetup === false`
7. `selectCanStartSetup` → korrekte Werte für alle Kombinationen (none, P1-only, P2-only, both)
8. `selectArmyValidation` → korrektes `ArmyValidationStatus`-Objekt für valid/invalid

---

## ABHÄNGIGKEITEN

- **Benötigt:** G2-A (Types: ArmyValidationStatus, START_SETUP Action, AppState.ui/setup ScreenId) + G2-B (Reducer LOAD_ROSTERS → availableRosters) + G2-C-A (SELECT_ARMY + CONFIRM_ARMY Reducer-Cases)
- **Sequentiell NACH:** G2-C-A
- **Benötigt von:** G2-D (UI liest `selectArmyValidation`, `selectCanStartSetup` für Button-Enable/Feedback), G2-E (Click-Handler dispatched START_SETUP)

---

## DEFINITION OF DONE

- [ ] `npm run typecheck` = 0 Fehler
- [ ] `npm test` = 100% grün (inkl. aller 8 neuen Tests + alle bestehenden Tests aus G0/G1/G2-A/G2-B/G2-C-A)
- [ ] `src/state/__tests__/game-state.validation.test.ts` ≤ 200 Z (SOLL: ~90 Z)
- [ ] `src/state/game-state.ts` ≤ 300 Z (SOLL: ~245 Z)
- [ ] `reduceAppState` hat neuen Case `START_SETUP`
- [ ] `validateArmies` prüft: beide gewählt, 200 Pkt, 3 Corps, genau 1 CiC
- [ ] `selectArmyValidation` exportiert und korrekt
- [ ] `selectCanStartSetup` exportiert und korrekt
- [ ] `START_SETUP` bei invalid → Identity (kein State-Change)
- [ ] `START_SETUP` bei valid → `currentScreen: 'setup'`, `lifecycle.phase: 'setup'`
- [ ] Doppelte Armee-Wahl (P1+P2 gleiche rosterId) ist ERLAUBT (Design-Entscheidung)
- [ ] Bestehende SELECT_ARMY/CONFIRM_ARMY-Cases aus G2-C-A weiterhin funktionsfähig
- [ ] Immutability: `validateArmies` ist pure function; Reducer gibt NEUES Objekt zurück
- [ ] Keine neuen Dateien ausserhalb ALLOWLIST
- [ ] Keine Änderung an `src/state/__tests__/game-state.test.ts` (185/200 Z, wird von KEINEM G2-C-Subtask geändert)
- [ ] Keine Änderung an `src/domain/types.ts`, `src/engine/`, `src/ui/`
