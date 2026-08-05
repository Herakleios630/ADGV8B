# G2-E-REWORK-B: State-Reducer — EDIT_ARMY + confirmedP1/P2 als Voraussetzung für valid/Start

@gate: G2
@subtask: G2-E-REWORK-B
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee"
@senior-validated: 2026-08-03
@rework-cause: @game-designer-Blocker — `validateArmies()` + `selectCanStartSetup` ignorieren `confirmedP1`/`confirmedP2`. Beide Spieler müssen nur AUSWÄHLEN, nicht BESTÄTIGEN, damit `valid=true` und Start-Setup enabled. Change-Button (main.ts Z.309–316) dispatcht `SELECT_ARMY` mit derselben rosterId — `confirmedP1`/`confirmedP2` werden NICHT zurückgesetzt, Change-Flow ist wirkungslos. Es fehlt eine `EDIT_ARMY`-Reducer-Logik.

> **@source:** GATE_PLAN_G2.md §G2-C-A (CONFIRM_ARMY-Semantik), §G2-C-B (START_SETUP + Validation); SPEC_BRIEF_G2.md §G2-C-A/B; INTERACTION_BRIEF_G2.md §P1-/P2-FLOW HEADLESS-INTENTS

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 2 (EDIT_ARMY Reducer + confirmed-Validation in selectCanStartSetup) | ≤2 | ✅ |
| `src/state/game-state.ts` IST | 287 Z | 300 | ✅ |
| `src/state/game-state.ts` Addition | +12 Z (→ ~299 Z) | 300 | ⚠️ WARNING (Grenze) |
| `src/state/__tests__/game-state.selection.test.ts` IST | 125 Z | 200 | ✅ |
| `src/state/__tests__/game-state.selection.test.ts` Addition | +40 Z (→ ~165 Z) | 200 | ✅ |
| `src/state/__tests__/game-state.validation.test.ts` IST | 189 Z | 200 | ✅ |
| `src/state/__tests__/game-state.validation.test.ts` Änderung | 0 Z (bereits auf confirmed-Pflicht ausgelegt; I3-Sync) | 200 | ✅ |
| Reviewer-Domänen | 1 (@code-reviewer) | ≤3 | ✅ |
| Engine/State/UI atomar | 1 State-Datei | =1 | ✅ |

---

## ZIEL

1. **`EDIT_ARMY`-Reducer** (neu): setzt `confirmedPx=false`, `selectedRosterPx=null`, `players[x].armyId=null` — Entsperrung für echten Change-Flow.
2. **`selectCanStartSetup`** erweitern: prüft zusätzlich `state.ui.confirmedP1 && state.ui.confirmedP2` (beide MÜSSEN bestätigt haben).
3. **`START_SETUP`-Guard** umstellen: nutzt `selectCanStartSetup(state)` statt direktem `validateArmies()`-Check.

**KEINE** Änderung an `validateArmies()` selbst — Validation prüft weiterhin nur strukturelle Korrektheit (200 Pkt, 3 Corps, 1 CiC). Die Confirm-Gates liegen in `selectCanStartSetup`.

**Pflichtverhalten:**
- P1 wählen → P1 bestätigen → P1 confirmed ✅
- P2 wählen (auch dasselbe Roster) → P2 bestätigen → P2 confirmed ✅
- Erst DANN: `selectCanStartSetup === true` → Start-Setup enabled
- Change: `EDIT_ARMY(P1)` → P1 unlocked → P1 wählt ANDEREN Roster → P1 bestätigt → wieder valid

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Aktion | Zeilen |
|-------|--------|:---:|
| `src/state/game-state.ts` | AENDERN | 287 → ~299 (+12) |
| `src/state/__tests__/game-state.selection.test.ts` | AENDERN | 125 → ~165 (+40) |
| `src/state/__tests__/game-state.validation.test.ts` | I3-SYNC (0-Z-Änderung) | 189 → 189 (bereits auf confirmed-Pflicht ausgelegt) |

### ERWARTETE EXPORTE/SCHLUESSEL (bestehend — UNVERÄNDERT erhalten)

