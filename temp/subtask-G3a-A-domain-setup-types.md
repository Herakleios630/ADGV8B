@gate: G3a
@subtask: G3a-A
@version: 1
@generated: 2026-08-05
@profile: STATE_MACHINE
@worker: @worker-pro (Domain-Start)
@features: 1 (Setup-Types)
@dependencies: Keine (first)

---

# TASK CARD — G3a-A: Domain-Types — GameSetupState + Setup-Types

## 1. KURZBESCHREIBUNG

Erweitere `src/domain/types.ts` um alle Typen, die die Setup-State-Machine (G3b–G3f)
benötigt: `SetupPhase`-Enum, `GameSetupState` mit Sub-States (`InitiativeState`,
`TerrainPiece`, `BattlePlan`, `AmbushMarker`, `DeploymentState`, `DismountingState`),
und ändere `AppState.game` von `null` auf `GameSetupState | null`.

⚠️ **Domain-Start** (@worker-pro): Dies ist der ERSTE Subtask der G3a-Domain.
Alle nachfolgenden Subtasks (G3a-B…G3a-E sowie G3b–G3f) importieren diese Typen.

---

## 2. SPEC_BRIEF (aus SPEC_BRIEF_G3.md §G3a-A)

| Kategorie | Referenz |
|-----------|----------|
| **Specs** | `phase-setup.md` §setup-sequence (16 Setup-Schritte), §initiative-actions (CALCULATE_INITIATIVE, ROLL_INITIATIVE, CHOOSE_ROLE), §deployment-actions (PLACE_UNIT, PLACE_COMMANDER, MOVE_DEPLOYED_UNIT, CONFIRM_CORPS_DEPLOYMENT), §end-condition (CONFIRM_SETUP beider), §hidden-info-transition (canonical→playerView); `hidden-info.md` §core-private-data (6 Kategorien), §canonical-state-vs-player-view; `terrain-and-setup.md` §deployment (Deployment-Zones, Sequence), §battle-plan (PRIVAT, relative Positionen), §ambushes (Marker-Modell), §flank-march |
| **Facts** | F48 (Setup-Sequenz), F49 (Initiative-Formel), F50 (Initiative-Flow), F51 (Init-Actions), F52 (Rollen), F53 (Region), F54 (End-Condition), F55 (Hidden-Info-Transition), F110 (Battle-Plans), F111 (Battle-Plan-Daten), F112 (Ambush-Marker), F126 (Deployment-Zones), F127 (Deployment-Order), F128 (Deployment-Actions), F135 (Dismounting), F25 (Setup-Sequence) |
| **Daten** | `data/profile-protection-cohesion-mapping.json` (25 Profile → Protection/Cohesion-Type-Referenz); `data/terrain-region-model.json` (Terrain-Kategorien/Typen/Regionen → Type-Referenz); `data/army-list-region-mapping.json` (Region-Mapping → Type-Referenz) |
| **DATA_BRIEF** | §2.8 (Domain-Types Ist vs. Soll: GameSetupState, TerrainPiece, DeploymentState, BattlePlan, AmbushMarker, SetupPhase), §4.3 (Setup-State: ❌ KEIN SCHEMA), §5.2 (Feldabdeckung Setup-State-Modell), Gap #3/#4 |
| **IST-Code** | `src/domain/types.ts` (252 Z, Limit 400 → +~120 Z = ~372 ✅) |
| **INTERACTION_BRIEF** | §SETUP-SCREEN Grundattribute (data-setup-phase, data-setup-status, data-player, data-screen) → DOM-Attribute leiten sich aus Types ab |
| **[0.86]-Sync** | (3) Battle-Plan: relative Corps-Positionen + Flank-March-Exklusivität + Ambush-Plan (Marker→Corps); (5) Flank-March-Corps exklusiv (F150); (7) Deployment: Corps-Popup/Sicherheits-Popup-Daten; (9) Bounding-Box nur platzierte Einheiten |

---

## 3. ERWARTETE DATEIEN (exakt)

| Datei | Operation | Geschätzte Zeilen |
|-------|:---------:|:---:|
| `src/domain/types.ts` | ÄNDERN (+~120 Z) | 252 → ~372 (Limit 400 ✅) |
| `src/domain/__tests__/setup-types.test.ts` | NEU | ~150 Z (Limit 200 ✅) |

---

