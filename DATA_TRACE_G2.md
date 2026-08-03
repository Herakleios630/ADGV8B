# DATA_TRACE_G2 — Kanonischer Feld-Trace Contract → Schema → Roster

@gate: G2
@version: 1
@generated: 2026-08-03
@step: Pipeline [0.55] AUTO-RESOLVE — G2-DATA-A (Schema-/Contract-Trace + effectiveDate)
@scope: Contract→Schema→Roster-Feld-Trace für alle 4 Prebuilt-Roster + effectiveDate-Datenmodell (Modell-Definition, KEINE Roster-Werte)

> Zweck: Dieses Dokument zeigt für JEDES Roster-Feld den vollständigen Trace:
> Contract-Feld (Semantik) → Schema-Property (Struktur) → Konkrete Werte in allen 4 Rostern.
> Grundlage für @rules-reviewer (Feld-Herkunft), Army Builder (Feld-Validierung, optional/Pflicht)
> und Schema-Migrationen (v1.0→v2.0 Impact-Analyse).
> @source: AGENTS.md I16 (Jede Behauptung braucht @source); FACT_MISMATCH_LOG.md G2-PREMADE-5-FULL-REVIEW T2-N1

---

## §1 Trace-Methodik

### 1.1 Drei-Schichten-Modell

| Schicht | Artefakt | Beantwortet | @source |
|---------|----------|-------------|---------|
| **Contract** | `contracts/contract-roster.json` | WAS bedeutet ein Roster semantisch? (Pflicht-/Optionalfelder, Provenance, Gap-Dokumentation) | `contracts/contract-roster.json` |
| **Schema** | `schemas/prebuilt-roster.schema.json` | WIE sieht die JSON-Struktur aus? (Typen, Enum, Const, Pattern, required) | `schemas/prebuilt-roster.schema.json` |
| **Roster** | `data/prebuilt-armies/*.200pt.json` (4) | WELCHE konkreten Werte enthalten die 4 Armeen? | `data/prebuilt-armies/*.200pt.json` |

**Trennlinie (GAP-C9):** Schema-valide ≠ Contract-konform. Das Schema validiert nur strukturelle
Integrität (optional gehalten für Provenance-Felder); der Contract verlangt `contractVersion`,
`generatedBy`, `generatedAt` als PFLICHT — der Builder validiert die Contract-Konformität zur Laufzeit.

### 1.2 Trace-Tabellen-Struktur

- **§2 Contract→Schema:** Eine Tabelle mit SPALTEN `Contract-Feld | contract-roster.json § |
  Schema-Property | Schema-Typ | Schema required? | Beschreibung`. Jede Zeile trägt die beiden
  Modell-@source-Verweise über die Spalten 2 (Contract-Abschnitt) und 3 (Schema-Property-Pfad);
  die Beschreibung ergänzt Daten-Quellen (AL/T81T/AC/S200) wo fachlich relevant.
- **§3 Schema→Roster:** Vier Abschnitte (Assyrian, Bedouin, Phoenician, Indus), je eine Tabelle
  mit SPALTEN `Feld | Schema-Constraint | Wert im Roster | @source (Katalog/Tabelle/Spec) | OK?`.
  Die **4. Spalte IST der @source-Verweis** (Sigel + Feld, z.B. `AL09 commandValue`, `T81T`,
  `S200 §project-default`) — jedes Feld trägt dort seinen Quellen-Nachweis. Sigel siehe §5.
- **§4 Constraint-Trace:** Cross-Field-Constraints, die Schema/Contract NICHT maschinell prüfen.
  Spalte "Geprüft durch" IST der @source-Verweis (Dokument/Ort, der den Constraint durchsetzt).
- **§5 Quellen-Verzeichnis:** Alle zitierten Quellen mit Pfad + Stufe (analog `DATA_RULES_G2.md` §6).

---

## §2 Contract→Schema Feld-Trace

> **@source jeder Zeile:** Spalte 2 → `contracts/contract-roster.json` (Feld-Abschnitt);
> Spalte 3 → `schemas/prebuilt-roster.schema.json` (Property-Pfad).
> "Schema required?" = Feld im Schema-`required`-Array bzw. im `required`-Array des Eltern-Objekts.

