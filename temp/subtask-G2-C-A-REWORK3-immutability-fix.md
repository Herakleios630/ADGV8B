# REWORK TASK CARD — G2-C-A-REWORK3: Immutability-Assertion Test 4 (P2-Auswahl)

@gate: G2
@subtask: G2-C-A-REWORK3
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@rework-for: G2-C-A (State-Selection)
@rework-reason: @code-reviewer Finding F2 (MINOR) aus FACT_MISMATCH_LOG.md — Test 4 (P2-SELECT_ARMY) in game-state.selection.test.ts hat nur 2 expect()-Aufrufe. P1-Test (Zeile 43-49) hat bereits `expect(nextState).not.toBe(base)` — P2-Test muss synchronisiert werden.
@rework-scope: NUR `src/state/__tests__/game-state.selection.test.ts` Zeile 52-55 — eine Zeile `expect(nextState).not.toBe(base)` einfügen. Keine weiteren Änderungen.

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | Status |
|-----------|------|-------|:------:|
| Kontext-Tokens (geschätzt) | ~3K | ~32K | ✅ |
| Output-Zeilen (geschätzt) | ~3 Z | ~200 Z | ✅ |
| Features | 1 (Immutability-Assertion ergänzen) | ≤2 | ✅ |
| Source-Dateien | 1 Test-Datei (`game-state.selection.test.ts`) | 1 Test | ✅ |
| Reviewer-Domänen | 1 | — | ✅ |

---

## QUELLEN

| # | Quelle | Relevanz |
|---|--------|----------|
| 1 | `FACT_MISMATCH_LOG.md` Z.427-432 — Finding F2 (MINOR): Test 4 nur 2 Assertions, Immutability fehlt | Autoritatives Finding |
| 2 | `temp/subtask-G2-C-A-state-selection.md` Z.196 (Immutability-Check gefordert: Reducer geben NEUES Objekt zurück) | Ursprüngliche Task-Definition |
| 3 | `temp/subtask-G2-C-A-state-selection.md` Z.148 (Erwartete Änderung: "State-Referenz ist NEU (Immutability: `not.toBe(oldState)`)") | Spec für Test 4 |
| 4 | `src/state/__tests__/game-state.selection.test.ts` Z.43-49 (P1-Test — Referenz: enthält bereits `expect(nextState).not.toBe(base)`) | Korrektes Vorbild |
| 5 | `src/state/__tests__/game-state.selection.test.ts` Z.51-56 (P2-Test — ZIEL: Immutability-Assertion fehlt) | Zu ändernde Stelle |
| 6 | `src/state/game-state.ts` (SELECT_ARMY-Reducer — gibt via Spread neues Objekt zurück) | IST-Verhalten, das der Test abbilden muss |

---

## FEHLERANALYSE

**Betroffener Test:** `src/state/__tests__/game-state.selection.test.ts` Zeile 51-56:

```ts
it('SELECT_ARMY("P2", valid) setzt selectedRosterP2 + players[1].armyId', () => {
    const base = stateWithRosters();
    const nextState = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P2', rosterId: ROSTER_BEDOUIN });
    expect(nextState.ui.selectedRosterP2).toBe(ROSTER_BEDOUIN);
    expect(nextState.players[1].armyId).toBe(ROSTER_BEDOUIN);
  });
```

**Vergleich mit P1-Test (Zeile 43-49 — korrekt):**

```ts
it('SELECT_ARMY("P1", valid) setzt selectedRosterP1 + players[0].armyId, neue Referenz', () => {
    const base = stateWithRosters();
    const nextState = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
    expect(nextState).not.toBe(base);                          // ← Immutability ✅
    expect(nextState.ui.selectedRosterP1).toBe(ROSTER_ASSYRIAN);
    expect(nextState.players[0].armyId).toBe(ROSTER_ASSYRIAN);
  });
```

**Ursache:** Der Worker hat den Immutability-Check nur für P1, nicht aber für P2 implementiert. Beide SELECT_ARMY-Aufrufe mutieren den State (neues Objekt via Spread), beide Tests müssen `expect(nextState).not.toBe(base)` enthalten.

**IST-Verhalten (Reducer):** `SELECT_ARMY('P2', valid)` gibt via `{ ...state, players: newPlayers, ui: { ...state.ui, selectedRosterP2: action.rosterId } }` ein NEUES Objekt zurück. `nextState !== base` ist immer `true`.

**SOLL-Verhalten (Test):** Der Test muss das IST-Verhalten abbilden und die Immutability des Reducers verifizieren.