## 4. ERWARTETE EXPORTE/SCHLÜSSEL

### 4a. In `src/domain/types.ts` NEU hinzuzufügen:

#### `SETUP_PHASES` (const array + Union-Type, analog zu `GAME_PHASES`)
```ts
export const SETUP_PHASES = [
  'initiative', 'region', 'terrain-selection', 'terrain-placement',
  'terrain-adjustment', 'camps', 'battle-plans', 'ambush',
  'deployment', 'dismounting', 'complete',
] as const;
export type SetupPhase = (typeof SETUP_PHASES)[number];
```
@rule: F48 (Setup-Sequenz), F25 (Setup-Sequence)

#### `InitiativeState`
```ts
export type InitiativeState = {
  readonly initiativeP1: number;        // berechneter Wert (Summe CV/2 + Scouting)
  readonly initiativeP2: number;
  readonly diceRollP1: number | null;   // null vor Wurf
  readonly diceRollP2: number | null;
  readonly winner: string | null;       // playerId des Gewinners
  readonly chosenRole: 'attacker' | 'defender' | null;
  readonly locked: boolean;             // true nach ROLL_INITIATIVE + CHOOSE_ROLE
};
```
@rule: F49 (Initiative-Formel), F50 (Initiative-Flow), F51 (Init-Actions), F52 (Rollen)

#### `TerrainPiece`
```ts
export type TerrainPiece = {
  readonly terrainKey: string;          // z.B. "field", "hill", "wood" — Key aus terrain-region-model.json
  readonly category: string;            // Terrain-Kategorie (z.B. "open", "broken", "rough", "difficult")
  readonly position: Position;          // {xUd, yUd} Mittelpunkt
  readonly dimensions: { readonly widthUd: number; readonly depthUd: number };
  readonly rotation: number;            // degrees (0–359)
  readonly placedBy: string;            // playerId
};
```
@rule: F56/F66 (Terrain-Selection via terrain-region-model.json Type-Referenz)

#### `BattlePlan`
```ts
export type BattlePlan = {
  readonly corpsPositions: Record<string, 'left' | 'center' | 'right' | 'flank-march'>; // corpsId → field
  readonly flankMarchEdge: 'left' | 'right' | null; // nur gesetzt wenn flank-march existiert
  readonly ambushCorpsMap: Record<string, string>;   // markerId → corpsId (PRIVAT)
};
```
@rule: F110 (Battle-Plans), F111 (Battle-Plan-Daten), F150 (Exklusivität: Flank-March-Corps ≠ left/center/right)
User-Entscheidung [0.86](3)+(5): Flank-March exklusiv, Ambush-Plan = Marker→Corps

#### `AmbushMarker`
```ts
export type AmbushMarker = {
  readonly owner: string;               // playerId (PRIVAT — im canonical state)
  readonly position: Position;          // {xUd, yUd} Marker-Footprint-Mittelpunkt
  readonly corpsId: string | null;      // PRIVAT — corpsId (null = kein Corps zugewiesen)
  readonly isFake: boolean;             // PASS_2 vorbereitet (Default: false)
};
```
@rule: F112 (Ambush-Marker), F151/F152 (Ambush-Marker-State-Fields/Visibility-Model)
User-Entscheidung [0.86](4): JE Marker eigene Corps-Auswahl

#### `DeploymentState`
```ts
export type DeploymentState = {
  readonly deployedCorps: readonly string[];      // corpsIds die bereits deployt wurden
  readonly boundingBox: {                         // nur aus platzierten Einheiten + öffentlichen Objekten
    readonly minX: number;
    readonly minY: number;
    readonly maxX: number;
    readonly maxY: number;
  } | null;                                       // null = keine Einheiten platziert
};
```
@rule: F126 (Deployment-Zones), F127 (Deployment-Order), F128 (Deployment-Actions)
User-Entscheidung [0.86](9): Bounding-Box nur platzierte Einheiten

#### `DismountingState`
```ts
export type DismountingState = {
  readonly dismountedUnits: Record<string, boolean>; // unitId → true wenn dismounted
  readonly confirmed: boolean;
};
```
@rule: F135 (Dismounting-Rules), DATA_BRIEF_G3.md §2.5 (MVP: keine Einheit dismountet)

