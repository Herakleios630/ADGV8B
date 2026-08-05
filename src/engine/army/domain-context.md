# Domain: engine/army
> @gate: G2
> @worker-pro-task: G2-B
> @spec: specs/SPEC_BRIEF_G2.md

## Types defined in this domain
- Keine eigenen Types; verwendet `PrebuiltRoster` et al. aus `src/domain/types.ts`

## Constants defined
- Keine Konstanten in dieser Domain; relevante Konstante: `POINTS_PER_ARMY = 200` → `src/constants/standard-200.ts` (@rule operational.standard-200.points-per-army)

## Patterns
- Resolver: `loadAllRosters(): readonly PrebuiltRoster[]` — reine Funktion, nutzt `import.meta.glob` (Vite Build-Time), gibt `Object.freeze([...])` zurück
- Validator: `validateRoster(json: unknown): PrebuiltRoster | null` — Pure Function, 8 Checks, kein I/O, kein console.warn
- Reducer-Integration: `LOAD_ROSTERS` Action → idempotenter Reducer-Case → `state.availableRosters`
- Selector: `selectAvailableRosters(state): readonly PrebuiltRoster[]`
- Tests: Co-located `__tests__/roster-loader.test.ts` (13 Tests: 8 Loader + 3 Validator + 2 Reducer-Integration)

## Diagnostics
- `console.warn('[roster-loader] ...')` bei defekten/INVALID-Rostern (kein throw)
- Roster-Validierung: 8 Checks → null bei Fehler (stilles Fehlschlagen)

## Cross-Domain Dependencies
- domain/types: benötigt `PrebuiltRoster`, `PrebuiltCorps`, `PrebuiltCommander`, `PrebuiltCamp`, `PrebuiltUnit`, `RosterOption`, `EffectiveDate`, `ArmyValidationStatus` (Task G2-A)
- state: benötigt `reduceAppState`, `selectAvailableRosters`, `AppState` (Task G2-B)
- constants: benötigt `POINTS_PER_ARMY`, `CORPS_PER_ARMY` (Task G1)
- data/prebuilt-armies: liest 6 *.200pt.json Dateien (Read-only Datenbasis)
