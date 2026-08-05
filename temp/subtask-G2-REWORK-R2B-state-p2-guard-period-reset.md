@gate: G2
@subtask: G2-REWORK-R2B
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: Keine (unabhängig — reine State-Änderung, kein UI-Touch)
@reviewers: @code-reviewer

# Task Card: G2-REWORK-R2B — State: P2 Reducer Guard + Period-Change Reset Signal (game-state.ts)

> **@game-designer Blocker aus R2A:**
> 1. P2 `SELECT_PERIOD`/`SELECT_ARMY`/`CONFIRM_ARMY` darf im Reducer NICHT erfolgreich sein,
>    solange `confirmedP1 === false`. Die UI deaktiviert P2-Controls bereits (R2A),
>    aber der Reducer MUSS ebenfalls blocken (Defense-in-Depth: State-Gate).
> 2. `SELECT_PERIOD` muss signalisieren, ob eine VORHERIGE Roster-Auswahl zurückgesetzt
>    wurde (Period-Change-Reset), damit die UI zwischen Erstauswahl und Period-Wechsel
>    unterscheiden kann. Signal via `ui.transientMessage`.
>
> ⚠️ **game-state.ts ist 275/300 Zeilen.** Netto-Änderung ≤10 Zeilen. Kein File-Split.
> ⚠️ **Constraint #11:** 1 State-Source-Datei = 1 Task Card. Nur game-state.ts + neuer Test.
> ⚠️ **Kein UI-Touch.** Nur Reducer-Logik. Signal über bestehendes `transientMessage`-Feld.

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `src/state/game-state.ts` | AENDERN | 275 | 300 | **≤285** |
| `src/state/__tests__/game-state.p2-period-sequencing.test.ts` | NEU | 0 | 200 | **~60** |

## ERWARTETE EXPORTE/SCHLUESSEL

### `src/state/game-state.ts` (275→≤285 Z)

Es werden KEINE neuen Exporte hinzugefügt. `reduceAppState` bleibt die einzige relevante Export-Änderung.

**1. P2 Reducer Guard — in 3 Action-Cases (SELECT_PERIOD, SELECT_ARMY, CONFIRM_ARMY):**

In JEDEM der drei Cases wird VOR der bestehenden Validierung folgende Zeile eingefügt:

```ts
if (action.playerId === 'P2' && !state.ui.confirmedP1) return state;
```

**Platzierung in `SELECT_PERIOD` (nach Z.150 `if (pi === -1) return state;`):**
```ts
case 'SELECT_PERIOD': {
  const pi = getPlayerIndex(action.playerId);
  if (pi === -1) return state;
  if (action.playerId === 'P2' && !state.ui.confirmedP1) return state;  // ← NEU
  // ... bestehender Code unverändert
```

**Platzierung in `SELECT_ARMY` (nach Z.164 `if (playerIndex === -1) return state;`):**
```ts
case 'SELECT_ARMY': {
  const playerIndex = getPlayerIndex(action.playerId);
  if (playerIndex === -1) return state;
  if (action.playerId === 'P2' && !state.ui.confirmedP1) return state;  // ← NEU
  // ... bestehender Code unverändert (Spiegelmatch bleibt erlaubt)
```

**Platzierung in `CONFIRM_ARMY` (nach Z.184 `if (playerIndex === -1) return state;`):**
```ts
case 'CONFIRM_ARMY': {
  const playerIndex = getPlayerIndex(action.playerId);
  if (playerIndex === -1) return state;
  if (action.playerId === 'P2' && !state.ui.confirmedP1) return state;  // ← NEU
  // ... bestehender Code unverändert
```

> **Änderungsumfang P2 Guard:** +3 Zeilen (eine pro Action-Case). Keine Kompensation nötig.

**2. Period-Change Reset Signal — im `SELECT_PERIOD`-Case:**