#### `GameSetupState` (der zentrale Setup-State)
```ts
export type GameSetupState = {
  readonly phase: SetupPhase;
  readonly initiative: InitiativeState;
  readonly roles: Record<string, 'attacker' | 'defender'>; // playerId → role
  readonly region: string | null;                // gewählte Gameplay-Region (MVP: "Plain")
  readonly terrainPieces: readonly TerrainPiece[];
  readonly camps: Record<string, Camp>;           // playerId → Camp
  readonly battlePlans: Record<string, BattlePlan>; // playerId → BattlePlan (PRIVAT im canonical state!)
  readonly ambushMarkers: readonly AmbushMarker[];  // (PRIVAT im canonical state!)
  readonly deployment: DeploymentState;
  readonly dismounting: Record<string, DismountingState>; // playerId → DismountingState
  readonly confirmed: Record<string, boolean>;    // playerId → true nach CONFIRM_SETUP
};
```
@rule: F48 (Setup-Sequenz), F54 (End-Condition: beide CONFIRM_SETUP), F55 (Hidden-Info-Transition)

### 4b. In `src/domain/types.ts` ZU ÄNDERN:

#### `AppState.game` — von `null` auf `GameSetupState | null`:
```ts
// ALT (Z. 130):
  readonly game: null; // null bis G2 (Setup)

// NEU:
  readonly game: GameSetupState | null; // null vor START_SETUP, GameSetupState während Setup
```

### 4c. In `src/domain/__tests__/setup-types.test.ts` zu exportieren/testen:

- Test-Suite `SetupPhase` — prüft ALLE 11 Werte in korrekter Reihenfolge
- Test-Suite `GameSetupState` — Konstruierbarkeit mit allen Sub-States, InitiativeState, roles, region, terrainPieces, camps, battlePlans, ambushMarkers, deployment, dismounting, confirmed
- Test-Suite `TerrainPiece` — terrainKey, category, position, dimensions, rotation, placedBy
- Test-Suite `BattlePlan` — Exklusivität: flank-march → corps NUR unter flank-march, nicht in left/center/right
- Test-Suite `AmbushMarker` — owner, position (footprint), corpsId (PRIVAT), isFake (Default false)
- Test-Suite `DeploymentState` — deployedCorps, boundingBox
- Test-Suite `AppState.game` — assignable mit `GameSetupState | null`

---

## 5. ERLAUBTE NEBENPRODUKTE

| Datei | Grund |
|-------|-------|
| `src/domain/__tests__/setup-types.test.ts` | PFLICHT — Test-Datei |
| Geänderte Test-Fixtures in bestehenden Test-Dateien | NUR wenn `AppState.game: null` → `GameSetupState \| null` Kompatibilität erfordert |

---

## 6. ERWARTETE AENDERUNGEN

1. **NEUE Typ-Deklarationen** in `src/domain/types.ts` (hinter bestehenden Typen, VOR dem Action-Typ):
   - `SETUP_PHASES` const array + `SetupPhase` type
   - `InitiativeState`
   - `TerrainPiece`
   - `BattlePlan`
   - `AmbushMarker`
   - `DeploymentState`
   - `DismountingState`
   - `GameSetupState`

2. **GEÄNDERTE Zeile** in `src/domain/types.ts`:
   - `AppState.game: null` → `AppState.game: GameSetupState | null`

3. **NEUE Test-Datei** `src/domain/__tests__/setup-types.test.ts`:
   - 7 Test-Suites (SetupPhase, GameSetupState, TerrainPiece, BattlePlan, AmbushMarker, DeploymentState, AppState.game)

---

## 7. ALLOWLIST (exakte Pfade, die der Worker ändern darf)

```
src/domain/types.ts                        ← ÄNDERN (nur AppState.game + neue Typen ANHÄNGEN)
src/domain/__tests__/setup-types.test.ts   ← NEU erstellen
```

**NICHT erlaubt:**
- Keine Änderungen an `src/state/game-state.ts`
- Keine Änderungen an `src/ui/` oder `src/engine/`
- Keine Änderungen an bestehenden Typ-Deklarationen (nur ERWEITERN, nicht umbauen)
- Keine Änderungen an `package.json`, `tsconfig.json`, `vitest.config.ts`
- Keine neuen Dateien außer `setup-types.test.ts`

---

## 8. KONVENTIONEN + CONSTRAINTS

