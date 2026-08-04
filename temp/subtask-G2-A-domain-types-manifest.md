# TASK CARD — G2-A: Domain Types + Manifest

@gate: G2
@subtask: G2-A
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | Status |
|-----------|------|-------|:------:|
| Kontext-Tokens (geschätzt) | ~15K | ~32K | ✅ |
| Output-Zeilen (Summe) | ~135 Z | ~200 Z | ✅ |
| Features | 2 | ≤2 | ✅ |
| Source-Dateien (Logik) | types.ts (Typ-Defs) + game-state.ts (Manifest/Init, +15 Z deklarativ) | — | ⚠️ Grenzlage (siehe unten) |
| Reviewer-Domänen | 1 | — | ✅ |

**⚠️ Atomar-Grenzlage:** Constraint #11 verlangt "1 Engine-/State-/UI-Source-Datei = 1 Task Card". `game-state.ts` IST eine State-Datei. ABER: Die G2-A-Änderung dort ist rein deklarativ (CAPABILITY_MANIFEST `'playable'`-Flag + `createInitialState()`-Init-Struktur — +15 Z, KEINE Reducer-Logik). Kein Zusammenlegen mehrerer State-Dateien, keine Mischung Engine+State. Reducer-Logik folgt in G2-C. GATE_PLAN hat [2.5] SIZE-CHECK bestanden. Task Card wird wie geplant ausgeliefert.

---

## QUELLEN (SPEC_BRIEF_G2.md §G2-A + GATE_PLAN_G2.md §G2-A)

| # | Quelle | Relevanz |
|---|--------|----------|
| 1 | `SPEC_BRIEF_G2.md` §G2-A (Ziel, Type-Design, Manifest, Quellen) | Autoritative Kurz-Spec |
| 2 | `GATE_PLAN_G2.md` §G2-A (Dateien, Features, SPEC_BRIEF, Änderungen, Tests) | Subtask-Definition |
| 3 | `schemas/prebuilt-roster.schema.json` v1.0 | Property-Definitionen (1:1 Type-Mapping) |
| 4 | `contracts/contract-roster.json` | requiredFields, provenanceModel, optionalFields |
| 5 | `DATA_RULES_G2.md` §1 (Modellgrenze), §2 (Feld-zu-Quelle) | Type-Design-Regeln |
| 6 | `DATA_TRACE_G2.md` §2 (Contract→Schema Feld-Trace) | Type-Mapping |
| 7 | `specs/01-regelwerk/army-composition.md` §structure, §corps-composition, §commander-in-chief, §budget | Domain-Regeln |
| 8 | `specs/01-regelwerk/standard-200.md` §project-default, §data-separation | Format-Profil, Datenmodell |
| 9 | `specs/04-product/capability-states.md` §1–§2 | Feature-Gate-Matrix, placeholder→playable |

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Typ | Aktion | IST-Zeilen | SOLL-Zeilen | Δ |
|-------|-----|--------|:---:|:---:|:---:|
| `src/domain/types.ts` | Type-Definitionen (Limit 400 Z) | ÄNDERN | 142 | ~222 | +80 |
| `src/state/game-state.ts` | State (Limit 300 Z) | ÄNDERN | 124 | ~139 | +15 |
| `src/domain/__tests__/types.test.ts` | Test (Limit 200 Z) | ÄNDERN | 131 | ~171 | +40 |

### ERWARTETE EXPORTE/SCHLUESSEL

**`src/domain/types.ts` — NEUE Exporte:**
- `PrebuiltUnit` (type)
- `PrebuiltCommander` (type)
- `PrebuiltCamp` (type)
- `PrebuiltCorps` (type)
- `RosterOption` (type)
- `EffectiveDate` (type)
- `PrebuiltRoster` (type)
- `ArmyValidationStatus` (type)

