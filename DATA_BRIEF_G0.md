# DATA_BRIEF_G0 — Foundation Bootstrap
@gate: G0
@version: 1
@generated: 2026-08-02

> Pipeline-Schritt [0.5] – DATA DISCOVERY
> @worker-pro: Prüft ALLE Daten-Dateien für dieses Gate gegen GAME_VISION.md
> Jede Behauptung mit @source.

---

## 1. WAS G0 (FOUNDATION) laut Spezifikation benötigt

@source: `facts/feature-gates/product.feature-gates.g1-foundation.json`
@source: `specs/01-regelwerk/feature-gates.md` §2 (G1-Foundation; jetzt G0)
@source: `AGENTS.md` — G0=FOUNDATION, G1=UI_PRODUCT

G0 Foundation liefert (Mapping alt-G1 → jetzt G0):
- **Types** — `src/domain/types.ts` komplett mit allen Domänen-Typen
- **State** — Reducer, State-Shape
- **Constants** — 497 Rule Facts exportiert aus `src/constants/`
- **Core Engine** — vector, geometry, RNG (pure functions)
- **Persistence** — Speicher-/Lade-Infrastruktur
- **Key-Checkpoints**: `tsc --noEmit` clean, 497 Rule Facts exportiert, `src/domain/types.ts` komplett

@note: Die Feature-Gate-Fact-Datei heißt `g1-foundation`, weil das alte Gate-Schema G1=Foundation war. Im aktuellen Pipeline-Modell (AGENTS.md) ist G0=Foundation, G1=UI_PRODUCT/START-SCREEN. Die Inhalte sind identisch.

---

## 2. DATEN-INVENTAR: WAS EXISTIERT?

### 2.1 Army-Lists (Kataloge)
@source: `data/army-lists/*.json` (4 Dateien)

| Datei | Armee | Einheiten-Einträge | Command-Value |
|-------|-------|:---:|:---:|
| `09-assyrian-empire-sargonid.json` | Assyrian Empire (745–609 BC) | 13 entries | 6 |
| `17-ancient-bedouin.json` | Ancient Bedouin (3000–300 BC) | 8 entries | 2 |
| `32-phoenicians-of-cyprus.json` | Phoenicians of Cyprus (1000–330 BC) | 12 entries | 3 |
| `34-indus-valley.json` | Indus Valley (2700–1500 BC) | 6 entries | 3 |

Struktur pro Armee-Liste: `listNumber`, `listName`, `dateRange`, `region`, `commandValue`, `terrain[]`, `strategists[]`, `troops[]` (Entry → Profiles[] → SharedPool{min,max}), `options[]`, `allies[]`, `notes`.

**Status:** ⚠️ KATALOGE, KEINE KONKRETEN ARMEEN. Jeder Eintrag hat `sharedPool: {min, max}` — das sind Baukästen, keine fertigen Roster.

### 2.2 Regel-Tabellen (User-Transkribiert → Autorität Stufe 2)
@source: `data/tables/Table_Page_*.json` (17 Dateien)

| Tabelle | Inhalt | Status |
|---------|--------|:------:|
| `Table_Page_7.json` | Base Sizes by Troop Category (12 Kategorien, width/depth in UD) | user-transcribed |
| `Table_Page_22.json` | Protection Values | user-transcribed |
| `Table_Page_24.json` | Cohesion Table | user-transcribed |
| `Table_Page_29.json` | Movement Distances | user-transcribed |
| `Table_Page_43.json` | Combat Factors | user-transcribed |
| `Table_Page_48.json` | Shooting Modifiers | user-transcribed |
| `Table_Page_56.json` | Melee Modifiers | user-transcribed |
| `Table_Page_58.json` | Support/Flank/Rear | user-transcribed |
| `Table_Page_62.json` | Rout Table | user-transcribed |
| `Table_Page_72.json` | Terrain Effects | user-transcribed |
| `Table_Page_73.json` | Compulsory Terrain | user-transcribed |
| `Table_Page_74.json` | Terrain Selection | user-transcribed |
| `Table_Page_75.json` | Terrain Placement | user-transcribed |
| `Table_Page_76.json` | Deployment Zones | user-transcribed |
| `Table_Page_81_Top.json` | Budget: Commander + Camp (100/200/300 Pts) | user-transcribed |
| `Table_Page_81_Middle.json` | Budget: Foot Units (Mediocre/Ordinary/Elite) | user-transcribed |
| `Table_Page_81_Bottom.json` | Budget: Mounted Units (Mediocre/Ordinary/Elite) | user-transcribed |