Wenn der Spieler die Periode wechselt UND zuvor bereits einen Roster gewählt hatte
(`state.ui[rosterField] !== null`), wird `transientMessage` auf die Reset-Meldung gesetzt.
Bei Erstauswahl (kein vorheriger Roster) bleibt `transientMessage` unverändert.

**Bestehender Code (Z.147–161) wird modifiziert:**

```ts
case 'SELECT_PERIOD': {
  const pi = getPlayerIndex(action.playerId);
  if (pi === -1) return state;
  if (action.playerId === 'P2' && !state.ui.confirmedP1) return state;
  const filterField = pi === 0 ? 'filterPeriodP1' : 'filterPeriodP2';
  const rosterField = pi === 0 ? 'selectedRosterP1' : 'selectedRosterP2';
  const cField = pi === 0 ? 'confirmedP1' : 'confirmedP2';
  const hadPriorSelection = state.ui[rosterField] !== null;                 // ← NEU
  const players = state.players.map((p, i) => (i === pi ? { ...p, armyId: null } : p));
  const newUi = {                                                           // ← NEU: extrahiert
    ...state.ui,
    [filterField]: action.period,
    [rosterField]: null,
    [cField]: false,
    transientMessage: hadPriorSelection
      ? 'Auswahl zurückgesetzt — Periode geändert.'
      : state.ui.transientMessage,                                           // ← NEU
  };
  return {
    ...state, players,
    ui: { ...newUi, armyValidation: validateArmies({ ...state, players, ui: newUi }) },
  };
}
```

> **Änderungsumfang Period-Change Signal:** Die `newUi`-Extraktion + `hadPriorSelection` + `transientMessage`
> ersetzen die bisherige Inline-Rückgabe. Netto: +5 Zeilen (Z.153a `hadPriorSelection`, Z.155 `const newUi`,
> Z.158–160 `transientMessage`, + die strukturelle Umstellung von Inline auf `newUi`-Variable).
> **Gesamt-Netto-Änderung game-state.ts:** +3 (P2 Guard) + 5 (Period-Change) = **+8 Zeilen → ~283 Zeilen ≤300 ✅**

---

## ERLAUBTE NEBENPRODUKTE

- `src/state/__tests__/game-state.p2-period-sequencing.test.ts` (NEU — alle neuen Tests; ≤60 Z)

## ERWARTETE AENDERUNGEN

1. **P2 Reducer Guard:** `reduceAppState` gibt für `SELECT_PERIOD`, `SELECT_ARMY` und `CONFIRM_ARMY`
   jeweils `state` (Identity) zurück, wenn `action.playerId === 'P2'` UND `!state.ui.confirmedP1`.
   Dies ist ein reines State-Gate — die UI deaktiviert P2-Controls bereits (R2A), der Reducer
   stellt sicher, dass auch programmatische Dispatches (Headless-Intents, Tests) nicht durchkommen.

2. **Period-Change Reset Signal:** `SELECT_PERIOD` setzt `ui.transientMessage` auf
   `'Auswahl zurückgesetzt — Periode geändert.'` NUR dann, wenn der Spieler zuvor einen
   Roster gewählt hatte (`selectedRosterPx !== null`). Bei Erstauswahl (kein vorheriger
   Roster) bleibt `transientMessage` unverändert (i.d.R. `null`). Die UI (R2C) liest
   dieses Signal und zeigt die entsprechende Meldung in Statuszeile + Empty-State.

3. **`validateArmies` erhält korrektes `newUi`:** Die Extraktion in `const newUi` ist rein
   strukturell — sie vermeidet doppelte Inline-Objekt-Literale und stellt sicher, dass
   `validateArmies` exakt dasselbe `newUi` bekommt wie der zurückgegebene State.

## ALLOWLIST

```
src/state/game-state.ts
src/state/__tests__/game-state.p2-period-sequencing.test.ts
```

## VERBINDLICHE INVARIANTEN (unverändert)

