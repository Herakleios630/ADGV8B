# REWORK TASK CARD — G2-C-A-REWORK1: game-state.test.ts Identity-→Mutation-Test

@gate: G2
@subtask: G2-C-A-REWORK1
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@rework-for: G2-C-A (State-Selection)
@rework-reason: npm test 1/163 Fehlschlag in game-state.test.ts — NAVIGATE_TO('army-selection') ist nach G2-C-A KEIN Identity mehr, Test erwartet aber noch das alte G1-C-Verhalten
@rework-scope: NUR game-state.test.ts Zeile 88–92 ersetzen. Keine weiteren Tests anfassen.

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | Status |
|-----------|------|-------|:------:|
| Kontext-Tokens (geschätzt) | ~5K | ~32K | ✅ |
| Output-Zeilen (geschätzt) | ~15 Z | ~200 Z | ✅ |
| Features | 1 (Test-Assertion-Update) | ≤2 | ✅ |
| Source-Dateien | 1 Test-Datei (`game-state.test.ts`) | 1 Test | ✅ |
| Reviewer-Domänen | 1 | — | ✅ |

---

## QUELLEN

| # | Quelle | Relevanz |
|---|--------|----------|
| 1 | `SPEC_BRIEF_G2.md` §G2-C-A (NAVIGATE_TO 'army-selection' → KEIN Identity, State-Mutation) | Autoritative Kurz-Spec |
| 2 | `GATE_PLAN_G2.md` §G2-C-A Zeile 211: "NAVIGATE_TO 'army-selection' → State-Mutation (kein Identity mehr)" | Subtask-Definition |
| 3 | `src/state/__tests__/game-state.selection.test.ts` Zeile 10–20 — bereits korrekter Test für NAVIGATE_TO-Reset | Bestehender Referenztest (nicht duplizieren) |
| 4 | `src/state/game-state.ts` Zeile 109–123 — aktueller Reducer-Code (NAVIGATE_TO 'army-selection' mutiert) | IST-Verhalten |
| 5 | `GOLDEN_ACTIONS_G2.md` G2-A3 (VOLL: P1-ARMEE WÄHLEN) — army-selection ist playable | MVP-Bestätigung |

---

## FEHLERANALYSE

**Betroffener Test:** `src/state/__tests__/game-state.test.ts` Zeile 88–92:
```ts
it('NAVIGATE_TO("army-selection") -> Identity (G2-Handoff)', () => {
    const initialState = createInitialState();
    const nextState = reduceAppState(initialState, { type: 'NAVIGATE_TO', screen: 'army-selection' });
    expect(nextState).toBe(initialState);  // ← FAILS: State mutiert jetzt!
  });
```

**Ursache:** G2-C-A hat `NAVIGATE_TO 'army-selection'` im Reducer von Identity auf State-Mutation umgestellt (`currentScreen: 'army-selection'`, `readOnly: false`, Auswahl-Reset). Der Test erwartet aber noch das alte G1-C-Verhalten (`expect(nextState).toBe(initialState)`).

**IST-Verhalten (nach G2-C-A):**
- `reduceAppState(initialState, NAVIGATE_TO('army-selection'))` → NEUER State mit `ui.currentScreen === 'army-selection'`, `ui.readOnly === false`, alle Auswahl-Felder zurückgesetzt
- `nextState !== initialState` (`.not.toBe()`)

**SOLL-Verhalten (Test muss IST abbilden):**
- Assertion `toBe(initialState)` → ersetzen durch `not.toBe(initialState)` + konkrete State-Assertions

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Typ | Aktion | IST-Zeilen | SOLL-Zeilen | Δ |
|-------|-----|--------|:---:|:---:|:---:|
| `src/state/__tests__/game-state.test.ts` | Test (Limit 200 Z) | ÄNDERN (NUR Zeile 88–92) | 185 | ~190 | +5 |

### ERWARTETE EXPORTE/SCHLUESSEL

**Keine neuen Exporte.** Bestehende Imports bleiben unverändert:
- `createInitialState`, `reduceAppState` aus `'../game-state'`
- `CAPABILITY_MANIFEST`, `selectCapabilityState`, `selectCurrentScreen`, `selectIsReadOnly`, `selectTransientMessage`

**BESTEHENDE Tests, die UNVERÄNDERT bleiben müssen (24 von 25):**
- `createInitialState` (4 Tests: Zeile 15–41)
- `reduceAppState` (8 Tests: Zeile 45–131 — NUR Zeile 88–92 wird ersetzt)
- `selectCapabilityState` (3 Tests: Zeile 134–146)
- `Weitere Selectors` (4 Tests: Zeile 148–165)
- `CAPABILITY_MANIFEST` (2 Tests: Zeile 167–184)

### ERLAUBTE NEBENPRODUKTE

**KEINE.** Keine neuen Dateien. Keine Änderung an:
- `src/state/game-state.ts`
- `src/state/__tests__/game-state.selection.test.ts`
- `src/domain/types.ts`
- `src/main.ts`
- `src/engine/army/roster-loader.ts`

### ERWARTETE AENDERUNGEN

**A. `src/state/__tests__/game-state.test.ts` Zeile 88–92 ERSETZEN durch:**

```ts
  it('NAVIGATE_TO("army-selection") -> neue State-Referenz, currentScreen army-selection, readOnly false (G2-C-A)', () => {
    const initialState = createInitialState();
    const nextState = reduceAppState(initialState, { type: 'NAVIGATE_TO', screen: 'army-selection' });
    // G2-C-A: KEIN Identity mehr — State mutiert
    expect(nextState).not.toBe(initialState);
    expect(nextState.ui.currentScreen).toBe('army-selection');
    expect(nextState.ui.readOnly).toBe(false);
  });
```