**Status:** ✅ Vollständig transkribiert. Doppelt geprüft (Autorität Stufe 2). G0-relevant: Tabelle 7 (Base Sizes), Tabelle 81 (Punktkosten für Types/Constants).

### 2.3 300DPI OCR-Extrakt
@source: `data/300dpi/Rules_Color_300DPI.md`

**Status:** ⚠️ OCR-Extraktion (Autorität Stufe 3). Kann Fehler enthalten. Tabellen haben Vorrang bei Widerspruch. Für G0-Types (Troop-Kategorien, Attribute) als Referenz nutzbar, aber nicht autoritativ.

### 2.4 Facts (1.200+ Fact-Dateien in 56 Domänen)
@source: `facts/` (56 Verzeichnisse)

**Status:** ✅ Umfangreich. 497 Rule Facts werden für G0-Constants benötigt.
G0-relevante Fact-Domänen:
- `facts/troop-types/` (26 Facts) — Kategorien, Attribute, Cohesion, Protection
- `facts/unit-profiles/` (43 Facts) — Kosten, Eigenschaften, Builder
- `facts/units-and-bases/` (13 Facts) — Base-Schema, Roster, Dimensionen
- `facts/army-composition/` (8 Facts) — Struktur, Budget, Punktkosten
- `facts/standard-200/` (19 Facts) — Format-Profil, Dimensionen, Setup
- `facts/feature-gates/` (13 Facts) — Gate-Struktur, Dependencies
- `facts/data-flow/` (24 Facts) — Architektur, Engine/State/UI-Responsibilities
- `facts/geometry/` — Geometrie-Konstanten
- `facts/sequence-of-play/` — Spielablauf-Facts

### 2.5 Specs (55 Spec-Dateien)
@source: `specs/` (5 Kategorien, 55+ Dateien)

G0-relevant:
- `specs/01-regelwerk/troop-types.md` — 13 Kategorien, Attribute (Category, Type, Protection, Cohesion, Quality)
- `specs/01-regelwerk/standard-200.md` — Format-Profil (200 Pkt, 3 Corps, 30x20 UD)
- `specs/01-regelwerk/feature-gates.md` — Gate-Struktur, Test-Minima
- `specs/01-regelwerk/units-and-bases.md` — Base-Dimensionen, Roster-Schema
- `specs/01-regelwerk/army-composition.md` — Armee-Struktur, Budget
- `specs/02-architektur/module-schema.md` — Schichtentrennung Engine/State/UI/Constants
- `specs/02-architektur/data-flow.md` — Intent→Resolver→Reducer→State→UI
- `specs/02-architektur/naming-conventions.md` — Datei-/Funktions-Naming
- `specs/02-architektur/testing-strategie.md` — Test-Pyramide, 80+ Unit-Tests
- `specs/04-product/capability-states.md` — Feature-Gate-Matrix (placeholder→playable)
- `specs/04-product/product-vision.md` — Design-Prinzipien, Architektur-Trennung

### 2.6 ADRs (18 Architektur-Entscheidungen)
@source: `architecture/adrs/`

G0-relevant:
| ADR | Thema | Implikation für G0 |
|-----|-------|--------------------|
| ADR-001 | Canonical Phase Barriers | State-Shape: lifecycle position, pending effects |
| ADR-005 | Progressive UI Shell + Feature Gates | placeholder→playable; Capability Manifest |
| ADR-006 | Geometry Coordinate System | xUd/yUd, facingDegrees [0,360), GEOMETRY_TOLERANCE_UD=1e-9 |
| ADR-007 | Canonical State + Player View | Trennung State/View; Projektion |
| ADR-010 | Deterministic RNG + Replay Identity | seeded RNG, injiziert, rngSessionId |
| ADR-012 | Foundation Geometry Scenario Profile | Observation Request/Result, geometryPolicyId |

### 2.7 Contracts (9 Domain-Contracts)
@source: `contracts/`

G0-relevant:
- `contract-army-lists.json` — 13 Scenario-Familien (Validierung: Budget, Corps, Units, Shared-Pool)
- `contract-product-ui.json` — 23 Scenario-Familien (UI-Verträge, Screen-Flows)

### 2.8 Schemas (23 Schema-Dateien)
@source: `schemas/`

G0-relevant:
- `domain-contract.schema.json` — Contract-Struktur
- `scenario-contract.schema.json` — Scenario-Definition
- `rule-fact.schema.json` — Fact-Struktur
- `foundation-geometry-observation.schema.json` — Geometry-Observation-Profil

### 2.9 Szenario-Fixtures (34+ Dateien)
@source: `scenarios/golden/`