**F1-KONTEXT (bereits fachlich korrekt — NICHT erneut ändern):**
F1 aus FACT_MISMATCH_LOG.md Z.412-425 betraf REWORK1 (`game-state.test.ts`): Der Worker überschritt den expliziten Scope (3 Änderungsblöcke statt 1). Die Extra-Änderungen (G2-A-Synchronisation von createInitialState/CAPABILITY_MANIFEST-Assertions) sind fachlich KORREKT und verhindern sonst brechende Tests. 163/163 Tests grün. F1 benötigt KEINE weitere Änderung.

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Typ | Aktion | IST-Zeilen | SOLL-Zeilen | Δ |
|-------|-----|--------|:---:|:---:|:---:|
| `src/state/__tests__/game-state.selection.test.ts` | Test (Limit 200 Z) | ÄNDERN (NUR nach Z.53 eine Zeile einfügen) | 120 | 121 | +1 |

### ERWARTETE EXPORTE/SCHLUESSEL

**Keine neuen Exporte.** Bestehende Imports bleiben unverändert:
- `describe`, `expect`, `it` aus `'vitest'`
- `createInitialState`, `reduceAppState`, `selectActivePlayer`, `selectCurrentScreen` aus `'../game-state'`
- `AppState` aus `'../../domain/types'`

**BESTEHENDE Tests, die UNVERÄNDERT bleiben müssen (11 von 12):**
- `NAVIGATE_TO army-selection` (2 Tests: Zeile 20-39)
- `SELECT_ARMY P1 valid` (Zeile 43-49) — bereits korrekt mit Immutability ✅
- `SELECT_ARMY P3 invalid` (Zeile 58-62)
- `SELECT_ARMY P1 nonExistentRosterId` (Zeile 64-68)
- `SELECT_ARMY P2 duplicate` (Zeile 70-75)
- `CONFIRM_ARMY` (2 Tests: Zeile 78-91)
- `Change-Flow` (1 Test: Zeile 94-104)
- `selectActivePlayer` (1 Test: Zeile 107-119)

### ERLAUBTE NEBENPRODUKTE

**KEINE.** Keine neuen Dateien. Keine Änderung an:
- `src/state/game-state.ts`
- `src/state/__tests__/game-state.test.ts`
- `src/state/__tests__/game-state.validation.test.ts`
- `src/__tests__/main.test.ts`
- `src/domain/types.ts`
- `src/main.ts`
- `src/engine/army/roster-loader.ts`
- `data/`, `schemas/`, `contracts/`, `specs/` (Spec-Artefakte)
- `package.json`, `tsconfig.json`, `vitest.config.ts`

### ERWARTETE AENDERUNGEN

**A. `src/state/__tests__/game-state.selection.test.ts` Zeile 52-55 — NACH Zeile 53 eine Zeile EINFÜGEN:**

VORHER (Zeile 51-56):
```ts
  it('SELECT_ARMY("P2", valid) setzt selectedRosterP2 + players[1].armyId', () => {
    const base = stateWithRosters();
    const nextState = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P2', rosterId: ROSTER_BEDOUIN });
    expect(nextState.ui.selectedRosterP2).toBe(ROSTER_BEDOUIN);
    expect(nextState.players[1].armyId).toBe(ROSTER_BEDOUIN);
  });
```

NACHHER (1 Zeile eingefügt nach `const nextState = ...`):
```ts
  it('SELECT_ARMY("P2", valid) setzt selectedRosterP2 + players[1].armyId, neue Referenz', () => {
    const base = stateWithRosters();
    const nextState = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P2', rosterId: ROSTER_BEDOUIN });
    expect(nextState).not.toBe(base);
    expect(nextState.ui.selectedRosterP2).toBe(ROSTER_BEDOUIN);
    expect(nextState.players[1].armyId).toBe(ROSTER_BEDOUIN);
  });
```

**Δ zu P1-Test:** Der Test-Name wird um `, neue Referenz` ergänzt (Konsistenz mit P1-Test Zeile 43). Inhaltlich ist die Änderung IDENTISCH zum bereits korrekten P1-Test (Z.46: `expect(nextState).not.toBe(base)`).

**Betroffene Zeilen:** Nur Zeile 51 (Test-Name aktualisieren) + eine neue Zeile nach Zeile 53 (Immutability-Assertion). Alle anderen 118 Zeilen bleiben UNVERÄNDERT.

### ALLOWLIST (exakt — NUR dieser Pfad darf geändert werden)

```
src/state/__tests__/game-state.selection.test.ts
```

**KEINE weiteren Dateien.** Insbesondere NICHT:
- `src/state/game-state.ts` (unverändert lassen — korrekt implementiert)
- `src/state/__tests__/game-state.test.ts` (gehört zu REWORK1 — F1 bereits fachlich korrekt, NICHT erneut ändern)
- `src/__tests__/main.test.ts` (gehört zu REWORK2)
- `src/main.ts` (gehört zu G2-E)
- `src/domain/types.ts` (G2-A, unverändert lassen)
- `data/`, `schemas/`, `contracts/`, `specs/` (Spec-Artefakte)
- `package.json`, `tsconfig.json`, `vitest.config.ts`

---

## RELEVANTE CHECKS