**`src/domain/types.ts` — ERWEITERTE Exporte:**
- `Action` (union) — NEUE Member: `SELECT_ARMY`, `CONFIRM_ARMY`, `START_SETUP`
- `AppState` (type) — NEUE Felder: `availableRosters`, `ui.selectedRosterP1`, `ui.selectedRosterP2`, `ui.confirmedP1`, `ui.confirmedP2`, `ui.armyValidation`

**`src/state/game-state.ts` — GEÄNDERTE Exporte:**
- `CAPABILITY_MANIFEST` (const) — `capabilities['army-selection']` = `'playable'`
- `createInitialState()` (function) — Rückgabe mit 2 Players, `availableRosters: []`, neuen UI-Feldern

**BESTEHENDE Exporte, die UNVERÄNDERT bleiben müssen:**
- `TROOP_CATEGORIES`, `TroopCategory`, `QUALITY_VALUES`, `Quality`, `Protection`, `Cohesion`
- `UnitInstance`, `Commander`, `Camp`, `Corps`, `Roster` (Battle-Roster — PARALLEL zu PrebuiltRoster)
- `Battlefield`, `GamePhase`, `GAME_PHASES`, `LifecyclePosition`
- `CAPABILITY_STATES`, `CapabilityState`, `CapabilityEntry`, `CapabilityManifest`
- `ScreenId`, `Player`, `PhaseContract`, `Intent`
- `reduceAppState()`, `selectCurrentScreen()`, `selectCapabilityState()`, `selectIsReadOnly()`, `selectTransientMessage()`

### ERLAUBTE NEBENPRODUKTE

- Keine. Es werden keine neuen Dateien erstellt. Nur die drei genannten Dateien werden geändert.

### ERWARTETE AENDERUNGEN

**A. `src/domain/types.ts` (+80 Z, nach bestehendem `Intent`-Type einfügen):**

1. **`PrebuiltUnit`** (Type):
   ```ts
   export type PrebuiltUnit = {
     readonly entryName: string;       // 1:1 Katalog-Eintragsname
     readonly profileType: string;     // 1:1 Katalog-Profiltyp
     readonly category: TroopCategory; // aus data/troop-type-category-mapping.json
     readonly quality: Quality;        // 'mediocre' | 'ordinary' | 'elite'
     readonly points: number;          // per-unit, aus Katalog-Profil
     readonly count: number;           // ≥1
   };
   ```

2. **`PrebuiltCommander`** (Type):
   ```ts
   export type PrebuiltCommander = {
     readonly quality: 'ordinary' | 'competent' | 'brilliant';
     readonly isCic: boolean;
     readonly cost: number;  // 0/3/6 aus Table_Page_81_Top.json
   };
   ```

3. **`PrebuiltCamp`** (Type):
   ```ts
   export type PrebuiltCamp = {
     readonly type: 'standard' | 'fortified' | 'sacred';
     readonly cost: number;
   };
   ```

4. **`PrebuiltCorps`** (Type):
   ```ts
   export type PrebuiltCorps = {
     readonly corpsId: 'left' | 'centre' | 'right';
     readonly name: string;
     readonly commander: PrebuiltCommander;
     readonly units: readonly PrebuiltUnit[];
   };
   ```

5. **`RosterOption`** (Type):
   ```ts
   export type RosterOption = {
     readonly mode: 'replace-all' | 'replace-some' | 'upgrade' | 'downgrade' | 'profile-choice' | 'add-support' | 'add-armour' | 'add-stakes';
     readonly source?: string;         // Herkunfts-Eintrag
     readonly target?: string;         // Ziel-Eintrag
     readonly appliedCount: number;    // 0 = geprüft, nicht gewählt
     readonly allowedMax: number | null; // null = unbeschränkt
     readonly pointsDelta: number;
     readonly dateCondition?: string;
     readonly exactSource?: string;
   };
   ```

6. **`EffectiveDate`** (Type):
   ```ts
   export type EffectiveDate = {
     readonly year: number;         // negative Integer (BC)
     readonly month: number | null;
     readonly day: number | null;
   };
   ```