**Status:** ⚠️ Nur Geometry-Kontakt-Szenarien (orientation, contact-front/flank, relative-position). KEINE Army/Unit/Roster-Fixtures für G0.

---

## 3. GEGEN GAME_VISION.md GEPRÜFT

### 3.1 Explizite Daten-Anforderungen aus GAME_VISION.md
@source: `GAME_VISION.md` §3 — "Was BRAUCHT der Spieler?"

| Anforderung | Existiert? | Geeignet? | Gap? |
|------------|:---:|:---:|------|
| ✅ 2 FERTIGE Armeen (200 Pkt, 3 Corps, konkrete Einheiten) | ❌ | ❌ | **GAP #1** — Nur Kataloge (4 Army-Lists) mit sharedPool ranges. Keine konkreten 200-Punkt-Roster. |
| ✅ Einheiten-Typ (String) | ⚠️ | ⚠️ | **GAP #2** — Army-List-Profile haben `type: "Heavy swordsmen"`, aber kein Enum-Mapping zur Kategorie (HI). |
| ✅ Einheiten-Kategorie (Enum: HI, Cv, LH…) | ⚠️ | ⚠️ | **GAP #3** — Kein explizites Mapping von Profil-Type-String zu Category-Enum in Daten. Muss aus Specs/Tabellen abgeleitet werden. |
| ✅ Base-Größe (UD) | ✅ | ✅ | Table_Page_7.json: 12 Kategorien mit baseWidthUd/baseDepthUd. |
| ✅ Position auf Spielfeld (xUd, yUd) | ❌ | ❌ | **GAP #4** — Keine Positionsdaten. Gehört zu konkreten Roster-Fixtures (→ Gap #1). |
| ✅ Facing (facingDegrees) | ❌ | ❌ | **GAP #5** — Wie Gap #4. ADR-006 definiert Convention, aber keine Daten. |
| ✅ Cohesion | ❌ | ❌ | **GAP #6** — Keine Cohesion-Daten in Army-Lists. Max Cohesion kommt aus Table_Page_24.json (existiert) aber ist nicht pro Einheit zugewiesen. |
| ✅ Corps-Zugehörigkeit | ❌ | ❌ | **GAP #7** — Gekoppelt an Gap #1. Keine Corps-Daten in existierenden Dateien. |
| ✅ Qualität (Elite/Normal/Schlecht) | ✅ | ✅ | Army-List-Profile haben `quality: "elite"|"ordinary"|"mediocre"`. Punktkosten in Table_Page_81 verknüpfbar. |
| ✅ Spielfeld-Größe (30x20 UD) | ✅ | ✅ | factId `operational.standard-200.battlefield-dimensions`, ADR-006. |

### 3.2 GAME_VISION.md §4 Screen-Anforderungen (für G0 RELEVANT)
@source: `GAME_VISION.md` §4

G0 = FOUNDATION. Per SPEC_TRACE-Profilmatrix (AGENTS.md): KEINE GAME_VISION-§2-Gameplay-Schritte. Keine UI-Screens. Reine Daten-/Struktur-Basis.

### 3.3 GAME_VISION.md §5 Fehler-Warnungen
@source: `GAME_VISION.md` §5

| Fehler-Szenario | G0-Relevanz |
|----------------|-------------|
| "Armee war Katalog, nicht fertige Armee" → Gap #1 | 🔴 KRITISCH |
| "Button tut nichts, weil Engine nicht verdrahtet" | 🟡 Ab G1 relevant |
| "Canvas rendert, aber kein Hit-Testing" | 🟡 Ab G1 relevant |

---

## 4. DATEN-GAPS (OFFEN)

### 🔴 GAP #1 — Keine konkreten 200-Punkt-Armee-Roster
- **GAME_VISION.md §3**: "FERTIGE Armeen (200 Pkt, 3 Corps, konkrete Einheiten)"
- **IST**: 4 Army-List-Kataloge mit sharedPool ranges (min/max)
- **SOLL**: Konkrete Roster mit festen Einheiten-Zahlen, Corps-Zuordnung, Punktesumme = 200
- **Implikation**: G0 muss entweder (a) Roster-Generierung aus Katalog implementieren, oder (b) manuelle Roster-Fixtures erstellen. Für Foundation-Bootstrap: Typ-Definitionen müssen Roster-Schema unterstützen, aber konkrete Roster können als Fixtures später kommen.