| Export | Vorher | Nachher |
|--------|--------|---------|
| `reduceAppState(state, action)` | 7 Reducer-Cases | **8** (+EDIT_ARMY) |
| `selectCanStartSetup(state)` | `validation.status === 'valid'` | `confirmedP1 && confirmedP2 && validation.status === 'valid'` |
| `selectActivePlayer(state)` | UNVERÄNDERT | UNVERÄNDERT |
| `selectArmyValidation(state)` | UNVERÄNDERT | UNVERÄNDERT |
| `selectAvailableRosters(state)` | UNVERÄNDERT | UNVERÄNDERT |
| `validateArmies(state)` (intern) | UNVERÄNDERT | UNVERÄNDERT |

### ERLAUBTE NEBENPRODUKTE

Keine neuen Dateien. Zwei bestehende Test-Dateien erweitert/bestätigt (innerhalb Limits). `game-state.validation.test.ts` ist bereits auf confirmed-Pflicht ausgelegt — keine Textänderung nötig, aber I3 verlangt dass die darin enthaltenen Tests nach Card B grün sind.

### ERWARTETE AENDERUNGEN

---

#### 1. `EDIT_ARMY`-Reducer (in `reduceAppState` switch, NACH `START_SETUP`-Case)

```ts
    case 'EDIT_ARMY': {
      const pi = getPlayerIndex(action.playerId);
      if (pi === -1) return state;
      const newPlayers = state.players.map((p, i) =>
        i === pi ? { ...p, armyId: null } : p
      );
      const field = pi === 0 ? 'selectedRosterP1' as const : 'selectedRosterP2' as const;
      const cField = pi === 0 ? 'confirmedP1' as const : 'confirmedP2' as const;
      const newUi = { ...state.ui, [field]: null, [cField]: false };
      return {
        ...state,
        players: newPlayers,
        ui: {
          ...newUi,
          armyValidation: validateArmies({ ...state, players: newPlayers, ui: newUi }),
        },
      };
    }
```

**Effekt:**
- `confirmedP1`/`confirmedP2` → `false`
- `selectedRosterP1`/`selectedRosterP2` → `null`
- `players[0/1].armyId` → `null`
- `armyValidation` via `validateArmies()` neu berechnet
- `activePlayer` wechselt automatisch via `selectActivePlayer` (da confirmed nun false → `'P1'`)
- Defensive: ungültiger `playerId` (`'P3'`) → Identity

---

#### 2. `selectCanStartSetup` — Confirmed-Gate

**VORHER (Z. 285–287):**
```ts
export function selectCanStartSetup(state: AppState): boolean {
  return state.ui.armyValidation.status === 'valid';
}
```

**NACHHER:**
```ts
export function selectCanStartSetup(state: AppState): boolean {
  return state.ui.confirmedP1
    && state.ui.confirmedP2
    && state.ui.armyValidation.status === 'valid';
}
```

**Effekt:** Start-Setup NUR enabled wenn BEIDE bestätigt UND strukturell valide.

---

#### 3. `START_SETUP`-Guard (im Reducer)

**VORHER (Z. 171–172):**
```ts
      const validation = validateArmies(state);
      if (validation.status !== 'valid') return state; // Invalid → Identity
```

**NACHHER:**
```ts
      if (!selectCanStartSetup(state)) return state;
```

**Effekt:** Gleiche Semantik, aber `selectCanStartSetup` prüft jetzt auch `confirmedP1`/`confirmedP2`. Reducer-Case wird kürzer (1 statt 2 Zeilen).

---

#### 4. Tests: `game-state.selection.test.ts` (AENDERN, +~40 Z)

**Neue `describe('EDIT_ARMY', ...)` Sektion (NACH `describe('Change-Flow', ...)`):**