| Contract-Feld | contract-roster.json § | Schema-Property | Schema-Typ | Schema required? | Beschreibung |
|---------------|------------------------|-----------------|-----------|:---:|--------------|
| `rosterId` | `requiredFields` | `rosterId` | string | ✅ | Stabile eindeutige Id; pattern `^[a-z][a-z0-9.-]*$`; Konvention `roster.{armyListId}.{points}` @source GENERATED_SPECS.md §Prebuilt-Roster (TIER 2) |
| `armyListId` | `requiredFields` | `armyListId` | string | ✅ | Exakter Katalog-Datei-Slug; pattern `^[a-z0-9][a-z0-9.-]*$`; @source `data/army-lists/<armyListId>.json` |
| `armyName` | `requiredFields` | `armyName` | string | ✅ | Display-Name 1:1 aus Katalog `listName`; @source `data/army-lists/<armyListId>.json` |
| `dateRange` | `requiredFields` | `dateRange` | string | ✅ | KATALOG-Zeitraum (z.B. "1000 - 330 BC") — NICHT das effectiveDate; @source AL `dateRange` |
| `region` | `requiredFields` | `region` | string | ✅ | Geografische Region; @source AL `region` |
| `commandValue` | `requiredFields` | `commandValue` | integer | ✅ | Command-Value (minimum 0); @source AL `commandValue`; Initiative-Nutzung G2 |
| `points` | `requiredFields` | `points` | const 200 | ✅ | Standard-200-Budget; @source `standard-200.md` §project-default, `army-composition.md` §budget |
| `format` | `requiredFields` | `format` | const "standard-200" | ✅ | Format-Profil; @source `standard-200.md` §project-default |
| `schemaVersion` | `requiredFields` | `schemaVersion` | const "1.0" | ✅ | JSON-Validierungs-Layer (nicht Contract-Version); @source Schema |
| `contractVersion` | `requiredFields` + `provenanceModel` | `contractVersion` | string | ❌ (Contract: PFLICHT) | Semantischer Contract-Layer; @source `contracts/contract-roster.json` §provenanceModel; GAP-C3 (TIER-2 Versionierung), GAP-C9 (Schema-optional vs. Contract-Pflicht) |
| `generatedBy` | `requiredFields` + `provenanceModel` | `generatedBy` | string (enum) | ❌ (Contract: PFLICHT) | `prebuilt` / `army-builder`; @source `contracts/contract-roster.json` §provenanceModel; GAP-C4 (Enum = Contract-Design) |
| `generatedAt` | `requiredFields` + `provenanceModel` | `generatedAt` | string | ❌ (Contract: PFLICHT) | ISO 8601 date-time; @source `contracts/contract-roster.json` §provenanceModel (format date-time); GAP-C5 (G1-Roster ohne Original-Datum), TIER-2 Midnight-UTC-Default (@source GENERATED_SPECS.md §Roster-Contract) |
| `releaseId` | `optionalFields` + `provenanceModel` | `releaseId` | string | ❌ (Contract: EMPFOHLEN) | Ruleset-Release; GAP-C6; @source `contracts/contract-army-lists.json` (releaseId) |
| `isReadOnly` | `optionalFields` + `provenanceModel` | `isReadOnly` | boolean | ❌ (Contract: EMPFOHLEN) | Template-Flag; `generatedBy: "prebuilt"` → `true`; @source `contracts/contract-roster.json` §provenanceModel; GAP-C7 (reine Contract-Semantik) |
| `camp.type` | `requiredFields` (camp) | `camp.type` | string (enum) | ✅ | `standard` / `fortified` / `sacred`; @source `standard-200.md` §project-default, `Table_Page_81_Top.json` |
| `camp.cost` | `requiredFields` (camp) | `camp.cost` | integer | ✅ | minimum 0; @source `Table_Page_81_Top.json` (Fortified 6 / Sacred 2 bei 200 Pkt; Standard implizit 0) |
| `corps[].corpsId` | `requiredFields` (corps) | `corps[].corpsId` | string (enum) | ✅ | `left` / `centre` / `right`; @source `army-composition.md` §structure |
| `corps[].name` | `requiredFields` (corps) | `corps[].name` | string | ✅ | Lesbarer Corps-Name; @source Roster-Wert (keine Regel-Autorität, reines Anzeige-Feld) |
| `corps[].commander.quality` | `requiredFields` (corps) | `corps[].commander.quality` | string (enum) | ✅ | `ordinary` / `competent` / `brilliant`; @source `Table_Page_81_Top.json` |
| `corps[].commander.isCic` | `requiredFields` (corps) | `corps[].commander.isCic` | boolean | ✅ | Genau 1× `true` pro Roster (Cross-Field §4); @source `army-composition.md` §commander-in-chief |
| `corps[].commander.cost` | `requiredFields` (corps) | `corps[].commander.cost` | integer | ✅ | minimum 0; @source `Table_Page_81_Top.json` (Ordinary 0, Competent 3, Brilliant 6) |
| `corps[].units[].entryName` | `requiredFields` (corps) | `corps[].units[].entryName` | string | ✅ | 1:1 Katalog `troops[].entry`; @source `data/army-lists/<armyListId>.json` |
| `corps[].units[].profileType` | `requiredFields` (corps) | `corps[].units[].profileType` | string | ✅ | 1:1 Katalog `troops[].profiles[].type`; @source `data/army-lists/<armyListId>.json` |
| `corps[].units[].category` | `requiredFields` (corps) | `corps[].units[].category` | string (enum 13) | ✅ | `LI/LMI/MI/HI/WWg/Art/LH/Cv/HCh/Ct/Kn/SCh/El`; @source `data/troop-type-category-mapping.json`, `troop-types.md` §category |
| `corps[].units[].quality` | `requiredFields` (corps) | `corps[].units[].quality` | string (enum 3) | ✅ | `mediocre` / `ordinary` / `elite`; @source AL `profiles[].quality`, `troop-types.md` §quality |
| `corps[].units[].points` | `requiredFields` (corps) | `corps[].units[].points` | integer | ✅ | per-unit, minimum 0; Katalog-Profilpunkte autoritativ (inkl. bepreister Optionen); @source AL `profiles[].points`, Konsistenz T81M/T81B (§4) |
| `corps[].units[].count` | `requiredFields` (corps) | `corps[].units[].count` | integer | ✅ | minimum 1; muss in Katalog-`sharedPool{min,max}` liegen (Cross-Field §4); @source `data/army-lists/<armyListId>.json` `troops[].sharedPool` |
| `pointBreakdown.units` | `requiredFields` | `pointBreakdown.units` | integer | ✅ | Σ(points × count) über alle Corps; @source Roster-Werte aus §3 (Katalog-Profilpunkte, Stufe 2) |
| `pointBreakdown.commanders` | `requiredFields` | `pointBreakdown.commanders` | integer | ✅ | Σ Commander-Kosten; @source `Table_Page_81_Top.json` |
| `pointBreakdown.camp` | `requiredFields` | `pointBreakdown.camp` | integer | ✅ | Camp-Kosten; @source `standard-200.md` §project-default |
| `pointBreakdown.total` | `requiredFields` | `pointBreakdown.total` | const 200 | ✅ | units + commanders + camp = 200 (Cross-Field §4); @source `army-composition.md` §budget |
| `sources[].sourceId` | `requiredFields` (sources) | `sources[].sourceId` | string | ✅ | Autoritäts-Identifikator; @source Schema `sources[].sourceId` (Werte in §3 je Roster) |
| `sources[].location` | `requiredFields` (sources) | `sources[].location` | string | ❌ | Detaillokation innerhalb der Quelle; @source Schema `sources[].location` |
| `sources[].sourceType` | `requiredFields` (sources) | `sources[].sourceType` | string (enum) | ✅ | `army-list` / `data-table` / `operation-spec` / `fact` / `data`; @source Schema `sources[].sourceType` (Enum aus DATA_RULES_G1.md §1, consistent mit facts sourceType-Vokabular) |
| **NEU: `effectiveDate.{year,month,day}`** | `optionalFields` (NEU in Card A) | `effectiveDate` | object | ❌ (optional) | Konkretes Spieler-Datum für diesen Roster-Build. `year` = negative Integer (BC): `-935` = 935 BC; `from`/`ab` = inklusiv, `after` = exklusiv, `von-bis` = inklusiv beider Jahre; Vergleich `-935 < -550` → 935 BC ist FRÜHER als 550 BC (weniger negativ = später). `month`/`day` nullable. @source User-Vorgabe ("Spieler wählt mindestens ein konkretes Jahr; month/day nullable vorbereiten"); FACT_MISMATCH_LOG.md T2-N1, U-REPL-5 |
| **NEU: `rosterOptions[]`** | geplant (Cards B/C/D) | — (noch NICHT im Schema) | array (geplant) | ❌ (geplant) | Strukturierte getroffene/abgelehnte Entscheidungen (replacement, upgrades, downgrades, add armour/stakes/support). Card A definiert NUR das Trace-Gerüst; konkrete Struktur+Werte folgen in Card B/C/D. @source FACT_MISMATCH_LOG.md T2-N3/T2-N4, U-REPL-4 |

---