**Betroffene Zeilen:** Nur die 5 Zeilen des Test-Blocks (88–92). Alle anderen 180 Zeilen bleiben UNVERÄNDERT.

**Δ zu game-state.selection.test.ts:** Die Datei `game-state.selection.test.ts` (120 Z) enthält bereits ausführliche NAVIGATE_TO-Tests (Zeile 10–20: Screen-Wechsel + Reset bestehender Auswahlen). Der aktualisierte Test in `game-state.test.ts` prüft NUR die Basis-Assertion (State mutiert, Screen korrekt, readOnly korrekt) — KEINE Redundanz zu selection.test.ts.

### ALLOWLIST (exakt — NUR dieser Pfad darf geändert werden)

```
src/state/__tests__/game-state.test.ts
```

**KEINE weiteren Dateien.** Insbesondere NICHT:
- `src/state/game-state.ts` (unverändert lassen — korrekt implementiert)
- `src/state/__tests__/game-state.selection.test.ts` (unverändert lassen — bereits korrekt)
- `src/main.ts` (gehört zu G2-E)
- `src/main.test.ts` (gehört zu REWORK2)
- `src/domain/types.ts` (G2-A, unverändert lassen)
- `src/engine/army/roster-loader.ts` (G2-B, unverändert lassen)
- `data/`, `schemas/`, `contracts/`, `specs/` (Spec-Artefakte)
- `package.json`, `tsconfig.json`, `vitest.config.ts`

---

## RELEVANTE CHECKS

| Check | Wer? | Kriterium |
|-------|------|-----------|
| `npm run typecheck` | @code-reviewer | 0 Fehler (I2) |
| `npm test` — game-state.test.ts | @code-reviewer | 100% grün (I3), 25/25 Tests |
| `npm test` — game-state.selection.test.ts | @code-reviewer | weiterhin 100% grün (11/11 Tests), KEINE Regression |
| `npm test` — ALLE Test-Dateien | @code-reviewer | 162/162 Tests grün (163→162 weil kein Fehler mehr) |
| Dateigrößen | @code-reviewer | game-state.test.ts ≤200 Z (SOLL: ~190 Z) |
| Keine toten Code-Pfade (I6) | @code-reviewer | Kein unerreichbarer Test-Code |
| Immutability | @code-reviewer | N/A (nur Tests, kein Source-Code) |

---

## TEST-SZENARIO (1 neues Szenario, ersetzt 1 altes)

> **ALT (ENTFERNEN):** `NAVIGATE_TO("army-selection") -> Identity (G2-Handoff)` — erwartet `toBe(initialState)`
>
> **NEU (EINSETZEN):**
> 1. **NAVIGATE_TO("army-selection") → State-Mutation:** `createInitialState()` → `reduceAppState(initialState, NAVIGATE_TO('army-selection'))` → `not.toBe(initialState)`, `currentScreen === 'army-selection'`, `readOnly === false`

**Keine neuen Tests.** Nur Assertion-Update im bestehenden Test-Slot.

---

## ABHÄNGIGKEITEN

- **Benötigt:** G2-C-A (Reducer-Code ist bereits korrekt implementiert)
- **Sequentiell NACH:** G2-C-A
- **Parallel mit:** REWORK2 (main.test.ts) — keine Datei-Überschneidung, beide können parallel laufen
- **Benötigt von:** KEINEM anderen Subtask. G2-C-B, G2-D, G2-E arbeiten auf anderen Dateien.
- **G2-E-Übergabe:** G2-E ändert `src/main.ts` und `tests/visual/army-selection.spec.ts`, NICHT `game-state.test.ts`. Dieser Rework hat KEINE G2-E-Abhängigkeit.

---

## REVIEWER-LISTE

| Reviewer | Erforderlich? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ | tsc, npm test 100% grün, 200-Z-Limit, bestehende Tests unverändert |
| @rules-reviewer | ❌ | Keine `@rule factId`-Referenzen — nur Test-Assertions |
| @game-designer | ❌ | Kein UI-Code |
| @visual-artist | ❌ | Kein DOM/CSS-Code |

---

## DEFINITION OF DONE

- [ ] `npm run typecheck` = 0 Fehler
- [ ] `npm test` = 162/162 Tests grün (KEINE Fehlschläge mehr in game-state.test.ts)
- [ ] `src/state/__tests__/game-state.test.ts` ≤ 200 Z (SOLL: ~190 Z)
- [ ] `NAVIGATE_TO("army-selection")` Test erwartet NICHT mehr Identity
- [ ] Test prüft `nextState.ui.currentScreen === 'army-selection'`
- [ ] Test prüft `nextState.ui.readOnly === false`
- [ ] Test prüft `nextState !== initialState` (neue Referenz)
- [ ] Alle anderen 24 Tests in game-state.test.ts UNVERÄNDERT und weiterhin grün
- [ ] game-state.selection.test.ts weiterhin 11/11 grün (KEINE Regression)
- [ ] `src/state/__tests__/game-state.test.ts` wurde NUR in Zeile 88–92 geändert (git diff bestätigt ≤5 Zeilen)
- [ ] Keine neuen Dateien ausserhalb ALLOWLIST
- [ ] Keine Änderung an game-state.ts, types.ts, roster-loader.ts, main.ts
