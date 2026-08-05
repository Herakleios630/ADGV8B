# TASK CARD — G3a-D: Roster→UnitInstance-Resolver + Protection/Cohesion-Loader

@gate: G3a
@subtask: G3a-D
@version: 1
@generated: 2026-08-05
@profile: STATE_MACHINE
@worker: @worker-pro (neue Engine-Domain)

---

## §ZIEL

Implementiere `resolveRosterToUnits()` in `src/engine/setup/roster-resolver.ts`: Eine reine
Engine-Funktion, die ein `PrebuiltRoster` in `UnitInstance[]` expandiert. Pro Eintrag:
`count` → N Instanzen mit stabilen IDs, Protection/Cohesion aus
`data/profile-protection-cohesion-mapping.json`, BaseProfile aus `data/tables/Table_Page_7.json`,
Default-Pose (`{xUd:0, yUd:0, facingDegrees:0}`), `maxCohesion === cohesion`.

---

## §SPEC_BRIEF (ZUSAMMENFASSUNG)

**Vollständige Quelle:** `SPEC_BRIEF_G3.md` §G3a-D

**Kernfunktion:**
```
resolveRosterToUnits(
  roster: PrebuiltRoster,
  baseTable: BaseTableEntry[],
  protCohMap: ProfileProtCohEntry[]
): UnitInstance[]
```

**Algorithmus:**
1. Für jedes `corps` in `roster.corps`:
   - Für jedes `unit` in `corps.units`:
     - `count`-mal: erzeuge `UnitInstance` mit:
       - `id`: `"{corpsId}-{entryName}-{n}"` (n = 1-indexiert, stabil)
       - `category`: `unit.category` (1:1 aus PrebuiltRoster)
       - `type`: `unit.profileType` (Anzeige-String)
       - `quality`: `unit.quality` (1:1)
       - `protection`: Lookup in `protCohMap` via `typeString === unit.profileType`
       - `cohesion`: Lookup in `protCohMap`
       - `maxCohesion`: `=== cohesion`
       - `pose`: `{ xUd: 0, yUd: 0, facingDegrees: 0 }` (Default-Pose, KEINE Positionen)
       - `baseProfile`: Lookup in `baseTable` via Category-Mapping
       - `corpsId`: `corps.corpsId`
2. Return alle `UnitInstance[]` als flaches Array (Corps-Ordnung: left → centre → right)
3. Pure function, keine Seiteneffekte, kein DOM, keine State-Mutation

**Datenquellen (Stufe 2 — autoritativ):**
- `data/profile-protection-cohesion-mapping.json` (25 entries, `typeString` → `{protection, cohesion}`)
- `data/tables/Table_Page_7.json` (12 Kategorien, `category` → `{baseWidthUd, baseDepthUd}`)

**TroopCategory → Table_Page_7-Category-Name-Mapping (vom Worker zu implementieren):**
Eine konstante Lookup-Map im Resolver:
| TroopCategory | Table_Page_7 category |
|:---:|------|
| LI | "Light Infantry" |
| LMI | "Medium Infantry" |
| MI | "Medium Infantry" |
| HI | "Heavy Infantry" |
| Pikemen | "Pikemen" |
| LH | "Light Cavalry" |
| Cv | "Cavalry and Knights" |
| Ct | "Cataphracts" |
| Kn | "Cavalry and Knights" |
| HCh | "Light and Heavy Chariots" |
| SCh | "Light and Heavy Chariots" |
| El | "Elephants and Artillery" |
| Art | "Elephants and Artillery" |
| WWg | "War Wagons" |
| Levy | "Levy" |

**Type-Interfaces (lokal im Resolver oder via generischen Lookup-Type):**
```typescript
type BaseTableEntry = { category: string; baseWidthUd: number; baseDepthUd: number };
type ProfileProtCohEntry = { typeString: string; protection: number; cohesion: number };
```

**Verwendete Types (aus `src/domain/types.ts` — bereits existent):**
- `PrebuiltRoster`, `PrebuiltCorps`, `PrebuiltUnit` (G3a-A)
- `UnitInstance`, `TroopCategory`, `Quality`, `Protection`, `Cohesion`, `Pose`, `BaseProfile` (G2)
- KEINE neuen Types in `src/domain/types.ts` erforderlich.

**Constraints:**
- `roster-resolver.ts` ≤150 Zeilen
- `roster-resolver.test.ts` ≤150 Zeilen
- Pure function — keine DOM-/State-Mutation
- `maxCohesion === cohesion` für alle UnitInstances
- ID-Schema: `{corpsId}-{entryName}-{n}` (1-indexiert), stabil über Aufrufe
- `entryName` aus dem Roster wird 1:1 als ID-Komponente verwendet (Leerzeichen erlaubt, z.B. `"left-Heavy swordsmen-3"`)
- Keine neuen Regelannahmen — alle Werte aus autoritativen Quellen (Stufe 2 Daten oder vorhandene Types/Specs)
- Importiere JSON-Daten via statischem Import (Vite `import data from './data.json'`-kompatibel) — `resolveRosterToUnits` nimmt die Daten als PARAMETER entgegen (Dependency Injection), liest NICHT selbst Dateien.

