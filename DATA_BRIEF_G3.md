# DATA_BRIEF_G3 — SETUP (Initiative → Dismounting)

@gate: G3
@version: 1
@generated: 2026-08-05

> Pipeline-Schritt [0.5] – DATA DISCOVERY
> @worker-pro: Jede Behauptung mit @source. Existenz ≠ Eignung.
> Prüfauftrag: Roster→UnitInstance-Resolver, Protection/Cohesion-Lookup, Setup-State-Modell,
> Hidden-Info-Architektur, Daten-Gaps für Initiative, Terrain, Deployment, Dismounting.

---

## 1. WAS G3 BRAUCHT (GAME_VISION.md)

### §2 — Setup-Sequenz (Schritte 2–9)
@source: `GAME_VISION.md` §2

| Schritt | Anforderung | Priorität |
|---------|------------|:---:|
| 2. Initiative | Beide Spieler würfeln 1D6, Initiative-Wert addiert Differenz (max +4). Gewinner wählt Attacker/Defender + Region. | 🔴 |
| 3. Region | Attacker wählt Region → bestimmt Compulsory Terrain + verfügbare optionale Gelaendestücke. | 🔴 |
| 4. Terrain | 2–4 optionale Stücke pro Spieler. Defender platziert Compulsory, dann River/Coastal (4+), dann Village (4+), dann abwechselnd, Road zuletzt, Adjustments. | 🔴 |
| 5. Camps | Defender zuerst, dann Attacker. Camp an eigener Table-Edge oder neben River/Coastal. Fortified Camp überall in Deployment-Zone. | 🔴 |
| 6. Battle Plans | PRIVAT. Jeder Spieler legt fest: Corps left/centre/right, Flank March, Ambush-Komposition. | 🔴 |
| 7. Ambush Markers | PRIVAT. Max 2 (3 mit Strategist). In legalem Terrain, max 5 UD (7 UD Light Troops). | 🔴 |
| 8. Deployment | Abwechselnd corps-weise (Defender zuerst). Light troops ≤ 7 UD, andere ≤ 5 UD, nicht-Light ≥ 4 UD von Flanken. | 🔴 |
| 9. Dismounting | Defender zuerst, dann Attacker. Irreversibel. | 🔴 |

### §4 — SETUP-Screen (was der Spieler sieht)
@source: `GAME_VISION.md` §4

| Anzeige-Element | Datenquelle |
|----------------|-------------|
| Spielfeld (Canvas, 30×20 UD, Grid) | Battlefield-Type (existiert ✅) |
| Schritt 5: Initiative-Wurf-Ergebnis (Werte, Differenz, Gewinner) | Engine-Resolver (noch nicht existent ❌) |
| Schritt 6: Gewinner wählt Attacker ODER Defender | State-Machine (noch nicht existent ❌) |
| Schritt 7: Region wählen (Attacker) | Army-List-Katalog `region` (existiert ✅) |
| Schritt 8: Terrain auswählen | Region→Terrain-Verfügbarkeit (spec-nur, kein strukturiertes Datenmodell 🟡) |
| Schritt 9–13: Terrain platzieren | Terrain-State (noch nicht existent ❌) |
| Schritt 14: Camps platzieren | Camp-Type aus Roster (existiert ✅) |
| Schritt 15–17: Battle Plans, Ambush, Flank March | Private-State (noch nicht existent ❌) |
| Schritt 18: Einheiten deployen | UnitInstances aus Roster-Resolver (noch nicht existent ❌) |
| Schritt 19: Dismounting | Dismounting-Facts (existieren ✅), Dismounting-Engine (noch nicht ❌) |
| Schritt 20: "Start Battle" | State-Transition nach Battle (noch nicht existent ❌) |

---

## 2. DATEN-INVENTAR & EIGNUNG

### 2.1 Prebuilt-Roster (6 valide + 1 INVALID) — PRIMÄRDATEN für G3
@source: `data/prebuilt-armies/*.200pt.json`

| # | Datei | rosterId | Armee | Einheiten | Corps | Status |
|:--:|-------|----------|-------|:---:|:---:|:---:|
| 1 | `09-assyrian-empire-sargonid.200pt.json` | `roster.09-assyrian-empire-sargonid.200` | Assyrian Empire (745–609 BC) | 27 | 3 | ✅ |
| 2 | `17-ancient-bedouin.200pt.json` | `roster.17-ancient-bedouin.200` | Ancient Bedouin (3000–300 BC) | 31 | 3 | ✅ |
| 3 | `32-phoenicians-of-cyprus-early.200pt.json` | Phoenicians Early | Phoenicians of Cyprus (Early) | TBD | 3 | ✅ |
| 4 | `32-phoenicians-of-cyprus-middle.200pt.json` | Phoenicians Middle | Phoenicians of Cyprus (Middle) | TBD | 3 | ✅ |
| 5 | `32-phoenicians-of-cyprus-late.200pt.json` | Phoenicians Late | Phoenicians of Cyprus (Late) | TBD | 3 | ✅ |
| 6 | `34-indus-valley.200pt.json` | `roster.34-indus-valley.200` | Indus Valley (2700–1500 BC) | TBD | 3 | ✅ |
| — | `32-phoenicians-of-cyprus.200pt.INVALID.json` | — | (absichtlich invalides Test-Fixture) | — | — | ❌ INVALID |

**Eignung für G3 Setup: ✅ VOLL GEEIGNET als Roster-Quelle.**
- Jeder Roster hat `corps[].units[]` mit `profileType`, `category`, `quality`, `count` — alle für Roster→UnitInstance-Resolver benötigten Felder.
- `commandValue`, `region`, `camp.type` direkt für Initiative/Region/Camp-Platzierung nutzbar.
- Commander-Qualitäten (`ordinary`/`competent`/`brilliant`) im Roster für Initiative-Berechnung.
- Scouting-Bonus muss aus der Einheiten-Komposition berechnet werden (LH/LI zählen).