### 🔴 GAP #2 — Kein Mapping Profil-Type → Troop-Category-Enum
- **IST**: Army-List-Profile haben String-Type ("Heavy swordsmen"), Table_Page_7 hat Kategorien ("Heavy Infantry" → HI)
- **SOLL**: Deterministisches Mapping typeString → categoryEnum
- **Quelle**: `specs/01-regelwerk/troop-types.md` §category definiert 13 Kategorien. Mapping muss aus Spec + Tabelle 7 abgeleitet werden.
- **Implikation**: G0 domain/types.ts braucht dieses Mapping als Lookup-Table.

### 🟡 GAP #3 — 497 Rule Facts nicht enumeriert
- **IST**: facts/ hat 1.200+ Dateien. Welche genau sind die "497 Rule Facts" für G0-Constants?
- **SOLL**: Definitive Liste der zu exportierenden factIds für `src/constants/`
- **Implikation**: FACT_AUDIT in Schritt [0.6] muss die exakte Liste liefern. G0 kann mit einem Subset starten.

### 🟡 GAP #4 — Keine konkreten Unit-Instanzen mit Position/Facing/Cohesion
- **Gekoppelt an Gap #1**: Wenn Roster existieren, brauchen sie auch Deployment-Daten.
- **Implikation**: G0 braucht nur das Schema/Typen. Konkrete Instanzen kommen in Setup-Gate (G2).

### 🟡 GAP #5 — Projekt-Bootstrap fehlt vollständig
- **IST**: Kein `package.json`, kein `tsconfig.json`, kein `src/`, kein `index.html`
- **Status**: ERWARTET für G0 (EXPECTED_BOOTSTRAP_REQUIRED per AGENTS.md I1)
- **Implikation**: G0 MUSS diese Dateien erstellen. Das ist KEIN Daten-Gap, sondern der Bootstrap-Auftrag.

---

## 5. DATEN-EIGNUNG FÜR G0 TYPES

### 5.1 Troop Types — Domain Types
@source: `data/tables/Table_Page_7.json`, `specs/01-regelwerk/troop-types.md`

**Verfügbare Attribute für `src/domain/types.ts`:**
- Category (13 Werte: LI, LMI, MI, HI, WWg, Art, LH, Cv, HCh, Ct, Kn, SCh, El)
- Type (String aus Army-List-Profile)
- Protection (0–3, aus Tabelle 22)
- Cohesion (max cohesion aus Tabelle 24)
- Quality (3 Werte: mediocre, ordinary, elite)
- Base Width (1.0 UD uniform)
- Base Depth (0.5 / 0.75 / 1.0 / 2.0 UD aus Tabelle 7)
- Point Cost (aus Tabelle 81, abhängig von Type + Quality + Options)

**Bewertung:** ✅ Datenbasis ausreichend für Type-Definitionen.

### 5.2 Army Structure — Domain Types
@source: `facts/army-composition/`, `specs/01-regelwerk/army-composition.md`

**Verfügbare Attribute:**
- 3 Corps (Left, Centre, Right)
- 1 Commander pro Corps (Competent/Ordinary/Brilliant/Strategist)
- 1 Camp (Standard 0 Pts / Fortified 6 Pts / Sacred 2 Pts)
- 200 Punkte Budget
- 20–30 Einheiten pro Armee (Heuristik)

**Bewertung:** ✅ Ausreichend.

### 5.3 Geometry — Core Engine
@source: `ADR-006`, `ADR-012`, `data/tables/Table_Page_7.json`

**Verfügbare Konstanten:**
- `GEOMETRY_TOLERANCE_UD = 1e-9` (ADR-006)
- `BATTLEFIELD_WIDTH_UD = 30`, `BATTLEFIELD_DEPTH_UD = 20` (standard-200)
- `UD_IN_CM = 4` (standard-200)
- Facing-Konvention: 0°=rechts, 90°=unten, clockwise (ADR-006)

**Bewertung:** ✅ Ausreichend für Core-Engine-Bootstrap.

### 5.4 Point Costs — Constants
@source: `data/tables/Table_Page_81_Top.json`, `Table_Page_81_Middle.json`, `Table_Page_81_Bottom.json`

**Verfügbar:**
- Commander-Kosten (5 Typen × 3 Formate)
- Foot-Unit-Kosten (14 Typen × 3 Qualitäten + Optionsaufschläge)
- Mounted-Unit-Kosten (9 Typen × 2–3 Qualitäten + Optionsaufschläge)
- Camp-Kosten (Standard 0, Fortified 6, Sacred 2)
- Fortifications (1 Pkt/Stück)

**Bewertung:** ✅ Vollständig und transkribiert. Autorität Stufe 2.

---

## 6. IMPLIKATIONEN FÜR G0-SUBTASKS

