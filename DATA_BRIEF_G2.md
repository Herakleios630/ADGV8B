# DATA_BRIEF_G2 — UI_PRODUCT: Army Selection

@gate: G2
@version: 1
@generated: 2026-08-03

> Pipeline-Schritt [0.5] – DATA DISCOVERY
> @worker-pro: Jede Behauptung mit @source. Existenz ≠ Eignung.
> Prüfauftrag: kanonische Roster-Modellgrenze, Schema-Eignung (Army Selection vs. Army Builder),
> stabile IDs/Versionen/Herkunft, Roster-gegen-Schema, Feldabdeckung, historische Fact-Mismatches.

---

## 1. WAS G2 BRAUCHT (GAME_VISION.md)

### §4 — ARMY-SELECTION
@source: `GAME_VISION.md` §4

| Anforderung | Priorität |
|------------|:---:|
| ARMY-SELECTION: Liste verfügbarer Armeen aus `data/` mit Name, Punkte (200), Einheiten-Übersicht | 🔴 |
| P1 wählt → P2 wählt → Button "Start Setup" aktiv wenn BEIDE gewählt | 🔴 |
| Skalierung: 40+ Armeen nutzbar (Cards/Dropdown/Suche/Filter) | 🟡 |

### §3 — Daten-Reife
@source: `GAME_VISION.md` §3

```
✅ 2 FERTIGE Armeen (200 Pkt, 3 Corps, konkrete Einheiten)
   NICHT: Armee-Kataloge mit "wählbar 8-32 Javelinmen ODER Swordsmen"
   SONDERN: 12 Heavy Swordsmen, 4 Chariots, 6 Bowmen — FEST.
```

---

## 2. DATEN-INVENTAR & EIGNUNG

### 2.1 Prebuilt-Roster (2) — PRIMÄRDATEN für G2
@source: `data/prebuilt-armies/*.200pt.json`

| # | Datei | rosterId | Armee | Einheiten | Pkte |
|:--:|-------|----------|-------|:---:|:---:|
| 1 | `09-assyrian-empire-sargonid.200pt.json` | `roster.09-assyrian-empire-sargonid.200` | Assyrian Empire and Sargonid (745–609 BC) | 27 | 200 |
| 2 | `17-ancient-bedouin.200pt.json` | `roster.17-ancient-bedouin.200` | Ancient Bedouin (3000–300 BC) | 31 | 200 |

**Eignung für G2 Army-Selection: ✅ VOLL GEEIGNET.**
- Jedes Roster ist eine FESTE Einheiten-Auflösung (GAME_VISION §3 erfüllt).
- Metadaten (armyName, points, dateRange, region, commandValue) direkt anzeigbar.
- Einheiten-Übersicht: Summe pro category, count total, Corps-Struktur.
- Keine sharedPool-Bandbreiten — der Spieler sieht, was er bekommt.

**Eignung für Army Builder (späteres Gate): ❌ NICHT GEEIGNET.**
- Der Army Builder benötigt Roh-Kataloge mit sharedPool{min,max}, Profilen, Abilities.
- Prebuilt-Roster sind ENDPRODUKTE, keine Builder-Vorlagen.
- Builder-Datenquelle: `data/army-lists/*.json` (Kataloge) + `data/troop-type-category-mapping.json`.

### 2.2 Army-List-Kataloge (4) — SEKUNDÄRDATEN für G2
@source: `data/army-lists/*.json`

| # | Datei | listNumber | Armee | Command | Troops-Einträge |
|:--:|-------|:---:|-------|:---:|:---:|
| 1 | `09-assyrian-empire-sargonid.json` | 9 | Assyrian Empire (745–609 BC) | 6 | 13 |
| 2 | `17-ancient-bedouin.json` | 17 | Ancient Bedouin (3000–300 BC) | 2 | 8 |
| 3 | `32-phoenicians-of-cyprus.json` | 32 | Phoenicians of Cyprus (1000–330 BC) | 3 | 12 |
| 4 | `34-indus-valley.json` | 34 | Indus Valley (2700–1500 BC) | 3 | 6 |