- `npm run typecheck` clean — keine neuen Type-Errors
- `npm test` 100% grün — alle bestehenden Tests (game-state.test.ts: 188 Z, game-state.selection.test.ts: 191 Z, game-state.validation.test.ts: 164 Z) unverändert grün
- Keine neuen `@rule` factIds
- `transientMessage` bleibt `string | null` (kein Type-Change)
- `AppState`-Type in `types.ts` wird NICHT verändert (kein neues Feld)

## SPEC_BRIEF-Referenzen

- `SPEC_BRIEF_G2.md` §G2-C-A (State-Selection, SELECT_ARMY/CONFIRM_ARMY Headless-Intents)
- `SPEC_BRIEF_G2.md` §G2-V3-A (State-Layer, Selectors, Period/Roster)
- `INTERACTION_BRIEF_G2.md` §ONE-PAGE PERIOD/ROSTER SELECTION §HEADLESS-INTENTS (Intents #2–#3: SELECT_PERIOD, SELECT_ROSTER)
- `INTERACTION_BRIEF_G2.md` §ZUSTÄNDE Z.232 — Period-Change: „Auswahl zurückgesetzt — Periode geändert."
- `INTERACTION_BRIEF_G2.md` §TRANSIENT-EVENTS — „Period geändert | Filter zurückgesetzt | HINWEIS"
- `GATE_PLAN_G2.md` §G2-C-A (CONFIRM_ARMY-Semantik), §G2-V3-A (State-Layer-Refactor)
- `specs/02-architektur/data-flow.md` §1–2 — Immutable State, Reducer-Pattern

## TEST-SZENARIEN

### Neue Testdatei: `game-state.p2-period-sequencing.test.ts` (~60 Z)

**P2 Reducer Guard (3 Tests):**

```ts
it('SELECT_PERIOD("P2") vor P1-Confirm → Identity', () => {
  const base = stateWithRosters();
  const next = reduceAppState(base, { type: 'SELECT_PERIOD', playerId: 'P2', period: -745 });
  expect(next).toBe(base); // Identity — P2 darf nicht vor P1
  expect(next.ui.filterPeriodP2).toBeNull();
});

it('SELECT_ARMY("P2") vor P1-Confirm → Identity', () => {
  const base = stateWithRosters();
  const next = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P2', rosterId: ROSTER_BEDOUIN });
  expect(next).toBe(base);
  expect(next.ui.selectedRosterP2).toBeNull();
});

it('CONFIRM_ARMY("P2") vor P1-Confirm → Identity', () => {
  const base = stateWithRosters();
  const withP2Roster = { ...base, ui: { ...base.ui, filterPeriodP2: -999, selectedRosterP2: ROSTER_BEDOUIN } };
  const next = reduceAppState(withP2Roster, { type: 'CONFIRM_ARMY', playerId: 'P2' });
  expect(next.ui.confirmedP2).toBe(false); // Darf nicht confirmen
});
```

**P2 nach P1-Confirm → erfolgreich (2 Tests):**

```ts
it('SELECT_PERIOD("P2") NACH P1-Confirm → erfolgreich', () => {
  const base = stateWithRosters();
  const withP1 = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
  const confP1 = reduceAppState(withP1, { type: 'CONFIRM_ARMY', playerId: 'P1' });
  const next = reduceAppState(confP1, { type: 'SELECT_PERIOD', playerId: 'P2', period: -745 });
  expect(next).not.toBe(confP1);
  expect(next.ui.filterPeriodP2).toBe(-745);
});

it('SELECT_ARMY("P2") NACH P1-Confirm + Period-Wahl → erfolgreich (Spiegelmatch)', () => {
  const base = stateWithRosters();
  const withP1 = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
  const confP1 = reduceAppState(withP1, { type: 'CONFIRM_ARMY', playerId: 'P1' });
  const withP2Period = reduceAppState(confP1, { type: 'SELECT_PERIOD', playerId: 'P2', period: -745 });
  const next = reduceAppState(withP2Period, { type: 'SELECT_ARMY', playerId: 'P2', rosterId: ROSTER_ASSYRIAN });
  expect(next.ui.selectedRosterP2).toBe(ROSTER_ASSYRIAN); // Spiegelmatch erlaubt
  expect(next.ui.selectedRosterP1).toBe(ROSTER_ASSYRIAN); // P1 unverändert
});
```

**Period-Change Reset Signal (3 Tests):**

```ts
it('SELECT_PERIOD nach vorheriger Roster-Wahl → setzt transientMessage auf Reset-Text', () => {
  const base = stateWithRosters();
  const withRoster = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
  expect(withRoster.ui.selectedRosterP1).toBe(ROSTER_ASSYRIAN);
  // Period-Wechsel — vorherige Auswahl wird zurückgesetzt
  const next = reduceAppState(withRoster, { type: 'SELECT_PERIOD', playerId: 'P1', period: -999 });
  expect(next.ui.selectedRosterP1).toBeNull();
  expect(next.ui.confirmedP1).toBe(false);
  expect(next.ui.transientMessage).toBe('Auswahl zurückgesetzt — Periode geändert.');
});

it('SELECT_PERIOD bei Erstauswahl (kein vorheriger Roster) → transientMessage bleibt null', () => {
  const base = stateWithRosters();
  expect(base.ui.selectedRosterP1).toBeNull();
  const next = reduceAppState(base, { type: 'SELECT_PERIOD', playerId: 'P1', period: -745 });
  expect(next.ui.filterPeriodP1).toBe(-745);
  expect(next.ui.selectedRosterP1).toBeNull();
  expect(next.ui.transientMessage).toBeNull(); // Kein Reset, keine Meldung
});

it('SELECT_PERIOD nach P2 bestätigt → P1 kann Periode wechseln, Reset-Signal korrekt', () => {
  const base = stateWithRosters();
  const p1sel = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
  const p1conf = reduceAppState(p1sel, { type: 'CONFIRM_ARMY', playerId: 'P1' });
  const p2sel = reduceAppState(p1conf, { type: 'SELECT_ARMY', playerId: 'P2', rosterId: ROSTER_BEDOUIN });
  // P1 wechselt Periode NACH P2-Bestätigung → P1-Auswahl wird zurückgesetzt (Change-Flow)
  const next = reduceAppState(p2sel, { type: 'SELECT_PERIOD', playerId: 'P1', period: -999 });
  expect(next.ui.selectedRosterP1).toBeNull();
  expect(next.ui.filterPeriodP1).toBe(-999);
  expect(next.ui.transientMessage).toBe('Auswahl zurückgesetzt — Periode geändert.');
});
```

> **Alle 8 neuen Tests zusätzlich zu den bestehenden 33 Tests (game-state.test.ts 18 + game-state.selection.test.ts 15).**
> Bestehende Tests bleiben unverändert grün.

## REVIEWER-BEGRUENDUNG

- **@code-reviewer**: tsc, tests, 300-Zeilen-Limit (game-state.ts ≤285 ✅), I13 nicht relevant (kein DOM/UI), Immutability (keine State-Mutation, Spread-only), bestehende Tests unverändert grün
- **@game-designer**: NEIN — reine State/Reducer-Änderung, kein UI-Touch, keine Screen-Änderung
- **@visual-artist**: NEIN — kein DOM/CSS
- **@rules-reviewer**: NEIN — keine neuen @rule factIds

## 24GB-VRAM-CHECK

- Kontext: ~8K Token (game-state.ts + INTERACTION_BRIEF + SPEC_BRIEF lesen)
- Output: game-state.ts ~8 Z Änderung + neue Testdatei ~60 Z
- Max pro Datei: 60 Z (Test) ≤200 ✅
- Features: 2 (P2 Reducer Guard, Period-Change Reset Signal) ≤2 ✅
- 1 Source-Datei + 1 Test-Datei ✅
- Kein weiteres Splitting nötig ✅