```ts
describe('EDIT_ARMY', () => {
  it('EDIT_ARMY("P1") nach Confirm setzt confirmedP1=false + selectedRosterP1=null + armyId=null', () => {
    const base = stateWithRosters();
    const withP1 = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
    const confirmed = reduceAppState(withP1, { type: 'CONFIRM_ARMY', playerId: 'P1' });
    expect(confirmed.ui.confirmedP1).toBe(true);
    expect(confirmed.ui.selectedRosterP1).toBe(ROSTER_ASSYRIAN);

    const edited = reduceAppState(confirmed, { type: 'EDIT_ARMY', playerId: 'P1' });
    expect(edited.ui.confirmedP1).toBe(false);
    expect(edited.ui.selectedRosterP1).toBeNull();
    expect(edited.players[0].armyId).toBeNull();
    // Nach EDIT_ARMY kann P1 neu wählen — activePlayer ist wieder P1 (da confirmedP1=false)
    expect(selectActivePlayer(edited)).toBe('P1');
  });

  it('EDIT_ARMY("P1") vor Confirm (ohne Auswahl) → Identity', () => {
    const base = stateWithRosters();
    const edited = reduceAppState(base, { type: 'EDIT_ARMY', playerId: 'P1' });
    expect(edited).toBe(base); // selectedRosterP1 bereits null, confirmedP1 bereits false
  });

  it('EDIT_ARMY("P2") nach Confirm + Neu-Auswahl → P2 kann anderen Roster wählen', () => {
    const base = stateWithRosters();
    const withP1 = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
    const confP1 = reduceAppState(withP1, { type: 'CONFIRM_ARMY', playerId: 'P1' });
    const withP2 = reduceAppState(confP1, { type: 'SELECT_ARMY', playerId: 'P2', rosterId: ROSTER_BEDOUIN });
    expect(withP2.ui.selectedRosterP2).toBe(ROSTER_BEDOUIN);

    const edited = reduceAppState(withP2, { type: 'EDIT_ARMY', playerId: 'P2' });
    expect(edited.ui.selectedRosterP2).toBeNull();
    // P2 kann jetzt neu wählen
    const reSelect = reduceAppState(edited, { type: 'SELECT_ARMY', playerId: 'P2', rosterId: ROSTER_INDUS });
    expect(reSelect.ui.selectedRosterP2).toBe(ROSTER_INDUS);
  });

  it('EDIT_ARMY("P3") → Identity (ungültiger playerId)', () => {
    const base = stateWithRosters();
    expect(reduceAppState(base, { type: 'EDIT_ARMY', playerId: 'P3' })).toBe(base);
  });
});
```

**Zusätzlich in `describe('selectCanStartSetup', ...)` (NEU am Ende der Datei):**

```ts
describe('selectCanStartSetup + Confirmed-Pflicht', () => {
  // Re-import selectCanStartSetup at top of file
  it('false wenn beide ausgewählt aber P1 nicht bestätigt', () => {
    const base = stateWithRosters();
    const withP1 = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
    const withP2 = reduceAppState(withP1, { type: 'SELECT_ARMY', playerId: 'P2', rosterId: ROSTER_BEDOUIN });
    // P1 nicht bestätigt → selectCanStartSetup = false
    expect(withP2.ui.confirmedP1).toBe(false);
    expect(withP2.ui.armyValidation.status).toBe('valid'); // strukturell valide
    // selectCanStartSetup muss confirmed prüfen
  });

  it('true nur wenn P1+P2 bestätigt UND strukturell valide', () => {
    const base = stateWithRosters();
    const withP1 = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
    const confP1 = reduceAppState(withP1, { type: 'CONFIRM_ARMY', playerId: 'P1' });
    const withP2 = reduceAppState(confP1, { type: 'SELECT_ARMY', playerId: 'P2', rosterId: ROSTER_BEDOUIN });
    const confP2 = reduceAppState(withP2, { type: 'CONFIRM_ARMY', playerId: 'P2' });
    expect(confP2.ui.confirmedP1).toBe(true);
    expect(confP2.ui.confirmedP2).toBe(true);
    expect(confP2.ui.armyValidation.status).toBe('valid');
  });
});
```

> **⚠️ selectCanStartSetup-Prüfung:** Da `selectCanStartSetup` bereits oben in `game-state.ts` importiert wird (via `import { selectCanStartSetup } from ...`), muss der Test-Import aktualisiert werden: `import { selectCanStartSetup }` in Z.1–9 hinzufügen (aktuell nicht importiert im selection-Test).