**Eignung für G2: 🟡 METADATEN-QUELLE (NICHT direkt anzeigbar).**
- Kataloge enthalten sharedPool-Bandbreiten, keine feste Einheitenzahl.
- Für G2-Army-Selection reichen sie NICHT als Primärquelle — der Spieler muss FESTE Armeen sehen.
- ABER: Kataloge sind die autoritative Quelle (Stufe 2) für profilTypes, points, sharedPool-Validierung.
- G2 könnte Katalog-Metadaten (listName, dateRange, region, commandValue) für eine "Armee-Info"-Ansicht nutzen.
- Langfristig (40+ Armeen): Prebuilt-Roster werden für JEDE Army-List erstellt werden müssen.

### 2.3 Type→Category-Mapping
@source: `data/troop-type-category-mapping.json`

27 Katalog-Type-Strings → 13 TroopCategory-Enum-Werte + 2 excludiert (Fortifications, Fortified camp).
**Eignung: ✅ DIREKT NUTZBAR.** Mapping ist deterministisch, source-locked, in `GENERATED_SPECS.md` dokumentiert.

### 2.4 Regel-Tabellen
@source: `data/tables/`

| Tabelle | Inhalt | G2-Nutzen |
|---------|--------|:---:|
| `Table_Page_7.json` | Base Sizes (12 Kategorien) | 🟡 Preview (Base-Infos) |
| `Table_Page_81_Top.json` | Commander + Camp Kosten | 🟡 Budget-Validierung |
| `Table_Page_81_Middle.json` | Foot Unit Kosten (14×3) | 🟡 Punkte-Verifikation |
| `Table_Page_81_Bottom.json` | Mounted Unit Kosten (9×2-3) | 🟡 Punkte-Verifikation |

### 2.5 Schemas

| Schema | Pfad | Zweck | G2-Eignung |
|--------|------|-------|:---:|
| `prebuilt-roster.schema.json` | `schemas/prebuilt-roster.schema.json` | Validiert Prebuilt-Roster (FESTE Einheiten, 3 Corps, 200 Pkt) | ✅ Army-Selection-Ladeprüfung |
| `army-validation-fixture.schema.json` | `schemas/army-validation-fixture.schema.json` | Validiert Builder-artige Test-Fixtures (selections, sharedPools, valid boolean) | 🟡 Referenz für Builder-Datenmodell; NICHT für G2-Army-Selection |

### 2.6 Contracts
@source: `contracts/contract-army-lists.json`

Definiert 13 scenarioFamilies für Army-List-Validierung (POINT_LIMIT_EXCEEDED, CORPS_COUNT_BELOW_MINIMUM, SHARED_POOL_EXCEEDED, etc.).
**Eignung: 🟡 DIAGNOSTICS-REFERENZ.** Die Diagnostic-Codes werden im Army Builder benötigt, nicht in G2 (G2 zeigt FERTIGE, validierte Roster).

### 2.7 G1-Code-Basis
@source: `src/domain/types.ts`, `src/state/game-state.ts`, `src/main.ts`

- `ScreenId` enthält `'army-selection'` ✅
- `AppState.players[].armyId` ist `string | null` ✅ — kann rosterId speichern
- `Player.id`, `Player.name` existieren ✅
- Reducer erlaubt `NAVIGATE_TO` zu `'army-selection'` (nach G1-A) ✅
- **KEIN** `SELECT_ARMY` Action-Type ❌ — muss in G2 hinzugefügt werden
- **KEIN** Army-Daten-Lademechanismus ❌ — Engine-Funktion `loadRoster(rosterId)` benötigt
- **KEINE** `rosterId`-Validierung gegen Dateisystem ❌

### 2.8 Domain-Types: Ist vs. Soll
@source: `src/domain/types.ts` (Stand G1)

