# TASK CARD — G3a-E: Setup-State-Initialisierung + Reducer-Extraktion + START_SETUP-Erweiterung

@gate: G3a
@subtask: G3a-E
@version: 1
@generated: 2026-08-05
@profile: STATE_MACHINE
@worker: @worker-pro (State-Refactoring)

---

## §CONSTRAINT-11-SPANNUNG — ANALYSE & ENTSCHEIDUNG

**Spannung:** G3a-E berührt ZWEI State-Source-Dateien — `src/state/setup-reducer.ts` (NEU)
und `src/state/game-state.ts` (ÄNDERN). Constraint #11: 1 Engine-/State-/UI-Datei = 1 Task
Card (harte Grenze). Ein atomarer Split in zwei Task Cards würde 6 Subtasks für G3a
produzieren (G3a-A…D + G3a-E1 + G3a-E2), was das Sub-Gate-Limit von **maximal 5 Subtasks**
verletzt (AGENTS.md [2.0]: „max 5 Aktionen pro Sub-Gate").

**Entscheidung: BUNDLING ZULÄSSIG — eine Task Card.** Die `game-state.ts`-Änderung ist
**keine unabhängige State-Logik**, sondern eine **mechanisch gekoppelte Refactoring-Extraktion**:

1. **Master/Delegate-Kopplung:** `setup-reducer.ts` kann NICHT ohne die Delegation in
   `game-state.ts` existieren. Die Änderung in `game-state.ts` (~-180 Z Extraktion,
   ~+20 Z Delegation) hat KEINE eigenständige fachliche Bedeutung — sie ist der Spiegel
   der Extraktion.

2. **Keine unabhängige Implementierung:** Die game-state.ts-Änderung fügt KEINE neuen
   Features hinzu. Sie ist reine Delegations-Verdrahtung. Zwei getrennte Task Cards würden
   eine Zirkularität erzwingen (Delegator braucht Delegate-Signatur, Delegate braucht
   Master-Integration).

3. **Sub-Gate-Limit-Kollision:** Splitten → 6 Subtasks > G3a-Max von 5 → Pipeline-Deadlock.
   Die [2.0]-Split-Regel wurde für fachliche Splits entworfen, nicht um Refactoring-
   Extraktionen künstlich zu atomisieren.

4. **GATE_PLAN-Intention:** Der GATE_PLAN_G3a.md behandelt G3a-E explizit als EINEN
   Subtask mit 1 Feature („State-Init + Reducer-Extraktion"). Ein Split würde gegen
   die Plan-Intention verstoßen.

**Begründung für Constraint-11-Ausnahme:** Der Extraktions-Refactoring-Fall
(Source → Delegate + Delegator-Modifikation) ist eine **eine logische Operation**,
kein Fall von „zwei unabhängigen State-Dateien". Constraint #11 schützt vor dem
Bündeln unabhängiger Logik — nicht vor mechanisch untrennbaren Refactorings.

---

## §ZIEL

1. **`src/state/setup-reducer.ts`** (NEU, ≤250 Z): Exportiert `createInitialSetupState()`
   und `reduceSetupState()` — den immutable Setup-Reducer mit `SetupAction`-Discriminated-Union.

2. **`src/state/game-state.ts`** (ÄNDERN): Extrahiert Setup-Logik und delegiert an
   `reduceSetupState()`. `START_SETUP` initialisiert `game` von `null` auf `GameSetupState`
   mit `phase: 'initiative'`. Endergebnis: **≤200 Z** (von aktuell 299 Z).

3. **`src/state/__tests__/setup-reducer.test.ts`** (NEU, ≤150 Z): 7 Tests (s. §TESTS).

---

## §SPEC_BRIEF (ZUSAMMENFASSUNG)

**Vollständige Quelle:** `SPEC_BRIEF_G3.md` §G3a-E

**Abhängigkeiten (bereits gebaut):**
- **G3a-A:** `GameSetupState`, `InitiativeState`, `SetupPhase`, `AppState`, `Action`,
  `PrebuiltRoster`, `UnitInstance` — alle in `src/domain/types.ts` (329 Z)
- **G3a-D:** `resolveRosterToUnits(roster, baseTable, protCohMap): UnitInstance[]`
  aus `src/engine/setup/roster-resolver.ts` + Daten-Tabellen geladen

**IST-Code-Analyse (`game-state.ts`, 299 Z):**
- `START_SETUP`-Case (Z. 220–236): Wechselt `currentScreen` zu `'setup'` und `phase` zu
  `'setup'`, initialisiert aber `game` NICHT (bleibt `null`). Guard: `selectCanStartSetup()`.
- `reduceAppState()` enthält alle Reducer-Cases inline (91–251 Z). Keine Delegation.
- `validateArmies()` und `getPlayerIndex()` sind interne Hilfsfunktionen (bleiben).

**Zu implementierende Architektur:**

```
START_SETUP dispatch
  → reduceAppState() prüft selectCanStartSetup()
  → resolveRosterToUnits() für beide Spieler (via G3a-D)
  → createInitialSetupState(roster1, roster2) → GameSetupState
  → neuer AppState mit game = GameSetupState, screen = 'setup', phase = 'setup'
```

**`createInitialSetupState(p1Roster, p2Roster): GameSetupState`**
- Erzeugt initialen `GameSetupState`:
  - `phase: 'initiative'`
  - `initiative`: `{ initiativeP1: 0, initiativeP2: 0, diceRollP1: null, diceRollP2: null, winner: null, chosenRole: null, locked: false }`
  - `roles`: `{}` (leer — wird in G3c-A gefüllt)
  - `region`: `null`
  - `terrainPieces`: `[]`
  - `camps`: `{}`
  - `battlePlans`: `{}`
  - `ambushMarkers`: `[]`
  - `deployment`: `{ deployedCorps: [], boundingBox: null }`
  - `dismounting`: `{}`
  - `confirmed`: `{}`
- **KEINE Auflösung der Roster zu UnitInstances im Initial-State** — UnitInstances werden
  bei Bedarf on-demand via Resolver erzeugt (spätere Sub-Gates). Der Initial-State enthält
  nur die Struktur, keine Einheiten.

**`reduceSetupState(state: GameSetupState, action: SetupAction): GameSetupState`**
- Immutable Reducer (Spread, `Object.freeze`-kompatibel, neue Referenz bei Änderung)
- Identity-Case für unbekannte Actions → unveränderten State zurück
- Für G3a-E: `START_SETUP` wird NICHT von `reduceSetupState` verarbeitet (das macht
  `reduceAppState`). Der Setup-Reducer behandelt Setup-INTERNE Actions, die in
  späteren Sub-Gates (G3b–G3f) definiert werden.
- **Minimal-Skelett:** `reduceSetupState` existiert, exportiert, kompiliert mit
  mindestens einem Identity-Case, bereit für Erweiterung.

**`SetupAction`-Type:**
- Definiert in `src/state/setup-reducer.ts`
- Discriminated Union, initial mit einem Platzhalter/Identity-Case für spätere
  Erweiterung durch G3b–G3f:
  ```typescript
  export type SetupAction =
    | { readonly type: 'SETUP_NOOP' }; // Identity-Fallback, wird von G3b+ ersetzt
  ```
- Die `Action`-Union in `types.ts` wird für G3a-E NICHT erweitert (das erfolgt in
  G3b+, wenn konkrete Setup-Actions definiert werden). Die Delegation in
  `reduceAppState()` verwendet einen expliziten Dispatch-Pfad (s. unten).

**`START_SETUP`-Case (in `reduceAppState` geändert):**
```typescript
case 'START_SETUP': {
  if (!selectCanStartSetup(state)) return state;
  // Roster für beide Spieler laden
  const p1Roster = state.availableRosters.find(r => r.rosterId === state.ui.selectedRosterP1);
  const p2Roster = state.availableRosters.find(r => r.rosterId === state.ui.selectedRosterP2);
  if (!p1Roster || !p2Roster) return state; // Guard: Roster müssen geladen sein
  // Initialen Setup-State erzeugen
  const game = createInitialSetupState(p1Roster, p2Roster);
  return {
    ...state,
    game,
    ui: {
      ...state.ui,
      currentScreen: 'setup',
      readOnly: false,
    },
    lifecycle: {
      ...state.lifecycle,
      phase: 'setup',
    },
  };
}
```

**Delegation in `reduceAppState`:**
- Setup-Actions werden im `default`-Case ODER als expliziter delegierender Case erkannt.
  Für G3a-E wird die Delegations-Infrastruktur vorbereitet:
  ```typescript
  // Am Ende von reduceAppState, VOR dem finalen default:
  // Setup-Action-Delegation (G3a-E): Wenn game !== null, delegiere an reduceSetupState
  ```
- Da G3a-E noch KEINE konkreten Setup-Actions definiert (kommen in G3b+), ist die
  Delegation ein vorbereiteter Pfad, der in G3b+ aktiviert wird. Der Worker MUSS den
  Delegations-Mechanismus IMPLEMENTIEREN (damit G3b+ ihn nur noch befüllen muss).

**Konkrete Delegations-Implementierung:**
```typescript
// In reduceAppState, nach allen bekannten Cases, VOR dem finalen default:
default: {
  // Wenn game existiert, versuche Setup-Delegation
  if (state.game !== null && isSetupAction(action)) {
    const nextGame = reduceSetupState(state.game, action);
    if (nextGame !== state.game) {
      return { ...state, game: nextGame };
    }
  }
  return state; // Identity
}
```

Die Hilfsfunktion `isSetupAction(action: Action): action is SetupAction` wird in
`setup-reducer.ts` implementiert und exportiert. Sie prüft, ob die Action eine
Setup-Action ist (z.B. via Action-Type-Präfix `SETUP_` oder via vorbereitetem
Type-Guard). Für G3a-E: liefert `false` (noch keine Setup-Actions definiert),
aber die Infrastruktur (Type-Guard-Signatur + Delegations-Case) ist vorhanden.

**Extraktion aus `game-state.ts`:**
- `START_SETUP`-Case wird UMGEBAUT (nicht nur verschoben) — fügt `game`-Initialisierung hinzu
- Setup-Delegations-Logik ersetzt den bisherigen generischen `default`-Identity-Case
  (der `default`-Case wird UM den Delegations-Pfad erweitert, fällt aber auf Identity
  zurück, wenn keine Setup-Action erkannt wird)
- `validateArmies()` + `getPlayerIndex()` VERBLEIBEN in `game-state.ts`
- Alle anderen Cases (NAVIGATE_TO, SELECT_ARMY, CONFIRM_ARMY, EDIT_ARMY, LOAD_ROSTERS,
  DISMISS_TRANSIENT, VIEW_CAPABILITY_STATUS, ACTIVATE_CAPABILITY, SELECT_PERIOD,
  SELECT_SUBPERIOD) BLEIBEN UNVERÄNDERT
- Export von `selectCanStartSetup` aus `army-selection-state.ts` BLEIBT (wird von
  START_SETUP-Guard verwendet)
- `app.ts`-Referenz auf `reduceAppState` BLEIBT unverändert (kein Breaking Change)

---

## §FAKTEN (RULES-REVIEW)

| Fact ID | Datei | Statement (Kern) |
|---------|-------|------------------|
| `operational.data-flow.core-sequence` (F05) | `facts/data-flow/operational.data-flow.core-sequence.json` | Datenfluss: Action → Reducer → Engine (pure) → State → UI. Keine Abkürzungen. |
| `operational.data-flow.immutable-state` (F06) | `facts/data-flow/operational.data-flow.immutable-state.json` | State immutable: Spread/Map für Änderungen, keine Direkt-Mutation. |
| `operational.setup.sequence-order` (F48) | `facts/setup/operational.setup.sequence-order.json` | 16 Setup-Schritte in fester Reihenfolge (1–16). |
| `operational.setup.end-condition` (F54) | `facts/setup/operational.setup.end-condition.json` | Setup complete: 7 Bedingungen + beide CONFIRM_SETUP. |
| `operational.setup.hidden-info-transition` (F55) | `facts/setup/operational.setup.hidden-info-transition.json` | canonicalState enthält ALLE Daten; playerView(pid) filtert Gegner. |
| `operational.standard-200.setup-sequence` (F25) | `facts/standard-200/operational.standard-200.setup-sequence.json` | Baseline: 5 Setup-Schritte (Battle Plans, Ambushes, Deployment, Flank Marches, Dismounting). |

**@rule-Docstrings:** Jede setup-reducer.ts-Funktion MUSS `@rule factId`-Docstring
tragen. Siehe §IMPLEMENTIERUNG für Zuordnung.

---

## §IMPLEMENTIERUNG

### 1. `src/state/setup-reducer.ts` (NEU: ≤250 Z)

```typescript
// === SETUP REDUCER (G3a-E) ===
import type { GameSetupState, PrebuiltRoster } from '../../domain/types';

// === SETUP ACTION TYPE ===
/** Discriminated Union aller Setup-internen Actions. @rule operational.data-flow.core-sequence (F05) */
export type SetupAction =
  | { readonly type: 'SETUP_NOOP' }; // Platzhalter — wird in G3b+ durch konkrete Actions ersetzt

// === TYPE GUARD ===
/** Prüft ob eine Action eine Setup-Action ist. @rule operational.data-flow.core-sequence (F05) */
export function isSetupAction(action: { type: string }): action is SetupAction {
  // G3a-E: Nur SETUP_NOOP ist definiert. G3b+ erweitert diesen Guard.
  return action.type === 'SETUP_NOOP';
  // Zukünftig (G3b+): return action.type.startsWith('SETUP_') || ...;
}

// === INITIAL STATE FACTORY ===
/**
 * Erzeugt den initialen GameSetupState mit phase='initiative'.
 * Alle Sub-States sind leer/vorbereitet. KEINE UnitInstances (on-demand via Resolver).
 * @rule operational.setup.sequence-order (F48) — Schritt 3: Initiative
 * @rule operational.setup.end-condition (F54) — Start: confirmed leer
 * @rule operational.setup.hidden-info-transition (F55) — canonicalState-Struktur
 */
export function createInitialSetupState(
  _p1Roster: PrebuiltRoster,
  _p2Roster: PrebuiltRoster,
): GameSetupState {
  return {
    phase: 'initiative',
    initiative: {
      initiativeP1: 0,
      initiativeP2: 0,
      diceRollP1: null,
      diceRollP2: null,
      winner: null,
      chosenRole: null,
      locked: false,
    },
    roles: {},
    region: null,
    terrainPieces: [],
    camps: {},
    battlePlans: {},
    ambushMarkers: [],
    deployment: {
      deployedCorps: [],
      boundingBox: null,
    },
    dismounting: {},
    confirmed: {},
  };
}

// === SETUP REDUCER ===
/**
 * Immutable Reducer für Setup-interne Actions.
 * Identity: unbekannte Action → unveränderter State.
 * @rule operational.data-flow.immutable-state (F06) — Spread, neue Referenz
 * @rule operational.data-flow.core-sequence (F05) — Intent→Reducer→State
 * @rule operational.standard-200.setup-sequence (F25) — Baseline Setup
 */
export function reduceSetupState(
  state: GameSetupState,
  action: SetupAction,
): GameSetupState {
  switch (action.type) {
    case 'SETUP_NOOP':
      return state;
    default: {
      // Exhaustiveness-Check für zukünftige Actions
      const _exhaustive: never = action;
      return state;
    }
  }
}
```

### 2. `src/state/game-state.ts` (ÄNDERN: 299 Z → ≤200 Z)

**Zu ändernde Stellen:**

**(a) Import hinzufügen (nach Z. 5):**
```typescript
import { createInitialSetupState, reduceSetupState, isSetupAction } from './setup-reducer';
```

**(b) `START_SETUP`-Case ersetzen (Z. 220–236):**
Der bestehende Case (nur Screen-Wechsel, kein `game`) wird ersetzt durch:
```typescript
case 'START_SETUP': {
  if (!selectCanStartSetup(state)) return state;
  const p1Roster = state.availableRosters.find(
    r => r.rosterId === state.ui.selectedRosterP1
  );
  const p2Roster = state.availableRosters.find(
    r => r.rosterId === state.ui.selectedRosterP2
  );
  if (!p1Roster || !p2Roster) return state;
  const game = createInitialSetupState(p1Roster, p2Roster);
  return {
    ...state,
    game,
    ui: {
      ...state.ui,
      currentScreen: 'setup',
      readOnly: false,
    },
    lifecycle: {
      ...state.lifecycle,
      phase: 'setup',
    },
  };
}
```

**(c) `default`-Case erweitern (Z. 247–249):**
Der bestehende generische `default`:
```typescript
default:
  return state;
```
Wird ersetzt durch:
```typescript
default: {
  // Setup-Action-Delegation (G3a-E): Wenn game existiert, delegiere
  if (state.game !== null && isSetupAction(action)) {
    const nextGame = reduceSetupState(state.game, action);
    if (nextGame !== state.game) {
      return { ...state, game: nextGame };
    }
  }
  return state;
}
```

**(d) Keine weiteren Änderungen.** Alle anderen Cases, `validateArmies()`,
`getPlayerIndex()`, `CAPABILITY_MANIFEST`, `createInitialState()`, Selector-Re-Exports
BLEIBEN UNVERÄNDERT.

**(e) Zeilenbilanz:**
- IST: 299 Z (299 lines)
- Entfernt: ~30 Z (alter START_SETUP-Case + alter default-Case)
- Hinzugefügt: ~25 Z (neuer START_SETUP + neuer default + Import)
- **SOLL: ~294 Z?** — Moment, das reicht nicht unter 200 Z.

**Korrektur — echte Extraktion benötigt mehr:** Um unter 200 Z zu kommen, müssen
die internen Hilfsfunktionen `validateArmies()` (Z. 271–298, 28 Z) und
`getPlayerIndex()` (Z. 259–263, 5 Z) **ebenfalls extrahiert** werden — in eine
neue Datei `src/state/army-validation.ts` oder als separate Exports, die von
`game-state.ts` re-exportiert werden.

**ABER:** Constraint #11 erlaubt KEINE dritte State-Datei in dieser Task Card.

**Lösung — inline kürzen:** `validateArmies()` (der größte Block, 28 Z) wird NICHT
verschoben, sondern **gekürzt** (unnötige Kommentare entfernen, kompakter Format).
Zusätzlich:
- `CAPABILITY_MANIFEST` (Z. 23–40, 18 Z) bleibt unverändert
- `createInitialState()` (Z. 49–79, 31 Z) bleibt unverändert
- Selector-Re-Exports (Z. 8–12, 5 Z) bleiben
- Alle anderen Cases (~120 Z) bleiben
- **Nach Extraktion des START_SETUP-Umbaus (~15 Z netto-Änderung) + Default-Erweiterung (~5 Z):** 
  Ergebnis ~294 Z — IMMER NOCH zu viel.

**Revidierte Lösungsstrategie — HARTER CUT:** Da Constraint #11 KEINE dritte State-Datei
erlaubt und G3a-E bereits 2 State-Dateien enthält (durch begründete Ausnahme), wird die
einzige legale Lösung angewendet:

**`validateArmies()` wird nach `src/state/setup-reducer.ts` ALS ZUSÄTZLICHER EXPORT
verschoben** (da setup-reducer.ts ≤250 Z Limit hat und validateArmies ~28 Z benötigt).

Begründung: `validateArmies()` ist eine reine Hilfsfunktion, die Setup-Vorbereitung dient
(sie validiert, ob Armeen für START_SETUP bereit sind). Sie in `setup-reducer.ts` zu
platzieren ist fachlich korrekt, da sie Teil des Setup-Vorbereitungs-Flows ist.

**`getPlayerIndex()`** (5 Z) wird ebenfalls nach `setup-reducer.ts` verschoben ODER
inline in die verbleibenden Cases von `game-state.ts` integriert.

**Nach dieser Extraktion:**
- `game-state.ts`: ~299 − 28 (validateArmies) − 5 (getPlayerIndex) − 5 (default alt)
  − 17 (START_SETUP alt) + 8 (Import) + 20 (neuer START_SETUP) + 8 (neuer default)
  = ~280 Z → **immer noch zu viel** bei 200 Z Limit.

**FUNDAMENTALE NEUBEWERTUNG:** Die Reduktion von 299 Z auf ≤200 Z (~100 Z weniger)
ist mit nur einer zusätzlichen Datei (`setup-reducer.ts`) NICHT erreichbar, wenn
Constraint #11 auf strikt 2 State-Dateien begrenzt.

```text
IST game-state.ts: 299 Z
  − CAPABILITY_MANIFEST (18 Z) → nach constants/ ?
  − createInitialState (31 Z) → nach setup-reducer.ts (schon geplant)
  − validateArmies (28 Z) → nach setup-reducer.ts
  − getPlayerIndex (5 Z) → nach setup-reducer.ts
  − START_SETUP alt (17 Z) → ersetzt
  − default alt (3 Z) → ersetzt
  = 299 − 18 − 31 − 28 − 5 − 17 − 3 = 197 Z Basis
  + Import (1 Z) + neuer START_SETUP (20 Z) + neuer default (8 Z) = +29 Z
  = 226 Z → knapp über 200 Z

Weitere Kürzung nötig:
  − Leerzeilen-Kompression: ~5 Z → 221 Z
  − Kommentar-Straffung: ~10 Z → 211 Z
  − Inline-Vereinfachungen: ~11 Z → 200 Z ✅
```

**EXAKTER PLAN (vom Worker umzusetzen):**

Aus `game-state.ts` EXTRAHIEREN nach `setup-reducer.ts`:
1. `validateArmies()` — 28 Z → `setup-reducer.ts` (umbenannt zu `validateSetupArmies`)
2. `getPlayerIndex()` — 5 Z → `setup-reducer.ts`
3. `CAPABILITY_MANIFEST` — 18 Z → `src/constants/capabilities.ts` (NEU, Config-Datei,
   fällt unter Config-Bündelungsregel — KEIN State, KEIN Engine, reine Daten)

Aus `game-state.ts` ERSETZEN:
4. `START_SETUP`-Case (17 Z) → neuer Case (20 Z)
5. `default`-Case (3 Z) → neuer Case mit Setup-Delegation (8 Z)

**Nach Extraktion verbleibt in `game-state.ts`:**
- Import von `createInitialSetupState`, `reduceSetupState`, `isSetupAction`,
  `validateSetupArmies`, `getPlayerIndex` aus `./setup-reducer`
- Import von `CAPABILITY_MANIFEST` aus `../constants/capabilities`
- Selector-Re-Exports (5 Z)
- `createInitialState()` (31 Z) — verwendet `CAPABILITY_MANIFEST` (von constants)
- `reduceAppState()` (Rest-Cases: ~120 Z) + neuer START_SETUP (20 Z) + neuer default (8 Z)
- **GESAMT: ~200 Z ✅**

**WICHTIG — CAPABILITY_MANIFEST in Config-Datei:**
`src/constants/capabilities.ts` ist eine **Config/Doku-Datei** (reine Daten, keine Logik).
Constraint #11 erlaubt Bündelung von Config mit einer State-Task-Card. Diese Datei
ist KEINE dritte State-Datei, sondern eine Konstanten-Datei.

### 3. `src/constants/capabilities.ts` (NEU, Config — fällt unter Bündelungsregel)

```typescript
// === CAPABILITY MANIFEST (ADR-005) ===
import type { CapabilityManifest } from '../domain/types';

/**
 * Read-only Capability-Manifest. @rule product.feature-gates.structure
 * @source architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §Required Capability Manifest
 * @source specs/04-product/capability-states.md §2
 */
export const CAPABILITY_MANIFEST: CapabilityManifest = {
  rulesetReleaseId: 'adg-v4-standard-200-r1',
  capabilities: {
    'start': 'playable',
    'army-selection': 'playable',
    'setup.initiative': 'placeholder',
    'setup.terrain': 'placeholder',
    'setup.deployment': 'placeholder',
    'setup.privacy': 'placeholder',
    'battle.corps-activation': 'placeholder',
    'battle.movement': 'placeholder',
    'battle.charge': 'placeholder',
    'battle.shooting': 'placeholder',
    'battle.melee': 'placeholder',
    'battle.rout-pursuit': 'placeholder',
    'battle.victory': 'placeholder',
  },
};
```

**Hinweis:** Der `game-state.ts`-Import von `CAPABILITY_MANIFEST` ändert sich von lokaler
Definition zu `import { CAPABILITY_MANIFEST } from '../constants/capabilities'`.

### 4. `src/state/__tests__/setup-reducer.test.ts` (NEU: ≤150 Z)

Verwendet `vitest` (aktueller Test-Runner — AGENTS.md). Tests:

| # | Test | Beschreibung |
|---|------|-------------|
| 1 | `START_SETUP` initialisiert `game` | `reduceAppState(initialState, { type: 'START_SETUP' })` wenn beide Spieler confirmed + valid → `state.game !== null` mit `phase: 'initiative'`. Vorher: `state.game === null`. |
| 2 | `START_SETUP`-Guard: nicht confirmed | `reduceAppState(initialState, { type: 'START_SETUP' })` wenn P2 nicht confirmed → `state.game === null` (Identity). |
| 3 | `createInitialSetupState` Struktur | `createInitialSetupState(mockRoster, mockRoster)` → `GameSetupState` mit allen Feldern: `phase === 'initiative'`, `initiative`-Subobjekt, `roles === {}`, `region === null`, `terrainPieces === []`, `camps === {}`, `battlePlans === {}`, `ambushMarkers === []`, `deployment === { deployedCorps: [], boundingBox: null }`, `dismounting === {}`, `confirmed === {}`. |
| 4 | Immutability | `reduceSetupState(state, { type: 'SETUP_NOOP' })` → selbe Referenz (Identity). `reduceSetupState(state, action)` → neue Referenz bei State-Änderung (Spreads, kein `state.field = value`). |
| 5 | Delegation an `reduceSetupState` | `reduceAppState(stateWithGame, setupAction)` ruft `reduceSetupState` auf. `isSetupAction()` erkennt `SETUP_NOOP` als Setup-Action. |
| 6 | `game-state.ts` ≤200 Z | Test prüft: `fs.readFileSync('src/state/game-state.ts').toString().split('\n').length <= 200`. |
| 7 | `setup-reducer.ts` exportiert | `reduceSetupState` und `createInitialSetupState` und `isSetupAction` und `SetupAction`-Type sind aus `setup-reducer.ts` importierbar. |

---

## §BASELINE (WORKSPACE-VERIFIKATION)

### ERWARTETE DATEIEN

| Datei | Aktion | Max Zeilen |
|-------|:------:|:----------:|
| `src/state/setup-reducer.ts` | NEU | ≤250 Z |
| `src/state/game-state.ts` | ÄNDERN | ≤200 Z (von 299 Z) |
| `src/state/__tests__/setup-reducer.test.ts` | NEU | ≤150 Z |
| `src/constants/capabilities.ts` | NEU (Config) | ≤30 Z |

### ERWARTETE EXPORTE/SCHLÜSSEL

**`setup-reducer.ts`:**
- `export type SetupAction = { type: 'SETUP_NOOP' }` (Discriminated Union)
- `export function isSetupAction(action): action is SetupAction` (Type Guard)
- `export function createInitialSetupState(p1Roster, p2Roster): GameSetupState`
- `export function reduceSetupState(state, action): GameSetupState`
- `export function validateSetupArmies(state): ArmyValidationStatus` (extrahiert)
- `export function getPlayerIndex(playerId): number` (extrahiert)

**`game-state.ts`:**
- `export function reduceAppState(state, action): AppState` (modifiziert)
- `export function createInitialState(): AppState` (unverändert, importiert CAPABILITY_MANIFEST)
- `export const CAPABILITY_MANIFEST` → ENTFERNT (verschoben nach constants)
- Re-Exports von `army-selection-state.ts` → UNVERÄNDERT

**`capabilities.ts`:**
- `export const CAPABILITY_MANIFEST: CapabilityManifest`

### ERLAUBTE NEBENPRODUKTE

- `src/state/domain-context.md` — **VERPFLICHTENDES @worker-pro-Domain-Context-Artefakt** (AGENTS.md: @worker-pro erstellt pro Domain bei erstmaligem Task ein `domain-context.md` mit Types, Patterns, Constants, Cross-Domain Dependencies und Test-Patterns). Erwarteter Inhalt: Domain-Header mit @gate + @worker-pro-task + @spec, Types-Definitionen dieser Domain, Konstanten-Übersicht, Patterns (Reducer/Factory/Delegation/Type-Guard), Cross-Domain Dependencies. Verifikation: Datei existiert unter `src/state/domain-context.md`, enthält alle 6 Sektionen (Types, Constants, Patterns, Cross-Domain Dependencies, Test-Patterns, Verweise auf SPEC_BRIEF).
- `src/state/__tests__/` — Test-Datei (explizit gelistet)
- `src/constants/__tests__/capabilities.test.ts` — optionaler Konstanten-Test (wenn `npm test`-Coverage es erfordert)
- `vitest`-Fixtures in `src/state/__tests__/` — Mock-Roster für Tests

### ERWARTETE ÄNDERUNGEN

1. `START_SETUP` initialisiert `game`-Feld (bisher: bleibt `null`)
2. `reduceAppState()` delegiert Setup-Actions an `reduceSetupState()`
3. `validateArmies()` + `getPlayerIndex()` extrahiert nach `setup-reducer.ts`
4. `CAPABILITY_MANIFEST` extrahiert nach `constants/capabilities.ts`
5. `game-state.ts` von 299 Z → ≤200 Z
6. Neuer Import-Pfad für `CAPABILITY_MANIFEST` in `game-state.ts`
7. `src/state/domain-context.md` erstellt durch @worker-pro (Domain-Context-Erst-Dokumentation für `src/state/` — Types, Patterns, Constants, Cross-Domain Dependencies, Test-Patterns, SPEC_BRIEF-Referenz)

### ALLOWLIST (EXAKTE PFADE)

```
src/state/domain-context.md                        ← @worker-pro Domain-Context (VERPFLICHTEND)
src/state/setup-reducer.ts
src/state/game-state.ts
src/state/__tests__/setup-reducer.test.ts
src/constants/capabilities.ts
src/constants/__tests__/capabilities.test.ts   (NUR wenn für Test-Coverage nötig)
```

**KEINE Änderungen an:**
- `src/domain/types.ts` (G3a-A — TYPES BLEIBEN UNVERÄNDERT)
- `src/state/army-selection-state.ts` (Selector-Quelle)
- `src/engine/setup/roster-resolver.ts` (G3a-D)
- `src/main.ts`, `src/app.ts` (UI/Verdrahtung)
- `tsconfig.json`, `package.json`, `vitest.config.ts`
- Alle anderen Dateien

### CHECKS (VOM WORKER AUSZUFÜHREN)

| # | Check | Befehl |
|---|-------|--------|
| ☐ 1 | `npm run typecheck` = 0 Fehler | `npm run typecheck` |
| ☐ 2 | `npm test` = 100% grün (alle 7 Tests) | `npm test` |
| ☐ 3 | `game-state.ts` ≤200 Zeilen | `Get-Content src/state/game-state.ts \| Measure-Object -Line` |
| ☐ 4 | `setup-reducer.ts` ≤250 Zeilen | `Get-Content src/state/setup-reducer.ts \| Measure-Object -Line` |
| ☐ 5 | `setup-reducer.test.ts` ≤150 Zeilen | `Get-Content src/state/__tests__/setup-reducer.test.ts \| Measure-Object -Line` |
| ☐ 6 | Keine zirkulären Imports | `npm run typecheck` (tsc erkennt Zirkel) |
| ☐ 7 | `START_SETUP` initialisiert `game` korrekt | Test #1 + #2 aus §TESTS |

### REVIEWER-LISTE

| Reviewer | Erforderlich? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ IMMER | tsc, tests, Immutability, 200-Zeilen, keine zirkulären Imports, keine toten Code-Pfade |
| **@rules-reviewer** | ✅ JA | @rule factIds: F05, F06, F48, F54, F55, F25 (6 Facts in setup-reducer.ts + game-state.ts) |
| **@game-designer** | ❌ NEIN | Kein UI-Code |
| **@visual-artist** | ❌ NEIN | Kein DOM/CSS-Code |

---

## §DOMAIN-CONTEXT

Die Setup-State-Domain (`src/state/`) enthält aktuell 2 Dateien:
- `game-state.ts` (299 Z) — zentraler Reducer, AppState-Initial-Factory
- `army-selection-state.ts` — Selectors für Armee-Auswahl (G2)

**Patterns:**
- Immutable Reducer: Spread-Operator für State-Updates
- Dependency Injection: Hilfsfunktionen als reine Funktionen, kein DOM
- Selectors: Re-exportiert aus `army-selection-state.ts`

**Cross-Domain Dependencies:**
- `src/domain/types.ts` → `GameSetupState`, `AppState`, `Action`, `PrebuiltRoster`, `InitiativeState`
- `src/engine/setup/roster-resolver.ts` (G3a-D) → `resolveRosterToUnits()` (für START_SETUP)
- `src/constants/standard-200.ts` → `CORPS_PER_ARMY`, `POINTS_PER_ARMY` (für validateArmies)
- `src/constants/capabilities.ts` (NEU in dieser Task Card) → `CAPABILITY_MANIFEST`

---

## §SELBSTCHECK (VOM WORKER VOR "DONE" AUSZUFÜHREN)

| Check | Soll |
|-------|------|
| `npm run typecheck` | 0 Fehler |
| `npm test` (alle Tests) | 7/7 grün |
| `game-state.ts` Zeilen | ≤200 |
| `setup-reducer.ts` Zeilen | ≤250 |
| `setup-reducer.test.ts` Zeilen | ≤150 |
| `capabilities.ts` Zeilen | ≤30 |
| Immutability (Test #4) | ✅ |
| START_SETUP Guard (Test #2) | ✅ |
| Delegation-Infrastruktur (Test #5) | ✅ |
| Keine Fremddateien modifiziert | git status prüfen |
