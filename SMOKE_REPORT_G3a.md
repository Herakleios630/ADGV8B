@gate: G3a
@version: 1
@generated: 2026-08-05

# SMOKE_REPORT_G3a — PASS

State-API-Durchlauf (Pipeline [3.6] POST-BUILD SMOKE, @game-director): `createInitialState` → `LOAD_ROSTERS` → Army-Selection/Confirm → `START_SETUP` → `SETUP_NOOP` → unbekannte Setup-Action. Kein Browser, kein Playwright — reiner Reducer-Durchlauf via `reduceAppState()`.

## Sequenz
| Schritt | Action | Erwartung | Ergebnis |
|---:|---|---|:---:|
| 0 | `createInitialState()` | `currentScreen=start`, `lifecycle.phase=start`, `game=null`, definiert (kein `undefined`-Feld) | ✅ |
| 1 | `LOAD_ROSTERS` | 6 gültige Roster geladen, `*.200pt.INVALID.json` ausgeschlossen, `availableRosters` gefüllt | ✅ |
| 2 | `NAVIGATE_TO army-selection` | Screen Army Selection, Auswahl reset, Validation invalid | ✅ |
| 3 | `SELECT_ARMY P1 / roster.09-assyrian-empire-sargonid.200` | P1 gesetzt, P2 fehlt, Validation invalid | ✅ |
| 4 | `CONFIRM_ARMY P1` | P1 bestätigt, aktiver Spieler P2, Validation invalid | ✅ |
| 5 | `SELECT_ARMY P2 / roster.17-ancient-bedouin.200` | P2 gesetzt, beide Roster strukturell gültig (200 Pkt, 3 Corps, 1 CiC) | ✅ |
| 6 | `CONFIRM_ARMY P2` | P2 bestätigt, `selectCanStartSetup=true` | ✅ |
| 7 | `START_SETUP` | `game != null` mit `phase='initiative'`, `currentScreen=setup`, `lifecycle.phase=setup`, `readOnly=false` | ✅ |
| 8 | `SETUP_NOOP` | Setup-Delegation aktiv, Identity: `game`-Referenz unverändert, kein neues State-Objekt | ✅ |
| 9 | Unbekannte Setup-Action (`{type:'UNKNOWN'}`) | Keine Delegation (`isSetupAction=false`), Identity, kein `undefined`, kein Deadlock | ✅ |

## Guards
- `START_SETUP` vor P2-Bestätigung: Guard `selectCanStartSetup()` → Identity, `game` bleibt `null` ✅
- `START_SETUP` ohne geladene Roster: Guard → Identity ✅
- `LOAD_ROSTERS` bei bereits geladenen Rostern: Identity (Guard `availableRosters.length > 0`) ✅
- `SETUP_NOOP` vor `game`-Existenz: keine Delegation (Guard `state.game !== null`), Identity ✅
- Unbekannte Setup-Action: `isSetupAction()` liefert `false` → Reducer-`default`-Case → Identity ✅

## Immutability
- `START_SETUP` erzeugt NEUES AppState-Objekt via Spread (`{ ...state, game, ui, lifecycle }`) ✅
- `SETUP_NOOP` → `reduceSetupState()` gibt dieselbe Referenz zurück (Identity) → kein State-Objekt neu erzeugt ✅
- Unbekannte Action → `default`-Case gibt denselben State zurück (Identity) ✅
- Keine Direkt-Mutation (`state.field = value`) an keinem Punkt des Durchlaufs ✅

## Ergebnis
`POST-BUILD-SMOKE G3a: PASS`
`State-Machine-Durchlauf: 10/10 Übergänge definiert`
`Kein undefined, kein Deadlock, Immutability eingehalten`

## Quellen (belegte Behauptungen)
- `src/state/game-state.ts` — `createInitialState()` (Z.27–44: `currentScreen='start'`, `phase='start'`, `game=null`); `LOAD_ROSTERS`-Case (Z.72–75: Guard + `loadAllRosters()`); `START_SETUP`-Case (Z.127–138: Guard `selectCanStartSetup`, `createInitialSetupState`, Screen/Phase-Wechsel); `default`-Delegation (Z.149–156: `state.game !== null && isSetupAction(action)` → `reduceSetupState`, Identity sonst)
- `src/state/setup-reducer.ts` — `isSetupAction()` (Z.20–22: nur `SETUP_NOOP` → true, sonst false); `createInitialSetupState()` (Z.32–57: `phase='initiative'`, alle Sub-States leer); `reduceSetupState()` (Z.67–78: `SETUP_NOOP`-Identity, Exhaustiveness-`default`-Identity)
- `src/state/army-selection-state.ts` — `selectCanStartSetup()` (Z.52–56: `confirmedP1 && confirmedP2 && validation valid`)
- `src/state/__tests__/setup-reducer.test.ts` — Test #1/#2 (START_SETUP-Init + Guard), #4 (SETUP_NOOP-Identity), #5 (Delegation, `isSetupAction`), #8 (Exporte)
- `src/engine/army/roster-loader.ts` — `loadAllRosters()` (Z.100–124: Glob `*.200pt.json` + defensiver `.INVALID.`-Filter, `Object.freeze`)
- `data/prebuilt-armies/` — 7 Dateien, davon 6 valide (`09-assyrian-empire-sargonid`, `17-ancient-bedouin`, `32-phoenicians-of-cyprus-early/late/middle`, `34-indus-valley`) + 1 ausgeschlossene `32-phoenicians-of-cyprus.200pt.INVALID.json`
- `src/domain/types.ts` — `AppState.game: GameSetupState | null` (Z.130); `GameSetupState`-Shape (Z.196–208: phase, initiative, roles, region, terrainPieces, camps, battlePlans, ambushMarkers, deployment, dismounting, confirmed); `SetupPhase`-Enum (Z.135–140, 11 Werte)
- `GATE_PLAN_G3a.md` — §Post-Gate Playable State (START_SETUP initialisiert `game` mit `phase: 'initiative'`)
- `SPEC_TRACE_G3a.md` — G3a-E-Baustein (Foundation-Handoff START_SETUP, @fact F05/F06/F48/F54/F55/F25)