| Typ | Ist-Zustand | G2-Bedarf | Gap |
|-----|------------|-----------|:---:|
| `Roster` | `armyId`, `armyName`, `points`, `corps[]`, `camp` | Zusätzlich: `rosterId`, `armyListId`, `dateRange`, `region`, `commandValue`, `format`, `pointBreakdown`, `sources` | 🟡 Erweiterung nötig. `armyId` ≠ `rosterId` — Klärung erforderlich. |
| `Corps` | `id`, `name`, `commander: Commander`, `units: UnitInstance[]` | JSON hat `corpsId` (enum), `commander{quality,isCic,cost}`, `units[]` (ANDERES Unit-Format!) | 🔴 MISMATCH. JSON-Units haben KEIN pose/baseProfile/cohesion/corpsId. JSON-Commander hat KEIN id/commandValue. |
| `UnitInstance` | `id`, `category`, `type`, `quality`, `protection`, `cohesion`, `maxCohesion`, `pose`, `baseProfile`, `corpsId` | Roster-Units haben: `entryName`, `profileType`, `category`, `quality`, `points`, `count` (KEIN pose, KEIN protection, KEIN cohesion, KEIN id) | 🔴 MISMATCH. Roster-Unit ≠ UnitInstance. Das ist KORREKTES Design (Roster = Pre-Battle, UnitInstance = Battle), aber es braucht einen RESOLVER (Roster→UnitInstances). |
| `Commander` | `id`, `quality`, `commandValue` | Roster-Commander hat: `quality`, `isCic`, `cost` (KEIN id, KEIN commandValue) | 🟡 Erweiterung nötig. `commandValue` fehlt im Roster (wird aus `armyList.commandValue` + Commander-Qualitäten abgeleitet). |

---

## 3. KANONISCHE ROSTER-MODELLGRENZE

@source: `units-and-bases.md` §core-separation; `standard-200.md` §data-separation; `GENERATED_SPECS.md` §Prebuilt-Roster

```
┌─────────────────────────────────────────────────────────────┐
│ ARMY-LIST-KATALOG (data/army-lists/*.json)                  │
│ Autorität Stufe 2. sharedPool{min,max}, profiles[], points. │
│ "Was KANN die Armee theoretisch enthalten?"                  │
├─────────────────────────────────────────────────────────────┤
│                     ↓ AUFLÖSUNG (Player-Agency)              │
├─────────────────────────────────────────────────────────────┤
│ PREBUILT-ROSTER (data/prebuilt-armies/*.200pt.json)         │
│ Abgeleitet Stufe 2. FIXE count, 3 Corps, Commander, Camp.   │
│ "Was ENTHÄLT diese konkrete Armee?"                          │
│ ⬅ G2 ARMY SELECTION arbeitet HIER.                          │
├─────────────────────────────────────────────────────────────┤
│                     ↓ RESOLVER (G3 Setup)                    │
├─────────────────────────────────────────────────────────────┤
│ UNIT-INSTANCES (Battle-State)                                │
│ id, pose, cohesion, protection, baseProfile, corpsId.        │
│ "Wo steht die Einheit JETZT auf dem Spielfeld?"              │
│ ⬅ G3 SETUP arbeitet HIER.                                   │
└─────────────────────────────────────────────────────────────┘
```

**Modellgrenze (nicht überschreiten):**
- Der Roster speichert KEINE Positionen, Facing, Cohesion — das sind Setup/Battle-Konzepte.
- Der Roster speichert `count` — der Resolver expandiert count→N UnitInstances.
- Format-Regeln (200 Pkt, 3 Corps, Pflicht-Camp) werden AUSSERHALB des Rosters aus dem Standard-200-Profil bezogen (@source `standard-200.md` §data-separation).
- Die `rosterId` ist der STABILE Identifikator für Player.armyId.

**G2-Scope:** Der Roster wird 1:1 GELADEN und als Auswahloption ANGEZEIGT. Kein Roster→UnitInstance-Resolver in G2 (das ist G3 Setup).

---

## 4. SCHEMA-EIGNUNG

### 4.1 Für Army Selection (G2): ✅ GEEIGNET

| Prüfpunkt | Status |
|-----------|:---:|
| Alle Pflichtfelder für Metadaten-Anzeige vorhanden (rosterId, armyName, points, dateRange, region, commandValue) | ✅ |
| Corps-Struktur für Einheiten-Übersicht (corps[].units[].category, count) | ✅ |
| pointBreakdown für Budget-Anzeige (units, commanders, camp, total) | ✅ |
| `additionalProperties: false` — keine Überraschungs-Felder | ✅ |
| `schemaVersion: "1.0"` — versioniert | ✅ |
| sources-Array für Herkunfts-Rückverfolgung | ✅ |

### 4.2 Für Army Builder (späteres Gate): ❌ NICHT GEEIGNET