**Was der Roster NICHT liefert (muss aus Regel-Tabellen kommen):**
@source: `DATA_BRIEF_G2.md` §7.2 (Feldabdeckung G3)

| Setup-Bedarf | Im Roster? | Quelle |
|-------------|:---:|--------|
| Base-Größe (widthUd, depthUd) | ❌ | `Table_Page_7.json` (pro Kategorie) |
| Protection (0–3) | ❌ | `Table_Page_22.json` (pro Subtyp) |
| Cohesion (1–4, max) | ❌ | `Table_Page_22.json` (pro Subtyp) |
| Pose (xUd, yUd, facing) | ❌ | Spieler platziert in Deployment |
| Unit-ID | ❌ | Resolver generiert |
| Dismounting-Optionen | ❌ | `facts/dismounting/` (13 Facts) |
| Initiative-Wert (berechnet) | ❌ | Engine: Commander-Values + Scouting |
| Region→Terrain-Verfügbarkeit | ❌ | `terrain-and-setup.md` §terrain-selection |

### 2.2 Regel-Tabellen — PROTECTION + COHESION + BASE
@source: `data/tables/`

| Tabelle | Inhalt | G3-Nutzen | G3-Eignung |
|---------|--------|:---:|:---:|
| `Table_Page_7.json` | Base Sizes (12 Kategorien) → widthUd/depthUd | 🔴 BaseProfile pro UnitInstance | ✅ Direkt nutzbar. Kategorie→Basisgröße 1:1. |
| `Table_Page_22.json` | Protection + Cohesion + Combat Factors (27 Subtypen) | 🔴 Protection/Cohesion pro UnitInstance | 🟡 Mapping nötig: `profileType`-String → Table_Page_22-Zeile. Kein 1:1-Mapping vorhanden. |
| `Table_Page_81_Top.json` | Commander + Camp Kosten | 🟡 Budget-Validierung (weniger kritisch in G3) | ✅ |
| `Table_Page_81_Middle.json` | Foot Unit Kosten | 🟡 Punkte-Verifikation | ✅ |
| `Table_Page_81_Bottom.json` | Mounted Unit Kosten | 🟡 Punkte-Verifikation | ✅ |

**Kritisches Gap: Table_Page_22 Subtyp-Mapping.**
@source: `data/tables/Table_Page_22.json`

Die Tabelle hat 27 Zeilen (14 Foot + 13 Mounted) mit Subtyp-Strings wie:
- `"HI (Heavy Swordsmen)²"` → protection: 1, cohesion: 4
- `"LMI (Bowmen)"` → protection: 0, cohesion: 3
- `"LH (Light Cavalry)"` → protection: 1, cohesion: 2

Der Roster hat `profileType`-Strings wie `"Heavy swordsmen"`, `"Bowmen"`, `"Light cavalry bow"`.
Ein **deterministisches Mapping** von `profileType` → Table_Page_22-Subtyp-Zeile existiert **NICHT** als separates Daten-Artefakt. Dieses Mapping MUSS in G3 gebaut werden (analog zum `troop-type-category-mapping.json` in G1).

**Entscheidungs-Spielraum:**
- `"Heavy swordsmen"` → `"HI (Heavy Swordsmen)²"` (protection: 1, cohesion: 4) — eindeutig
- `"Bowmen"` → `"LMI (Bowmen)"` (protection: 0, cohesion: 3) — eindeutig
- `"Light cavalry bow"` → `"LH (Light Cavalry)"` (protection: 1, cohesion: 2) — der "bow"-Suffix ändert LH-Werte nicht (LH hat feste Protection/Cohesion unabhängig von Bewaffnung)
- `"Medium cavalry bow"` → `"Cv (Medium Cavalry)"` (protection: 0, cohesion: 3) — bow ist priced option, ändert nicht Protection/Cohesion
- `"Heavy chariot impact"` → `"HCh (Heavy Chariot)"` (protection: [1], cohesion: 3) — Impact ist Fähigkeit, nicht Basiswerte

**WICHTIG:** Table_Page_22 enthält Protection-Werte mit Fußnoten-Markern (z.B. `"[1]⁶"` = Armour/Heavy Armour bereits eingerechnet). Diese müssen als reine Zahlen (0/1/2/3) ohne Fußnoten geparsed werden. Der `Protection`-Type in `types.ts` ist `0 | 1 | 2 | 3`.

### 2.3 Terrain-Daten — SPEZIFIKATIONEN + FACTS
@source: `specs/01-regelwerk/terrain-and-setup.md`, `facts/terrain-and-setup/` (67 Facts)

| Daten-Ebene | Quelle | Format | Eignung |
|------------|--------|--------|:---:|
| Terrain-Kategorien (Open/Rough/Difficult/Impassable) | Spec §terrain-categories | Prosa + Tabelle | 🟡 Braucht Enum |
| Terrain-Typen (River, Hill, Brush, Field, Plantation, Wood, Marsh, Gully, Sand Dune, Road, Village) | Spec §§ | Prosa | 🟡 Braucht Typ-Definition |
| Terrain-Größen-Constraints (6 UD circle, 2×3 UD rectangle) | Spec §terrain-size-and-shape | Prosa | 🟡 Engine-Logik |
| Sektoren-System (6 Sektoren à 10×10 UD) | Spec §sectors | Prosa | 🟡 Engine-Logik |
| Platzierungs-Würfe (2D6: Sektor + Position) | Spec §placement-dice | Prosa | 🟡 Engine-Logik |
| Region→Compulsory-Terrain-Tabelle (5 Regionen) | Spec §terrain-selection | Tabelle | 🟡 Braucht strukturierte Daten |
| Region→Terrain-Verfügbarkeit (5×12 Matrix) | Spec §region-terrain-availability | Tabelle | 🟡 Braucht strukturierte Daten |
| Adjustment-Tabelle | Spec §terrain-adjustment | Tabelle | 🟡 Engine-Logik |
| 67 Facts | `facts/terrain-and-setup/` | JSON | ✅ Autoritative Regel-Auszüge |