---

## §ABHAENGIGKEITEN

| Sub-Gate | Artefakt | Status |
|----------|----------|:---:|
| G3a-A | `UnitInstance`, `PrebuiltRoster`, `PrebuiltCorps`, `PrebuiltUnit` in `src/domain/types.ts` | ✅ existiert |
| G2 | `TroopCategory`, `Quality`, `Protection`, `Cohesion`, `Pose`, `BaseProfile` | ✅ existiert |
| G3 (AUTO-RESOLVE) | `data/profile-protection-cohesion-mapping.json` | ✅ existiert |
| G1 | `data/tables/Table_Page_7.json` | ✅ existiert |
| G2 | `data/prebuilt-armies/*.200pt.json` (6 Roster) | ✅ existiert |

KEINE Abhängigkeit zu G3a-C (Constants) — der Resolver nutzt direkt `Table_Page_7.json`.

---

## §ERWARTETE DATEIEN

| Datei | Status | Max Z |
|-------|:---:|:---:|
| `src/engine/setup/roster-resolver.ts` | NEU | ≤150 |
| `src/engine/setup/__tests__/roster-resolver.test.ts` | NEU | ≤150 |

---

## §ERWARTETE EXPORTE/SCHLUESSEL

### `src/engine/setup/roster-resolver.ts`

| Export | Signatur |
|--------|----------|
| `resolveRosterToUnits` | `(roster: PrebuiltRoster, baseTable: readonly BaseTableEntry[], protCohMap: readonly ProfileProtCohEntry[]) => UnitInstance[]` |
| `BaseTableEntry` (Type) | `{ readonly category: string; readonly baseWidthUd: number; readonly baseDepthUd: number }` |
| `ProfileProtCohEntry` (Type) | `{ readonly typeString: string; readonly protection: number; readonly cohesion: number }` |

Zusätzlich (intern, optional exportiert für Tests):
- `CATEGORY_TO_BASE_MAP`: `Record<TroopCategory, string>` — TroopCategory → Table_Page_7 category name

---

## §ERLAUBTE NEBENPRODUKTE

- Test-Datei: `src/engine/setup/__tests__/roster-resolver.test.ts` (PFLICHT — 10 Tests, co-located)
- **Worker-Pro-Domain-Context:** `src/engine/setup/domain-context.md` (PFLICHT — @worker-pro erstellt diesen bei neuer Engine-Domain gemäß Worker-Pro-Rolle. Zweck: Dokumentiert Types, Konstanten, Patterns, Cross-Domain-Dependencies dieser Domain für nachfolgende Worker und Reviewer. Verifikation: Datei existiert, enthält Header `@gate: G3a` + `@worker-pro-task: G3a-D`, listet `BaseTableEntry`, `ProfileProtCohEntry`, `CATEGORY_TO_BASE_MAP`, `DEFAULT_POSE`, `resolveRosterToUnits`-Pattern, Cross-Domain-Dependencies.)

---

## §ERWARTETE AENDERUNGEN

- **NEU:** `src/engine/setup/roster-resolver.ts` — Pure Function `resolveRosterToUnits`
- **NEU:** `src/engine/setup/__tests__/roster-resolver.test.ts` — 10 Tests (siehe unten)
- **NEU (Worker-Pro):** `src/engine/setup/domain-context.md` — Domain-Dokumentation (Pflichtartefakt bei neuer Engine-Domain, erstellt von @worker-pro)
- **KEINE Änderungen an:** `src/domain/types.ts`, `src/constants/`, `src/state/`, `data/`, `src/ui/`

---

## §ALLOWLIST (Exakte Pfade, die der Worker ändern darf)

```
src/engine/setup/roster-resolver.ts
src/engine/setup/__tests__/roster-resolver.test.ts
src/engine/setup/domain-context.md
```

KEINE anderen Dateien. KEINE Änderungen an existierenden Dateien außer den gelisteten.

---

## §TEST-SZENARIEN (10 Tests)

