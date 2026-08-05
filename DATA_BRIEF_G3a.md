# DATA_BRIEF_G3a — CORE INFRASTRUCTURE (Setup-Types, Dice, Constants, Resolver, State)

@gate: G3a
@version: 1
@generated: 2026-08-05
@profile: STATE_MACHINE
@parent-gate: G3

> Pipeline-Schritt [0.5] — DATA DISCOVERY für Sub-Gate G3a
> @worker-pro: Jede Behauptung mit @source. Existenz ≠ Eignung.
> Prüfauftrag: Daten für Setup-Types, Dice-Engine, Setup-Constants, Roster→UnitInstance-Resolver, Protection/Cohesion-Loader, Setup-State-Initialisierung — die fünf Subtasks G3a-A…E.

---

## 1. SCOPE — Was G3a abdeckt (und was nicht)

@source: GATE_PLAN_G3a.md §Subtask-Liste; SPEC_BRIEF_G3.md §§G3a-A…G3a-E

G3a ist das **Infrastruktur-Fundament** für den gesamten G3-Setup-Flow. Es stellt KEINE spielerischen Phasen bereit, sondern die Typen, Engine-Module, Konstanten und State-Initialisierung, die G3b–G3f konsumieren.

| Subtask | Liefergegenstand | Daten-Bedarf |
|:---:|---|---|
| G3a-A | `GameSetupState` + Setup-Types in `types.ts` | SetupPhase-Enum, Initiative/Rollen/Terrain/Deployment-Sub-States → aus `phase-setup.md`, `terrain-and-setup.md` |
| G3a-B | `DiceEngine` Interface + `roll1D6`/`roll2D6`/`rollCustom` in `dice.ts` | Wrappt existierendes `SeededRng`/`rollD6` aus `rng.ts` |
| G3a-C | Setup-Constants in `src/constants/setup.ts` | Battlefield 30×20, 6 Sektoren, Deployment-Zonen, Command-Ranges, Setup-Phasen-Order → aus `standard-200.md`, `terrain-and-setup.md`, `command-and-cp.md` |
| G3a-D | `resolveRosterToUnits()` in `roster-resolver.ts` | `PrebuiltRoster` (6 Dateien), `profile-protection-cohesion-mapping.json` (25 entries), `Table_Page_7.json` (12 Base Sizes) |
| G3a-E | `START_SETUP`-Erweiterung + `setup-reducer.ts` | initialisiert `GameSetupState` mit `phase: 'initiative'`, lädt Roster via G3a-D-Resolver |

**NICHT in G3a-Scope:** Initiative-Berechnung, Terrain-Validatoren, Camp-Placement, Battle-Plan-Engine, Deployment-Validatoren, Dismounting, UI — all das kommt in G3b–G3f.

---

## 2. DATEN-INVENTAR & EIGNUNG (nur G3a-relevant)

### 2.1 Prebuilt-Roster — PRIMÄRDATEN für G3a-D (Resolver)

@source: `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json`; `DATA_BRIEF_G3.md` §2.1

6 valide 200-Punkt-Roster. Jeder enthält `corps[].units[]` mit den Feldern, die der Resolver für G3a-D benötigt:

| Roster-Feld | Typ | Nutzen für Resolver |
|------------|-----|---------------------|
| `entryName` | `string` | Generiert Unit-ID: `{corpsId}-{entryName}-{n}` |
| `profileType` | `string` | Lookup in `profile-protection-cohesion-mapping.json` → `protection`, `cohesion` |
| `category` | `TroopCategory` | 1:1 → `UnitInstance.category`. Lookup in `Table_Page_7.json` → `BaseProfile` |
| `quality` | `Quality` | 1:1 → `UnitInstance.quality` |
| `count` | `number` | Expandiert: `count` → N `UnitInstance`-Einträge |
| `corpsId` | `'left'|'centre'|'right'` | 1:1 → `UnitInstance.corpsId` |

@source: `src/domain/types.ts` Z.163–170 (PrebuiltUnit-Type); `DATA_BRIEF_G2.md` §3 (Modellgrenze)

**Eignung für G3a-D: ✅ VOLL GEEIGNET.** Alle 6 Roster haben das identische Schema. Der Assyrian-Roster (als Referenz gelesen) hat:
- 3 Corps (left/centre/right) mit 5, 3, 5 Unit-Einträgen
- `count`-Summe = 27 UnitInstances nach Expansion
- 11 verschiedene `profileType`-Strings: `"Heavy chariot impact"`, `"Light cavalry bow"`, `"Light camelry bow"`, `"Heavy swordsmen"`, `"Medium swordsmen"`, `"Bowmen"`, `"Medium cavalry bow"`, `"Heavy cavalry bow"`, `"Light infantry bow"`, `"Javelinmen"`, `"Levy"`
- Alle 11 sind in `profile-protection-cohesion-mapping.json` abgedeckt ✅