**Gap: Kein strukturiertes Terrain-Datenmodell.** 
Es gibt KEIN JSON/Schema für:
- Terrain-Typen mit ihren Eigenschaften (Kategorie, Cover, Ambush-Erlaubnis, Shooting-Penalty)
- Regionen mit Compulsory-Terrain und Verfügbarkeits-Matrix
- Sektor-Definitionen für Platzierung

Diese Daten existieren NUR in Spec-Prosa und Facts. G3 MUSS sie entweder als Konstanten in `src/constants/` definieren ODER als neue Daten-Dateien in `data/` anlegen (mit Schema + Facts).

### 2.4 Initiative-Daten
@source: `facts/terrain-and-setup/operational.terrain-and-setup.initiative-calculation.json`, `initiative-roll.json`, `scouting-bonus.json`

| Daten-Element | Quelle | Status |
|--------------|--------|:---:|
| Commander-Values (Ordinary=0, Competent=+1, Brilliant=+2) | `command-and-cp.md` §command-value, `facts/` | ✅ Aus Roster ableitbar |
| Strategist-Bonus (+1) | `command-and-cp.md` §strategists | ✅ Aus Roster: CiC-Qualität |
| Scouting-Bonus (2 LH=+1, 6 LH=+2, 3 LI=1 LH) | `scouting-bonus.json` | ✅ Engine-Berechnung aus Roster-Einheiten |
| Initiative-Formel: `floor(sum/2) + Strategist + Scouting` | `initiative-calculation.json` | ✅ |
| Differenz-Limit: max +4 | `initiative-calculation.json` | ✅ |
| Gewinner-Wahl: Attacker ODER Defender + Region | `initiative-roll.json` | ✅ |

**Eignung: ✅ VOLLSTÄNDIG.** Alle Initiative-Regeln sind in Facts dokumentiert und aus Roster-Daten berechenbar. Kein zusätzliches Daten-Artefakt nötig.

### 2.5 Dismounting-Daten
@source: `facts/dismounting/` (13 Facts), `specs/01-regelwerk/dismounting.md`

| Daten-Element | Quelle | Status |
|--------------|--------|:---:|
| 13 Mounted→Foot Abbildungen | 13 Facts | ✅ Vollständig |
| Timing (Defender zuerst, nach Deployment) | `timing.json` | ✅ |
| Qualität bleibt erhalten (außer Kamel-Bogen) | `general-rules.json` | ✅ |
| Army-List-Override möglich | `general-rules.json` | ✅ |

**Eignung: ✅ VOLLSTÄNDIG.** Alle Dismounting-Regeln sind in Facts und Spec dokumentiert. Die Abbildung ist deterministisch (Kategorie + Ausrüstung → Ziel-Kategorie + Typ).

**ABER:** G3-MVP sollte Dismounting auf "keine Einheit dismountet" beschränken (da die prebuilt-armies keine Mounted→Foot-Option in den Roster-Daten vorsehen). Dismounting ist eine Spieler-Entscheidung, aber die Engine-Logik muss existieren.

### 2.6 Army-List-Kataloge (4) — SEKUNDÄRDATEN für Region
@source: `data/army-lists/*.json`

| # | Datei | region | commandValue | G3-Nutzen |
|:--:|-------|--------|:---:|------|
| 1 | `09-assyrian-empire-sargonid.json` | "Ancient Period" | 6 | Region-String für Initiative-Gewinner-Auswahl |
| 2 | `17-ancient-bedouin.json` | "Ancient Period" | 4 | dito |
| 3 | `32-phoenicians-of-cyprus.json` | "Ancient Period" | 4 | dito |
| 4 | `34-indus-valley.json` | "Ancient Period" | 3 | dito |

**Eignung: 🟡 REGION-METADATEN.** Alle 4 Kataloge haben `region: "Ancient Period"`. 
**Gap:** Die Regionen in `terrain-and-setup.md` §region-compulsory (Plain, Forest, Mountain, Desert, Steppes) korrespondieren NICHT 1:1 mit den Katalog-Region-Strings. Ein Mapping "Katalog-Region → Spiel-Region" fehlt. Für MVP: "Ancient Period" → Plain (häufigster Default).

### 2.7 Bestehende Code-Basis (G0–G2)
@source: `src/domain/types.ts`, `src/state/game-state.ts`, `src/engine/`