7. **`PrebuiltRoster`** (Type):
   ```ts
   export type PrebuiltRoster = {
     readonly rosterId: string;                    // Pattern roster.{armyListId}.{points}
     readonly armyListId: string;
     readonly armyName: string;
     readonly dateRange: string;
     readonly region: string;
     readonly commandValue: number;
     readonly points: 200;
     readonly format: 'standard-200';
     readonly corps: readonly PrebuiltCorps[];
     readonly camp: PrebuiltCamp;
     readonly pointBreakdown: {
       readonly units: number;
       readonly commanders: number;
       readonly camp: number;
       readonly total: 200;
     };
     readonly sources: readonly { sourceId: string; location?: string; sourceType: string }[];
     readonly effectiveDate?: EffectiveDate;
     readonly rosterOptions?: readonly RosterOption[];
     readonly contractVersion?: string;
     readonly generatedBy?: 'prebuilt' | 'army-builder';
     readonly generatedAt?: string;
     readonly releaseId?: string;
     readonly isReadOnly?: boolean;
   };
   ```

8. **`ArmyValidationStatus`** (Type):
   ```ts
   export type ArmyValidationStatus = {
     readonly status: 'valid' | 'invalid';
     readonly diagnostics: readonly string[];
   };
   ```

9. **`Action`-Union erweitern** — NEUE Member:
   - `| { readonly type: 'LOAD_ROSTERS' }`
   - `| { readonly type: 'SELECT_ARMY'; readonly playerId: string; readonly rosterId: string }`
   - `| { readonly type: 'CONFIRM_ARMY'; readonly playerId: string }`
   - `| { readonly type: 'START_SETUP' }`

10. **`AppState` erweitern** — NEUE Felder im State-Root:
    - `readonly availableRosters: readonly PrebuiltRoster[]`
    - `ui` erweitern um: `readonly selectedRosterP1: string | null`, `readonly selectedRosterP2: string | null`, `readonly confirmedP1: boolean`, `readonly confirmedP2: boolean`, `readonly armyValidation: ArmyValidationStatus`

**B. `src/state/game-state.ts` (+15 Z):**

11. **`CAPABILITY_MANIFEST.capabilities['army-selection']`** → `'playable'` (Zeile 16 ändern)

12. **`createInitialState()`** erweitern:
    - `players: [{ id: 'P1', name: 'Spieler 1', armyId: null }, { id: 'P2', name: 'Spieler 2', armyId: null }]`
    - `availableRosters: []`
    - `ui.selectedRosterP1: null`, `ui.selectedRosterP2: null`
    - `ui.confirmedP1: false`, `ui.confirmedP2: false`
    - `ui.armyValidation: { status: 'invalid', diagnostics: [] }`

**C. `src/domain/__tests__/types.test.ts` (+40 Z, neue Test-Blöcke NACH bestehenden describes):**

13. **`PrebuiltRoster`-Type-Test**: Mit Assyrian-Roster-Daten konstruierbar (alle Pflichtfelder)
14. **`RosterOption`-Test**: `appliedCount: 0` und `appliedCount: 4` akzeptiert
15. **`EffectiveDate`-Test**: `{ year: -745, month: null, day: null }` valide
16. **Neue Actions im Union**: `SELECT_ARMY`, `CONFIRM_ARMY`, `START_SETUP` als `Action` zuweisbar
17. **`CAPABILITY_MANIFEST`-Test**: `capabilities['army-selection'] === 'playable'`
18. **`createInitialState()`-Test**: 2 Players mit `armyId: null`

### ALLOWLIST (exakt — NUR diese Pfade darf der Worker ändern)

```
src/domain/types.ts
src/state/game-state.ts
src/domain/__tests__/types.test.ts
```