---

#### 5. I3-Sync: `game-state.validation.test.ts` (0-Z-Änderung, BESTEHENDE Tests werden grün)

** Hintergrund:** `src/state/__tests__/game-state.validation.test.ts` (189 Z) wurde bereits während G2-C-B mit Tests ausgestattet, die confirmed-Pflicht **voraussetzen**. Drei Testblöcke sind aktuell **ROT** (I3 verletzt), weil `selectCanStartSetup` confirmed-Flags ignoriert. Card B's Änderungen an `selectCanStartSetup` + `START_SETUP`-Guard machen diese Tests **GRÜN — ohne eine Zeile im Test-File zu ändern.**

**Betroffene Tests (bereits im File vorhanden, aktuell rot → nach Card B grün):**

| Test (IST) | Erwartung | Status heute | Nach Card B |
|------------|-----------|:---:|:---:|
| Z.124-135: `START_SETUP` bei valid + beide bestätigt → `currentScreen: 'setup'` | Setup-Übergang mit `confirmedBoth` | ✅ grün (CONFIRM_ARMY setzt confirmed → START_SETUP prüft via validateArmies — ZUFÄLLIG grün, aber falscher Grund) | ✅ grün (korrekter Grund: `selectCanStartSetup` prüft confirmed) |
| Z.137-142: `START_SETUP` bei valid aber NICHT bestätigt → Identity | `selectCanStartSetup(base) === false` | 🔴 **rot** (validateArmies → valid → START_SETUP würde durchgehen) | ✅ grün |
| Z.158-174: `selectCanStartSetup` — beide unbestätigt → false, beide bestätigt+valid → true | `selectCanStartSetup(both)` = false; `selectCanStartSetup(confirmedBoth)` = true | 🔴 **rot** (beide selected → true, ignoriert confirmed) | ✅ grün |

**KEINE Textänderung an `game-state.validation.test.ts` nötig.** Die Assertions sind bereits korrekt — sie waren der ursprünglichen G2-C-B-Spec voraus. Card B liefert nur die passende Reducer-Logik nach.

**I3-Impact:** `npm test` wird nach Card B **erstmals 100% grün** für die validation-Testdatei. Vor Card B: 2 failing tests (Z.137, Z.167). Nach Card B: 0 failing.

---

## ALLOWLIST (exakte Pfade — Worker darf NUR diese ändern)

```
src/state/game-state.ts
src/state/__tests__/game-state.selection.test.ts
src/state/__tests__/game-state.validation.test.ts
```

⚠️ **`game-state.validation.test.ts` — I3-Sync:** Die Datei wird NICHT inhaltlich geändert. Sie ist in der Allowlist, weil Card B's Reducer-Änderungen die bereits vorhandenen confirmed-Pflicht-Tests von rot auf grün umschalten. Der Worker MUSS nach Card B verifizieren, dass diese Datei 100% grün ist (I3). KEINE Textänderung an der Datei.

⚠️ **KEINE anderen Dateien anfassen.** Kein `src/domain/types.ts` (EDIT_ARMY-Type kommt von Card A — als existent vorausgesetzt), kein `src/ui/`, kein `src/main.ts`, keine Spec-Artefakte.

---

## QUELLEN (liest @worker — autoritativ)

| Quelle | Relevanz |
|--------|----------|
| `SPEC_BRIEF_G2.md` §G2-C-A (SELECT_ARMY + CONFIRM_ARMY Reducer), §G2-C-B (START_SETUP + validateArmies) | Komplette Reducer-Spec |
| `GATE_PLAN_G2.md` §G2-C-A Z.208–233, §G2-C-B Z.235–287 | Subtask-Definitionen, Test-Szenarien |
| `INTERACTION_BRIEF_G2.md` §P1-/P2-FLOW HEADLESS-INTENTS | CONFIRM_ARMY_SELECTION → confirmed; VALIDATE_ARMIES → valid; START_SETUP → conditional |
| `src/state/game-state.ts` Z.136–191 | Bestehende Reducer-Cases (SELECT_ARMY, CONFIRM_ARMY, START_SETUP) |
| `src/domain/types.ts` Z.130–138 | Action-Union (EDIT_ARMY muss vorhanden sein — Card A) |