| Artefakt | Ist-Zustand | G3-Bedarf | Gap |
|----------|------------|-----------|:---:|
| `UnitInstance` | `id, category, type, quality, protection, cohesion, maxCohesion, pose, baseProfile, corpsId` | Genau diese Felder ✅ | Kein Gap — Type passt perfekt für post-Resolver-Instanzen |
| `Commander` | `id, quality, commandValue` | Zusätzlich für Setup: `isCic`, `isAllied`, `isUnreliable`, `isStrategist` | 🟡 Erweiterung nötig |
| `Corps` | `id, name, commander, units: UnitInstance[]` | `units: UnitInstance[]` passt ✅. Name sollte `'left'`/`'centre'`/`'right'` aus Battle Plan widerspiegeln. | 🟡 `name` vs `corpsId` Klärung |
| `Camp` | `id, type, position: Position` | Position muss in G3 gesetzt werden (Spieler platziert) | 🟡 `position` wird in G3 erstmals relevant |
| `Battlefield` | `widthUd: 30, depthUd: 20` | ✅ | Passt |
| `AppState.game` | `null` (seit G0) | MUSS in G3 mit `GameSetupState` befüllt werden | 🔴 G3 MUSS `game` initialisieren |
| `AppState.ui.currentScreen` | `'setup'` erreichbar via `START_SETUP` | ✅ | Navigation existiert |
| `AppState.players[].armyId` | rosterId-String | ✅ | Wird für Roster-Lookup in Setup genutzt |
| `AppState.availableRosters` | `PrebuiltRoster[]` | ✅ | Roster-Daten im State verfügbar |
| Reducer `START_SETUP` | Transition zu `currentScreen: 'setup'` | ✅ | Funktioniert |
| Capabilities | `setup.initiative`, `setup.terrain`, `setup.deployment`, `setup.privacy` alle `'placeholder'` | Müssen auf `'playable'` im Laufe von G3 | 🟡 Capability-Manifest-Update |

### 2.8 Domain-Types: Ist vs. Soll (G3)
@source: `src/domain/types.ts` (Stand G2)

| Typ | Ist-Zustand | G3-Bedarf | Gap |
|-----|------------|-----------|:---:|
| **NEU: `GameSetupState`** | Existiert nicht | Top-Level Setup-State: Initiative-Ergebnis, Attacker/Defender, Region, Terrain-Liste, Camp-Positionen, Battle-Plans (privat), Ambush-Markers (privat), Deployment-Fortschritt, Dismounting-Status | 🔴 NEU |
| **NEU: `TerrainPiece`** | Existiert nicht | Typ (Enum), Position (xUd, yUd), Dimensionen (widthUd, depthUd), Rotation, platzierender Spieler, Kategorie | 🔴 NEU |
| **NEU: `DeploymentState`** | Existiert nicht | Welche Corps bereits deployt, Deployment-Zonen pro Corps, Unit-Positionen | 🔴 NEU |
| **NEU: `BattlePlan`** | Existiert nicht | PRIVAT: Corps→Position (left/centre/right/flank-march), Flank-March-Edge, Ambush-Zuordnungen | 🔴 NEU |
| **NEU: `AmbushMarker`** | Existiert nicht | PRIVAT: Position, enthaltende Einheiten, Fake/Real, Reveal-Status | 🔴 NEU |
| **NEU: `SetupPhase`** | Existiert nicht | Enum: initiative, region, terrain-selection, terrain-placement, camps, battle-plans, ambush, deployment, dismounting, complete | 🔴 NEU |
| `PrebuiltRoster` | Vollständig (G2) | Unverändert ✅ | Kein Gap |
| `UnitInstance` | Vollständig (G0) | Wird durch Roster→UnitInstance-Resolver befüllt ✅ | Kein Gap — Type definiert, Resolver fehlt |
| `Camp` | `id, type, position` | Position wird in G3 gesetzt | Type passt ✅ |

---

## 3. KANONISCHE MODELLGRENZE: ROSTER → UNIT-INSTANCES

@source: `DATA_BRIEF_G2.md` §3 (Canonical Roster Model Boundary); `units-and-bases.md` §core-separation

```
┌─────────────────────────────────────────────────────────────────┐
│ PREBUILT-ROSTER (data/prebuilt-armies/*.200pt.json)             │
│ Fixe counts, profileType, category, quality.                    │
│ ⬅ G2 ARMY SELECTION hat Roster GELADEN.                         │
├─────────────────────────────────────────────────────────────────┤
│                     ↓ ROSTER→UNIT-INSTANCE-RESOLVER (G3)        │
│                                                                  │
│  1. Expand: count→N UnitInstances (id = corpsId-entryName-n)    │
│  2. BaseProfile: category → Table_Page_7 (widthUd, depthUd)     │
│  3. Protection: profileType → Table_Page_22-Mapping             │
│  4. Cohesion: profileType → Table_Page_22-Mapping               │
│  5. Pose: (0, 0, 0) als Default; Spieler setzt in Deployment   │
│  6. corpsId: vom Eltern-Corps                                   │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│                     ↓                                            │
├─────────────────────────────────────────────────────────────────┤
│ UNIT-INSTANCES (Battle-State, G3 Setup)                          │
│ id, category, type, quality, protection, cohesion,              │
│ maxCohesion, pose, baseProfile, corpsId.                        │
│ Spieler platziert Pose in Deployment-Phase.                     │
└─────────────────────────────────────────────────────────────────┘
```

**Modellgrenze (nicht überschreiten):**
- Der Resolver expandiert `count` → N UnitInstances. Er SETZT KEINE Positionen — die setzt der Spieler.
- Der Resolver ist eine PURE FUNCTION: `(PrebuiltRoster, Table_Page_7, ProtectionCohesionMapping) → UnitInstance[]`.
- `maxCohesion === cohesion` bei frischen Einheiten (noch kein Schaden).
- `type` wird aus `profileType` gesetzt (Anzeige-String).
- Unit-IDs MÜSSEN stabil und eindeutig sein: Schema `{corpsId}-{entryName}-{n}` mit n=1..count.

---

## 4. SCHEMA-EIGNUNG

### 4.1 Für Roster→UnitInstance-Resolver: 🟡 TEILWEISE

| Daten | Quelle | Eignung |
|-------|--------|:---:|
| category → BaseProfile | `Table_Page_7.json` | ✅ 1:1 Mapping (12 Zeilen) |
| profileType → Protection/Cohesion | `Table_Page_22.json` | 🟡 Mapping muss konstruiert werden |
| Commander-Qualität → commandValue | `command-and-cp.md` §command-value | ✅ Im Roster via `isCic`, `quality` |