## §3 Schema→Roster Wert-Trace

> Spalten: `Feld | Schema-Constraint | Wert im Roster | @source (Katalog/Tabelle/Spec) | OK?`
> Sigel: AL09/AL17/AL32/AL34 = Katalog-Dateien (Stufe 2), T81T/T81M/T81B = `Table_Page_81_*.json`,
> AC = `army-composition.md`, S200 = `standard-200.md`, Mapping = `data/troop-type-category-mapping.json`.
> `effectiveDate`/`rosterOptions[]`: in Card B für BEDOUIN, in Card D für ASSYRIAN + INDUS VALLEY
> mit konkreten Werten gesetzt; Phoenician (Card C) = 3 datierte Roster in §3.5–§3.7; das alte
> Phoenician-Roster (§3.3) ist DEPRECATED/INVALID (ersetzt durch Early/Late/Middle).

### 3.1 Assyrian Empire and Sargonid (`09-assyrian-empire-sargonid.200pt.json`)

| Feld | Schema-Constraint | Wert im Roster | @source (Katalog/Tabelle/Spec) | OK? |
|------|-------------------|----------------|-------------------------------|:---:|
| `rosterId` | pattern `^[a-z][a-z0-9.-]*$` | `roster.09-assyrian-empire-sargonid.200` | GENERATED_SPECS.md §Prebuilt-Roster (Konvention, TIER 2) | ✅ |
| `armyListId` | pattern `^[a-z0-9][a-z0-9.-]*$` | `09-assyrian-empire-sargonid` | `data/army-lists/09-assyrian-empire-sargonid.json` (Stufe 2) | ✅ |
| `armyName` | string | `Assyrian Empire and Sargonid` | AL09 `listName` | ✅ |
| `dateRange` | string | `745 - 609 BC` | AL09 `dateRange` | ✅ |
| `region` | string | `Ancient Period` | AL09 `region` | ✅ |
| `commandValue` | integer ≥ 0 | `6` | AL09 `commandValue` | ✅ |
| `points` | const 200 | `200` | S200 §project-default; AC §budget | ✅ |
| `format` | const "standard-200" | `standard-200` | S200 §project-default | ✅ |
| `schemaVersion` | const "1.0" | `1.0` | `schemas/prebuilt-roster.schema.json` | ✅ |
| `contractVersion` | string (Schema optional) | `1.0` | `contracts/contract-roster.json`; GENERATED_SPECS.md §Roster-Contract | ✅ |
| `generatedBy` | enum (Schema optional) | `prebuilt` | `contracts/contract-roster.json` §provenanceModel | ✅ |
| `generatedAt` | string (Schema optional) | `2026-08-03T00:00:00Z` | `contracts/contract-roster.json` (format date-time); GENERATED_SPECS.md §Roster-Contract (TIER-2 Midnight UTC) | ✅ |
| `releaseId` | string (optional) | `standard-200-core-r1` | `contracts/contract-army-lists.json` (releaseId) | ✅ |
| `isReadOnly` | boolean (optional) | `true` | `contracts/contract-roster.json` §provenanceModel (prebuilt → true) | ✅ |
| `corps` Länge + `corpsId` | minItems/maxItems 3, enum | `3` → left / centre / right | AC §structure ("three corps") | ✅ |
| `corps[].commander` quality+cost | enum + integer ≥ 0 | left/right `ordinary` 0, centre `competent` 3 | T81T rows Ordinary (0) / Competent (3 at 200 pts) | ✅ |
| `corps[].commander.isCic` | boolean | genau 1× `true` (centre) | AC §commander-in-chief | ✅ |
| `camp.type` | enum | `standard` | S200 §project-default (mandatory camp, standard free) | ✅ |
| `camp.cost` | integer ≥ 0 | `0` | S200 §project-default (standard camp free) | ✅ |
| `pointBreakdown.units` | integer ≥ 0 | `197` | DATA_RULES_G1.md §3/§4 (Σ points×count; 11/11 Profil-Konsistenz T81M/T81B) | ✅ |
| `pointBreakdown.commanders` | integer ≥ 0 | `3` | T81T (Competent 3) | ✅ |
| `pointBreakdown.camp` | integer ≥ 0 | `0` | S200 §project-default | ✅ |
| `pointBreakdown.total` | const 200 | `200` | AC §budget; Schema const | ✅ |
| `sources[]` | minItems 1, enum sourceType | `5` Einträge (army-list, T81T, AC, S200, Mapping) | DATA_RULES_G1.md §2.6 | ✅ |
| `effectiveDate` | object (NEU, optional) | `{ "year": -745, "month": null, "day": null }` (745 BC) | kein Dated-Constraint in AL09 → frühestes Katalog-Datum -745 (TIER 2, @source NONE); FACT_MISMATCH_LOG.md T2-N1; GENERATED_SPECS.md §Assyrian-Option-Trace; DATA_RULES_G2.md §9.1 | ✅ |
| `rosterOptions[]` | array (NEU, optional) | `14` Einträge: 2 upgrades (0×, max 4/2), 7 profile-choices (0/2/0/6 + HS-mixed 0 + 1 Javelinmen profile-choice 1× + 1 Line-infantry-MS-identity 2×), 3 add-support (0×), 1 add-armour (0×), 1 downgrade (0×) | FACT_MISMATCH_LOG.md T2-N3/T2-N4; DATA_RULES_G2.md §9.2; GENERATED_SPECS.md §Assyrian-Option-Trace | ✅ |

### 3.2 Ancient Bedouin (`17-ancient-bedouin.200pt.json`)