| Check | Wer? | Kriterium |
|-------|------|-----------|
| `npm run typecheck` | @code-reviewer | 0 Fehler (I2) |
| `npm test` — game-state.selection.test.ts | @code-reviewer | 12/12 Tests grün (I3) |
| `npm test` — ALLE Test-Dateien | @code-reviewer | 163/163 Tests grün (unverändert, nur Assertion hinzugefügt) |
| Dateigrößen | @code-reviewer | game-state.selection.test.ts ≤200 Z (SOLL: ~121 Z) |
| Immutability | @code-reviewer | P2-Test hat jetzt `expect(nextState).not.toBe(base)` |
| Keine toten Code-Pfade (I6) | @code-reviewer | N/A (nur Test-Assertion) |
| P1-Test UNVERÄNDERT | @code-reviewer | Zeile 43-49 weiterhin 3 Assertions inkl. Immutability |
| Alle anderen 11 Tests UNVERÄNDERT | @code-reviewer | Keine Regression |

---

## TEST-SZENARIO (1 ersetzter Test)

> **VORHER:** `SELECT_ARMY("P2", valid)` → 2 Assertions (selectedRosterP2, players[1].armyId) — KEINE Immutability-Prüfung
>
> **NACHHER:** `SELECT_ARMY("P2", valid)` → 3 Assertions (+ `expect(nextState).not.toBe(base)`) — Immutability verifiziert wie bei P1

**Keine neuen Tests.** Nur Assertion-Ergänzung im bestehenden Test-Slot.

---

## F1-DOKUMENTATION (bereits fachlich korrekt — KEINE Änderung)

**F1 (MINOR) aus FACT_MISMATCH_LOG.md Z.412-425: REWORK1 Scope-Überschreitung**

REWORK1 (`temp/subtask-G2-C-A-REWORK1-test-state-sync.md`) hatte expliziten Scope "NUR game-state.test.ts Zeile 88-92 ersetzen". Der Worker führte 3 Änderungsblöcke aus (Z.36-40: createInitialState-Assertion sync, Z.88-95: NAVIGATE_TO-Assertion, Z.171-182: CAPABILITY_MANIFEST readOnly-Assertion sync).

**Bewertung:** Die Extra-Änderungen sind FACHLICH KORREKT:
- G2-A änderte `createInitialState` (2 Players, CAPABILITY_MANIFEST `army-selection: 'playable'`)
- Ohne diese Syncs wären die Tests gebrochen
- 163/163 Tests grün nach REWORK1

**Status:** ✅ FACH KORREKT. Keine weitere Änderung erforderlich. Kein eigener Rework.
Diese Dokumentation dient als abschließende F1-Bewertung.

---

## ABHÄNGIGKEITEN

- **Benötigt:** G2-C-A (Reducer-Code ist bereits korrekt implementiert — SELECT_ARMY gibt via Spread neues Objekt zurück)
- **Sequentiell NACH:** G2-C-A, REWORK1, REWORK2 (alle completed)
- **Parallel mit:** KEINEM — letzter verbleibender Rework für G2-C-A, danach ist das Gate review-clean
- **Benötigt von:** KEINEM weiteren Subtask. Alle nachfolgenden Tasks (G2-C-B, G2-D, G2-E) arbeiten auf anderen Dateien.

---

## REVIEWER-LISTE

| Reviewer | Erforderlich? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ | tsc, npm test 100% grün, 200-Z-Limit, Immutability-Assertion, bestehende Tests unverändert |
| @rules-reviewer | ❌ | Keine `@rule factId`-Referenzen — nur Test-Assertions |
| @game-designer | ❌ | Kein UI-Code |
| @visual-artist | ❌ | Kein DOM/CSS-Code |

---

## DEFINITION OF DONE

- [ ] `npm run typecheck` = 0 Fehler
- [ ] `npm test` = 163/163 Tests grün (unverändert, P2-Test hat jetzt 3 Assertions)
- [ ] `src/state/__tests__/game-state.selection.test.ts` ≤ 200 Z (SOLL: ~121 Z)
- [ ] P2-Test (Zeile 51-57) enthält `expect(nextState).not.toBe(base)` als erste Assertion
- [ ] P2-Test-Name enthält `, neue Referenz` (Konsistenz mit P1-Test)
- [ ] P1-Test (Zeile 43-49) UNVERÄNDERT mit 3 Assertions inkl. Immutability
- [ ] Alle anderen 11 Tests in game-state.selection.test.ts UNVERÄNDERT und weiterhin grün
- [ ] `game-state.selection.test.ts` wurde NUR in Zeile 51 + eine neue Zeile nach 53 geändert (git diff bestätigt +2 Zeilen)
- [ ] `FACT_MISMATCH_LOG.md` wurde NICHT geändert (F2-Eintrag bleibt als historisches Finding)
- [ ] `src/state/game-state.ts` wurde NICHT geändert
- [ ] Keine neuen Dateien ausserhalb ALLOWLIST