| # | Implikation | Betroffener Subtask |
|:--:|------------|---------------------|
| 1 | Types müssen Katalog-Schema (sharedPool, profiles) UND Roster-Schema (konkrete Einheiten) unterstützen | `src/domain/types.ts` |
| 2 | Constants-Modul braucht 497 factIds als Quellen; FACT_AUDIT [0.6] muss Liste liefern | `src/constants/` |
| 3 | Troop-Category-Mapping (Type-String → Enum) muss aus Tabelle 7 + Spec abgeleitet werden | `src/constants/troop-types.ts` |
| 4 | Point-Cost-Tabelle muss als Lookup-Datenstruktur importiert werden | `src/constants/point-costs.ts` |
| 5 | Base-Dimensionen aus Tabelle 7 als Konstanten | `src/constants/base-sizes.ts` |
| 6 | RNG-Kern (seeded, deterministic) folgt ADR-010 | `src/engine/core/rng.ts` |
| 7 | Vector/Geometry-Kern folgt ADR-006 | `src/engine/core/geometry.ts` |
| 8 | State-Shape folgt ADR-001 (lifecycle position, pending effects) + ADR-007 (canonical vs player view) | `src/state/` |
| 9 | Projekt-Struktur (package.json, tsconfig.json, index.html) fehlt → Bootstrap-Aufgabe | Root-Dateien |

---

## 7. FALLSTRICKE

1. ⚠️ **Naming-Mismatch**: Fact-Datei heißt `g1-foundation`, aber aktuelle Pipeline (AGENTS.md) sagt G0=Foundation. Nicht verwirren lassen.
2. ⚠️ **Army-List-Catalog ≠ Roster**: Die JSONs in `data/army-lists/` sind Baukästen. Kein Code darf sie direkt als spielbare Armee behandeln.
3. ⚠️ **Type-String ≠ Category-Enum**: "Heavy swordsmen" im Army-List-Profil ist ein Anzeige-String, nicht der interne Category-Enum-Wert.
4. ⚠️ **497 Facts**: Die genaue Liste muss im FACT_AUDIT [0.6] ermittelt werden. Ohne sie kann G0-Constants nicht vollständig sein.
5. ⚠️ **300DPI ≠ Autorität**: Bei Widerspruch zwischen Tabelle und 300DPI.md gewinnt die Tabelle (Autorität Stufe 2 vs. Stufe 3).
6. ⚠️ **Option-Preise**: Table_Page_81 listet Optionsaufschläge als Text ("+1 if Impact"), nicht als strukturierte Daten. Erfordert Parsing oder manuelle Strukturierung.

---

## 8. QUELLEN-VERZEICHNIS

| Kategorie | Anzahl | Pfad |
|-----------|:-----:|------|
| Army-List-Kataloge | 4 | `data/army-lists/*.json` |
| Regel-Tabellen | 17 | `data/tables/Table_Page_*.json` |
| 300DPI OCR | 1 | `data/300dpi/Rules_Color_300DPI.md` |
| Facts | 1.200+ | `facts/**/*.json` (56 Domänen) |
| Specs | 55+ | `specs/**/*.md` (5 Kategorien) |
| ADRs | 18 | `architecture/adrs/*.md` |
| Contracts | 9 | `contracts/*.json` |
| Schemas | 23 | `schemas/*.json` |
| Szenario-Fixtures | 34+ | `scenarios/golden/**/*.json` |
| Root-Konfiguration | 0 | `package.json`, `tsconfig.json`, `index.html` — FEHLEN (erwartet) |

---

## 9. OFFENE DATEN-GAPS (Zusammenfassung)

| # | Gap | Schwere | Benötigt für |
|:--:|------|:-------:|-------------|
| 🔴 GAP-1 | Keine konkreten 200-Punkt-Roster | HOCH | G0-Types (Roster-Schema), G2-Setup |
| 🔴 GAP-2 | Type-String → Category-Enum Mapping | HOCH | G0-Types, G0-Constants |
| 🟡 GAP-3 | Exakte 497-Fact-Liste nicht enumeriert | MITTEL | G0-Constants |
| 🟡 GAP-4 | Keine Unit-Instanzen (Position/Facing) | MITTEL | G2-Setup (nicht G0) |
| 🟡 GAP-5 | Projekt-Bootstrap fehlt (package.json etc.) | MITTEL | G0-Bootstrap (erwartet, kein Gap im engeren Sinne) |
| 🟡 GAP-6 | Options-Preise als Text, nicht strukturiert | NIEDRIG | G0-Constants (Parsing nötig) |
