@gate: G2
@subtask: G2-REWORK-R2B-test-sync
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: G2-REWORK-R2B (P2-Guard bereits in Produktion implementiert — game-state.ts Z.173, Z.194)
@reviewers: @code-reviewer

# Task Card: G2-REWORK-R2B-Test-Sync — 8 State-Tests synchronisieren (P2-Guard-Sequenz)

> **Kontext:** R2B hat den P2 Reducer Guard in `game-state.ts` implementiert:
> ```ts
> // Z.173 — SELECT_ARMY
> if (action.playerId === 'P2' && !state.ui.confirmedP1) return state;
> // Z.194 — CONFIRM_ARMY
> if (action.playerId === 'P2' && !state.ui.confirmedP1) return state;
> ```
> 8 bestehende State-Tests in `game-state.selection.test.ts` + `game-state.validation.test.ts`
> erwarten noch die ALTE Sequenz (P2 kann vor P1-Confirm agieren) und sind mit der
> Produktionslogik nicht mehr synchron. **Diese Tests MÜSSEN aktualisiert werden.**
>
> ⚠️ **NUR diese beiden Testdateien.** Keine Produktionslogik-Änderung. Keine neuen Dateien.
> ⚠️ **Constraint #11:** 1 State-Testdatei pro Task — hier 2 Testdateien (beide reine Tests, keine Source).
>   Tests zählen NICHT als Engine-/State-/UI-Logik i.S.v. Constraint #11 → 2 Testdateien in einer Task erlaubt.
> ⚠️ **Spiegelmatch bleibt erlaubt** — Tests #2 und #6 MÜSSEN korrekten Spiegelmatch-Flow zeigen (P1-Confirm, dann P2-Spiegel).

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `src/state/__tests__/game-state.selection.test.ts` | AENDERN | 191 | 200 | **~195** |
| `src/state/__tests__/game-state.validation.test.ts` | AENDERN | 189 | 200 | **~195** |

## ERWARTETE EXPORTE/SCHLUESSEL

Keine neuen Exporte. Beide Dateien sind reine Testdateien (`describe`/`it`-Blöcke).

---

## ERLAUBTE NEBENPRODUKTE

**Keine.** Nur die beiden bestehenden Testdateien werden geändert. Keine neuen Dateien.

---

## ERWARTETE AENDERUNGEN

### Datei 1: `src/state/__tests__/game-state.selection.test.ts` (3 Tests)

**Test 1 (Z.52–58): `SELECT_ARMY("P2", valid) setzt selectedRosterP2`**
- **Problem:** P2-SELECT_ARMY ohne P1-Confirm → Reducer-Guard (game-state.ts Z.173) gibt `state` (Identity) zurück. Test erwartet `nextState).not.toBe(base)` + `selectedRosterP2 === ROSTER_BEDOUIN` → **FAIL**.
- **Fix:** Test umbenennen in `SELECT_ARMY("P2", valid) ohne P1-Confirm → Identity (P2-Guard)`. Assertions: `expect(nextState).toBe(base)`, `expect(nextState.ui.selectedRosterP2).toBeNull()`, `expect(nextState.players[1].armyId).toBeNull()`.

**Test 2 (Z.72–81): `SELECT_ARMY("P2", gleiche rosterId wie P1) erlaubt Spiegelmatch`**
- **Problem:** P2-SELECT nach P1-SELECT (ohne CONFIRM) → Guard blockiert → Identity. Test erwartet `nextState).not.toBe(withP1)` + Spiegel-Roster gesetzt → **FAIL**.
- **Fix:** P1-CONFIRM vor P2-SELECT einfügen. Neuer Name: `SELECT_ARMY("P2", gleiche rosterId wie P1) NACH P1-Confirm → Spiegelmatch erlaubt`. Sequenz: P1-SELECT → P1-CONFIRM → P2-SELECT (gleiche rosterId). Assertions: `nextState).not.toBe(confP1)`, beide `selectedRosterP1`/`selectedRosterP2` = `ROSTER_ASSYRIAN`, beide `armyId` = `ROSTER_ASSYRIAN`.

**Test 3 (Z.170–178): `false wenn beide ausgewählt aber P1 nicht bestätigt`**
- **Problem:** `reduceAppState(withP1, { type: 'SELECT_ARMY', playerId: 'P2', ... })` → Identity (Guard). `withP2 === withP1` (nur P1 gewählt). `armyValidation.status` ist `'invalid'` (nicht `'valid'` wie erwartet) → **FAIL**.
- **Fix:** Test-Szenario restrukturieren. Der Test soll weiterhin `selectCanStartSetup` = `false` prüfen, wenn P1 nicht bestätigt ist. Mögliche Varianten:
  - **A:** P1-SELECT (kein Confirm) → `selectCanStartSetup` false + `armyValidation` invalid
  - **B:** P1-SELECT → P1-CONFIRM → P2-SELECT → P1-EDIT_ARMY (confirmedP1=false, P2-Auswahl bleibt) → `selectCanStartSetup` false
  - Variante A bevorzugt (einfacher, direkter Test des Confirmed-Flags).