| Feld | Schema-Constraint | Wert im Roster | @source (Katalog/Tabelle/Spec) | OK? |
|------|-------------------|----------------|-------------------------------|:---:|
| `rosterId` | pattern `^[a-z][a-z0-9.-]*$` | `roster.17-ancient-bedouin.200` | GENERATED_SPECS.md §Prebuilt-Roster (Konvention, TIER 2) | ✅ |
| `armyListId` | pattern `^[a-z0-9][a-z0-9.-]*$` | `17-ancient-bedouin` | `data/army-lists/17-ancient-bedouin.json` (Stufe 2) | ✅ |
| `armyName` | string | `Ancient Bedouin` | AL17 `listName` | ✅ |
| `dateRange` | string | `3000 - 300 BC` | AL17 `dateRange` | ✅ |
| `region` | string | `Middle East` | AL17 `region` | ✅ |
| `commandValue` | integer ≥ 0 | `2` | AL17 `commandValue` | ✅ |
| `points` | const 200 | `200` | S200 §project-default; AC §budget | ✅ |
| `format` | const "standard-200" | `standard-200` | S200 §project-default | ✅ |
| `schemaVersion` | const "1.0" | `1.0` | `schemas/prebuilt-roster.schema.json` | ✅ |
| `contractVersion` | string (Schema optional) | `1.0` | `contracts/contract-roster.json`; GENERATED_SPECS.md §Roster-Contract | ✅ |
| `generatedBy` | enum (Schema optional) | `prebuilt` | `contracts/contract-roster.json` §provenanceModel | ✅ |
| `generatedAt` | string (Schema optional) | `2026-08-03T00:00:00Z` | `contracts/contract-roster.json` (format date-time); GENERATED_SPECS.md §Roster-Contract (TIER-2 Midnight UTC) | ✅ |
| `releaseId` | string (optional) | `standard-200-core-r1` | `contracts/contract-army-lists.json` (releaseId) | ✅ |
| `isReadOnly` | boolean (optional) | `true` | `contracts/contract-roster.json` §provenanceModel (prebuilt → true) | ✅ |
| `corps` Länge + `corpsId` | minItems/maxItems 3, enum | `3` → left / centre / right | AC §structure ("three corps") | ✅ |
| `corps[].commander` quality+cost | enum + integer ≥ 0 | left/right `ordinary` 0, centre `competent` 3 | T81T rows Ordinary (0) / Competent (3 at 200 pts) | ✅ |
| `corps[].commander.isCic` | boolean | genau 1× `true` (centre) | AC §commander-in-chief | ✅ |
| `camp.type` | enum | `standard` | S200 §project-default (mandatory camp, standard free) | ✅ |
| `camp.cost` | integer ≥ 0 | `0` | S200 §project-default (standard camp free) | ✅ |
| `pointBreakdown.units` | integer ≥ 0 | `197` | DATA_RULES_G1.md §3/§4 (Σ points×count; 6/6 Profil-Konsistenz T81M/T81B) | ✅ |
| `pointBreakdown.commanders` | integer ≥ 0 | `3` | T81T (Competent 3) | ✅ |
| `pointBreakdown.camp` | integer ≥ 0 | `0` | S200 §project-default | ✅ |
| `pointBreakdown.total` | const 200 | `200` | AC §budget; Schema const | ✅ |
| `sources[]` | minItems 1, enum sourceType | `5` Einträge (army-list, T81T, AC, S200, Mapping) | DATA_RULES_G1.md §2.6 | ✅ |
| `effectiveDate` | object (NEU, optional) | `{ "year": -999, "month": null, "day": null }` (999 BC) | User-Semantik `after` 1000 BC = exklusiv → 999 BC = erstes legales Jahr (Camels); GENERATED_SPECS.md §Bedouin-Replacement (GAP-C14); FACT_MISMATCH_LOG.md U-REPL-2/U-REPL-5 | ✅ |
| `rosterOptions[]` | array (NEU, optional) | `6` Einträge: replace-some 4×, downgrade 0× (Foot/Bowmen/tethered), profile-choice 9×, add-stakes 0× | FACT_MISMATCH_LOG.md T2-N3/T2-N4, U-REPL-3; DATA_RULES_G2.md §7; GENERATED_SPECS.md §Bedouin-Replacement | ✅ |

### 3.3 Phoenicians of Cyprus (`32-phoenicians-of-cyprus.200pt.INVALID.json`) — ⚠️ DEPRECATED

> **DEPRECATED (Card C, 2026-08-03):** Dieses Roster enthielt Sardinier/Spanier (800–550 BC)
> UND griechische Söldner (from 353 BC) — zeitlich disjunkt, kein Einzeldatum möglich
> (@source `FACT_MISMATCH_LOG.md` G2-PREMADE-5-FULL-REVIEW, 🔴 TIER-1-BLOCKER). Es wurde durch
> 3 datierte Roster ersetzt (Early -935 / Late -600 / Middle -334, siehe §3.5–§3.7) und zu
> `32-phoenicians-of-cyprus.200pt.INVALID.json` umbenannt (Extension verhindert versehentliches
> Laden). Die Zeilen unten dokumentieren den historischen IST-Zustand — KEINE gültige Roster-Quelle mehr.

| Feld | Schema-Constraint | Wert im Roster | @source (Katalog/Tabelle/Spec) | OK? |
|------|-------------------|----------------|-------------------------------|:---:|
| `rosterId` | pattern `^[a-z][a-z0-9.-]*$` | `roster.32-phoenicians-of-cyprus.200` | GENERATED_SPECS.md §Prebuilt-Roster (Konvention, TIER 2) | ⚠️ DEPRECATED |
| `armyListId` | pattern `^[a-z0-9][a-z0-9.-]*$` | `32-phoenicians-of-cyprus` | `data/army-lists/32-phoenicians-of-cyprus.json` (Stufe 2) | ✅ |
| `armyName` | string | `Phoenicians of Cyprus` | AL32 `listName` | ✅ |
| `dateRange` | string | `1000 - 330 BC` | AL32 `dateRange` | ✅ |
| `region` | string | `Early Europe` | AL32 `region` | ✅ |
| `commandValue` | integer ≥ 0 | `3` | AL32 `commandValue` | ✅ |
| `points` | const 200 | `200` | S200 §project-default; AC §budget | ✅ |
| `format` | const "standard-200" | `standard-200` | S200 §project-default | ✅ |
| `schemaVersion` | const "1.0" | `1.0` | `schemas/prebuilt-roster.schema.json` | ✅ |
| `contractVersion` | string (Schema optional) | `1.0` | `contracts/contract-roster.json`; GENERATED_SPECS.md §Roster-Contract | ✅ |
| `generatedBy` | enum (Schema optional) | `prebuilt` | `contracts/contract-roster.json` §provenanceModel | ✅ |
| `generatedAt` | string (Schema optional) | `2026-08-03T00:00:00Z` | `contracts/contract-roster.json` (format date-time); GENERATED_SPECS.md §Roster-Contract (TIER-2 Midnight UTC) | ✅ |
| `releaseId` | string (optional) | `standard-200-core-r1` | `contracts/contract-army-lists.json` (releaseId) | ✅ |
| `isReadOnly` | boolean (optional) | `true` | `contracts/contract-roster.json` §provenanceModel (prebuilt → true) | ✅ |
| `corps` Länge + `corpsId` | minItems/maxItems 3, enum | `3` → left / centre / right | AC §structure ("three corps") | ✅ |
| `corps[].commander` quality+cost | enum + integer ≥ 0 | left/right `ordinary` 0, centre `competent` 3 | T81T rows Ordinary (0) / Competent (3 at 200 pts) | ✅ |
| `corps[].commander.isCic` | boolean | genau 1× `true` (centre) | AC §commander-in-chief | ✅ |
| `camp.type` | enum | `standard` | S200 §project-default (mandatory camp, standard free) | ✅ |
| `camp.cost` | integer ≥ 0 | `0` | S200 §project-default (standard camp free) | ✅ |
| `pointBreakdown.units` | integer ≥ 0 | `197` | DATA_RULES_G2.md §3.1/§4.1 (Σ points×count; 11/11 Profil-Konsistenz T81M/T81B) | ✅ |
| `pointBreakdown.commanders` | integer ≥ 0 | `3` | T81T (Competent 3) | ✅ |
| `pointBreakdown.camp` | integer ≥ 0 | `0` | S200 §project-default | ✅ |
| `pointBreakdown.total` | const 200 | `200` | AC §budget; Schema const | ✅ |
| `sources[]` | minItems 1, enum sourceType | `5` Einträge (army-list, T81T, AC, S200, Mapping) | DATA_RULES_G2.md §2.6 | ✅ |
| `effectiveDate` | object (NEU, optional) | **FEHLT** — implizites Datum 353–330 BC (Griechen "from 353 BC"); ⚠️ Sardinier/Spanier (800–550 BC) disjunkt → BLOCKER dokumentiert | FACT_MISMATCH_LOG.md T2-N1; **BLOCKER aufgelöst in Card C (§3.5–§3.7)** | ⚠️ DEPRECATED |
| `rosterOptions[]` | array (geplant) | **FEHLT** — HCh replace-all, HI replace-some, Griechen-Minimum nicht maschinell tracebar | FACT_MISMATCH_LOG.md T2-N5, U-REPL-4; **Werte in Card C (§3.5–§3.7)** | ⚠️ DEPRECATED |