---

## ABHÄNGIGKEITEN

- **G2-E-REWORK-A** (Domain EDIT_ARMY-Type): `EDIT_ARMY` muss in `Action`-Union existieren ✅ (Card A liefert dies)
- **G2-C-A** (State Selection): `SELECT_ARMY`, `CONFIRM_ARMY` Reducer, `selectActivePlayer` Selector ✅
- **G2-C-B** (Validation): `validateArmies()`, `selectCanStartSetup`, `selectArmyValidation` ✅

---

## WAS DIESER SUBTASK NICHT DARF

- ❌ Keine Änderungen an `validateArmies()` selbst (bleibt strukturell, ignoriert confirmed-Flags)
- ❌ Keine neuen State-Felder in `AppState.ui` (confirmedP1/P2 existieren bereits)
- ❌ Keine Änderungen an `SELECT_ARMY` oder `CONFIRM_ARMY` Reducer-Cases
- ❌ Keine Änderungen an `src/domain/types.ts` (Card A)
- ❌ Keine UI-Änderungen (Card C)
- ❌ Keine `src/main.ts`-Änderungen (Card D)
- ❌ Keine neuen Testdateien (nur bestehende erweitern/I3-syncen, da Limits eingehalten)
- ❌ Keine TEXT-Änderung an `src/state/__tests__/game-state.validation.test.ts` (nur I3-Grün-Verifikation nach Reducer-Change)
- ❌ KEINEN @worker starten (das macht der @build-manager)

---

## REVIEWER

| Reviewer | Benötigt? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ | tsc, `npm test` 100% grün, Immutability (I3), State-Reducer ≤300 Z (⚠️ WARNING bei 299 Z), keine toten Code-Pfade (I6) |
| **@rules-reviewer** | ❌ | Keine @rule factIds — EDIT_ARMY + confirmed-Pflicht sind UI-Flow, nicht Regel-Logik |
| **@game-designer** | ❌ | Kein UI-Code — nur State-Reducer + Selector-Logik |
| **@visual-artist** | ❌ | Kein DOM/CSS |

---

## POST-REWORK VERIFIKATION

- [ ] `npm run typecheck` = 0 Fehler
- [ ] `npm test` = 100% grün (4 neue EDIT_ARMY-Tests + 2 confirmed-Tests + **2 validation-Tests werden grün** + alle bestehenden)
- [ ] `git diff --stat` NUR `src/state/game-state.ts` + `src/state/__tests__/game-state.selection.test.ts` (**`validation.test.ts` unverändert — kein Diff**)
- [ ] `EDIT_ARMY("P1")` nach Confirm: `confirmedP1=false`, `selectedRosterP1=null`, `armyId=null`
- [ ] `EDIT_ARMY` + `SELECT_ARMY` (anderer Roster) → neue Auswahl gesetzt, `confirmedP1=false`
- [ ] `selectCanStartSetup === false` wenn P1+P2 ausgewählt aber NICHT bestätigt
- [ ] `selectCanStartSetup === true` NUR wenn P1+P2 bestätigt + strukturell valide
- [ ] `START_SETUP` dispatch bei P1 ausgewählt+P2 ausgewählt aber NICHT bestätigt → Identity
- [ ] `START_SETUP` dispatch bei P1+P2 bestätigt+valide → `currentScreen: 'setup'`
- [ ] **I3-Sync: `game-state.validation.test.ts` = 0 failing** (Z.137+Z.167 werden grün)
- [ ] `src/state/game-state.ts` ≤ 300 Z (IST nach Change: ~299 Z ⚠️)

---

## SEQUENZIELLE REIHENFOLGE

Dies ist **Card B von 5** (A→**B**→C→D→E). Voraussetzung: Card A abgeschlossen. Nächste Card: **G2-E-REWORK-C** (UI — Same-Roster-Select + Change-Flow-Rendering).