| Anforderung Builder | Im Prebuilt-Roster-Schema? |
|---------------------|:---:|
| sharedPool{min,max} (Bandbreiten) | ❌ — sind aufgelöst zu fixen counts |
| profile-Auswahl (mehrere profiles pro entry) | ❌ — nur EIN ausgewähltes profileType pro Unit-Zeile |
| Abilities/Upgrades (add support, upgrade to elite, etc.) | ❌ — nicht gespeichert |
| Validierungs-State (valid/invalid + diagnostics) | ❌ — Roster sind IMMER valid (pre-validiert) |
| Historische Periode (dated replacements) | ❌ — Datum ist auf einen Wert fixiert |

**Fazit:** Das Prebuilt-Roster-Schema ist PERFEKT für G2 Army-Selection (Anzeige fertiger Armeen). Der Army Builder wird ein EIGENES Schema benötigen, das auf dem `army-validation-fixture.schema.json`-Datenmodell aufbaut (selections[] mit profileId+count+upgrades, sharedPools, commanders[]).

---

## 5. STABILE IDs, VERSIONEN, HERKUNFT

### 5.1 rosterId-Konvention
@source: `GENERATED_SPECS.md` §Prebuilt-Roster (Design-Entscheidung TIER 2)

```
rosterId = "roster.{armyListId}.{points}"
```

| Beispiel | Bedeutung |
|----------|-----------|
| `roster.09-assyrian-empire-sargonid.200` | Assyrian Empire, 200 Punkte |
| `roster.17-ancient-bedouin.200` | Ancient Bedouin, 200 Punkte |

**Stabilität:** ✅ armyListId ist der exakte Datei-Slug des Katalogs (`data/army-lists/<armyListId>.json`). Änderung des Slugs = neues Roster. Punkte-Teil erlaubt spätere 100/300/400-Formate.

### 5.2 Schema-Versionierung
@source: `schemas/prebuilt-roster.schema.json` (schemaVersion: "1.0")

- `schemaVersion` im Schema-Dokument selbst + Pflicht-Feld `"schemaVersion": {"const": "1.0"}` im Roster
- Breaking Changes → Schema-Version 2.0, alte Roster behalten 1.0
- G2-Code MUSS schemaVersion prüfen und inkompatible Versionen ablehnen

### 5.3 Herkunftskette (vollständig)
@source: `DATA_RULES_G1.md` §1, §2

```
Army-List-Katalog (Stufe 2)
  → profiles[].points (autoritativ, enthalten bereits bepreiste Optionen)
  → troops[].sharedPool{min,max}
  → listName, dateRange, region, commandValue

Table_Page_81_Top (Stufe 2)
  → Commander-Kosten (200-Punkte-Spalte)
  → Camp-Kosten

army-composition.md (Stufe 4)
  → §structure (3 Corps)
  → §corps-composition (≥1 Unit pro Corps)
  → §commander-in-chief (genau 1 CiC)
  → §budget (200 Punkte)

troop-type-category-mapping.json (Stufe 2, abgeleitet)
  → profileType-String → TroopCategory
```

**Jeder Wert im Roster ist auf Stufe-2-Quellen rückführbar.** Keine erfundenen Punkte, keine geratenen Kategorien.

---

## 6. VORHANDENE ROSTER GEGEN SCHEMA

@source: `DATA_RULES_G1.md` §3, §4; `schemas/prebuilt-roster.schema.json`

### 6.1 Validierungsergebnis