### 3.4 Indus Valley (`34-indus-valley.200pt.json`)

| Feld | Schema-Constraint | Wert im Roster | @source (Katalog/Tabelle/Spec) | OK? |
|------|-------------------|----------------|-------------------------------|:---:|
| `rosterId` | pattern `^[a-z][a-z0-9.-]*$` | `roster.34-indus-valley.200` | GENERATED_SPECS.md §Prebuilt-Roster (Konvention, TIER 2) | ✅ |
| `armyListId` | pattern `^[a-z0-9][a-z0-9.-]*$` | `34-indus-valley` | `data/army-lists/34-indus-valley.json` (Stufe 2) | ✅ |
| `armyName` | string | `Indus Valley` | AL34 `listName` | ✅ |
| `dateRange` | string | `2700 - 1500 BC` | AL34 `dateRange` | ✅ |
| `region` | string | `Early Asia, Indian` | AL34 `region` | ✅ |
| `commandValue` | integer ≥ 0 | `3` | AL34 `commandValue` | ✅ |
| `points` | const 200 | `200` | S200 §project-default; AC §budget | ✅ |
| `format` | const "standard-200" | `standard-200` | S200 §project-default | ✅ |
| `schemaVersion` | const "1.0" | `1.0` | `schemas/prebuilt-roster.schema.json` | ✅ |
| `contractVersion` | string (Schema optional) | `1.0` | `contracts/contract-roster.json`; GENERATED_SPECS.md §Roster-Contract | ✅ |
| `generatedBy` | enum (Schema optional) | `prebuilt` | `contracts/contract-roster.json` §provenanceModel | ✅ |
| `generatedAt` | string (Schema optional) | `2026-08-03T00:00:00Z` | `contracts/contract-roster.json` (format date-time); GENERATED_SPECS.md §Roster-Contract (TIER-2 Midnight UTC) | ✅ |
| `releaseId` | string (optional) | `standard-200-core-r1` | `contracts/contract-army-lists.json` (releaseId) | ✅ |
| `isReadOnly` | boolean (optional) | `true` | `contracts/contract-roster.json` §provenanceModel (prebuilt → true) | ✅ |
| `corps` Länge + `corpsId` | minItems/maxItems 3, enum | `3` → left / centre / right | AC §structure ("three corps") | ✅ |
| `corps[].commander` quality+cost | enum + integer ≥ 0 | left/right `ordinary` 0, centre `competent` 3 | T81T rows Ordinary (0) / Competent (3 at 200 pts) | ✅ |
| `corps[].commander.isCic` | boolean | genau 1× `true` (centre) | AC §commander-in-chief | ✅ |
| `camp.type` | enum | `standard` | S200 §project-default (mandatory camp, standard free) | ✅ |
| `camp.cost` | integer ≥ 0 | `0` | S200 §project-default (standard camp free) | ✅ |
| `pointBreakdown.units` | integer ≥ 0 | `197` | DATA_RULES_G2.md §3.2/§4.2 (Σ points×count; 10/10 Profil-Konsistenz T81M/T81B) | ✅ |
| `pointBreakdown.commanders` | integer ≥ 0 | `3` | T81T (Competent 3) | ✅ |
| `pointBreakdown.camp` | integer ≥ 0 | `0` | S200 §project-default | ✅ |
| `pointBreakdown.total` | const 200 | `200` | AC §budget; Schema const | ✅ |
| `sources[]` | minItems 1, enum sourceType | `5` Einträge (army-list, T81T, AC, S200, Mapping) | DATA_RULES_G2.md §2.6 | ✅ |
| `effectiveDate` | object (NEU, optional) | `{ "year": -2700, "month": null, "day": null }` (2700 BC) | alle Einheiten undatiert → frühestes Katalog-Datum -2700 (TIER 2, @source NONE); FACT_MISMATCH_LOG.md T2-N1; DATA_RULES_G2.md §2.6, §10.1; GENERATED_SPECS.md §Indus-Valley-Option-Trace | ✅ |
| `rosterOptions[]` | array (NEU, optional) | `7` Einträge: 3 downgrades (0×), 1 profil-selektiver downgrade (0×, exclusions ["Light infantry javelin"]), 1 profile-choice (2× Hill tribesmen), 2 Guardsmen profile-choices (2× MS 2HW + 2× MSp) | FACT_MISMATCH_LOG.md T2-N4; DATA_RULES_G2.md §10.2; GENERATED_SPECS.md §Indus-Valley-Option-Trace | ✅ |

### 3.5 Phoenicians of Cyprus — Early (`32-phoenicians-of-cyprus-early.200pt.json`)

