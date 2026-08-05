# Domain: engine/setup
> @gate: G3a
> @worker-pro-task: G3a-D
> @spec: specs/SPEC_BRIEF_G3.md

## Types defined in this domain
- `BaseTableEntry` → `src/engine/setup/roster-resolver.ts`
- `ProfileProtCohEntry` → `src/engine/setup/roster-resolver.ts`
- Uses `UnitInstance`, `PrebuiltRoster`, `PrebuiltCorps`, `PrebuiltUnit`, `TroopCategory`, `Quality`, `Protection`, `Cohesion`, `Pose`, `BaseProfile` from `src/domain/types.ts`

## Constants defined
- `CATEGORY_TO_BASE_MAP: Record<TroopCategory, string>` → `src/engine/setup/roster-resolver.ts` (@rule operational.troop-types.type-to-category-mapping)
- `DEFAULT_POSE: Pose` (internal) — `{xUd:0, yUd:0, facingDegrees:0}`

## Patterns
- Resolver: `resolveRosterToUnits(roster, baseTable, protCohMap): readonly UnitInstance[]`
  - Pure function — keine Seiteneffekte, keine DOM-/State-Mutation
  - Dependency Injection: alle Daten werden als PARAMETER übergeben (liest NICHT selbst Dateien)
  - Immutable Output: `Object.freeze()` auf jedem `UnitInstance` und auf dem Ergebnis-Array
  - ID-Schema: `{corpsId}-{entryName}-{n}` (1-indexiert, entryName 1:1 mit Leerzeichen)
  - Error Handling: Lookup-Miss wirft `Error` mit aussagekräftiger Meldung (profileType + rosterId)
- Tests: Co-located `__tests__/roster-resolver.test.ts` (10 Tests: count, IDs, protection, cohesion, baseProfile, maxCohesion, pose, 6-roster-validity, profileType-coverage, count-expansion)
- Diagnostics: `[roster-resolver]`-Präfix in Error-Messages

## Cross-Domain Dependencies
- domain/types: benötigt `UnitInstance`, `PrebuiltRoster`, `PrebuiltCorps`, `PrebuiltUnit` (Task G2-A, G3a-A)
- engine/army: benötigt `loadAllRosters` aus `roster-loader.ts` (für Tests, Task G2-B)
- data/tables: `Table_Page_7.json` (12 Kategorien → BaseProfile, Stufe 2)
- data: `profile-protection-cohesion-mapping.json` (25 Einträge → Protection/Cohesion, Stufe 2)