**KEINE weiteren Dateien.** Insbesondere NICHT:
- `src/state/__tests__/game-state.test.ts` (gehört zu G2-C)
- `src/main.ts` (gehört zu G2-E)
- `src/engine/army/roster-loader.ts` (gehört zu G2-B)
- `data/prebuilt-armies/*` (Read-only — Datenbasis)
- `schemas/`, `contracts/`, `specs/` (Spec-Artefakte, NICHT antasten)
- `package.json`, `tsconfig.json`, `vitest.config.ts`

---

## RELEVANTE CHECKS

| Check | Wer? | Kriterium |
|-------|------|-----------|
| `npm run typecheck` | @code-reviewer | 0 Fehler (I2) |
| `npm test` — types.test.ts | @code-reviewer | 100% grün (I3), alle 6 Test-Szenarien |
| Dateigrößen | @code-reviewer | types.ts ≤400 Z, game-state.ts ≤300 Z, types.test.ts ≤200 Z |
| Immutability | @code-reviewer | Alle neuen Types `readonly`, keine Mutation |
| Keine toten Code-Pfade (I6) | @code-reviewer | Keine ungenutzten Exporte |
| `data-testid` (I13) | — | N/A (kein UI-Code) |
| Bestehende Exporte erhalten | @code-reviewer | `TROOP_CATEGORIES`, `UnitInstance`, `Commander`, `Roster` (Battle), `reduceAppState` etc. unverändert |
| `enum`-Keyword | @code-reviewer | Kein `enum` in types.ts (Konvention aus G1) |

---

## REVIEWER-LISTE

| Reviewer | Erforderlich? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ | tsc, tests, 200-Z-Limit, Immutability, bestehende Exporte |
| @rules-reviewer | ❌ | Keine `@rule factId`-Referenzen im Code; Manifest-Update ist capability-states.md |
| @game-designer | ❌ | Kein UI-Code |
| @visual-artist | ❌ | Kein DOM/CSS-Code |

---

## TEST-SZENARIEN (6 — in `types.test.ts`)

1. `PrebuiltRoster`-Type ist mit Assyrian-Roster-Daten konstruierbar (alle Pflichtfelder: rosterId, armyListId, armyName, dateRange, region, commandValue, points: 200, format: 'standard-200', corps[3], camp, pointBreakdown, sources)
2. `RosterOption` mit `appliedCount: 0` und `appliedCount: 4` akzeptiert (beide Werte valide)
3. `EffectiveDate` mit `{ year: -745, month: null, day: null }` valide (BC-Jahr negativ, month/day nullable)
4. Neue Actions (`SELECT_ARMY`, `CONFIRM_ARMY`, `START_SETUP`) sind im `Action`-Union enthalten und korrekt zuweisbar
5. `CAPABILITY_MANIFEST.capabilities['army-selection'] === 'playable'`
6. `createInitialState()` hat `players`-Array mit 2 Einträgen, beide `armyId: null`, `availableRosters: []`, `ui.selectedRosterP1: null`

---

## ABHÄNGIGKEITEN

- **KEINE** (erster Subtask in G2)
- Benötigt von: G2-B (PrebuiltRoster-Types + Action-Union), G2-C (State-Felder + Actions), G2-D (UI-Rendering)

---

## DEFINITION OF DONE

- [ ] `npm run typecheck` = 0 Fehler
- [ ] `npm test` = 100% grün (inkl. aller 6 neuen Test-Szenarien)
- [ ] Alle 10 neuen Types exportiert aus `src/domain/types.ts`
- [ ] `Action`-Union enthält 4 neue Member
- [ ] `AppState` enthält `availableRosters` + erweiterte `ui`-Felder
- [ ] `CAPABILITY_MANIFEST.capabilities['army-selection'] === 'playable'`
- [ ] `createInitialState()` gibt 2 Players zurück
- [ ] Bestehende Exporte UNVERÄNDERT (UnitInstance, Commander, Roster (Battle), reduceAppState, selectors)
- [ ] Keine neuen Dateien ausserhalb ALLOWLIST
- [ ] Kein `enum`-Keyword in types.ts