| Feld | Schema-Constraint | Wert im Roster | @source (Katalog/Tabelle/Spec) | OK? |
|------|-------------------|----------------|-------------------------------|:---:|
| `rosterId` | pattern `^[a-z][a-z0-9.-]*$` | `roster.32-phoenicians-of-cyprus-early.200` | GENERATED_SPECS.md §Phoenician-Early-Roster (Konvention, TIER 2) | ✅ |
| `armyListId` | pattern `^[a-z0-9][a-z0-9.-]*$` | `32-phoenicians-of-cyprus` | `data/army-lists/32-phoenicians-of-cyprus.json` (Stufe 2) | ✅ |
| `armyName` | string | `Phoenicians of Cyprus (Early)` | AL32 `listName` + Card-C-Zeitraum-Suffix | ✅ |
| `dateRange` | string | `1000 - 330 BC` | AL32 `dateRange` (Katalog-Wert, unverändert) | ✅ |
| `region` | string | `Early Europe` | AL32 `region` | ✅ |
| `commandValue` | integer ≥ 0 | `3` | AL32 `commandValue` | ✅ |
| `points` | const 200 | `200` | S200 §project-default; AC §budget | ✅ |
| `format` | const "standard-200" | `standard-200` | S200 §project-default | ✅ |
| `schemaVersion` | const "1.0" | `1.0` | `schemas/prebuilt-roster.schema.json` | ✅ |
| `contractVersion` | string (Schema optional) | `1.0` | `contracts/contract-roster.json`; GENERATED_SPECS.md §Roster-Contract | ✅ |
| `generatedBy` | enum (Schema optional) | `prebuilt` | `contracts/contract-roster.json` §provenanceModel | ✅ |
| `generatedAt` | string (Schema optional) | `2026-08-03T00:00:00Z` | `contracts/contract-roster.json` (format date-time); GENERATED_SPECS.md §Roster-Contract (TIER-2 Midnight UTC) | ✅ |
| `releaseId` | string (optional) | `standard-200-core-r1` | `contracts/contract-army-lists.json` (releaseId) | ✅ |
| `isReadOnly` | boolean (optional) | `true` | `contracts/contract-roster.json` §provenanceModel (prebuilt → true) | ✅ |
| `corps` Länge + `corpsId` | minItems/maxItems 3, enum | `3` → left / centre / right | AC §structure ("three corps") | ✅ |
| `corps[].commander` quality+cost | enum + integer ≥ 0 | left/right `ordinary` 0, centre `competent` 3 | T81T rows Ordinary (0) / Competent (3 at 200 pts) | ✅ |
| `corps[].commander.isCic` | boolean | genau 1× `true` (centre) | AC §commander-in-chief | ✅ |
| `camp.type` | enum | `standard` | S200 §project-default (mandatory camp, standard free) | ✅ |
| `camp.cost` | integer ≥ 0 | `0` | S200 §project-default (standard camp free) | ✅ |
| `pointBreakdown.units` | integer ≥ 0 | `197` | Card C §8.5 (Σ points×count; 5/5 Pools ✅) | ✅ |
| `pointBreakdown.commanders` | integer ≥ 0 | `3` | T81T (Competent 3) | ✅ |
| `pointBreakdown.camp` | integer ≥ 0 | `0` | S200 §project-default | ✅ |
| `pointBreakdown.total` | const 200 | `200` | AC §budget; Schema const | ✅ |
| `sources[]` | minItems 1, enum sourceType | `5` Einträge (army-list, T81T, AC, S200, Mapping) | DATA_RULES_G2.md §2.6 | ✅ |
| `effectiveDate` | object (NEU, optional) | `{ "year": -935, "month": null, "day": null }` (935 BC) | Card C: Early 935 BC; KEINE dated constraints aktiv (`after` -900 exklusiv: -935 < -900) | ✅ |
| `rosterOptions[]` | array (NEU, optional) | `7` Einträge: replace-all 0× (HCh, nicht aktiv), upgrade 0× (elite), add-armour 0×, profile-choice 9× (MS→MSp), profile-choice 1× (Bowmen→LI bow), replace-some 0× (HI, nicht aktiv), profile-choice 0× (Sardinier, nicht aktiv) | Card C §8.2/§8.3; DATA_RULES_G2.md §8 | ✅ |

### 3.6 Phoenicians of Cyprus — Late (`32-phoenicians-of-cyprus-late.200pt.json`)

| Feld | Schema-Constraint | Wert im Roster | @source (Katalog/Tabelle/Spec) | OK? |
|------|-------------------|----------------|-------------------------------|:---:|
| `rosterId` | pattern `^[a-z][a-z0-9.-]*$` | `roster.32-phoenicians-of-cyprus-late.200` | GENERATED_SPECS.md §Phoenician-Late-Roster (Konvention, TIER 2) | ✅ |
| `armyListId` | pattern `^[a-z0-9][a-z0-9.-]*$` | `32-phoenicians-of-cyprus` | `data/army-lists/32-phoenicians-of-cyprus.json` (Stufe 2) | ✅ |
| `armyName` | string | `Phoenicians of Cyprus (Late)` | AL32 `listName` + Card-C-Zeitraum-Suffix | ✅ |
| `dateRange` | string | `1000 - 330 BC` | AL32 `dateRange` (Katalog-Wert, unverändert) | ✅ |
| `region` | string | `Early Europe` | AL32 `region` | ✅ |
| `commandValue` | integer ≥ 0 | `3` | AL32 `commandValue` | ✅ |
| `points` | const 200 | `200` | S200 §project-default; AC §budget | ✅ |
| `format` | const "standard-200" | `standard-200` | S200 §project-default | ✅ |
| `schemaVersion` | const "1.0" | `1.0` | `schemas/prebuilt-roster.schema.json` | ✅ |
| `contractVersion` | string (Schema optional) | `1.0` | `contracts/contract-roster.json`; GENERATED_SPECS.md §Roster-Contract | ✅ |
| `generatedBy` | enum (Schema optional) | `prebuilt` | `contracts/contract-roster.json` §provenanceModel | ✅ |
| `generatedAt` | string (Schema optional) | `2026-08-03T00:00:00Z` | `contracts/contract-roster.json` (format date-time); GENERATED_SPECS.md §Roster-Contract (TIER-2 Midnight UTC) | ✅ |
| `releaseId` | string (optional) | `standard-200-core-r1` | `contracts/contract-army-lists.json` (releaseId) | ✅ |
| `isReadOnly` | boolean (optional) | `true` | `contracts/contract-roster.json` §provenanceModel (prebuilt → true) | ✅ |
| `corps` Länge + `corpsId` | minItems/maxItems 3, enum | `3` → left / centre / right | AC §structure ("three corps") | ✅ |
| `corps[].commander` quality+cost | enum + integer ≥ 0 | left/right `ordinary` 0, centre `competent` 3 | T81T rows Ordinary (0) / Competent (3 at 200 pts) | ✅ |
| `corps[].commander.isCic` | boolean | genau 1× `true` (centre) | AC §commander-in-chief | ✅ |
| `camp.type` | enum | `standard` | S200 §project-default (mandatory camp, standard free) | ✅ |
| `camp.cost` | integer ≥ 0 | `0` | S200 §project-default (standard camp free) | ✅ |
| `pointBreakdown.units` | integer ≥ 0 | `197` | Card C §8.5 (Σ points×count; 11/11 Pools ✅) | ✅ |
| `pointBreakdown.commanders` | integer ≥ 0 | `3` | T81T (Competent 3) | ✅ |
| `pointBreakdown.camp` | integer ≥ 0 | `0` | S200 §project-default | ✅ |
| `pointBreakdown.total` | const 200 | `200` | AC §budget; Schema const | ✅ |
| `sources[]` | minItems 1, enum sourceType | `5` Einträge (army-list, T81T, AC, S200, Mapping) | DATA_RULES_G2.md §2.6 | ✅ |
| `effectiveDate` | object (NEU, optional) | `{ "year": -600, "month": null, "day": null }` (600 BC) | Card C: Late 600 BC; aktiv: HCh replace-all (after -900), MCv (after -900), Sardinier/Spanier (-600 ∈ [-800,-550]), HI replace-some (after -680); Griechen/Art NICHT aktiv (vor -353/-350) | ✅ |
| `rosterOptions[]` | array (NEU, optional) | `7` Einträge: replace-all 4× (HCh), upgrade 0× (HCh elite), downgrade 0× (MCv), replace-some 2× (HI), profile-choice 0× (Art), profile-choice 3× (MCv-Herkunft 2+1), profile-choice 1× (Sard MS→MS imp) | Card C §8.2/§8.3; DATA_RULES_G2.md §8 | ✅ |