1. **27 UnitInstances (Assyrian):** `resolveRosterToUnits(assyrianRoster, baseTable, protCohMap)` → 27 UnitInstances (2+2+1 + 6+2+2 + 4+2+4+1+1 = 27)
2. **Stabile IDs:** `id` = `"left-Heavy swordsmen-3"` (corpsId-entryName-n, 1-indexiert). Wiederholter Aufruf → gleiche IDs.
3. **Protection korrekt:** `"Heavy swordsmen"` → protection 1, `"Bowmen"` → protection 0 (via protCohMap-Lookup)
4. **Cohesion korrekt:** `"Heavy swordsmen"` → cohesion 4, `"Light cavalry bow"` → cohesion 2 (via protCohMap-Lookup)
5. **BaseProfile korrekt:** HI → `{widthUd: 1.0, depthUd: 0.75}`, LH → `{widthUd: 1.0, depthUd: 0.75}` (via Table_Page_7 — beide 40×30mm). Zusätzlich: MI → `{widthUd: 1.0, depthUd: 1.0}`, LI → `{widthUd: 1.0, depthUd: 0.5}`, HCh → `{widthUd: 1.0, depthUd: 1.0}`, El → `{widthUd: 1.0, depthUd: 1.0}`
6. **maxCohesion === cohesion:** Für ALLE UnitInstances: `unit.maxCohesion === unit.cohesion`
7. **Default-Pose:** Alle UnitInstances haben `pose: {xUd: 0, yUd: 0, facingDegrees: 0}` (keine Positionen)
8. **Alle 6 Roster erfolgreich:** `resolveRosterToUnits` für jeden der 6 Prebuilt-Roster aufrufen → kein Crash, valides `UnitInstance[]` (Assyrian 27, Bedouin 31, Indus Valley 30, Phoenician Early/Middle/Late je 29)
9. **21/21 profileType|category-Paare abgedeckt:** Alle im Roster verwendeten `profileType`-Strings haben einen Eintrag im `protCohMap` → kein Lookup-Miss. (Prüfe: die 6 Roster verwenden eine Teilmenge der 25 Mapping-Einträge; bei einem Lookup-Miss → throw mit aussagekräftiger Meldung inkl. `profileType` und `rosterId`.)
10. **count expandiert korrekt:** z.B. 12 `"Heavy swordsmen"` im Assyrian-Roster (6 left + 6 centre? Nein — Assyrian hat 6 HI in centre, keine in left. Zähle: 6 HI ordinary in centre) → 6 UnitInstances mit IDs `"centre-Line infantry-1"` bis `"centre-Line infantry-6"`. Teste explizit ein `count > 1` Szenario.

---

## §REVIEWER

| Reviewer | Grund |
|----------|-------|
| **@code-reviewer** | Immer (I2 typecheck, I3 tests, I6 tote Pfade, Dateigrößen, Immutability) |
| **@rules-reviewer** | JA — @rule F41 (Roster-Schema), F47 (Type→Category-Mapping), `data/profile-protection-cohesion-mapping.json` (Stufe 2), `data/tables/Table_Page_7.json` (Stufe 2) |
| @game-designer | NEIN — kein UI-Code |
| @visual-artist | NEIN — kein DOM/CSS |

---

## §CHECKS (nach Implementierung, VOR Reviewern)

| # | Check | Kriterium |
|:--:|-------|-----------|
| 1 | Dateien existieren | `src/engine/setup/roster-resolver.ts` + Test-Datei + `domain-context.md` vorhanden |
| 2 | Nicht leer | Alle Dateien > 0 Bytes, keine abgeschnittenen Blöcke |
| 3 | Erwartete Exporte | `resolveRosterToUnits`, `BaseTableEntry`, `ProfileProtCohEntry` exportiert |
| 4 | Erwartete Änderungen | `git diff` zeigt NUR Dateien in ALLOWLIST (3 Dateien) |
| 5 | `npm run typecheck` | 0 Fehler |
| 6 | `npm test` | 100% grün (10/10 Tests) |
| 7 | Dateigrößen | `roster-resolver.ts` ≤150 Z, Test ≤150 Z |
| 8 | git status | NUR ALLOWLIST-Dateien modifiziert/neu |

---

## §INTERPRETATIONSHINWEISE FUER DEN WORKER

- **ProtCohMap-Lookup:** `protCohMap.find(e => e.typeString === unit.profileType)`. Bei Miss: throw `new Error(`[roster-resolver] No Protection/Cohesion mapping for profileType "${unit.profileType}" in roster "${roster.rosterId}"`)`. Dies zwingt zur Vollständigkeit und macht Lücken sofort sichtbar.
- **BaseTable-Lookup:** `baseTable.find(e => e.category === CATEGORY_TO_BASE_MAP[unit.category])`. Bei Miss: throw mit `category` und `rosterId`.
- **ID-Stabilität:** `id = `${corps.corpsId}-${unit.entryName}-${n}`` wobei `n` von 1 bis `unit.count` läuft. `entryName` enthält Leerzeichen (z.B. `"Line infantry"`, `"Heavy swordsmen"`) — KEINE Slugifizierung, KEINE Ersetzung. Dies ist der kanonische ID-String.
- **Default-Pose:** Harte Konstante `DEFAULT_POSE: Pose = { xUd: 0, yUd: 0, facingDegrees: 0 }`. Keine Konfiguration, keine Ausnahme.
- **Immutable Output:** `Object.freeze()` auf jedem `UnitInstance`-Objekt und auf dem Ergebnis-Array (oder via `readonly`-TypeScript-Garantien). Keine Mutation der Input-Parameter.
- **Corps-Reihenfolge:** Units werden in Corps-Reihenfolge (left → centre → right) und innerhalb eines Corps in der Roster-Reihenfolge ausgegeben. Die Corps-Reihenfolge im Roster ist kanonisch.