### 4.2 Für Terrain-Daten: ❌ KEIN SCHEMA

Es gibt kein JSON-Schema für Terrain-Typen, Region→Terrain-Verfügbarkeit oder Sektoren. Diese müssen in G3 als Konstanten oder Daten-Dateien angelegt werden.

### 4.3 Für Setup-State: ❌ KEIN SCHEMA

`GameSetupState` und seine Sub-Types (TerrainPiece, DeploymentState, BattlePlan, AmbushMarker) existieren nicht. G3 muss diese Types definieren.

---

## 5. FELDABDECKUNG

### 5.1 Welche Felder der Roster→UnitInstance-Resolver BRAUCHT

| Output-Feld | Input-Quelle | Mapping | Existiert? |
|------------|-------------|---------|:---:|
| `id` | `corpsId + entryName + n` | Generator | ✅ Regel definiert |
| `category` | `corps[].units[].category` | 1:1 aus Roster | ✅ |
| `type` | `corps[].units[].profileType` | 1:1 aus Roster | ✅ |
| `quality` | `corps[].units[].quality` | 1:1 aus Roster | ✅ |
| `protection` | `profileType → Table_Page_22` | Mapping nötig | 🟡 |
| `cohesion` | `profileType → Table_Page_22` | Mapping nötig | 🟡 |
| `maxCohesion` | = `cohesion` | Identisch bei frischer Einheit | ✅ |
| `pose` | Spieler setzt in Deployment | Default: (0, 0, 0) | ✅ |
| `baseProfile.widthUd` | `category → Table_Page_7` | 1:1 (immer 1.0 UD) | ✅ |
| `baseProfile.depthUd` | `category → Table_Page_7` | 1:1 (0.5/0.75/1.0/2.0) | ✅ |
| `corpsId` | `corps[].corpsId` | 1:1 aus Roster | ✅ |

### 5.2 Was das Setup-State-Modell ABDECKEN muss

| Setup-Phase | State-Daten | Quelle |
|------------|------------|--------|
| Initiative | `initiativeP1: number`, `initiativeP2: number`, `winner: PlayerId`, `roleChoice: 'attacker' | 'defender'` | Engine-Berechnung |
| Region | `selectedRegion: string` | Spieler-Wahl aus Katalog-Regionen |
| Terrain | `terrainPieces: TerrainPiece[]`, `placementQueue`, `adjustmentAttempts` | Engine + Spieler-Wahl |
| Camps | `campPosition: {P1: Position, P2: Position}` | Spieler-Platzierung |
| Battle Plans | `battlePlan: {P1: BattlePlan, P2: BattlePlan}` **PRIVAT** | Spieler-Deklaration |
| Ambush | `ambushMarkers: AmbushMarker[]` **PRIVAT** | Spieler-Platzierung |
| Deployment | `deployedCorps: {P1: CorpsId[], P2: CorpsId[]}`, UnitInstances mit gesetzten Posen | Spieler-Platzierung |
| Dismounting | `dismountedUnits: {unitId: DismountTarget}[]` | Spieler-Entscheidung |

---

## 6. GAPS (gegen GAME_VISION.md §2–4)

@source: `GAME_VISION.md` §2, §4; `src/domain/types.ts`; `data/tables/`

| # | Gap | Schwere | Blockiert G3? | Mögliche MVP-Lösung |
|:--:|------|:-------:|:---:|------|
| 🔴1 | **Kein Roster→UnitInstance-Resolver.** Keine Engine-Funktion, die PrebuiltRoster in UnitInstance[] expandiert. Ohne diesen Resolver existieren KEINE deploybaren Einheiten. | HOCH | ✅ | `resolveRosterToUnits(roster, baseTable, protCohTable) → UnitInstance[]` |
| 🔴2 | **Kein Protection/Cohesion-Mapping.** `profileType`-Strings sind nicht auf Table_Page_22-Zeilen abbildbar. `UnitInstance.protection` und `.cohesion` können nicht befüllt werden. | HOCH | ✅ | `profileTypeToProtectionCohesion` als Konstanten-Mapping (analog `troop-type-category-mapping.json`) |
| 🔴3 | **Kein `GameSetupState`-Type.** `AppState.game` ist `null`. Der gesamte Setup-Flow hat keinen State. | HOCH | ✅ | `GameSetupState` in `types.ts` definieren, `game` initialisieren |
| 🔴4 | **`AppState.game: null`.** Kein Setup-Datenmodell im State. | HOCH | ✅ | Reducer erweitern für Setup-Actions |
| 🔴5 | **Keine Setup-Actions.** Reducer hat keine Actions für Initiative, Region, Terrain, Camp, Battle-Plan, Ambush, Deployment, Dismounting. | HOCH | ✅ | Setup-Action-Types definieren |
| 🔴6 | **Kein Terrain-Datenmodell.** Terrain-Typen existieren nur als Spec-Prosa. Weder Enum noch Constants-Datei. | MITTEL | ✅ | Terrain-Types + Constants definieren |
| 🔴7 | **Kein Setup-SCREEN (UI).** G2 endet mit Transition zu `'setup'` Screen, aber es gibt KEINEN Setup-UI-Code. Canvas für Spielfeld (30×20 UD) fehlt. | HOCH | ✅ | `src/ui/setup-screen.ts` (NEU) |
| 🟡8 | **`Commander`-Type zu schmal.** Hat `id, quality, commandValue` aber nicht `isCic`, `isStrategist`, `isAllied`, `isUnreliable` — alle für Initiative/Hesitant-Corps relevant. | MITTEL | 🟡 | Erweiterung um boolsche Flags; oder separate Felder im Setup-State |
| 🟡9 | **Region ← Spiel-Region-Mapping fehlt.** Katalog-Region "Ancient Period" korrespondiert mit keiner Spiel-Region (Plain/Forest/Mountain/Desert/Steppes). | MITTEL | 🟡 | MVP: "Ancient Period" → Plain; spätere Gates: korrektes Mapping |
| 🟡10 | **Architektur für Hidden Info.** `hidden-info.md` definiert canonical-vs-player-views, Privacy-Screens, Reveal-Events — aber nichts davon ist implementiert. G3 braucht zumindest das STATE-MODELL für private Daten. | MITTEL | 🟡 | BattlePlan + AmbushMarker als Teil von `GameSetupState`; Privacy-Screens sind PASS_2 |
| 🟡11 | **Dismounting-Daten ohne Engine.** 13 Facts existieren, aber keine Resolver-Funktion `resolveDismount(unit, enemyRoster) → DismountTarget`. | MITTEL | 🟡 | MVP: Leeres Dismounting (keine Einheit dismountet). Engine-Logik als `dismountResolver()` trotzdem definieren. |
| 🟢12 | **6 Roster, aber nur 4 Kataloge.** Phoenicians hat 3 datierte Roster (early/middle/late). Indus Valley hat 1. Das ist ausreichend für G3-MVP. | NIEDRIG | ❌ | 6 Roster = mehr als die geforderten 2 |
| 🟢13 | **Camp-Position.** `Camp`-Type hat `position: Position` — wird in G3 erstmals relevant, da Spieler Camps platziert. Type passt bereits ✅. | NIEDRIG | ❌ | Camp-Type unverändert nutzbar |