| Prüfung | Assyrian | Bedouin |
|---------|:---:|:---:|
| `$schema` vorhanden | ✅ | ✅ |
| `schemaVersion: "1.0"` | ✅ | ✅ |
| `rosterId` matcht Konvention | ✅ | ✅ |
| `points: 200` | ✅ | ✅ |
| `format: "standard-200"` | ✅ | ✅ |
| `corps.length === 3` | ✅ | ✅ |
| `corpsId` left/centre/right | ✅ | ✅ |
| `commander.isCic` genau 1× true | ✅ (centre) | ✅ (centre) |
| `commander.cost` matcht T81T | ✅ (0+3+0) | ✅ (0+3+0) |
| `camp.type: "standard"` | ✅ | ✅ |
| `camp.cost: 0` | ✅ | ✅ |
| `pointBreakdown.total: 200` | ✅ (197+3+0) | ✅ (197+3+0) |
| `pointBreakdown` = units+commanders+camp | ✅ | ✅ |
| Jede Unit: `count ≥ 1` | ✅ | ✅ |
| Jedes Corps: `units.length ≥ 1` | ✅ | ✅ |
| Unit-Punkte = profile.points × count (Σ pro Corps) | ✅ | ✅ |
| Alle categories im TROOP_CATEGORIES-Enum | ✅ | ✅ |
| Alle quality im QUALITY_VALUES-Enum | ✅ | ✅ |
| sources[] vorhanden + minItems 1 | ✅ | ✅ |
| `additionalProperties: false` eingehalten | ✅ | ✅ |

**Ergebnis: 20/20 Prüfungen bestanden. Beide Roster sind schema-valide und regelkonform.**

### 6.2 Pool-Validierung (gegen Katalog)
@source: `DATA_RULES_G1.md` §3

| Roster | Geprüfte Pools | Ergebnis |
|--------|:---:|:---:|
| Assyrian | 9/9 | ✅ Alle innerhalb sharedPool{min,max} |
| Bedouin | 8/8 (1 Eintrag count=0, kein Verstoß) | ✅ Alle innerhalb sharedPool{min,max} |

### 6.3 Punkte-Konsistenz (Katalog-Profilpunkte vs. T81M/T81B)
@source: `DATA_RULES_G1.md` §4

| Geprüfte Profile | Ergebnis |
|:---:|:---:|
| 23/23 | ✅ Alle konsistent. Keine erfundenen Punkte. |

---

## 7. FELDABDECKUNG

### 7.1 Was G2 Army-Selection ANZEIGEN muss
@source: `GAME_VISION.md` §4; `screen-flows.md` §1, §3

| Anzeige-Element | Datenquelle im Roster | Vorhanden? |
|-----------------|----------------------|:---:|
| Armee-Name | `armyName` | ✅ |
| Punktzahl (200) | `points` | ✅ |
| Zeitraum | `dateRange` | ✅ |
| Region | `region` | ✅ |
| Einheiten-Anzahl (total) | Σ `corps[].units[].count` | ✅ |
| Einheiten-Zusammensetzung (pro Kategorie) | `corps[].units[].category` + `count` | ✅ |
| Corps-Struktur | `corps[].corpsId`, `corps[].name` | ✅ |
| Commander-Qualität | `corps[].commander.quality` | ✅ |
| Camp-Typ | `camp.type` | ✅ |

### 7.2 Was G3 Setup (später) BRAUCHT
@source: `GAME_VISION.md` §2 (Setup-Sequenz)

| Setup-Bedarf | Im Roster? | Wer stellt es bereit? |
|-------------|:---:|----------------------|
| Einheiten-Typ/String | `profileType` ✅ | Roster (Anzeige-String) |
| Einheiten-Kategorie | `category` ✅ | Roster (via Mapping) |
| Einheiten-Qualität | `quality` ✅ | Roster |
| Einheiten-Anzahl (expandierbar) | `count` ✅ | Roster → Resolver expandiert |
| Base-Größe (widthUd, depthUd) | ❌ | `Table_Page_7.json` (pro Kategorie) |
| Protection | ❌ | `Table_Page_22.json` (pro Kategorie/Subtyp) |
| Cohesion (max) | ❌ | `Table_Page_22.json` (pro Kategorie) |
| Position (xUd, yUd) | ❌ | Spieler platziert in Setup |
| Facing (facingDegrees) | ❌ | Spieler setzt in Setup |
| Unit-ID | ❌ | Resolver generiert (z.B. `{corpsId}-{entryName}-{n}`) |

**Feldabdeckung G2: ✅ VOLLSTÄNDIG für Army-Selection-Metadaten-Anzeige.**
**Feldabdeckung G3: 🟡 TEILWEISE.** Der Roster liefert Kategorie/Qualität/Anzahl, aber Base/Protection/Cohesion müssen aus Regel-Tabellen ergänzt werden. Der Roster→UnitInstance-Resolver ist G3-Aufgabe.

---

