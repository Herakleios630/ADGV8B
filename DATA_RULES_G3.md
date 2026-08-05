# DATA_RULES_G3 — Daten-Regeln und Feld-zu-Quelle-Mapping (AUTO-RESOLVE)

@gate: G3
@version: 1
@generated: 2026-08-05
@step: Pipeline [0.55] VISION-DATA-ABGLEICH — AUTO-RESOLVE (3 neue Daten-Artefakte + Schemas + Facts + Doku)
@scope: Protection/Cohesion-Mapping, Terrain-Region-Modell, Army-List-Region-Mapping, DATA_RULES_G3, GENERATED_SPECS-Ergaenzung

> Zweck: Jedes Feld und jeder Zahlenwert der neuen Daten-Artefakte ist auf eine
> autoritative Quelle (Stufe 1–4 gem. AGENTS.md Autoritaets-Hierarchie) zurueckgefuehrt.
> Gelesen und gejagt von @rules-reviewer. Kein Wert ohne @source.
> Basierend auf: DATA_BRIEF_G3.md (Gaps #2/#6, GAP-02 aus FACT_AUDIT_G3.md), FACT_AUDIT_G3.md,
> GAME_VISION.md §2–3, specs/01-regelwerk/terrain-and-setup.md §terrain-selection,
> data/tables/Table_Page_7.json, Table_Page_22.json, Table_Page_73.json, Table_Page_74.json.

---

## 1. Erzeugte Artefakte (Uebersicht)

| # | Artefakt | Pfad | Typ |
|:--:|----------|------|-----|
| 1 | Protection/Cohesion-Mapping | `data/profile-protection-cohesion-mapping.json` | Daten |
| 2 | Terrain-Region-Modell | `data/terrain-region-model.json` | Daten |
| 3 | Army-List-Region-Mapping | `data/army-list-region-mapping.json` | Daten |
| 4 | Mapping-Schema | `schemas/profile-protection-cohesion-mapping.schema.json` | Schema |
| 5 | Terrain-Modell-Schema | `schemas/terrain-region-model.schema.json` | Schema |
| 6 | Region-Mapping-Schema | `schemas/army-list-region-mapping.schema.json` | Schema |
| 7 | Mapping-Fact | `facts/troop-types/operational.troop-types.protection-cohesion-mapping.json` | Fact |
| 8 | Terrain-Modell-Fact | `facts/terrain-and-setup/operational.terrain-and-setup.terrain-region-model.json` | Fact |
| 9 | Region-Mapping-Fact | `facts/terrain-and-setup/operational.terrain-and-setup.army-list-region-mapping.json` | Fact |
| 10 | GENERATED_SPECS-Eintraege | `GENERATED_SPECS.md` §Protection-Cohesion-Mapping, §Terrain-Region-Modell, §Army-List-Region-Mapping | Doku |

**Quellen-Sigel (Stufe 1–4 gem. AGENTS.md Autoritaets-Hierarchie):**
- `T22` = `data/tables/Table_Page_22.json` (Stufe 2) — Unit Characteristics (Protection/Cohesion)
- `T7` = `data/tables/Table_Page_7.json` (Stufe 2) — Base Sizes (BaseProfile)
- `T72` = `data/tables/Table_Page_72.json` (Stufe 2) — Terrain category/ambush/cover
- `T73` = `data/tables/Table_Page_73.json` (Stufe 2) — Compulsory Terrain by Region
- `T74` = `data/tables/Table_Page_74.json` (Stufe 2) — Terrain Availability by Region
- `TAS` = `specs/01-regelwerk/terrain-and-setup.md` (Stufe 4) — Terrain & Setup Spec v2.0
- `TTC` = `data/troop-type-category-mapping.json` (abgeleitet Stufe 2) — Type→Category (G1)
- `UB` = `specs/01-regelwerk/units-and-bases.md` (Stufe 4) — BaseProfile, mixed units
- `TT` = `specs/01-regelwerk/troop-types.md` (Stufe 4) — Kategorien, type-and-combat-factor
- `DB3` = `DATA_BRIEF_G3.md` (Gate-Artefakt) — Gaps #2/#6, §2.2/§2.3/§2.6
- `FA3` = `FACT_AUDIT_G3.md` (Gate-Artefakt) — GAP-02, §7 Empfehlung
- `GV` = `GAME_VISION.md` (Stufe 4) — §2 Schritte 2–9, §3
- `ALxx` = `data/army-lists/*.json` (Stufe 2) — region-Felder der Armee-Listen

---

## 2. Feld-zu-Quelle-Mapping — Protection/Cohesion-Mapping
### (`data/profile-protection-cohesion-mapping.json`, Schema `schemas/profile-protection-cohesion-mapping.schema.json`)

**Gap-Bezug:** DATA_BRIEF_G3.md Gap 🔴2 (kein Protection/Cohesion-Mapping, `UnitInstance.protection`/`.cohesion` koennen nicht befuellt werden). Erstellt in G3-AUTO-RESOLVE.

### 2.1 Kopf-Felder

| Feld | Wert | @source |
|------|------|---------|
| `mappingId` | `profile-type-to-protection-cohesion` | Konvention (analog `troop-type-category-mapping.json` `mappingId`) — abgeleitet, TIER 2 |
| `schemaVersion` | `1.0` | Konvention der bestehenden Daten-Artefakte (z.B. prebuilt-roster.schema.json) |
| `status` | `source-locked` | Konvention bestehender Daten-Artefakte (troop-type-category-mapping.json) |
| `description` | Zusammenfassung | GAP-Bezug aus DB3 §2.2/§7 Critical Path #1 |
| `authorities[]` | Quellenliste | T22, TTC, DB3, TT (siehe §1 Sigel) |
| `parseRule` | Fußnoten-Parsing-Regel | DB3 §2.2 ("WICHTIG: ... müssen als reine Zahlen (0/1/2/3) ohne Fußnoten geparsed werden") + §8 Fallstrick 2; T22 `footnotes[6]` ("Protection in [brackets] already includes Armour/Heavy Armour ability") |

### 2.2 entry-Zeile

| Feld | Wert-Beispiel | @source |
|------|---------------|---------|
| `typeString` | `Heavy swordsmen` | TTC entries[].typeString (exakter Army-List-Profil-String); 1:1 aus TTC |
| `category` | `HI` | TTC entries[].category (1:1) |
| `table22Row` | `HI (Heavy Swordsmen)²` | T22 sections Foot/Mounted Units `category`-Zelle (exakter Zeilen-Label inkl. Fußnoten-Marker) |
| `table22RawProtection` | `[1]⁶` | T22 Zeilen-`protection`-Zelle (verbatim, inkl. Fußnoten-Marker) |
| `protection` | `1` | T22 protection, geparst nach `parseRule`; Typ `0\|1\|2\|3` gem. `src/domain/types.ts` (Protection-Type) — siehe DB3 §2.2/§5.1 |
| `cohesion` | `4` | T22 Zeilen-`cohesion`-Zelle (Zahl) |
| `decision` | `authoritative` / `ambiguous-resolved` | TTC-Vokabular (decisionLevels); authoritative = literaler Zeilen-Match, ambiguous-resolved = interpretierte Zuordnung (Modifier/Base-Komponente) |
| `rationale` | Begründung | Herleitung je Eintrag; Quellen in `sources[]` |
| `sources[]` | T22-Zeile + TTC-Eintrag (+ DB3 bei expliziter Nennung) | Siehe je Eintrag |

### 2.3 Entscheidungs-Logik (Vollstaendig, je entry)

| typeString | Kategorie | table22Row | protection | cohesion | Entscheidungstyp | @source |
|-----------|:---:|------------------------|:---:|:---:|--------------|---------|
| Heavy chariot impact | HCh | HCh (Heavy Chariot) | 1 | 3 | authoritative | DB3 §2.2 explizit; T22 Mounted |
| Light chariot bow | Cv | Cv (Light Chariot) | 0 | 3 | authoritative | T22 Mounted (eigene Zeile) |
| Medium cavalry bow | Cv | Cv (Medium Cavalry) | 0 | 3 | authoritative | DB3 §2.2 explizit; T22 Mounted |
| Heavy cavalry bow | Cv | Cv (Heavy Cavalry) | 1 | 3 | authoritative | T22 Mounted (bracket = Heavy Armour inklusive) |
| Medium cavalry | Cv | Cv (Medium Cavalry) | 0 | 3 | authoritative | T22 Mounted |
| Light cavalry bow | LH | LH (Light Cavalry) | 1 | 2 | authoritative | DB3 §2.2 explizit ("bow-Suffix ändert LH-Werte nicht") |
| Light camelry bow | LH | LH (Light Camelry)⁵ | 1 | 2 | authoritative | T22 Mounted (eigene Zeile) |
| Medium camelry | Cv | Cv (Medium Camelry)⁵ | 0 | 3 | authoritative | T22 Mounted (eigene Zeile) |
| Medium camelry bow | Cv | Cv (Medium Camelry)⁵ | 0 | 3 | authoritative | T22 Mounted; Modifier-Regel DB3 §2.2 |
| Medium swordsmen | MI | MI (Medium Swordsmen)² | 1 | 3 | authoritative | T22 Foot |
| Medium swordsmen impetuous | MI | MI (Medium Swordsmen)² | 1 | 3 | ambiguous-resolved | TT §type-and-combat-factor (Impetuous = Verhalten, kein Wert-Modifier); TTC |
| Medium swordsmen 2HW | MI | MI (Medium Swordsmen)² | 1 | 3 | ambiguous-resolved | TT §type-and-combat-factor (2HW = Ausrüstungs-Option); TTC |
| Heavy swordsmen | HI | HI (Heavy Swordsmen)² | 1 | 4 | authoritative | DB3 §2.2 explizit; T22 Foot |
| Medium spearmen | MI | MI (Medium Spearmen)¹³ | 1 | 3 | authoritative | T22 Foot |
| Heavy spearmen | HI | HI (Heavy Spearmen)¹³ | 1 | 4 | authoritative | T22 Foot |
| Mixed unit (1/2 MS + 1/2 Bowmen) | MI | MI (Medium Swordsmen)² | 1 | 3 | ambiguous-resolved | TTC (Basis = MS-Komponente); UB §mixed-units-formation |
| Mixed unit (1/2 HS + 1/2 Bowmen) | HI | HI (Heavy Swordsmen)² | 1 | 4 | ambiguous-resolved | TTC (Basis = HS-Komponente); UB §mixed-units-formation |
| Bowmen | LMI | LMI (Bowmen) | 0 | 3 | authoritative | DB3 §2.2 explizit; T22 Foot |
| Light infantry bow | LI | LI (Light Infantry) | 1 | 2 | authoritative | T22 Foot (eine LI-Zeile für alle Waffenvarianten) |
| Light infantry sling | LI | LI (Light Infantry) | 1 | 2 | authoritative | T22 Foot |
| Light infantry javelin | LI | LI (Light Infantry) | 1 | 2 | authoritative | T22 Foot |
| Javelinmen | LMI | LMI (Javelinmen) | 1 | 3 | authoritative | T22 Foot |
| Levy | HI | HI (Levies) | 1 | 3 | authoritative | T22 Foot (eigene HI-Levies-Zeile, Cohesion 3) |
| Elephant | El | El (Elephant)⁵ | 0 | 3 | authoritative | T22 Mounted |
| Heavy artillery | Art | Art (Artillery) | 1 | 2 | authoritative | T22 Foot |

**Excludiert (coverage.excluded, 2 Eintraege):** `Fortifications`, `Fortified camp` — keine Kampftruppen, keine Protection/Cohesion. @source TTC (decision `excluded`); Grund: TTC entries + ME §fortifications / S200 §project-default (Camp).

**Maschinell verifiziert (2026-08-05):** 25/25 Eintraege protection+cohesion == T22-Zeilenwerte; 21/21 im Roster verwendete profileType\|category-Paare abgedeckt; 25/25 = combatUnit=true aus TTC.

### 2.4 Schema-zu-Quelle-Mapping (`schemas/profile-protection-cohesion-mapping.schema.json`)

| Schema-Constraint | @source |
|-------------------|---------|
| `protection` enum [0,1,2,3] | `src/domain/types.ts` Protection-Type (DB3 §2.2); T22 Wertebereich |
| `cohesion` 1–4 | T22 Zeilenwerte (1–4) |
| `category` enum (13 Werte) | TTC; `src/domain/types.ts` TROOP_CATEGORIES |
| `decision` enum authoritative/ambiguous-resolved | TTC `decisionLevels` |
| `coverage.totalCatalogCombatTypes: 25`, `mappedEntries: 25`, `excludedEntries: 2` | TTC (25 combatUnit=true, 2 excluded) |

---

## 3. Feld-zu-Quelle-Mapping — Terrain-Region-Modell
### (`data/terrain-region-model.json`, Schema `schemas/terrain-region-model.schema.json`)

**Gap-Bezug:** DATA_BRIEF_G3.md Gap 🔴6 (kein strukturiertes Terrain-Datenmodell; Terrain-Typen nur als Spec-Prosa) + §2.3. Erstellt in G3-AUTO-RESOLVE.

### 3.1 Kopf-Felder

| Feld | Wert | @source |
|------|------|---------|
| `modelId` | `terrain-region-model` | Konvention — abgeleitet, TIER 2 |
| `schemaVersion` | `1.0` | Konvention bestehender Daten-Artefakte |
| `status` | `source-locked` | Konvention |
| `sizeConstraint` | 6-UD-Kreis + 2×3-UD-Rechteck; Felder/Plantagen/Dörfer rechteckig | TAS §terrain-size-and-shape (Z.4059-4065) |

### 3.2 `categories[]` (4 Kategorien)

| Feld | Wert | @source |
|------|------|---------|
| `category` | Open / Rough / Difficult / Impassable | TAS §terrain-categories (Z.4068-4095); Fact F62 `operational.terrain-and-setup.categories` |
| `movementEffect` | je Kategorie | TAS §terrain-categories (Spalte "Movement Effect") |
| `description` | je Kategorie | TAS §terrain-categories (Spalte "Description") |

### 3.3 `terrainTypes[]` (14 Eintraege)

| Feld | Wert-Beispiel | @source |
|------|---------------|---------|
| `terrainKey` | `river`, `field`, `wood` | Slug aus T72 `rowKey` (abgeleitet, TIER 2: snake-case) |
| `name` | `River`, `Field`, `Wood` | T72 `rowKey` (verbatim) |
| `category` | `Variable (1D6)` / `Rough` / `Difficult` ... | T72 `category` (verbatim) |
| `ambush` | `Not possible` / `Only LI` / `All` ... | T72 `ambush` (verbatim); **Ausnahmen (Errata/Detail): siehe §3.4** |
| `cover` | `Yes, −1 if shooting` / `null` | T72 `cover` (verbatim) |
| `shape` | `rectangular` / `irregular` | TAS §terrain-size-and-shape ("Fields, plantations and villages must be rectangular in shape. Other terrain elements are irregular in shape with rounded corners."); `shapeSource` je Eintrag |
| `source` | T72-Zeile | T72 `data[]` |
| `errataApplied` / `divergenceNote` / `overrideSource` | nur bei Abweichung | §3.4 |

### 3.4 Dokumentierte Abweichungen (Table vs. Errata/Detail)

| terrainKey | T72-Zellenwert | Gewaehlter Wert | Begruendung / @source |
|-----------|----------------|-----------------|------------------------|
| `road` (ambush) | `Not possible` | `Depending on terrain` | **Errata (Stufe 1)** `errata.terrain.roads-ambush` ersetzt den Tabellenwert; TAS §terrain-table "@errata: applied (roads ambush column)" + TAS §roads ("Ambush: Ambush is possible depending on the terrain the road passes through"); Fact F93 `operational.terrain-and-setup.road-ambush`. T72 ist die prae-Errata-Transkription der 300DPI-Tabelle. |
| `village` (ambush) | `All except elephants` | `All except elephants & WWg` | TAS §village ("All troops **except elephants and WWg** may ambush inside a village") + Fact F95 `operational.terrain-and-setup.village` ("Ambush ausser Elefanten/WWg"). Detail-Sektion + Fact ueberschreiben die Zusammenfassungs-Zelle (WWg fehlt in T72). |

### 3.5 `regions[]` (5 Regionen)

| Feld | Wert | @source |
|------|------|---------|
| `regionKey` | plain/forest/mountain/desert/steppes | Slug aus T73 `region` (abgeleitet, TIER 2) |
| `name` | Plain/Forest/Mountain/Desert/Steppes | T73 `region` (verbatim) |
| `compulsoryTerrain` | Field/Wood/Steep Hill/Sand Dune/Gentle Hill | T73 `compulsoryTerrain` (verbatim); TAS §terrain-selection Region-Compulsory-Tabelle; Fact F64 `operational.terrain-and-setup.region-compulsory` |

### 3.6 `availability[]` (12 Zeilen × 5 Regionen)

| Feld | Wert-Beispiel | @source |
|------|---------------|---------|
| `rowKey` | `River or Coastal Zone`, `Gentle Hill (G) or Steep Hill (S)`, ... | T74 `rowKey` (verbatim) |
| `plain`/`forest`/`mountain`/`desert`/`steppes` | `1 G`, `4 (1 S)`, `1 River only`, `null` | T74 Zellen (verbatim, inkl. Regio-Suffixe `G`/`S`, Klammer-Maxima `(1)`, Textwerte); TAS §terrain-selection Region-Terrain-Availability (Kreuzcheck); Fact F65 `operational.terrain-and-setup.region-terrain-availability` |

**Verifiziert:** 12/12 Zeilen verbatim gegen T74; 5/5 Compulsory gegen T73.

### 3.7 `availabilityNotes[]`

| Wert | @source |
|------|---------|
| "In Steppes, only a single hill may be completely covered with brush and be Rough Terrain." | T74 `notes[0]`; TAS §terrain-selection (*-Fussnote) |
| "Numbers in parentheses = Maximum per player (where not otherwise stated: both players share the pool)." | T74 `notes[1]` |
| "Numbers in parentheses also indicate the compulsory piece counts towards the maximum" | TAS §terrain-selection ("Numbers in brackets indicate the compulsory piece counts towards the maximum"); Fact F65 |

### 3.8 Schema-zu-Quelle-Mapping (`schemas/terrain-region-model.schema.json`)

| Schema-Constraint | @source |
|-------------------|---------|
| `categories` minItems/maxItems 4 | TAS §terrain-categories (4 Kategorien) |
| `regions` minItems/maxItems 5 + `regionKey` enum | T73 (5 Regionen) |
| `compulsoryTerrain` enum | T73 (5 Werte) |
| `availability` minItems/maxItems 12 | T74 (12 Zeilen) |
| `shape` enum rectangular/irregular | TAS §terrain-size-and-shape |

---

## 4. Feld-zu-Quelle-Mapping — Army-List-Region-Mapping
### (`data/army-list-region-mapping.json`, Schema `schemas/army-list-region-mapping.schema.json`)

**Gap-Bezug:** FACT_AUDIT_G3.md GAP-02 (🔴 DATEN-GAP: Katalog-Regionen korrespondieren NICHT mit den 5 Gameplay-Regionen); DATA_BRIEF_G3.md §2.6 (Gap + MVP-Default). Erstellt in G3-AUTO-RESOLVE.

### 4.1 Kopf-Felder

| Feld | Wert | @source |
|------|------|---------|
| `mappingId` | `army-list-region-to-gameplay-region` | Konvention — abgeleitet, TIER 2 |
| `decisionLevel` | `tier2-mvp-default` | FA3 §7 Empfehlung Option 3 (MVP-Vereinfachung); DB3 §2.6 |
| `authorities[]` | DB3 §2.6, FA3 GAP-02/§7, TAS §terrain-selection, GV §2 Schritt 3 | — |

### 4.2 entry-Zeile

| Feld | Wert-Beispiel | @source |
|------|---------------|---------|
| `armyListId` | `09-assyrian-empire-sargonid` | ALxx Datei-Slug (1:1) |
| `catalogRegion` | `Ancient Period` | ALxx `region` (verbatim, 1:1); identisch im Prebuilt-Roster `region` |
| `gameplayRegions` | `["Plain"]` | **TIER-2-MVP-Entscheidung:** DB3 §2.6 ("Für MVP: 'Ancient Period' → Plain (häufigster Default)") + FA3 §7 Option 3 ("alle 6 Rosters auf 'Plain' für den ersten Golden-Thread-Durchlauf"). Keine historische Autoritaet mappt die Katalog-Regionen — daher EINE Gameplay-Region je Armee als MVP. Volles Mapping = PASS_2. |
| `decision` | `tier2-mvp-default` | FA3 §7 Option 3 |
| `rationale` | je Eintrag | DB3 §2.6 / FA3 §7 |
| `source` | ALxx region-Feld | ALxx |

**Verifiziert:** 4/4 `catalogRegion`-Werte verbatim gegen die Army-List-`region`-Felder.

### 4.3 Schema-zu-Quelle-Mapping (`schemas/army-list-region-mapping.schema.json`)

| Schema-Constraint | @source |
|-------------------|---------|
| `gameplayRegions` items enum [Plain, Forest, Mountain, Desert, Steppes] | TAS §terrain-selection (5 Regionen) |
| `decisionLevel` const tier2-mvp-default | FA3 §7 Option 3 |
| `armyListId` pattern `^[0-9][a-z0-9.-]*$` | ALxx Datei-Slug-Konvention (Index-Ziffer voran) |

---

## 5. Feld-zu-Quelle-Mapping — neue Facts

| Fact-Feld | @source |
|-----------|---------|
| `factId`, `ruleset`, `kind`, `operationalType`, `status`, `provenance` | Konvention bestehender Facts (z.B. `facts/terrain-and-setup/operational.terrain-and-setup.region-compulsory.json`) |
| `statement` (Inhalt) | §2–§4 dieses Dokuments (je Fact) |
| `sources[]` | Exakte Quellen pro Fact (Daten-Tabellen, Specs, Gate-Artefakte) |
| `authorityOrder[]` | Reihenfolge der Autoritaeten (Tabelle vor Spec vor Gate-Artefakt) |
| `taskType` | resolver/adapter je Fact (vgl. Schema-Eignung in DB3 §4) |

---

## 6. Abdeckungs-Matrix (G3-Scope x Artefakt)

| DATA_BRIEF_G3 / FACT_AUDIT_G3 Gap | Artefakt | Abdeckung |
|------------------------------------|----------|:---:|
| 🔴2 Protection/Cohesion-Mapping | `data/profile-protection-cohesion-mapping.json` + Schema + Fact | ✅ 25/25 Kampf-Profile |
| 🔴6 Terrain-Datenmodell | `data/terrain-region-model.json` + Schema + Fact | ✅ Kategorien/Typen/Regionen/Matrix |
| GAP-02 Region-Mapping | `data/army-list-region-mapping.json` + Schema + Fact | ✅ MVP (4/4 Listen) |
| 🟡 GAP-03 Terrain-Groessen-Defaults | — (Implementierungs-Detail, FA3 §4.3) | 🔸 KEIN Daten-Artefakt nötig: groesster Teil = TAS §terrain-size-and-shape Constraint (im Modell als `sizeConstraint`); konkrete Default-Masse je Typ werden in src/constants gesetzt (kein erfundener Zahlenwert) |
| 🔴1 Roster→UnitInstance-Resolver | — (Engine, GATE_PLAN-Subtask) | 🔸 Code-Gate (nutzt Artefakt #1 + T7) |
| T7 BaseProfile | (bestehend, unveraendert) | 🔸 genutzt durch Resolver — kein neues Artefakt |

---

## 7. Quellen-Verzeichnis

| Quelle | Pfad | Stufe |
|--------|------|:---:|
| Regel-Tabellen (T22, T7, T72, T73, T74) | `data/tables/*.json` | 2 |
| Type→Category-Mapping | `data/troop-type-category-mapping.json` | abgeleitet 2 |
| Army-List-Kataloge | `data/army-lists/*.json` | 2 |
| Prebuilt-Roster | `data/prebuilt-armies/*.200pt.json` | 2 |
| terrain-and-setup Spec | `specs/01-regelwerk/terrain-and-setup.md` | 4 |
| troop-types Spec | `specs/01-regelwerk/troop-types.md` | 4 |
| units-and-bases Spec | `specs/01-regelwerk/units-and-bases.md` | 4 |
| DATA_BRIEF_G3 | `DATA_BRIEF_G3.md` | Gate-Artefakt |
| FACT_AUDIT_G3 | `FACT_AUDIT_G3.md` | Gate-Artefakt |
| GAME_VISION | `GAME_VISION.md` | 4 |
| Types (Protection/Category-Enum) | `src/domain/types.ts` | 7 |
| Fact-Konvention | `facts/terrain-and-setup/operational.terrain-and-setup.region-compulsory.json` u.a. | 5 |

---

## 8. Keine eigenstaendigen Regelannahmen

- **Alle Zahlenwerte** (Protection, Cohesion, Compulsory, Verfügbarkeit) stammen 1:1 aus den Tabellen (Stufe 2) — maschinell gegen die Quellen verifiziert (Kreuz-Checks in §2.3/§3.6/§4.2).
- **Zwei dokumentierte Abweichungen** (Road-Ambush per Errata Stufe 1, Village-Ambush per Spec-Detail §village + Fact F95) sind gegen die hoechste verfuegbare Autoritaet entschieden und in §3.4 offengelegt. Beide sind Kandidaten fuer einen Eintrag im FACT_MISMATCH_LOG (Road/Village-Tabelle), sofern @rules-reviewer das bestaetigt.
- **Region-Mapping** ist explizit als TIER-2-MVP-Entscheidung gekennzeichnet (DB3 §2.6 + FA3 §7 Option 3) und in GENERATED_SPECS dokumentiert — kein erfundenes historisches Mapping.
- **Keine neuen Regelwerte** (z.B. Terrain-Default-Groessen, Dismounting-Ziele, Scouting-Werte) wurden in Daten gegossen; diese bleiben Engine-Konstanten mit @rule factId-Referenz im GATE_PLAN.

---

## 8a. [0.86]-SYNC — User-PASS-Entscheidung (2026-08-05)

> Verbindliche User-Entscheidungen (1)–(10) aus `GOLDEN_ACTIONS_G3.md §[0.86]-SYNC`.
> Auswirkung auf die drei Daten-Artefakte: **KEINE Datenänderung, KEINE neuen Regelwerte** — nur MVP-Grenzen, UI-Umsetzung und Kennzeichnung eines Designwertes.

| # | User-Entscheidung | Auswirkung auf DATA_RULES-Artefakte |
|---|---|---|
| 1 | Jedes Dice-Roll = explizite Spieleraktion mit „Würfeln"-Button; gemeinsame Dice-Engine; 3D-Würfel = Pass 2/3 | Kein Daten-Artefakt betroffen. Dice-Engine = pure Engine (GATE_PLAN-Subtask), seeded & injiziert (AGENTS.md Constraint 9); §8 bleibt gültig. 3D-Rendering = PASS_2 (G3-P2-07). |
| 2 | River, Road, Village, Coastal Zone = G3-PASS_2, aber vorbereitet | §3 `terrain-region-model.json` bleibt UNVERÄNDERT (alle 14 Typen inkl. River/Coastal/Road/Village, 5 Regionen, 12×5-Matrix) — die Typen sind damit „vorbereitet" für PASS_2 (G3-P2-06). Nur die G3-Platzierungs-Interaktion entfällt. Kein Feld-/Werte-Change. |
| 3 | Battle Plan privat: relative Corps-Positionen + Flank-March + Ambush-Plan; Ambush-Inhalt = Pass 2 | Kein Daten-Artefakt betroffen. Datenmodell-Klarstellung im Setup-State (GATE_PLAN); §8 (keine eigenständigen Regelannahmen) bleibt gültig. |
| 4 | Je Ambush-Marker eigene Corps-Auswahl; mehrere Marker dürfen dasselbe Corps; Flank-March-Corps nie Ambush; ganzes Nicht-Flank-Corps in Ambush erlaubt | Beleg über F125 (Fact, unverändert) — keine Datenänderung. §3 `terrainTypes[].ambush` bleibt autoritativ für legale Ambush-Terrain-Typen. |
| 5 | Flank-March-Corps verschwindet aus links/zentrum/rechts | Kein Daten-Artefakt betroffen; F150 (Fact, unverändert) bleibt Quelle der Feld-Zuordnung. |
| 6 | Ambush-Marker-Platzierung = Pass 1; vollständige Privacy-Overlay-Funktion = Pass 2 | Kein Daten-Artefakt betroffen; F151/F152 (Facts, unverändert) bleiben Quelle für Marker-Shell-Modell. |
| 7 | Deployment: Corps-Popup → Preview-Panel + Drag-and-Drop; Korrekturen bis Abschluss; Sicherheits-Popup | Kein Daten-Artefakt betroffen (UI-Umsetzung, INTERACTION_BRIEF §DEPLOYMENT). |
| 8 | Snapping = permanente QoL, initial 0.1 UD (nicht-autoritativer Testwert), Shift umgehbar; prüft KEINE Gruppenlegalität; finale Engine-Validierung autoritativ | **NEUER DESIGNWERT 0.1 UD = User-Designentscheidung/Testkonstante, KEINE Regelquelle.** Wird NICHT in ein Daten-Artefakt gegossen (kein neuer autoritativer Wert); Implementierung als src/constants-Designwert mit Doku (vgl. §8-Konvention „keine neuen Regelwerte in Daten"). |
| 9 | Deployment-Bounding-Box nur aus platzierten Einheiten/öffentlichen Battlefield-Objekten; Flank March ohne Einfluss; spätere illegale Ambush-Platzierung nachträglich sanktionierbar | Kein Daten-Artefakt betroffen; F123 (Fact, unverändert) bleibt Quelle der Sanktions-Regel. |
| 10 | Terrain-Auswahl = Mengen-Tabelle mit +/-; 2–4 optionale + Defender-Compulsory; Auswahlreihenfolge frei, Platzierungsreihenfolge regelgebunden; Platzierungswurf via Dice-Button, danach freie legale Platzierung ohne Raster; initiale Rotation frei, Adjustment-Rotation regelgebunden | Kein Daten-Artefakt betroffen. §3 `availability[]` bleibt autoritativ für Quota; Platzierungs-/Adjustment-Regeln F58/F68/F69/F71 (Facts, unverändert) bleiben Regelquelle; die freie Platzierung ohne Raster ist eine UI-Designentscheidung, KEINE Regeländerung. |

@source: GOLDEN_ACTIONS_G3.md §[0.86]-SYNC; INTERACTION_BRIEF_G3.md; SPEC_TRACE_G3.md; PLAYABILITY_REVIEW_G3.md; AGENTS.md Constraint 9; Facts F71/F123/F125/F139/F150/F151/F152 (unverändert)