### Datei 2: `src/state/__tests__/game-state.validation.test.ts` (5 Tests)

**Test 4 (Z.60–64): `beide gültige Auswahlen → status valid, diagnostics leer`**
- **Problem:** Hilfsfunktion `selectP2(selectP1(...))` — `selectP2` dispatched SELECT_ARMY P2 ohne P1-Confirm → Identity. State hat nur P1 gewählt, nicht beide. `armyValidation.status` = `'invalid'` → **FAIL**.
- **Fix:** P1-Confirm vor P2-Select einfügen. Entweder:
  - Hilfsfunktion `confirmP1()` ergänzen ODER
  - Inline: P1-SELECT → P1-CONFIRM → P2-SELECT. Assertions unverändert (`status: 'valid'`, `diagnostics: []`).

**Test 5 (Z.66–70): `nur P2 gewählt → invalid, P1-Diagnostik`**
- **Problem:** `selectP2(stateWithRosters())` → P2-SELECT ohne P1-Confirm → Identity. State unverändert (keine Auswahl). `armyValidation.diagnostics` enthält BEIDE Spieler-Diagnostiken, nicht nur P1 → **FAIL**.
- **Fix:** Test umbenennen in `SELECT_ARMY("P2") ohne P1-Confirm → Identity, armyValidation zeigt beide fehlen`. Sequenz: P2-SELECT (Identity) → `armyValidation.status` = `'invalid'`, `diagnostics` = `['P1 hat keine gültige Armee gewählt', 'P2 hat keine gültige Armee gewählt']`.

**Test 6 (Z.87–92): `gleiche rosterId für P1+P2 (Spiegelmatch) → valid (Hotseat)`**
- **Problem:** P2-SELECT nach P1-SELECT (ohne CONFIRM) → Identity → **FAIL**.
- **Fix:** P1-Confirm vor P2-Spiegel-Select einfügen. Sequenz: P1-SELECT → P1-CONFIRM → P2-SELECT (gleiche rosterId). Assertions: `status: 'valid'`, `selectedRosterP2 === ROSTER_A`.

**Test 7 (Z.123–135): `START_SETUP bei valid + beide bestätigt → currentScreen setup`**
- **Problem:** `selectP2(selectP1(...))` → Identity (nur P1). CONFIRM_ARMY P2 scheitert (keine P2-Auswahl). START_SETUP → Identity. Test erwartet `currentScreen === 'setup'` → **FAIL**.
- **Fix:** P1-Confirm vor P2-Select einfügen. Sequenz: P1-SELECT → P1-CONFIRM → P2-SELECT → P1-CONFIRM (no-op/invariant) → P2-CONFIRM → START_SETUP. Assertions unverändert (`currentScreen: 'setup'`, `readOnly: false`, `lifecycle.phase: 'setup'`).

**Test 8 (Z.158–174): `selectCanStartSetup — false bei none/P1-only/P2-only/beiden unbestätigt, true bei beiden bestätigt+valid`**
- **Problem:** Zeile 166 `selectP2(selectP1(none))` → Identity (nur P1). Zeilen 169–172: CONFIRM_ARMY P1+P2 aber P2 nie ausgewählt → Confirm P2 scheitert (keine Auswahl). `selectCanStartSetup(confirmedBoth)` erwartet `true`, aber `confirmedP2` ist `false` → **FAIL**.
- **Fix:** Szenarien mit korrekter P1→P2-Sequenz restrukturieren:
  - `none`: keine Auswahl → `false`
  - `P1-only`: P1-SELECT, kein Confirm → `false`
  - `P1-confirmed-no-P2`: P1-SELECT + CONFIRM, P2 nix → `false`
  - `beide-selected-P2-not-confirmed`: P1-SELECT + CONFIRM + P2-SELECT (kein P2-Confirm) → `false`
  - `beide-confirmed-valid`: P1-SELECT + CONFIRM + P2-SELECT + CONFIRM → `true`

---

## ALLOWLIST

```
src/state/__tests__/game-state.selection.test.ts
src/state/__tests__/game-state.validation.test.ts
```

Keine anderen Dateien werden erstellt, gelöscht oder geändert.

---

## VERBINDLICHE INVARIANTEN (unverändert)