## 8. GAPS (gegen GAME_VISION.md §3–4 und SPEC_INDEX.md §G2)

@source: `GAME_VISION.md` §3, §4; `src/domain/types.ts`; `src/state/game-state.ts`

| # | Gap | Schwere | Blockiert G2? |
|:--:|------|:-------:|:---:|
| 🔴1 | **Kein ARMY-SELECTION-Screen (DOM/UI).** G1 hat START-Screen gebaut, aber kein ARMY-SELECTION. Kein DOM-Code für Armee-Liste, P1/P2-Auswahl, "Start Setup"-Button. | HOCH | ✅ |
| 🔴2 | **Keine SELECT_ARMY Action.** Reducer hat keine Action, um `Player.armyId` zu setzen. | HOCH | ✅ |
| 🔴3 | **Keine Roster-Ladefunktion.** Kein `loadRoster(rosterId: string): Roster` in der Engine. Kein Daten-Import-Mechanismus für JSON-Dateien. | HOCH | ✅ |
| 🟡4 | **Roster-Type vs. JSON-Struktur mismatch.** `src/domain/types.ts` `Roster`-Type hat andere Felder als das JSON-Schema. `Corps.units` ist `UnitInstance[]` (mit pose/baseProfile/cohesion) aber JSON hat Roster-Unit-Format (entryName/profileType/category/quality/points/count). | MITTEL | 🟡 (G2 zeigt nur Metadaten; kein Resolver nötig) |
| 🟡5 | **Nur 2 Roster vs. 40+ Skalierung.** GAME_VISION verlangt 40+ Armeen. Derzeit existieren 2 Prebuilt-Roster. 2 weitere Army-Lists (Phoenicians, Indus Valley) haben keine Prebuilt-Roster. | MITTEL | 🟡 (Minimum = 2 Armeen spielbar; 40+ ist PASS_2) |
| 🟡6 | **Commander.id + commandValue fehlen im Roster.** `src/domain/types.ts` `Commander` hat `id` + `commandValue`, aber Roster-Commander hat `quality` + `isCic` + `cost`. | MITTEL | 🟡 (nicht blockierend für Metadaten-Anzeige) |
| 🟢7 | **I5 Canvas-Änderung in DOM-Gate.** Wie G1: ARMY-SELECTION ist DOM-basiert. Parchment-Hintergrund-Canvas (aus G1) bleibt bestehen — ARMY-SELECTION ändert den DOM-Inhalt, nicht das Canvas. | NIEDRIG | ❌ (G1-Lösung wiederverwenden) |

---

## 9. IMPLIKATIONEN FÜR G2-SUBTASKS

@source: Gaps #1–#7; AGENTS.md I12, I13; `SPEC_INDEX.md` §G2

1. **ARMY-SELECTION-SCREEN bauen** (DOM: Armee-Liste als Cards, P1/P2-Indikator, data-testid) — `src/ui/army-selection.ts` (NEU)
2. **Roster-Daten laden** — Engine-Funktion `loadRosters(): PrebuiltRoster[]` oder `resolveArmySelection(rosterId: string): Roster` — `src/engine/army/roster-loader.ts` (NEU)
3. **Reducer erweitern** — `SELECT_ARMY` Action + `Player.armyId` setzen + "Start Setup" nur aktiv wenn beide gewählt — `src/state/game-state.ts` (ÄNDERN)
4. **Roster-Type definieren** — `PrebuiltRoster` als eigenen Type (nicht `Roster`/`UnitInstance`-Mix) — `src/domain/types.ts` (ÄNDERN, ADD)
5. **Capability-Manifest aktualisieren** — `'army-selection': 'playable'` oder `'available'`
6. **I12 Engine-UI-Verdrahtung** — Roster-Daten via Intent→Resolver→Reducer→State→UI
7. **Visual: Parchment-Canvas-Hintergrund** (von G1 erben, kein neuer Canvas-Code)
8. **Playwright-Tests** (I10/I11): Armee-Liste rendert, P1 klickt Armee → armyId gesetzt, P2 klickt → "Start Setup" aktiv, data-testid-Attribute (I13)

---

## 10. FALLSTRICKE

@source: `data/army-lists/`; `src/domain/types.ts`; AGENTS.md Profil-Matrix; `FACT_MISMATCH_LOG.md`