### 3.7 Phoenicians of Cyprus — Middle (`32-phoenicians-of-cyprus-middle.200pt.json`)

| Feld | Schema-Constraint | Wert im Roster | @source (Katalog/Tabelle/Spec) | OK? |
|------|-------------------|----------------|-------------------------------|:---:|
| `rosterId` | pattern `^[a-z][a-z0-9.-]*$` | `roster.32-phoenicians-of-cyprus-middle.200` | GENERATED_SPECS.md §Phoenician-Middle-Roster (Konvention, TIER 2) | ✅ |
| `armyListId` | pattern `^[a-z0-9][a-z0-9.-]*$` | `32-phoenicians-of-cyprus` | `data/army-lists/32-phoenicians-of-cyprus.json` (Stufe 2) | ✅ |
| `armyName` | string | `Phoenicians of Cyprus (Middle)` | AL32 `listName` + Card-C-Zeitraum-Suffix | ✅ |
| `dateRange` | string | `1000 - 330 BC` | AL32 `dateRange` (Katalog-Wert, unverändert) | ✅ |
| `region` | string | `Early Europe` | AL32 `region` | ✅ |
| `commandValue` | integer ≥ 0 | `3` | AL32 `commandValue` | ✅ |
| `points` | const 200 | `200` | S200 §project-default; AC §budget | ✅ |
| `format` | const "standard-200" | `standard-200` | S200 §project-default | ✅ |
| `schemaVersion` | const "1.0" | `1.0` | `schemas/prebuilt-roster.schema.json` | ✅ |
| `contractVersion` | string (Schema optional) | `1.0` | `contracts/contract-roster.json`; GENERATED_SPECS.md §Roster-Contract | ✅ |
| `generatedBy` | enum (Schema optional) | `prebuilt` | `contracts/contract-roster.json` §provenanceModel | ✅ |
| `generatedAt` | string (Schema optional) | `2026-08-03T00:00:00Z` | `contracts/contract-roster.json` (format date-time); GENERATED_SPECS.md §Roster-Contract (TIER-2 Midnight UTC) | ✅ |
| `releaseId` | string (optional) | `standard-200-core-r1` | `contracts/contract-army-lists.json` (releaseId) | ✅ |
| `isReadOnly` | boolean (optional) | `true` | `contracts/contract-roster.json` §provenanceModel (prebuilt → true) | ✅ |
| `corps` Länge + `corpsId` | minItems/maxItems 3, enum | `3` → left / centre / right | AC §structure ("three corps") | ✅ |
| `corps[].commander` quality+cost | enum + integer ≥ 0 | left/right `ordinary` 0, centre `competent` 3 | T81T rows Ordinary (0) / Competent (3 at 200 pts) | ✅ |
| `corps[].commander.isCic` | boolean | genau 1× `true` (centre) | AC §commander-in-chief | ✅ |
| `camp.type` | enum | `standard` | S200 §project-default (mandatory camp, standard free) | ✅ |
| `camp.cost` | integer ≥ 0 | `0` | S200 §project-default (standard camp free) | ✅ |
| `pointBreakdown.units` | integer ≥ 0 | `197` | Card C §8.5 (Σ points×count; 10/10 Pools ✅) | ✅ |
| `pointBreakdown.commanders` | integer ≥ 0 | `3` | T81T (Competent 3) | ✅ |
| `pointBreakdown.camp` | integer ≥ 0 | `0` | S200 §project-default | ✅ |
| `pointBreakdown.total` | const 200 | `200` | AC §budget; Schema const | ✅ |
| `sources[]` | minItems 1, enum sourceType | `5` Einträge (army-list, T81T, AC, S200, Mapping) | DATA_RULES_G2.md §2.6 | ✅ |
| `effectiveDate` | object (NEU, optional) | `{ "year": -334, "month": null, "day": null }` (334 BC) | Card C: Middle 334 BC; aktiv: HCh replace-all, MCv, HI replace-some (after -680), Griechen (-334 ≥ -353), Art (-334 > -350); Sardinier/Spanier NICHT aktiv (-334 > -550) | ✅ |
| `rosterOptions[]` | array (NEU, optional) | `7` Einträge: replace-all 4× (HCh), upgrade 0× (HCh elite), downgrade 0× (MCv), replace-some 2× (HI), upgrade 0× (Griechen elite), profile-choice 0× (Art), profile-choice 0× (Sardinier, nicht aktiv) | Card C §8.2/§8.3; DATA_RULES_G2.md §8 | ✅ |

---

## §4 Constraint-Trace (Cross-Field)

Constraints, die Schema/Contract NICHT maschinell prüfen (oder nur teilweise) und daher separat
dokumentiert sind. "Geprüft durch" = Stelle, die den Constraint faktisch durchsetzt/verifiziert.