---

## 7. IMPLIKATIONEN FÜR G3-SUBTASKS

@source: Gaps #1–#13; AGENTS.md I12, I13; `SPEC_INDEX.md` §G3

### CRITICAL PATH (muss zuerst):
1. **Protection/Cohesion-Mapping definieren** — `src/constants/protection-cohesion.ts` (NEU) — `profileType` → `{protection: Protection, cohesion: Cohesion}` — analog zu `troop-type-category-mapping.json`
2. **Roster→UnitInstance-Resolver** — `src/engine/setup/roster-resolver.ts` (NEU) — Pure Function `(PrebuiltRoster, BaseTable, ProtCohMapping) → UnitInstance[]`
3. **`GameSetupState` + Setup-Types definieren** — `src/domain/types.ts` (ÄNDERN) — SetupPhase, TerrainPiece, DeploymentState, BattlePlan, AmbushMarker, etc.

### STATE & ENGINE (nach Critical Path):
4. **Setup-State initialisieren** — `START_SETUP` Action erweitern: `game` von `null` auf initialen `GameSetupState` setzen
5. **Setup-Actions + Reducer** — Initiative, Region, Terrain, Camp, Battle-Plan, Ambush, Deployment, Dismounting — sequentiell
6. **Initiative-Resolver** — `src/engine/setup/initiative.ts` (NEU) — Berechnet Initiative-Werte, Scouting-Bonus, würfelt (seeded RNG)
7. **Terrain-Engine** — `src/engine/setup/terrain.ts` (NEU) — Region→Terrain-Verfügbarkeit, Platzierungs-Regeln, Adjustment-Logik
8. **Dismounting-Resolver** — `src/engine/setup/dismounting.ts` (NEU) — `resolveDismount(unit, enemyRoster) → DismountTarget | null`

### UI (nach State/Engine):
9. **Setup-Screen (Canvas)** — `src/ui/setup-screen.ts` (NEU) — Spielfeld 30×20 UD, Grid, Terrain-Rendering, Unit-Platzierung
10. **I12 Engine-UI-Verdrahtung** — Setup-State via Intent→Resolver→Reducer→State→UI
11. **Canvas Hit-Testing** — Einheiten anklickbar, Ghost-Vorschau beim Platzieren
12. **Playwright-Tests** (I10/I11): Setup-Flow, Initiative-Anzeige, Terrain-Platzierung, Deployment

### CONSTANTS (quer):
13. **Terrain-Constants** — `src/constants/terrain.ts` (NEU) — Terrain-Typen, Kategorien, Region→Compulsory, Region→Verfügbarkeit
14. **Setup-Constants** — `src/constants/setup.ts` (NEU) — Table-Dimensionen (30×20), Sektoren, Deployment-Zonen, Platzierungs-Distanzen
15. **Capability-Manifest-Update** — `setup.initiative`, `setup.terrain`, `setup.deployment`, `setup.privacy` → `'playable'`

---

## 8. FALLSTRICKE

@source: `data/tables/`, `src/domain/types.ts`, AGENTS.md Profil-Matrix; `FACT_MISMATCH_LOG.md`

1. **Roster-Unit ≠ UnitInstance.** Der Roster speichert `count` (Aggregat) und `profileType` (Katalog-String). Der Resolver expandiert count→N Instanzen mit generierten IDs. KEINE direkte 1:1-Behandlung von `PrebuiltUnit` als `UnitInstance`. @source: `DATA_BRIEF_G2.md` §3 (Modellgrenze).

2. **Table_Page_22 Fußnoten.** Protection-Werte wie `"[1]⁶"` oder `"[3]⁶"` müssen als reine Zahlen (1, 3) geparsed werden. Die Fußnoten-Marker (`⁶`, `²`, `¹³`) sind Regel-Verweise, keine numerischen Werte. @source: `data/tables/Table_Page_22.json`.

3. **Cohesion = maxCohesion.** Bei frisch deployten Einheiten ist `cohesion === maxCohesion`. Erst im Battle (Schaden) divergieren sie. Der Resolver setzt beide auf denselben Wert.