1. **Roster ≠ UnitInstance.** Der häufigste Fehler: Roster-Units direkt als UnitInstance behandeln. Roster-Units haben `count` (Aggregat), `entryName`/`profileType` (Traceability), aber KEIN pose/baseProfile/cohesion. Ein Resolver trennt diese Schichten. G2 braucht diesen Resolver NOCH NICHT (nur Metadaten-Anzeige), aber der `Roster`-Type in `types.ts` muss darauf vorbereitet sein.

2. **rosterId vs. armyId.** `Player.armyId` (types.ts Z.108) soll vermutlich eine rosterId speichern. Konsistente Benennung: entweder überall `rosterId` oder `armyId` als Alias — aber kein Mix.

3. **2 Roster, 4 Kataloge.** Phoenicians of Cyprus (32) und Indus Valley (34) haben keine Prebuilt-Roster. G2 MUSS mit 2 Armeen funktionieren. Zusätzliche Roster = zusätzliche JSON-Dateien, kein Code-Change. PASS_2: Roster-Generator für alle 4 Kataloge.

4. **Shared-Pool-Validierung in G2 unnötig.** Da Prebuilt-Roster bereits vorvalidiert sind (DATA_RULES_G1.md §3), braucht G2 KEINE sharedPool-Validierung. Erst der Army Builder (späteres Gate) validiert live gegen Katalog-Bandbreiten.

5. **Contract-Diagnostic-Codes.** `contracts/contract-army-lists.json` definiert Codes wie `POINT_LIMIT_EXCEEDED`, `CORPS_EMPTY` — diese sind für den ARMY BUILDER, nicht für G2. G2 lädt NUR validierte Roster. Keine Diagnostic-Engine in G2.

6. **Screen-Flow: Army Builder = separater Screen.** `screen-flows.md` §1 zeigt "Army Builder" als eigenständigen Pfad neben "New Game". G2 implementiert NUR den ARMY-SELECTION-Teil des New-Game-Flows. Der Army Builder ist ein separates Gate.

7. **Historische Fact-Mismatches (FACT_MISMATCH_LOG.md):** Keine roster-bezogenen Mismatches. Alle G0/G1-Issues (RNG-Advance-Offset, Table_Page_24-Verwechslung) sind entweder behoben oder als non-blocking dokumentiert. Kein G2-relevanter Mismatch.

---

## 11. QUELLEN

@source: `data/`, `specs/`, `facts/`, `schemas/`, `contracts/`, `src/`, `GENERATED_SPECS.md`

| Kategorie | Anzahl | Wichtigste G2-relevant |
|-----------|:-----:|------|
| Prebuilt-Roster | 2 | `09-assyrian-empire-sargonid.200pt.json`, `17-ancient-bedouin.200pt.json` |
| Army-List-Kataloge | 4 | Alle 4 (als autoritative Quelle für Roster-Validierung) |
| Schemas | 2 | `prebuilt-roster.schema.json` (primär), `army-validation-fixture.schema.json` (Referenz) |
| Contracts | 1 | `contract-army-lists.json` (Diagnostic-Codes-Referenz) |
| Regel-Tabellen | 17 | Pages 7, 22, 81 (Top/Middle/Bottom) |
| Type→Category-Mapping | 1 | `data/troop-type-category-mapping.json` |
| Facts | 1.200+ | prebuilt-armies (4), army-composition (8), standard-200 (19), command-and-cp (22), troop-types (27), army-builder (20) |
| Specs (01-regelwerk) | 45 | army-composition, standard-200, troop-types, command-and-cp, units-and-bases, army-builder |
| Specs (04-product) | 16 | screen-flows, visual-direction, capability-states |
| G1-Code | ~15 Dateien | types.ts, game-state.ts, main.ts, constants/ |
| GENERATED_SPECS | 1 | §Prebuilt-Roster, §TroopType→Category-Mapping, §Prebuilt-Roster-Schema |
| DATA_RULES_G1 | 1 | Feld-zu-Quelle-Mapping, Pool+Punkte-Validierung |
| FACT_MISMATCH_LOG | 1 | G0-C2, G0-C3, G0-C-K, G1-A (keine roster-bezogenen Mismatches) |