**Was der Roster NICHT liefert (muss der Resolver aus Tabellen holen):**
@source: `DATA_BRIEF_G3.md` §2.1 (Tabelle „Was der Roster NICHT liefert")

| Feld | Quelle |
|------|--------|
| `protection` (0–3) | `profile-protection-cohesion-mapping.json` |
| `cohesion` (1–4) | `profile-protection-cohesion-mapping.json` |
| `maxCohesion` (=cohesion) | Resolver-Logik (identisch bei frischer Einheit) |
| `baseProfile.widthUd` | `Table_Page_7.json` (immer 1.0 UD) |
| `baseProfile.depthUd` | `Table_Page_7.json` (0.5/0.75/1.0/2.0) |
| `pose` | Default `{xUd: 0, yUd: 0, facingDegrees: 0}` — Spieler setzt in G3d |
| `id` | Resolver generiert: `{corpsId}-{entryName}-{n}` |

### 2.2 `profile-protection-cohesion-mapping.json` — STUFE 2, 25 Einträge

@source: `data/profile-protection-cohesion-mapping.json` (390 Z); `DATA_RULES_G3.md` §2; `GENERATED_SPECS.md` §Protection-Cohesion-Mapping

**Inhalt:** 25 Einträge. Jeder Eintrag mappt `typeString` → `{protection, cohesion}`.

| Feld | Typ | Beschreibung |
|------|-----|-------------|
| `typeString` | `string` | Exakt der `profileType`-String aus dem Roster |
| `category` | `TroopCategory` | Bestätigungsfeld (muss mit `PrebuiltUnit.category` übereinstimmen) |
| `protection` | `0\|1\|2\|3` | Geparster Protection-Wert (Fußnoten-Marker `[n]⁶` → `n`) |
| `cohesion` | `1\|2\|3\|4` | Cohesion-Wert |
| `decision` | `"authoritative"\|"ambiguous-resolved"` | `authoritative` = direkter Table_Page_22-Eintrag; `ambiguous-resolved` = Design-Entscheidung (z.B. Mixed Units) |

**Parse-Regel (Fußnoten):** `"[1]⁶"` → `1`, `"[2]⁶"` → `2`, `"[3]⁶"` → `3`. Plain numbers werden verbatim übernommen. Kein Parsing von `⁶`, `²`, `¹³` als Zahlen nötig — das JSON liefert bereits bereinigte `protection`-Werte.

@source: `profile-protection-cohesion-mapping.json` Z.12 (`parseRule`)

**Coverage:** 25/25 combat-`profileType`-Strings abgedeckt. 2 excluded (Fortifications, Fortified camp — Strukturen).

@source: `profile-protection-cohesion-mapping.json` Z.374–382 (`coverage`)

**Eignung für G3a-D: ✅ VOLL GEEIGNET.** Der Resolver macht einen einfachen Lookup: `mapping.find(e => e.typeString === unit.profileType)`. Alle 11 Assyrian-`profileType`-Strings sind vorhanden. Alle 6 Roster verwenden nur `profileType`-Strings aus dieser Menge (via `troop-type-category-mapping.json` abgesichert).

**ABER:** Der Resolver muss prüfen, ob `mappingEntry.category === unit.category` (Konsistenz-Check). Falls nicht → Diagnostic. @source: `GATE_PLAN_G3a.md` Z.69 („21/21 im Roster verwendete profileType|category-Paare abgedeckt")

**Daten-Schema:** Das JSON ist selbstbeschreibend (`mappingId`, `schemaVersion`, `status: "source-locked"`). Kein separates JSON-Schema nötig. Der Resolver importiert das JSON direkt (TypeScript `resolveJsonModule`).

### 2.3 `Table_Page_7.json` — Base Sizes

@source: `data/tables/Table_Page_7.json` (23 Z)

**Inhalt:** 12 Zeilen: Kategorie → `baseWidthUd`, `baseDepthUd`.

| Kategorie (Table) | `baseWidthUd` | `baseDepthUd` |
|---|---|---|
| Light Infantry | 1.0 | 0.5 |
| Medium Infantry | 1.0 | 1.0 |
| Heavy Infantry | 1.0 | 0.75 |
| Pikemen | 1.0 | 1.0 |
| Light Cavalry | 1.0 | 0.75 |
| Cavalry and Knights | 1.0 | 0.75 |
| Cataphracts | 1.0 | 0.75 |
| Levy | 1.0 | 0.75 |
| Light and Heavy Chariots | 1.0 | 1.0 |
| Elephants and Artillery | 1.0 | 1.0 |
| War Wagons | 1.0 | 2.0 |
| Camp | 1.0 | 1.0 |

@source: `Table_Page_7.json` Z.7–18

**Eignung für G3a-D: 🟡 MAPPING NÖTIG.** Die Table verwendet ausgeschriebene Kategorienamen (z.B. `"Light Infantry"`, `"Cavalry and Knights"`). Der `TroopCategory`-Type verwendet Abkürzungen (`LI`, `Cv`, `Kn`). **Der Resolver braucht ein Mapping: `TroopCategory` → Table_Page_7-Zeile.**

**Mapping-Tabelle (muss im Resolver oder als Konstante existieren):**

| `TroopCategory` | Table_Page_7-Zeile | `depthUd` |
|:---:|---|---|
| `LI` | `"Light Infantry"` | 0.5 |
| `LMI` | `"Medium Infantry"` | 1.0 |
| `MI` | `"Medium Infantry"` | 1.0 |
| `HI` | `"Heavy Infantry"` | 0.75 |
| `WWg` | `"War Wagons"` | 2.0 |
| `Art` | `"Elephants and Artillery"` | 1.0 |
| `LH` | `"Light Cavalry"` | 0.75 |
| `Cv` | `"Cavalry and Knights"` | 0.75 |
| `HCh` | `"Light and Heavy Chariots"` | 1.0 |
| `Ct` | `"Cataphracts"` | 0.75 |
| `Kn` | `"Cavalry and Knights"` | 0.75 |
| `SCh` | `"Light and Heavy Chariots"` | 1.0 |
| `El` | `"Elephants and Artillery"` | 1.0 |

@source: `DATA_BRIEF_G3.md` §3 (Modellgrenze: „BaseProfile: category → Table_Page_7"); `troop-type-category-mapping.json` (Kategorie-Referenz)

**Data-Gap: ❌ Kein separates Mapping-Artefakt für `TroopCategory` → Table_Page_7-Zeile.** Dieses Mapping muss der Resolver intern implementieren (hartcodierte Konstante oder Inline-Logic). Es ist deterministisch und ändert sich nicht.

### 2.4 `terrain-region-model.json` — STUFE 2, Terrain-Daten

@source: `data/terrain-region-model.json` (87 Z); `DATA_RULES_G3.md` §3

**Inhalt:**
- 4 Kategorien (Open/Rough/Difficult/Impassable)
- 14 Terrain-Typen (river, coastal-zone, gentle-hill, steep-hill, brush, field, plantation, wood, marsh, sand-dune, gully, road, village, impassable)
- 5 Regionen (plain, forest, mountain, desert, steppes) mit Compulsory-Terrain
- 12×5 Verfügbarkeits-Matrix (welche Typen in welcher Region verfügbar, mit Mengen-Limits)

**Eignung für G3a-C: ✅ DIREKT NUTZBAR.** G3a-C definiert `SECTORS`, `DEPLOYMENT_ZONE_STANDARD`, `COMMAND_RANGES`, `SETUP_PHASE_ORDER` — diese sind Spezifikations-Konstanten, keine Daten aus `terrain-region-model.json`. Aber die **Terrain-Typen und Regionen** (die G3b später valuiert) sind vollständig im JSON modelliert. G3a-C muss diese nicht importieren — G3b-A (Terrain-Engine) wird das tun.

**G3a-C braucht das Terrain-Datenmodell NICHT direkt.** Es definiert nur geometrische Konstanten und Setup-Phasen-Reihenfolge. Das Terrain-Region-Modell wird von G3b konsumiert.

### 2.5 `army-list-region-mapping.json` — Region-Defaults

@source: `data/army-list-region-mapping.json` (58 Z); `GENERATED_SPECS.md` §Army-List-Region-Mapping

**Inhalt:** 4 Army-List-IDs → je 1 Gameplay-Region (`"Plain"`). TIER-2-MVP-Default.

**Eignung für G3a-E: 🟡 INDIREKT.** G3a-E initialisiert `GameSetupState` mit `phase: 'initiative'`, setzt aber noch KEINE Region (kommt in G3c-A). Die Region-Daten sind für G3a NICHT unmittelbar relevant — sie werden in G3c-A (Initiative/Region-Engine) konsumiert, wo der Resolver den `armyListId`→Region-Default auflöst.

### 2.6 Existierende RNG-Infrastruktur — `rng.ts`

@source: `src/engine/core/rng.ts` (157 Z)

**Exportierte Typen/Funktionen:**
- `SeededRng`: `{ seed: string; sequence: number }`
- `createSeededRng(seed: string): SeededRng`
- `rollD6(rng): { result: number; nextRng: SeededRng }` — liefert 1–6
- `nextRandom(rng): { value: number; nextRng: SeededRng }` — liefert [0, 1)
- `DiagnosticsResult`, `Diagnostic`, `okResult()`, `failResult()`

**Eignung für G3a-B: ✅ PERFEKT WRAPPBAR.** Die Dice-Engine (`dice.ts`) wrappt diese existierenden Funktionen:
- `roll1D6(rng)` → delegiert an `rollD6(rng)`
- `roll2D6(rng)` → ruft `rollD6` zweimal auf, summiert
- `rollCustom(rng, sides)` → nutzt `nextRandom` für Beliebige-Seiten-Würfel

@source: `SPEC_BRIEF_G3.md` §G3a-B Z.38 („Dice-Engine WRAPT diese")

**Keine neuen Daten nötig.** Pure Engine-Infrastruktur ohne externe Daten-Abhängigkeiten.

### 2.7 Existierende Konstanten — `src/constants/`

@source: `src/constants/standard-200.ts` (36 Z), `src/constants/geometry.ts` (15 Z), `src/constants/troop-types.ts` (71 Z)

| Konstante | Datei | Wert | Nutzen für G3a |
|-----------|-------|------|:---:|
| `BATTLEFIELD_WIDTH_UD` | `standard-200.ts` | `30` | ✅ G3a-C referenziert |
| `BATTLEFIELD_DEPTH_UD` | `standard-200.ts` | `20` | ✅ G3a-C referenziert |
| `UD_IN_CM` | `standard-200.ts` | `4` | G3a-C (optional) |
| `POINTS_PER_ARMY` | `standard-200.ts` | `200` | G3a-E (Validierung) |
| `CORPS_PER_ARMY` | `standard-200.ts` | `3` | G3a-E (Validierung) |
| `GEOMETRY_TOLERANCE_UD` | `geometry.ts` | Engine-Re-Export | G3a-C (optional) |
| `FACING_CONVENTION` | `geometry.ts` | `'clockwise-0-right-90-down'` | Dokumentation |
| `TROOP_CATEGORY_LABELS` | `troop-types.ts` | 13 Labels | G3a-D (optional, für Diagnostics) |
| `CATEGORY_PROTECTION` | `troop-types.ts` | Pro Kategorie | 🟡 **ABLÖSUNG:** G3a-D nutzt `profile-protection-cohesion-mapping.json` (profil-spezifisch), nicht diesen kategorie-weiten Durchschnitt |
| `CATEGORY_COHESION` | `troop-types.ts` | Pro Kategorie | 🟡 **ABLÖSUNG:** dito |

**Wichtig:** `CATEGORY_PROTECTION` und `CATEGORY_COHESION` aus `troop-types.ts` sind **kategorie-weite Durchschnittswerte** (z.B. `HI: protection 1, cohesion 4`). G3a-D nutzt stattdessen das **profil-spezifische** `profile-protection-cohesion-mapping.json` (z.B. `"Levy"` → `HI, protection 1, cohesion 3` — weicht vom HI-Durchschnitt ab!). Der Resolver darf NICHT auf die alten Konstanten zurückgreifen.

@source: `DATA_BRIEF_G3.md` §2.2 („Subtyp-spezifische Abweichungen"); `troop-types.ts` Z.55 (Kommentar: „Subtyp-spezifische Abweichungen kommen in späteren Gates")

### 2.8 Existierende Types — `src/domain/types.ts` (252 Z)

@source: `src/domain/types.ts` (gesamte Datei)

| Bestehender Type | Felder | G3a-Bedarf |
|:---|---|:---:|
| `UnitInstance` | `id, category, type, quality, protection, cohesion, maxCohesion, pose, baseProfile, corpsId` | ✅ Passt perfekt — Resolver befüllt diese Felder |
| `Commander` | `id, quality, commandValue` | 🟡 **Fehlen:** `isCic`, `isAllied`, `isUnreliable`, `isStrategist` — für G3a-E nicht blockierend (Setup initialisiert ohne Commander-Logik), aber G3c braucht sie |
| `Corps` | `id, name, commander, units: UnitInstance[]` | ✅ Passt |
| `Camp` | `id, type, position` | ✅ Passt |
| `Roster` | `armyId, armyName, points, corps[], camp` | ✅ Vom Resolver produziert |
| `Battlefield` | `widthUd, depthUd` | ✅ Wird für Canvas benötigt |
| `PrebuiltRoster` | Vollständig (G2) | ✅ Input für Resolver |
| `PrebuiltUnit` | `entryName, profileType, category, quality, points, count` | ✅ Input für Resolver |
| `PrebuiltCommander` | `quality, isCic, cost` | ✅ Input (Setup-State trägt Commander-Daten) |
| `PrebuiltCorps` | `corpsId, name, commander, units[]` | ✅ Input für Resolver |
| `GamePhase` | `'start'\|'army-selection'\|'setup'\|'battle'\|'victory'` | ✅ `'setup'` bereits im Union |
| `AppState` | `game: null` (Z.130) | 🔴 MUSS auf `GameSetupState \| null` geändert werden |
| `Action` | 11 Actions, kein Setup | 🔴 MUSS `START_SETUP`-Erweiterung + Setup-Actions |

**NEU in G3a-A zu definieren:**
- `SetupPhase`-Enum (11 Werte: `initiative` → `complete`)
- `GameSetupState` (Top-Level Setup-State mit allen Sub-States)
- `TerrainPiece` (Typ, Position, Dimensionen, Rotation, Kategorie, platziertVon)
- `DeploymentState` (deployedCorps, Bounding-Box)
- `BattlePlan` (PRIVAT: Corps-Positionen, Flank-March, Ambush-Zuordnung)
- `AmbushMarker` (PRIVAT: Position, Corps-Referenz)
- `SetupAction`-Discriminated-Union (START_SETUP + phasenspezifische Actions)

@source: `GATE_PLAN_G3a.md` Z.46 („GameSetupState mit allen Sub-States"); `SPEC_BRIEF_G3.md` §G3a-A Z.26 (Test-Szenarien)

**Datei-Größen-Check:** `types.ts` aktuell 252 Z, Limit 400 Z. Geplante Addition ~120 Z = ~372 Z → ✅ Innerhalb Limit.

---

## 3. DATEN→CODE MAPPING (pro Subtask)

### 3.1 G3a-A: Domain-Types (`types.ts`)

**Input-Daten:**
- Spezifikationen: `phase-setup.md` §setup-sequence (16 Schritte → SetupPhase-Enum), §initiative-actions, §deployment-actions, §end-condition
- Spezifikationen: `terrain-and-setup.md` §sectors, §deployment, §battle-plan, §ambushes, §flank-march
- Spezifikationen: `hidden-info.md` §core-private-data (6 Kategorien → PRIVAT-Flags)
- Facts: F48 (Setup-Sequenz), F52 (Rollen), F54 (End-Condition), F55 (Hidden-Info), F110 (Battle-Plans), F112 (Ambush-Marker), F126 (Deployment-Zones)

**Keine JSON-Daten nötig** — pure Type-Definitionen basierend auf Specs und Facts.

**Output-Types (müssen definiert werden):**
```
SetupPhase: 'initiative' | 'region' | 'terrain-selection' | 'terrain-placement' 
          | 'terrain-adjustment' | 'camps' | 'battle-plans' | 'ambush' 
          | 'deployment' | 'dismounting' | 'complete'

GameSetupState: {
  phase: SetupPhase;
  initiative: { p1Value, p2Value, winner, roleChoice } | null;
  region: string | null;
  terrainPieces: TerrainPiece[];
  camps: { P1: Position, P2: Position } | null;
  battlePlans: { P1: BattlePlan, P2: BattlePlan }; // PRIVAT
  ambushMarkers: AmbushMarker[];                     // PRIVAT
  deployment: DeploymentState;
  dismounting: { unitId: string }[];
  confirmed: { P1: boolean, P2: boolean };
}
```

@source: `DATA_BRIEF_G3.md` §2.8, §5.2; `SPEC_BRIEF_G3.md` §G3a-A Z.26

### 3.2 G3a-B: Dice-Engine (`dice.ts`)

**Input-Daten:** Keine externen Daten. Pure Engine-Infrastruktur.

**Bestehende Abhängigkeit:** `src/engine/core/rng.ts`:
- `SeededRng` (Type)
- `rollD6(rng)` → `{ result: 1–6, nextRng: SeededRng }`
- `nextRandom(rng)` → `{ value: [0,1), nextRng: SeededRng }`

**Output:**
```typescript
interface DiceEngine {
  roll1D6(rng: SeededRng): { result: number; nextRng: SeededRng };
  roll2D6(rng: SeededRng): { result: number; nextRng: SeededRng };
  rollCustom(rng: SeededRng, sides: number): { result: number; nextRng: SeededRng };
}
```

**Immutable:** Eingabe-`rng` unverändert, neues `SeededRng`-Objekt returned.

@source: `SPEC_BRIEF_G3.md` §G3a-B Z.41–42; `rng.ts` Z.68–119

### 3.3 G3a-C: Setup-Constants (`constants/setup.ts`)

**Input-Daten (Spezifikationen, KEINE JSON-Daten):**

| Konstante | Wert | @source |
|-----------|------|---------|
| `BATTLEFIELD` | `{ widthUd: 30, depthUd: 20 }` | `standard-200.md` §battlefield-dimensions; F18 |
| `SECTORS` | 6× `{ id, xUd, yUd, widthUd: 10, depthUd: 10 }` | `terrain-and-setup.md` §sectors; F63 |
| `DEPLOYMENT_ZONE_STANDARD` | Light: ≤7 UD Edge, 0 UD Flanke; andere: ≤5 UD Edge, ≥4 UD Flanke | `terrain-and-setup.md` §deployment-zone-standard; F126, F129 |
| `COMMAND_RANGES` | `{ ordinary: 4, competent: 6, brilliant: 8 }` | `command-and-cp.md` §command-range-values; F37 |
| `SETUP_PHASE_ORDER` | `SetupPhase[]` in Reihenfolge | `phase-setup.md` §setup-sequence; F48 |
| `SNAP_GRID_UD` | `0.1` | User-Designentscheidung (KEINE Regelquelle) — dokumentiert in [0.86]-Sync (8) |

**Bestehende Konstanten (referenzierbar, nicht duplizieren):**
- `BATTLEFIELD_WIDTH_UD`, `BATTLEFIELD_DEPTH_UD` aus `standard-200.ts`

@source: `SPEC_BRIEF_G3.md` §G3a-C Z.55; `DATA_BRIEF_G3.md` §8 Fallstrick 8

**Kein Bedarf an `terrain-region-model.json` in G3a-C** — geometrische Konstanten sind spezifikations-basiert.

### 3.4 G3a-D: Roster→UnitInstance-Resolver (`roster-resolver.ts`)

**Input-Daten (3 Quellen):**

1. **`PrebuiltRoster`** (aus `state.availableRosters`)
   - Felder: `corps[].units[]` mit `entryName`, `profileType`, `category`, `quality`, `count`
   - @source: `src/domain/types.ts` Z.220–246

2. **`profile-protection-cohesion-mapping.json`** (25 Einträge)
   - Mapping: `typeString` → `{ category, protection, cohesion }`
   - @source: `data/profile-protection-cohesion-mapping.json`

3. **`Table_Page_7.json`** (12 Base Sizes)
   - Mapping: `TroopCategory` → `{ baseWidthUd, baseDepthUd }`
   - @source: `data/tables/Table_Page_7.json`

**Resolver-Signatur:**
```typescript
function resolveRosterToUnits(
  roster: PrebuiltRoster,
  protCohMap: ProtCohMappingEntry[],
  baseTable: BaseSizeEntry[]
): UnitInstance[]
```

**Expansions-Logik:**
```
Für jedes Corps c in roster.corps:
  Für jede Unit u in c.units:
    Für n = 1..u.count:
      id = `${c.corpsId}-${u.entryName}-${n}`
      category = u.category
      type = u.profileType
      quality = u.quality
      protection = protCohMap.find(e => e.typeString === u.profileType).protection
      cohesion = protCohMap.find(e => e.typeString === u.profileType).cohesion
      maxCohesion = cohesion
      baseProfile = baseTable.find(e => mapCategory(e.categoryName) === u.category)
      pose = { xUd: 0, yUd: 0, facingDegrees: 0 }
      corpsId = c.corpsId
```

@source: `DATA_BRIEF_G3.md` §3 (Modellgrenze); `GATE_PLAN_G3a.md` Z.69

**Erwartete Outputs (pro Roster):**

| Roster | `profileType`-Strings | UnitInstances |
|--------|---------------------|:---:|
| Assyrian | 11 | 27 |
| Bedouin | TBD | 31 (laut `DATA_BRIEF_G3.md` §2.1) |
| Phoenician Early | TBD | TBD |
| Phoenician Middle | TBD | TBD |
| Phoenician Late | TBD | TBD |
| Indus Valley | TBD | TBD |

**Konsistenz-Check:** Der Resolver MUSS für jedes `profileType`-`category`-Paar prüfen, dass `protCohMap[].category === unit.category` und dass der `typeString` überhaupt im Mapping existiert. Fehlender Eintrag → Diagnostic.

### 3.5 G3a-E: Setup-State-Initialisierung (`game-state.ts` + `setup-reducer.ts`)

**Input-Daten (State):**
- `AppState.players[]` → `armyId`-Strings
- `AppState.availableRosters[]` → `PrebuiltRoster[]`
- `CAPABILITY_MANIFEST` → `setup.*` noch `'placeholder'`

**Was G3a-E tun muss:**

1. `START_SETUP`-Case in `game-state.ts` (Z.220–236) erweitern:
   - Aktuell: wechselt nur `currentScreen: 'setup'` und `phase: 'setup'`
   - NEU: ruft `createInitialSetupState(p1Roster, p2Roster)` auf und setzt `game: GameSetupState`

2. `createInitialSetupState(p1Roster, p2Roster)`:
   - Ruft `resolveRosterToUnits()` für beide Roster auf
   - Erzeugt `GameSetupState` mit `phase: 'initiative'`, leeren Sub-States

3. `setup-reducer.ts` extrahieren:
   - `reduceSetupState(state: GameSetupState, action: SetupAction): GameSetupState`
   - Immutable (Spread-Pattern)
   - `game-state.ts` delegiert Setup-Actions an diesen Reducer

**Datei-Größen:**
- `game-state.ts`: aktuell 299 Z → nach Extraktion ~160 Z (Limit 300 ✅)
- `setup-reducer.ts`: NEU ≤250 Z

@source: `SPEC_BRIEF_G3.md` §G3a-E; `DATA_BRIEF_G3.md` §2.7, §8 Fallstrick 5

---

## 4. GAPS (G3a-spezifisch, gegen GATE_PLAN_G3a.md)

@source: `DATA_BRIEF_G3.md` §6 (Gaps #1–#13); `GATE_PLAN_G3a.md` §Subtask-Liste

| # | Gap | Betroffener Subtask | Schwere | Status nach [0.86] |
|:--:|------|:---:|:---:|------|
| 🔴1 | **Kein `GameSetupState`-Type.** `AppState.game` ist `null`. Existiert nicht in `types.ts`. | G3a-A, G3a-E | HOCH | **OFFEN** — G3a-A muss definieren |
| 🔴2 | **`AppState.game`-Type ist `null`** (Z.130). Muss zu `GameSetupState \| null` werden. | G3a-A, G3a-E | HOCH | **OFFEN** — G3a-A muss `game`-Feld ändern |
| 🔴3 | **Kein Roster→UnitInstance-Resolver.** Keine Engine-Funktion expandiert `count`→N `UnitInstance`. | G3a-D | HOCH | **OFFEN** — G3a-D implementiert |
| 🔴4 | **`CATEGORY_PROTECTION`/`CATEGORY_COHESION` nur kategorie-weit**, nicht profil-spezifisch. `"Levy"` (HI, cohesion 3) weicht von `HI: cohesion 4` ab. | G3a-D | HOCH | ✅ **GELÖST** durch `profile-protection-cohesion-mapping.json` (25 profil-spezifische Einträge). Alte Konstanten werden NICHT verwendet. |
| 🟡5 | **Kein `TroopCategory` → Table_Page_7-Mapping** als separates Artefakt. Mapping existiert nur implizit (muss im Resolver hartcodiert werden). | G3a-D | MITTEL | **OFFEN** — 13-Zeilen-Mapping im Resolver (nicht als separates JSON). Deterministisch, ändert sich nie. |
| 🔴6 | **Keine Setup-Actions.** Reducer hat nur `START_SETUP` (wechselt Screen, initialisiert aber kein `game`). | G3a-E | HOCH | **OFFEN** — G3a-E definiert `SetupAction`-Types + `reduceSetupState()` |
| 🔴7 | **`game-state.ts` 299 Z → nahe Limit 300.** Extraktion nach `setup-reducer.ts` zwingend. | G3a-E | MITTEL | ✅ **GEPLANT** — G3a-E extrahiert ~180 Z |
| 🟡8 | **`Commander`-Type zu schmal.** Hat nicht `isCic`, `isStrategist`, `isAllied`, `isUnreliable`. | G3a-A | MITTEL | **OFFEN** — für G3a nicht blockierend (Setup initialisiert ohne Commander-Logik), aber G3c braucht Erweiterung. MVP-Grenze: G3a definiert `PrebuiltCommander`→`Commander`-Mapping im Resolver (G3a-D) oder erst in G3c-A. |
| 🟢9 | **`terrain-region-model.json` enthält PASS_2-Typen** (river, road, village, coastal-zone). | G3a-C | NIEDRIG | ✅ **NICHT G3a-relevant.** G3a-C definiert nur geometrische Konstanten. PASS_2-Typen bleiben im Modell; G3b filtert sie. |
| 🟢10 | **`army-list-region-mapping.json` MVP-Default Plain.** | G3a-E | NIEDRIG | ✅ **NICHT G3a-relevant.** G3a-E initialisiert `region: null`. G3c-A setzt Region via Mapping. |
| 🟢11 | **Keine Dice-Engine-Daten.** Braucht keine externen Daten. | G3a-B | — | ✅ **KEIN GAP.** Pure Engine, wrappt existierendes `rng.ts`. |

**Fazit:** 7 offene Gaps, alle durch die 5 G3a-Subtasks addressiert. Kein Blocker, der außerhalb des G3a-Scopes liegt.

---

## 5. FALLSTRICKE (G3a-spezifisch)

@source: `DATA_BRIEF_G3.md` §8; `GATE_PLAN_G3a.md`

1. **Roster-Unit ≠ UnitInstance.** Der Roster speichert `count` (Aggregat). Der Resolver expandiert count→N Instanzen mit generierten IDs. NICHT `PrebuiltUnit` direkt als `UnitInstance` behandeln. @source: `DATA_BRIEF_G3.md` §3, §8 Fallstrick 1

2. **`maxCohesion === cohesion` bei frischen Einheiten.** Der Resolver setzt beide auf denselben Wert aus dem Protection/Cohesion-Mapping. @source: `DATA_BRIEF_G3.md` §8 Fallstrick 3

3. **Unit-ID-Stabilität.** IDs wie `"left-Heavy swordsmen-3"` müssen deterministisch und stabil sein: `{corpsId}-{entryName}-{n}`. Keine zufälligen UUIDs. @source: `DATA_BRIEF_G3.md` §8 Fallstrick 4

4. **Fußnoten-Parsing bereits erledigt.** `profile-protection-cohesion-mapping.json` liefert bereits bereinigte `protection`-Werte (0/1/2/3). Der Resolver muss KEINE Fußnoten parsen. @source: `profile-protection-cohesion-mapping.json` Z.12 (`parseRule`)

5. **Private State NICHT im normalen UI-State.** `BattlePlan` und `AmbushMarker` sind PRIVAT. G3a-A muss sie als Teil von `GameSetupState` definieren, aber G3a-E setzt sie initial auf leer. Das `hidden-info`-Layer (playerView-Projektion) kommt in G3c-B. @source: `DATA_BRIEF_G3.md` §8 Fallstrick 5

6. **Sektor-System als Konstante.** 6 Sektoren à 10×10 UD MÜSSEN als Konstante in `constants/setup.ts` definiert sein, nicht ad-hoc berechnet. @source: `DATA_BRIEF_G3.md` §8 Fallstrick 8

7. **`CATEGORY_PROTECTION`/`CATEGORY_COHESION` sind obsolet für G3a-D.** Der Resolver nutzt das profil-spezifische Mapping. Alte Konstanten nicht importieren. @source: §2.7 (diese Datei)

8. **Dice-Engine: `roll1D6` vs `rollD6`.** `rng.ts` exportiert bereits `rollD6`. Die Dice-Engine wrappt dies als `roll1D6` (semantische Klarheit: „ein Würfel", nicht „ein W6-Seiten-Typ"). NICHT `rollD6` umbenennen — `rng.ts` bleibt unverändert. @source: `SPEC_BRIEF_G3.md` §G3a-B

9. **`Table_Page_7.json` verwendet ausgeschriebene Kategorienamen.** Der Resolver braucht ein Mapping `TroopCategory` (Abkürzung) → Table-Zeile (ausgeschrieben). Dieses Mapping ist ein 13-Zeilen-`Record<TroopCategory, string>`. @source: §2.3 (diese Datei)

10. **`game-state.ts`-Extraktion: Immutability erhalten.** `reduceSetupState()` MUSS das gleiche Immutability-Pattern (Spread) wie `reduceAppState()` verwenden. @source: `SPEC_BRIEF_G3.md` §G3a-E Z.83

11. **Commander-Qualität: `'brilliant' | 'competent' | 'ordinary'` vs `'strategist'`.** `Commander.quality` hat NICHT `'strategist'` als eigenen Wert — Strategist ist ein boolsches Flag ZUSÄTZLICH zur Qualität. G3a-A muss das im `Commander`-Type (oder im Setup-State) abbilden. MVP: kein Roster hat Strategist → `isStrategist: false` für alle. @source: `DATA_BRIEF_G3.md` §8 Fallstrick 12; `types.ts` Z.45

---

## 6. IMPLIKATIONEN FÜR WORKER

### 6.1 G3a-A (@worker-pro, Domain-Start)
- `types.ts` Z.130: `game: null` → `game: GameSetupState | null`
- `types.ts`: Neue Types ANHÄNGEN (nicht in bestehende Sections einfügen) → ~120 Z
- `Action`-Union Z.134: `START_SETUP` existiert bereits, aber MUSS erweitert werden
- `SetupPhase`-Enum: 11 Werte basierend auf `phase-setup.md` §setup-sequence
- `GameSetupState`: Top-Level-Type mit allen Sub-States (initial nullable)
- `TerrainPiece`, `BattlePlan`, `AmbushMarker`, `DeploymentState`: PRIVAT-Flags dokumentieren
- `SetupAction`: Discriminated Union für alle Setup-Phasen (mindestens `START_SETUP` für G3a-E)

### 6.2 G3a-B (@worker-pro, neue Engine-Domain)
- Neue Datei `src/engine/core/dice.ts`
- Importiert `SeededRng`, `rollD6`, `nextRandom` aus `rng.ts`
- Exportiert `DiceEngine`-Interface + Implementierung
- **Keine @rule factIds** (reine Infrastruktur)
- Pattern: gleiche immutable Signatur wie `rng.ts` (`(rng) → { result, nextRng }`)

### 6.3 G3a-C (@worker)
- Neue Datei `src/constants/setup.ts`
- Importiert `BATTLEFIELD_WIDTH_UD`, `BATTLEFIELD_DEPTH_UD` aus `standard-200.ts` (nicht duplizieren!)
- `SECTORS`: 6× `{ id: 'top-left'|..., xUd, yUd, widthUd: 10, depthUd: 10 }`
- `DEPLOYMENT_ZONE_STANDARD`: Konstanten für Light/Non-Light Edge/Flanke-Abstände
- `COMMAND_RANGES`: `Record<CommanderQuality, number>` — aber `CommanderQuality` existiert nicht als Type (nur `'ordinary'|'competent'|'brilliant'`). Entweder Inline-Type im Constant-Modul oder aus `types.ts` importieren.
- `SETUP_PHASE_ORDER`: `SetupPhase[]` (importiert aus `types.ts`) → ZIRKULÄRER IMPORT? `constants/setup.ts` importiert `SetupPhase` aus `domain/types.ts`. Ist OK — Types sind keine Code-Logik.
- `SNAP_GRID_UD = 0.1`: User-Designentscheidung, KEINE @rule. Dokumentieren als Testkonstante.

### 6.4 G3a-D (@worker-pro, neue Engine-Domain)
- Neue Datei `src/engine/setup/roster-resolver.ts`
- Importiert `PrebuiltRoster`, `UnitInstance` aus `types.ts`
- Importiert `profile-protection-cohesion-mapping.json` (JSON-Import)
- Importiert `Table_Page_7.json` (JSON-Import)
- Internes `TroopCategory`→Table-Zeile-Mapping (13 Zeilen)
- Pure Function: `(PrebuiltRoster, ProtCohMapping, BaseTable) → UnitInstance[]`
- **Kein RNG** (Pose ist Default `{0,0,0}`)
- **Keine Positionen** (Spieler setzt in G3d)
- Stabile IDs generieren: `{corpsId}-{entryName}-{n}` mit `n` ab 1
- `maxCohesion === cohesion`

### 6.5 G3a-E (@worker-pro, State-Refactoring)
- `game-state.ts`: `START_SETUP`-Case erweitern (Z.220–236)
  - `createInitialSetupState()` aufrufen
  - `game: GameSetupState` setzen
- `setup-reducer.ts` (NEU):
  - `reduceSetupState(state: GameSetupState, action: SetupAction): GameSetupState`
  - Initial nur `START_SETUP` als Setup-Action
- `game-state.ts`: `START_SETUP`-Delegation an `reduceSetupState()` für Setup-spezifische Actions
- Extraktion: `game-state.ts` von 299 Z auf ≤200 Z reduzieren

---

## 7. QUELLEN (G3a-spezifisch)

| Kategorie | Anzahl/Referenz | Genutzt von |
|-----------|:---:|---|
| Prebuilt-Roster | 6 (`data/prebuilt-armies/*.200pt.json`) | G3a-D, G3a-E |
| `profile-protection-cohesion-mapping.json` | 25 entries | G3a-D |
| `Table_Page_7.json` | 12 rows | G3a-D |
| `terrain-region-model.json` | 14 types, 5 regions | G3a-C (nur geometrische Referenz), G3b |
| `army-list-region-mapping.json` | 4 entries | G3c-A (nicht G3a) |
| `rng.ts` | `SeededRng`, `rollD6`, `nextRandom` | G3a-B |
| `standard-200.ts` | `BATTLEFIELD_WIDTH_UD`, `BATTLEFIELD_DEPTH_UD` | G3a-C |
| `troop-types.ts` | `CATEGORY_PROTECTION`, `CATEGORY_COHESION` | ⚠️ NICHT für G3a-D — ersetzt durch profil-spezifisches Mapping |
| `types.ts` | `UnitInstance`, `PrebuiltRoster`, etc. | Alle G3a-Subtasks |
| `game-state.ts` | `START_SETUP`, `CAPABILITY_MANIFEST` | G3a-E |
| `phase-setup.md` | §setup-sequence, §initiative-actions, §deployment-actions, §end-condition | G3a-A, G3a-C, G3a-E |
| `terrain-and-setup.md` | §sectors, §deployment-zone-standard | G3a-C |
| `command-and-cp.md` | §command-range-values | G3a-C |
| `standard-200.md` | §battlefield-dimensions | G3a-C |
| `hidden-info.md` | §core-private-data, §canonical-state-vs-player-view | G3a-A |
| Facts (setup/) | 23 Facts (F25, F48–F55, F110–F112, F126–F128, F135) | G3a-A, G3a-C |
| Facts (terrain-and-setup/) | F18, F63–F66, F129, F37 | G3a-C |
| AGENTS.md | Constraint 9 (RNG) | G3a-B |

---

## 8. FAZIT

**G3a ist daten-arm, typen-reich.** Nur G3a-D (Roster-Resolver) hat echte Daten-Abhängigkeiten (3 JSON-Dateien). G3a-A, G3a-B, G3a-C, G3a-E arbeiten primär mit Spezifikationen und bestehenden Code-Strukturen.

**Die drei kritischen Daten-Artefakte für G3a-D sind alle vorhanden und geeignet:**
1. ✅ `profile-protection-cohesion-mapping.json` — 25 Einträge, alle 11 Assyrian-`profileType`-Strings abgedeckt
2. ✅ `Table_Page_7.json` — 12 Base Sizes, Mapping zu `TroopCategory` muss intern im Resolver erfolgen
3. ✅ 6 `PrebuiltRoster` — alle mit identischem Schema, Assyrian-Referenz: 11 profileTypes, 27 UnitInstances

**Keine neuen Daten-Artefakte nötig für G3a.** Alle Daten existieren. Der Fokus liegt auf:
- Type-Definitionen (`GameSetupState` + Sub-Types) — G3a-A
- Engine-Infrastruktur (Dice-Wrapper) — G3a-B
- Konstanten-Definitionen (Sektoren, Zonen, Ranges) — G3a-C
- Daten-Transformation (Roster→UnitInstances) — G3a-D
- State-Initialisierung + Reducer-Extraktion — G3a-E

@source: `GATE_PLAN_G3a.md`; `SPEC_BRIEF_G3.md` §§G3a-A…G3a-E; `DATA_BRIEF_G3.md`; `profile-protection-cohesion-mapping.json`; `Table_Page_7.json`; `09-assyrian-empire-sargonid.200pt.json`; `src/domain/types.ts`; `src/engine/core/rng.ts`; `src/constants/standard-200.ts`; `src/state/game-state.ts`
