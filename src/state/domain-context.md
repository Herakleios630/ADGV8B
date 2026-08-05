# Domain: state
> @gate: G3a
> @worker-pro-task: G3a-E
> @spec: specs/SPEC_BRIEF_G3.md

## Types defined in this domain
- `SetupAction` → `src/state/setup-reducer.ts` — Discriminated Union: `{ readonly type: 'SETUP_NOOP' }`
- Uses `GameSetupState`, `AppState`, `Action`, `PrebuiltRoster`, `ArmyValidationStatus` from `src/domain/types.ts`

## Constants defined
- `CAPABILITY_MANIFEST: CapabilityManifest` → `src/constants/capabilities.ts` (@rule product.feature-gates.structure)

## Patterns
- Reducer: `reduceSetupState(state: GameSetupState, action: SetupAction): GameSetupState`
  - Immutable — Spread für Änderungen, Identity bei unbekannten Actions
  - Setup-interne Actions (G3b+): `SETUP_NOOP` als Platzhalter, Delegation via `reduceAppState()` default-Case
- Factory: `createInitialSetupState(p1Roster, p2Roster): GameSetupState`
  - Erzeugt Initial-State mit `phase: 'initiative'`, alle Sub-States leer
  - Roster-Parameter reserviert für zukünftige Resolver-Integration
- Delegation: `reduceAppState` default-Case → `isSetupAction(action) ? reduceSetupState(game, action) : state`
- Type Guard: `isSetupAction(action: { type: string }): action is SetupAction`
  - G3a-E: prüft `action.type === 'SETUP_NOOP'`
  - G3b+: erweiterbar auf `SETUP_*`-Präfix
- Tests: Co-located `__tests__/setup-reducer.test.ts` (8 Tests: START_SETUP-Init, Guard, createInitialSetupState-Struktur, Immutability, Delegation, isSetupAction, Zeilenlimit, Exporte)
- Extrahierte Hilfsfunktionen:
  - `validateSetupArmies(state: AppState): ArmyValidationStatus` — validiert beide Armee-Auswahlen
  - `getPlayerIndex(playerId: string): number` — 0 für P1, 1 für P2, -1 für ungültig

## Cross-Domain Dependencies
- domain/types: benötigt `GameSetupState`, `AppState`, `Action`, `PrebuiltRoster`, `ArmyValidationStatus` (Task G2-A, G3a-A)
- constants/standard-200: benötigt `POINTS_PER_ARMY`, `CORPS_PER_ARMY` (Task G0)
- constants/capabilities: `CAPABILITY_MANIFEST` (Task G3a-E, extrahiert aus game-state.ts)
- engine/army: benötigt `loadAllRosters` aus `roster-loader.ts` (Task G2-B, via game-state.ts)
- state/army-selection-state: re-exportiert Selectors (Task G2-V3-A)