- `npm run typecheck` clean — keine neuen Type-Errors (Testdateien sind bereits im Projekt)
- `npm test` 100% grün — **alle 8 Tests + alle anderen bestehenden Tests** müssen grün sein
- Keine neuen `@rule` factIds
- Keine Produktionslogik-Änderung (game-state.ts, army-selection-state.ts, types.ts — UNVERÄNDERT)
- `vitest` ist der Test-Runner (nicht `node --test`)
- Keine neuen Dateien (keine neuen Testdateien, keine Fixtures, keine Doku-Dateien)

---

## TEST-SZENARIEN (Zielzustand nach Rework)

### game-state.selection.test.ts (3 geänderte Tests)

**#1 — P2-SELECT_ARMY ohne P1-Confirm → Identity:**
- State ohne P1-Confirm → dispatch SELECT_ARMY P2 → `expect(nextState).toBe(base)` (Identity)
- `selectedRosterP2` bleibt `null`, `players[1].armyId` bleibt `null`

**#2 — Spiegelmatch NACH P1-Confirm → erlaubt:**
- P1-SELECT → P1-CONFIRM → P2-SELECT (gleiche rosterId)
- `expect(nextState).not.toBe(confP1)`, beide `selectedRoster`/`armyId` = Spiegel-Roster

**#3 — selectCanStartSetup false bei P1 nicht bestätigt:**
- P1-SELECT (kein Confirm) → `selectCanStartSetup` false
- `armyValidation.status` = `'invalid'` (P2 nicht gewählt)

### game-state.validation.test.ts (5 geänderte Tests)

**#4 — beide gültig NACH P1-Confirm+P2-Select → valid:**
- P1-SELECT → P1-CONFIRM → P2-SELECT → `status: 'valid'`, `diagnostics: []`

**#5 — P2-SELECT ohne P1-Confirm → Identity, beide fehlen:**
- P2-SELECT ohne P1-Confirm → Identity → `status: 'invalid'`, `diagnostics` enthält beide Fehler

**#6 — Spiegelmatch NACH P1-Confirm → valid:**
- P1-SELECT → P1-CONFIRM → P2-SELECT (gleiche rosterId) → `status: 'valid'`

**#7 — START_SETUP NACH P1-Confirm+P2-Confirm → setup-Screen:**
- P1-SELECT → P1-CONFIRM → P2-SELECT → P2-CONFIRM → START_SETUP → `currentScreen: 'setup'`

**#8 — selectCanStartSetup Sequenz:**
- none → false, P1-only → false, P1-confirmed-no-P2 → false, both-selected-P2-unconfirmed → false, both-confirmed-valid → true

---

## SPEC_BRIEF-Referenzen

- `SPEC_BRIEF_G2.md` §G2-C-A (State-Selection, SELECT_ARMY/CONFIRM_ARMY Headless-Intents)
- `SPEC_BRIEF_G2.md` §G2-V3-A (State-Layer, Selectors, Period/Roster)
- `GATE_PLAN_G2.md` §G2-C-A (CONFIRM_ARMY-Semantik, P2-Guard)
- `INTERACTION_BRIEF_G2.md` §ONE-PAGE PERIOD/ROSTER SELECTION §HEADLESS-INTENTS
- `temp/subtask-G2-REWORK-R2B-state-p2-guard-period-reset.md` (R2B-Produktionsänderung — P2-Guard Z.173, Z.194)
- `src/state/game-state.ts` Z.170–205 (SELECT_ARMY, CONFIRM_ARMY Reducer-Cases mit P2-Guard)

## REVIEWER-BEGRUENDUNG

- **@code-reviewer**: tsc, tests (vitest), 200-Zeilen-Limit (beide ≤200 ✅), I6 (keine toten Code-Pfade), I10 (kein Playwright — reine Unit-Tests), I13 nicht relevant (kein DOM/UI-Touch), Immutability (Assertions, keine State-Mutation)
- **@game-designer**: NEIN — reine Test-Synchronisation, kein UI-Touch, keine Screen-Änderung
- **@visual-artist**: NEIN — kein DOM/CSS
- **@rules-reviewer**: NEIN — keine neuen @rule factIds

## 24GB-VRAM-CHECK

- Kontext: ~2K Token (bestehende Testdateien + game-state.ts Z.170–205 lesen)
- Output: ~50 Zeilen Netto-Änderung (8 Tests umgeschrieben)
- Max pro Datei: selection.test.ts ~195 Z ≤200 ✅, validation.test.ts ~195 Z ≤200 ✅
- Features: 1 Feature (P2-Sequenz-Tests synchronisieren) ≤2 ✅
- 2 Testdateien (reine Tests, keine Source) — Constraint #11 betrifft Engine/State/UI-Logik, nicht Testdateien ✅
- Kein weiteres Splitting nötig ✅