| Constraint | Geprüft durch | Betroffene Felder | Status |
|------------|:---:|-------------------|:---:|
| Genau 1× `isCic: true` | `DATA_RULES_G1.md` §3 (manuell); @source `army-composition.md` §commander-in-chief | `corps[].commander.isCic` | ✅ |
| `pointBreakdown.total === 200` | Schema `"const": 200`; @source AC §budget | `pointBreakdown.{units,commanders,camp,total}` | ✅ |
| `units + commanders + camp === total` | `DATA_RULES_G1.md` §3 (manuell); @source AC §budget | `pointBreakdown.*` | ✅ |
| `count` ∈ `sharedPool{min,max}` | `DATA_RULES_G1.md` §3, `DATA_RULES_G2.md` §3; @source AL `troops[].sharedPool` | `corps[].units[].count` ↔ AL `troops[].sharedPool` | ✅ |
| per-unit `points` = Katalog-Profil | `DATA_RULES_G1.md` §4, `DATA_RULES_G2.md` §4; @source AL `profiles[].points` | `corps[].units[].points` ↔ AL `profiles[].points` | ✅ |
| per-unit `points` konsistent gegen Kosten-Tabelle | `DATA_RULES_G1.md` §4 (23/23), `DATA_RULES_G2.md` §4 (21/21); @source T81M/T81B | `corps[].units[].points` ↔ `Table_Page_81_Middle/Bottom.json` | ✅ |
| `category` ∈ Enum (13 Werte) | Schema `"enum": [...]`; @source Mapping + `troop-types.md` §category | `corps[].units[].category` | ✅ |
| `quality` ∈ Enum (3 Werte) | Schema `"enum": [...]`; @source AL + `troop-types.md` §quality | `corps[].units[].quality` | ✅ |
| Genau 3 Corps `left/centre/right` | Schema `minItems/maxItems: 3` + enum; @source AC §structure | `corps[].corpsId`, `corps` Länge | ✅ |
| Commander-Kosten 1:1 nach Qualität | `DATA_RULES_G1.md` §3, `DATA_RULES_G2.md` §2.3; @source T81T | `corps[].commander.{quality,cost}` | ✅ |
| `generatedBy: "prebuilt"` → `isReadOnly: true` | Contract §provenanceModel; @source `contracts/contract-roster.json` | `generatedBy` ↔ `isReadOnly` | ✅ |
| Dated-Replacement-Schnittmenge (z.B. Sardinier 800–550 BC vs. Griechen from 353 BC) | NUR manuell/Cross-Entry (@source FACT_MISMATCH_LOG.md G2-PREMADE-5-FULL-REVIEW); wird NACH Card A maschinell möglich via `effectiveDate` | `effectiveDate.year` ↔ AL Dated-Constraints (@source AL32 `troops[].abilities[]`) | ⚠️ BLOCKER (Phoenician) |

---

## §5 Quellen-Verzeichnis

| Quelle | Sigel | Pfad | Stufe |
|--------|-------|------|:---:|
| Roster-Contract | — | `contracts/contract-roster.json` | 2 (abgeleitet) |
| Prebuilt-Roster-Schema | — | `schemas/prebuilt-roster.schema.json` | 2 (abgeleitet) |
| Army-List-Katalog Assyrian | AL09 | `data/army-lists/09-assyrian-empire-sargonid.json` | 2 |
| Army-List-Katalog Bedouin | AL17 | `data/army-lists/17-ancient-bedouin.json` | 2 |
| Army-List-Katalog Phoenicians | AL32 | `data/army-lists/32-phoenicians-of-cyprus.json` | 2 |
| Army-List-Katalog Indus Valley | AL34 | `data/army-lists/34-indus-valley.json` | 2 |
| Commander-/Camp-Kosten | T81T | `data/tables/Table_Page_81_Top.json` | 2 |
| Foot-Unit-Kosten | T81M | `data/tables/Table_Page_81_Middle.json` | 2 |
| Mounted-Unit-Kosten | T81B | `data/tables/Table_Page_81_Bottom.json` | 2 |
| Type→Category-Mapping | Mapping | `data/troop-type-category-mapping.json` | 2 (abgeleitet) |
| Prebuilt-Roster Assyrian | — | `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` | 2 (abgeleitet) |
| Prebuilt-Roster Bedouin | — | `data/prebuilt-armies/17-ancient-bedouin.200pt.json` | 2 (abgeleitet) |
| Prebuilt-Roster Phoenicians (alt) | — | `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.INVALID.json` (DEPRECATED, ersetzt durch 3 datierte Roster) | 2 (abgeleitet) |
| Prebuilt-Roster Phoenician Early | — | `data/prebuilt-armies/32-phoenicians-of-cyprus-early.200pt.json` | 2 (abgeleitet) |
| Prebuilt-Roster Phoenician Late | — | `data/prebuilt-armies/32-phoenicians-of-cyprus-late.200pt.json` | 2 (abgeleitet) |
| Prebuilt-Roster Phoenician Middle | — | `data/prebuilt-armies/32-phoenicians-of-cyprus-middle.200pt.json` | 2 (abgeleitet) |
| Prebuilt-Roster Indus Valley | — | `data/prebuilt-armies/34-indus-valley.200pt.json` | 2 (abgeleitet) |
| army-composition Spec | AC | `specs/01-regelwerk/army-composition.md` | 4 |
| standard-200 Spec | S200 | `specs/01-regelwerk/standard-200.md` | 4 |
| troop-types Spec | TT | `specs/01-regelwerk/troop-types.md` | 4 |
| G1-Daten-Regeln | — | `DATA_RULES_G1.md` | Artefakt |
| G2-Daten-Regeln | — | `DATA_RULES_G2.md` | Artefakt |
| Fact-Audit G2 | — | `FACT_AUDIT_G2.md` §2.7 (F41–F46) | Artefakt |
| Fact-Mismatch-Log | — | `FACT_MISMATCH_LOG.md` G2-PREMADE-5-FULL-REVIEW (T2-N1 bis T2-N6), G2-REPLACEMENT-DEFINITION-REVIEW (U-REPL-3 bis U-REPL-5), G2-DATA-C | Artefakt |
| GENERATED_SPECS | — | `GENERATED_SPECS.md` §Prebuilt-Roster, §Roster-Contract, §Phoenician-Early/Late/Middle-Roster, §Indus-Valley-Roster | 6 (Doku) |
| User-Vorgabe | — | "Spieler wählt mindestens ein konkretes Jahr; month/day nullable vorbereiten"; `from`/`ab` inklusiv, `after` exklusiv, `von-bis` inklusiv | User-Semantik |

---

## §6 Verwendet von

- **@rules-reviewer:** Quellen-Validierung — welches Feld kommt aus welcher Quelle (Stufe 1–4)?
- **Army Builder:** Feld-Validierung — welche Felder sind Pflicht/optional? Welche Constraints sind maschinell prüfbar?
- **Schema-Migrationen:** v1.0→v2.0 Impact-Analyse — welche Properties ändern sich, welche bleiben?
- **Cards B/C/D:** `effectiveDate`-Werte und `rosterOptions[]`-Struktur werden dort mit konkreten Werten befüllt.