4. **Unit-ID-Stabilität.** IDs wie `"left-Heavy swordsmen-3"` müssen über den gesamten Spielverlauf stabil bleiben (für Replay, Save/Load, Multiplayer-Sync). Keine zufälligen UUIDs.

5. **Private State NICHT im normalen UI-State.** Battle Plans und Ambush-Inhalte sind PRIVAT. Sie dürfen NUR im canonical state existieren; das UI zeigt NUR den player-visible State (vgl. `hidden-info.md` §canonical-state-vs-player-view). Hotseat: Privacy-Screen zwischen Spieler-Wechsel.

6. **Dismounting-Irreversibilität.** Einmal dismounted = für das gesamte Spiel. Der State muss diese Entscheidung persistent speichern. Kein "Zurück"-Button.

7. **Terrain-Platzierung: "Roll 4+"-Mechaniken.** River/Coastal und Village erfordern einen 4+-Wurf VOR der Platzierung. Fehlschlag → alternatives Terrain wählen. Dies muss im State-Modell abgebildet sein (nicht nur die Engine-Logik).

8. **Sektor-System: 6 Zonen à 10×10 UD.** Die Tabelle ist 30×20 UD, geteilt in Left/Center/Right × Player-Hälfte. Terrain-Platzierungswürfe referenzieren diese Sektoren. Das Sektor-Modell muss als Konstante definiert sein, nicht ad-hoc berechnet.

9. **Balance-Regel bei Terrain.** Wenn eine Spielhälfte ≥3 mehr Terrain-Stücke hat, wird das nächste Stück in der ärmeren Hälfte platziert. Dies ist eine VALIDIERUNGSREGEL, die der Terrain-Engine bekannt sein muss.

10. **Historische Fact-Mismatches.** Keine G3-relevanten Mismatches in `FACT_MISMATCH_LOG.md`. Alle G0/G1/G2-Issues sind behoben oder non-blocking.

11. **I5 Canvas-Änderung.** G3 ist ein MAJOR-Gate (Canvas-basiert). Setup MUSS sichtbare Canvas-Änderungen zeigen: Spielfeld, Terrain, Einheiten-Platzierung.

12. **Commander-Qualität ≠ Initiative-Contribution.** `PrebuiltCommander.quality` hat die Werte `ordinary`/`competent`/`brilliant`. Die Initiative-Contribution ist: ordinary=0, competent=+1, brilliant=+2. Strategist ist KEIN Wert im Roster-Commander (CiC kann Brilliant+Strategist sein, aber der Roster speichert nur `quality: 'brilliant'`). Strategist-Erkennung muss über Armee-List-Daten oder separate Logik erfolgen. MVP: Strategist-Bonus weglassen (keine der Prebuilt-Armies hat einen Strategisten).

---

## 8a. [0.86]-SYNC — User-PASS-Entscheidung (2026-08-05)

> Verbindliche User-Entscheidungen aus Schritt [0.85]→[0.86], synchronisiert aus `GOLDEN_ACTIONS_G3.md §[0.86]-SYNC`.
> Auswirkung auf Daten-Eignung: **KEINE Datenänderung, KEINE neuen autoritativen Regelwerte** — nur MVP-Grenzen und UI-Umsetzung.

| # | User-Entscheidung | Auswirkung auf DATA_BRIEF-Aussagen |
|---|---|---|
| 1 | Jedes Dice-Roll = explizite Spieleraktion mit „Würfeln"-Button; gemeinsame Dice-Engine (Initiative, Terrain, Adjustments, CP, Shooting, Melee); 3D-Würfel = Pass 2/3 | §2.4: Initiative-Wurf via gemeinsamer Dice-Engine (seeded, AGENTS.md Constraint 9); §7 Subtask 6 `initiative.ts` + neue Engine-Komponente `dice-engine` (gemeinsam, Schnittstelle für G4+: CP/Shooting/Melee). 3D-Rendering = PASS_2 (G3-P2-07). |
| 2 | River, Road, Village, Coastal Zone = G3-PASS_2, aber vorbereitet | §2.3: `terrain-region-model.json` behält alle 14 Typen (inkl. River/Road/Village/Coastal = vorbereitet); die Platzierungs-Interaktion (4+-Würfe, Village-Defender, Road zuletzt, Sektor-Würfe) ist PASS_2 (G3-P2-06). §1 Zeile 4 und §8 Fallstricke 7–9: G3-Aktivität nur für Nicht-PASS_2-Typen. |
| 3 | Battle Plan privat: relative Corps-Positionen + Flank-March-Auswahl + Ambush-Plan; Ambush-Inhalt = Pass 2 | §5.2 `battlePlan`-Zeile: enthält relative Corps-Positionen, Flank-March (exklusiv) und Ambush-Plan (Marker→Corps); Unit-Zuweisung (`ambushContent`) = PASS_2. |
| 4 | Je Ambush-Marker eigene Corps-Auswahl; mehrere Marker dürfen dasselbe Corps; Flank-March-Corps nie Ambush; ganzes Nicht-Flank-Corps darf vollständig Ambush sein | §5.2 `ambushMarkers[]`: je Marker Corps-Feld (PRIVAT, canonical); F125 erlaubt ganzes Corps in Ambush. Keine neuen Datenwerte. |
| 5 | Flank-March-Corps verschwindet aus links/zentrum/rechts, nur unter Flank March geführt | §5.2 `battlePlan`: Feld-Zuordnung exklusiv (left/center/right XOR flank-march). |
| 6 | Ambush-Marker-Platzierung = Pass 1; vollständige Privacy-Overlay-Funktion = Pass 2 | §4/§2.7: Privacy-Screens bleiben PASS_2 (G3-P2-02); Marker-Shell-Daten Pass 1 (F151/F152). |
| 7 | Deployment: Corps-Auswahl-Popup → Preview-Panel + Canvas-Drag-and-Drop; Korrekturen bis Corps-Abschluss; Abschlussbutton deaktiviert bis vollständige Platzierung + Sicherheits-Popup | §5.2 Deployment: State unverändert (deployedCorps, Posen); UI-Ablauf gem. INTERACTION_BRIEF §DEPLOYMENT. |
| 8 | Snapping = permanente QoL, initial 0.1 UD (nicht-autoritativer Testwert), Shift umgehbar; prüft KEINE Gruppenlegalität; finale Engine-Validierung autoritativ | NEUER Designwert 0.1 UD = **User-Designentscheidung/Testkonstante, KEINE Regelquelle** — als src/constants-Designwert mit Doku (analog §8 Fallstrick-Konvention), NICHT als Datenwert. |
| 9 | Deployment-Bounding-Box nur aus platzierten Einheiten/öffentlichen Battlefield-Objekten; Flank March ohne Einfluss; spätere illegale Ambush-Platzierung nachträglich sanktionierbar | §5.2 Deployment: Bounding-Box-Berechnung aus platzierten Einheiten + öffentlichen Objekten; Sanktions-Regel F123 (nachträgliche Platzierung an langer Edge). |
| 10 | Terrain-Auswahl = Mengen-Tabelle mit +/-; 2–4 optionale + Defender-Compulsory; Auswahlreihenfolge frei, Platzierungsreihenfolge regelgebunden; Platzierungswurf via Dice-Button, danach freie legale Platzierung ohne Raster; initiale Rotation frei, Adjustment-Rotation regelgebunden | §2.3/§5.2 Terrain: Mengen-Zustand je Typ; Platzierungs-Wurf über dice-engine; freie legale Platzierung (Restriktionen F58/F68/F69 autoritativ); Rotation: initial frei / Adjustment regelgebunden (F71). |