| Constraint | Anforderung |
|-----------|-------------|
| **Kein `enum`-Keyword** | `SETUP_PHASES` als `as const`-Array + Type-Union (wie `GAME_PHASES`, `TROOP_CATEGORIES`) |
| **Immutability** | ALLE Felder `readonly`; Sub-Objects ebenfalls `readonly` |
| **TypeScript strict** | `tsconfig.json` `strict: true` — keine `any`-Typen |
| **@rule-Docstrings** | Jeder neue Typ-Block erhält `@rule factId` im JSDoc-Kommentar |
| **Vitest** | Test-Runner ist `vitest`. `npm test` = `vitest run` |
| **Keine zirkulären Imports** | Neue Typen dürfen bestehende Imports verwenden (Position, Pose, Camp), aber keine neuen Quer-Imports erzeugen |
| **Nur Type-Deklarationen** | KEINE Logik, KEINE Funktionen, KEINE Konstanten-Werte — nur `type` und `const` (für SETUP_PHASES) |

---

## 9. TEST-SZENARIEN (für `setup-types.test.ts`)

| # | Suite | Test | Erwartung |
|---|-------|------|-----------|
| 1 | `SETUP_PHASES` | Länge = 11 | `expect(SETUP_PHASES.length).toBe(11)` |
| 2 | `SETUP_PHASES` | Enthält initiative + complete | `expect(SETUP_PHASES).toEqual(expect.arrayContaining(['initiative', 'complete']))` |
| 3 | `SETUP_PHASES` | Exakte Reihenfolge | `expect(SETUP_PHASES).toEqual(['initiative', 'region', 'terrain-selection', 'terrain-placement', 'terrain-adjustment', 'camps', 'battle-plans', 'ambush', 'deployment', 'dismounting', 'complete'])` |
| 4 | `GameSetupState` | Mit minimalem Fixture konstruierbar (satisfies) | Alle Pflichtfelder gesetzt, `expect(state.phase).toBe('initiative')` |
| 5 | `GameSetupState` | Enthält alle Sub-States | `initiative`, `roles`, `region`, `terrainPieces`, `camps`, `battlePlans`, `ambushMarkers`, `deployment`, `dismounting`, `confirmed` |
| 6 | `GameSetupState` | `confirmed` ist Record<string, boolean> | `expect(state.confirmed.P1).toBe(false)` |
| 7 | `TerrainPiece` | Mit Pflichtfeldern konstruierbar (satisfies) | `terrainKey`, `category`, `position`, `dimensions`, `rotation`, `placedBy` |
| 8 | `TerrainPiece` | `position` ist `{xUd, yUd}` | `expect(piece.position.xUd).toBeGreaterThanOrEqual(0)` |
| 9 | `BattlePlan` | `corpsPositions` ist Record (satisfies) | `expect(plan.corpsPositions['corps-left']).toBe('left')` |
| 10 | `BattlePlan` | Flank-March-Exklusivität (Typ-level): Corps NICHT gleichzeitig in left+flank-march | Dieser Test prüft das TYPE-SYSTEM (der Typ ERLAUBT nur einen Wert pro corpsId — der Test zeigt, dass bei `flank-march` der Wert nicht `left`/`center`/`right` sein darf via Fixture | `expect(plan.corpsPositions['corps-flank']).toBe('flank-march')` und das Corps taucht NUR dort auf |
| 11 | `BattlePlan` | `ambushCorpsMap` ist Record<string, string> | `expect(plan.ambushCorpsMap['marker-1']).toBe('corps-left')` |
| 12 | `AmbushMarker` | Mit Pflichtfeldern konstruierbar | `owner`, `position`, `corpsId`, `isFake` |
| 13 | `AmbushMarker` | `isFake` Default = false | `expect(marker.isFake).toBe(false)` |
| 14 | `AmbushMarker` | `corpsId` nullable (PASS_2 vorbereitet) | `expect(marker.corpsId).toBeNull()` erlaubt |
| 15 | `DeploymentState` | Mit leerem deployedCorps konstruierbar | `expect(state.deployedCorps).toEqual([])` |
| 16 | `DeploymentState` | `boundingBox` nullable | `expect(state.boundingBox).toBeNull()` erlaubt |
| 17 | `AppState.game` | `game: null` kompiliert (typecheck) | `const s: AppState = {..., game: null}` |
| 18 | `AppState.game` | `game: GameSetupState` kompiliert (typecheck) | `const s: AppState = {..., game: minimalSetupState}` |
| 19 | Code-Konvention | Kein `enum`-Keyword in types.ts | Wie bestehender Test: `readFileSync` + `not.toMatch(/\benum\b/)` |

---

## 10. RELEVANTE CHECKS (Worker MUSS ausführen)

| Check | Befehl |
|-------|--------|
| Typecheck | `npm run typecheck` (MUSS 0 Fehler) |
| Tests | `npm test` (MUSS 100% grün) |
| Keine `enum` in types.ts | via Test #19 |
| Dateigröße `types.ts` | ≤400 Z nach Änderung |
| Dateigröße `setup-types.test.ts` | ≤200 Z |
| git status | NUR in ALLOWLIST |

---

## 11. REVIEWER-LISTE

| Reviewer | Bedingung | Grund |
|----------|:---------:|-------|
| **@code-reviewer** | IMMER | tsc, tests, Imports, 200-Zeilen-Limit, Immutability, I2, I3, I6, I13 |
| **@rules-reviewer** | JA | @rule factIds: F48, F49, F50, F51, F52, F53, F54, F55, F110, F111, F112, F126, F127, F128, F135, F25 |
| **@game-designer** | NEIN | Kein UI-Code in diesem Subtask |
| **@visual-artist** | NEIN | Kein DOM/CSS in diesem Subtask |

---

## 12. ABHÄNGIGKEITEN

- **Eingehend:** Keine (first subtask in G3a)
- **Ausgehend:** G3a-B (Dice-Engine), G3a-C (Setup-Constants), G3a-D (Roster-Resolver), G3a-E (State/Reducer), ALLE G3b–G3f Subtasks importieren diese Typen

---

## 13. BASELINE-CHECKLISTE (für Manager [3.2a])

| # | Check | Soll |
|---|-------|------|
| ☐ 1 | Erwartete Dateien existieren | `src/domain/types.ts` (geändert), `src/domain/__tests__/setup-types.test.ts` (neu) |
| ☐ 2 | Nicht leer / nicht abgeschnitten | Beide Dateien > 0 Bytes, kein Abbruch im Block |
| ☐ 3 | Erwartete Exporte | `SETUP_PHASES`, `SetupPhase`, `InitiativeState`, `TerrainPiece`, `BattlePlan`, `AmbushMarker`, `DeploymentState`, `DismountingState`, `GameSetupState` in types.ts; 7 Test-Suites in setup-types.test.ts |
| ☐ 4 | Erwartete Änderungen | `AppState.game` von `null` auf `GameSetupState \| null`; neue Typen vorhanden |
| ☐ 5 | Checks gruen | `npm run typecheck` = 0 Fehler; `npm test` = 100% grün |
| ☐ 6 | Dateigrößen ≤ Limit | types.ts ≤ 400 Z; setup-types.test.ts ≤ 200 Z |
| ☐ 7 | git status NUR in ALLOWLIST | Nur `src/domain/types.ts` und `src/domain/__tests__/setup-types.test.ts` geändert/neu |

---

## 14. CODE-KONTEXT (bestehende Typen in `types.ts`, die referenziert werden dürfen)

Diese Typen existieren BEREITS in `types.ts` und können in den neuen Deklarationen verwendet werden:

- `Position` = `{ readonly xUd: number; readonly yUd: number }` (Z. 3)
- `Pose` = `{ readonly xUd: number; readonly yUd: number; readonly facingDegrees: number }` (Z. 6)
- `BaseProfile` = `{ readonly widthUd: number; readonly depthUd: number }` (Z. 9)
- `TroopCategory` (Z. 17)
- `Quality` (Z. 21)
- `Protection` (Z. 24)
- `Cohesion` (Z. 27)
- `UnitInstance` (Z. 30–41)
- `Commander` (Z. 43–47)
- `Camp` = `{ readonly id: string; readonly type: 'standard' | 'fortified' | 'sacred'; readonly position: Position }` (Z. 49–53)
- `Corps` (Z. 55–60)
- `AppState` (Z. 111–131) — `game`-Feld ändern
- `ScreenId` (Z. 103)
- `Player` (Z. 105–109)

**WICHTIG:** `Camp` (Z. 49–53) hat bereits `type: 'standard' | 'fortified' | 'sacred'` und `position: Position` — das passt für `GameSetupState.camps: Record<string, Camp>`.