@source: GOLDEN_ACTIONS_G3.md §[0.86]-SYNC; INTERACTION_BRIEF_G3.md (UI-Flows); AGENTS.md Constraint 9 (dice-engine); F71/F123/F125/F139/F150/F151/F152 (unverändert autoritative Facts).

---

## 9. QUELLEN

@source: `data/`, `specs/`, `facts/`, `schemas/`, `contracts/`, `src/`, `GENERATED_SPECS.md`

| Kategorie | Anzahl | Wichtigste G3-relevant |
|-----------|:-----:|------|
| Prebuilt-Roster | 6 (+1 INVALID) | Alle 6 validen Roster |
| Army-List-Kataloge | 4 | Region-Metadaten |
| Regel-Tabellen | 17 | Page 7 (Base Sizes), Page 22 (Protection/Cohesion), Page 81 (Commander/Camp) |
| Type→Category-Mapping | 1 | `data/troop-type-category-mapping.json` |
| Terrain-Facts | 67 | Alle in `facts/terrain-and-setup/` |
| Dismounting-Facts | 13 | Alle in `facts/dismounting/` |
| Schemas | 2 | `prebuilt-roster.schema.json` (primär) |
| Specs (01-regelwerk) | 7 | terrain-and-setup, phase-setup, dismounting, command-and-cp, hidden-info, troop-types, units-and-bases |
| Specs (04-product) | 6 | screen-flows, visual-direction, capability-states, board-interaction, terrain-visuals, unit-visuals |
| G2-Code | ~50 Dateien | types.ts, game-state.ts, roster-loader.ts, constants/ |
| GENERATED_SPECS | 1 | §Prebuilt-Roster, §TroopType→Category-Mapping |
| Contracts | 1 | `contract-roster.json` (Roster-Datenmodell-Referenz) |
| FACT_MISMATCH_LOG | 1 | Keine G3-relevanten Mismatches |

---

## 10. FAZIT

**G3 ist daten-intensiv aber spezifikations-gedeckt.** Die Regel-Logik (Initiative-Formel, Terrain-Platzierung, Deployment-Zonen, Dismounting) ist vollständig in Specs und Facts dokumentiert. Der kritische Pfad ist die **Daten-Integration**: Roster→UnitInstance, Protection/Cohesion-Mapping, und das Setup-State-Modell.

**Drei Artefakte MÜSSEN in G3 entstehen, die es noch nicht gibt:**
1. **Protection/Cohesion-Mapping** (Konstanten) — analog zu `troop-type-category-mapping.json` für Table_Page_22
2. **Roster→UnitInstance-Resolver** (Engine) — die zentrale Daten-Transformations-Funktion
3. **`GameSetupState` + Sub-Types** (Domain-Types) — das komplette Setup-Datenmodell

**Daten-Gaps, die G3 BLOCKIEREN (ohne sie geht nichts):**
- 🔴 Protection/Cohesion für `profileType`-Strings: Kein Mapping-Artefakt → `UnitInstance.protection`/`.cohesion` können nicht befüllt werden
- 🔴 `GameSetupState`: Existiert nicht → `AppState.game` bleibt `null` → Setup-Flow kann nicht starten

**Daten-Gaps, die G3-Features einschränken (MVP-kompatibel):**
- 🟡 Region→Spiel-Region-Mapping: "Ancient Period" → Plain als MVP-Default
- 🟡 Strategist-Erkennung: MVP ohne Strategist (keine Prebuilt-Armee hat einen)
- 🟡 Dismounting: MVP = keine Einheit dismountet (Engine-Stub trotzdem definieren)
- 🟡 Privacy-Screens: MVP = ohne (Daten trotzdem im canonical state, Hotseat-Manual-Handoff)
