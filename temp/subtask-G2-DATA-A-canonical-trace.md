# G2 DATA-RESOLVE A — Kanonischer Schema-/Contract-Trace + effectiveDate

@gate: G2
@subtask: G2-DATA-A
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@depends-on: G2-DATA-REWORK2 (completed)

> **Pipeline-Schritt:** [0.55] AUTO-RESOLVE — Daten-Modell-Fundament
> **Auftrag:** Kanonischer Schema→Contract→Roster Feld-Trace + `effectiveDate` Datenmodell-Erweiterung.
> **KEIN UI. KEIN Planner. KEIN GATE_PLAN. KEIN State/Engine-Code. KEIN Roster-Bau.**
> **REINE Schema-/Contract-/Dokumentationsarbeit.**

---

## SPEC_BRIEF-Referenz

@source `contracts/contract-roster.json` — bestehender Roster-Datenvertrag v1.0 (zu erweitern)
@source `schemas/prebuilt-roster.schema.json` v1.0 — bestehendes Schema (zu erweitern)
@source `FACT_MISMATCH_LOG.md` G2-PREMADE-5-FULL-REVIEW T2-N1 — `effectiveDate` fehlt in allen 4 Rostern
@source `FACT_MISMATCH_LOG.md` G2-REPLACEMENT-DEFINITION-REVIEW U-REPL-5 — ohne konkretes Datum keine maschinelle Validierung
@source User-Semantik — Spieler wählt mindestens ein konkretes Jahr; month/day nullable vorbereiten
@source User-Semantik — from/ab inklusive; after exklusiv; von-bis inklusive
@source `DATA_RULES_G2.md` §1.2 — Schema-Eignungsentscheidung
@source `GENERATED_SPECS.md` §Roster-Contract — bestehende Contract-Dokumentation
@source `FACT_AUDIT_G2.md` §2.7 — 6 Prebuilt-Roster-Facts (F41–F46)
@source `AGENTS.md` I15 — SPEC_TRACE-Profilmatrix; I16 — @source-Pflicht

---

## KONTEXT: Was fehlt im Datenmodell?

### Lücke 1: Kein kanonischer Feld-Trace

Contract (`contract-roster.json`) definiert WAS ein Roster semantisch ist.
Schema (`prebuilt-roster.schema.json`) validiert WIE die JSON-Struktur aussieht.
Roster-JSONs enthalten die KONKRETEN Werte.

ABER: Es gibt kein Dokument, das für JEDES Feld zeigt:
```
Contract-Feld → Schema-Property → Position im Roster-JSON → Konkrete Werte in allen 4 Rostern
```

Dieser Trace ist die Grundlage für:
- @rules-reviewer (welches Feld kommt woher?)
- Army Builder (welche Felder muss ich validieren? welche sind optional?)
- Schema-Migrationen (wenn v2.0 kommt: was ändert sich?)

### Lücke 2: `effectiveDate` fehlt

Der `dateRange`-Header ist der KATALOG-Zeitraum (z.B. "1000 - 330 BC").
Das KONKRETE Datum, für das der Spieler das Roster baut (z.B. 935 BC), wird nur
IMPLIZIT aus den gewählten Einheiten abgeleitet (DATA_RULES_G2.md §2.6).

Ohne explizites Datum kann kein Tool `after`/`from`/`von-bis`-Constraints maschinell validieren.
Die Datums-Inkompatibilität im Phoenician-Roster (Sardinier/Griechen) wurde erst durch
manuellen Cross-Entry-Check entdeckt — maschinell nicht erkennbar.

**User-Vorgabe:** "Spieler wählt mindestens ein konkretes Jahr; month/day nullable vorbereiten."
**User-Datumssemantik:** `from`/`ab` inklusive; `after` exklusiv; `von-bis` inklusive beider Jahre.

### Lücke 3: Kein strukturiertes Option/Replacement/Downgrade-Modell

Der Contract definiert Provenance (WER hat das Roster gebaut?).
Das Schema validiert JSON-Struktur.
ABER: Es gibt keine strukturierte Definition für:
- `rosterOptions[]` — getroffene und abgelehnte Entscheidungen
- `effectiveDate` — konkretes Spieler-Datum

Diese Felder werden in Card B/C/D mit konkreten Werten befüllt.
Card A definiert NUR das Datenmodell (Schema + Contract).

---

## AUFGABEN

### Aufgabe 1: `DATA_TRACE_G2.md` erstellen — Kanonischer Feld-Trace

Erstelle `DATA_TRACE_G2.md` als NEUE Datei im Workspace-Root (analog `DATA_RULES_G2.md`).
Dies ist das AUTORITATIVE Trace-Dokument für G2.

#### §1: Trace-Methodik
- Header: `@gate: G2`, `@version: 1`, `@generated: 2026-08-03`
- Erklärt das 3-Schicht-Modell: Contract (Semantik) → Schema (Struktur) → Roster (Daten)
- Definiert die Trace-Tabellen-Struktur

#### §2: Contract→Schema Feld-Trace
Tabelle mit SPALTEN: `Contract-Feld | contract-roster.json § | Schema-Property | Schema-Typ | Schema required? | Beschreibung`

MINDESTENS diese Felder tracen:
- `rosterId`, `armyListId`, `armyName`, `dateRange`, `region`, `commandValue`
- `points`, `format`, `schemaVersion`
- `contractVersion`, `generatedBy`, `generatedAt`, `releaseId`, `isReadOnly`
- `camp.type`, `camp.cost`
- `corps[].corpsId`, `corps[].name`, `corps[].commander.{quality,isCic,cost}`
- `corps[].units[].{entryName,profileType,category,quality,points,count}`
- `pointBreakdown.{units,commanders,camp,total}`
- `sources[].{sourceId,location,sourceType}`
- **NEU: `effectiveDate.{year,month,day}`** — BC-Datums-Semantik explizit dokumentieren:
  - `year` = negative Integer (BC); `-935` = 935 BC
  - `from`/`ab` = inklusiv; `after` = exklusiv; `von-bis` = inklusiv beider Jahre
  - Vergleich: `-935 > -550` → 935 BC ist FRÜHER als 550 BC (weniger negativ = später)
  - @source: User-Vorgabe
- **NEU: `rosterOptions[]`** (Struktur siehe §3)

JEDES Feld mit:
- `@source contracts/contract-roster.json` (soweit vorhanden)
- `@source schemas/prebuilt-roster.schema.json` (Property-Pfad)
- Typ + Constraints (min/max/enum/pattern)

#### §3: Schema→Roster Wert-Trace (4 Roster)

VIER Abschnitte (einer pro existierendes Roster):

Für JEDES Roster eine Tabelle mit SPALTEN:
`Feld | Schema-Constraint | Wert im Roster | @source (Katalog/Tabelle/Spec) | OK?`

Beispiel für Assyrian:
| Feld | Schema-Constraint | Wert | @source | OK? |
|------|-------------------|------|---------|:---:|
| `rosterId` | pattern `^[a-z][a-z0-9.-]*$` | `roster.09-assyrian-empire-sargonid.200` | GENERATED_SPECS.md §Prebuilt-Roster | ✅ |
| `commandValue` | integer ≥0 | `6` | AL09 commandValue | ✅ |
| `corps[0].corpsId` | enum left/centre/right | `"left"` | AC §structure | ✅ |
| ... | ... | ... | ... | ... |

**Umfang pro Roster:** ~25 Zeilen (Kopf-Felder 12 + Corps-Struktur 3 + Camp 2 + pointBreakdown 4 + sources 1 + effDate 1 + rosterOptions summary 1).

**Gesamt §3: ~100 Zeilen (4 × 25)**

#### §4: Constraint-Trace (Cross-Field)

Tabelle der Cross-Field-Constraints, die Schema/Contract NICHT maschinell prüfen können:
| Constraint | Geprüft durch | Betroffene Felder | Status |
|------------|:---:|-------------------|:---:|
| Genau 1× `isCic: true` | `DATA_RULES_G1.md` §3 (manuell) | `corps[].commander.isCic` | ✅ |
| `pointBreakdown.total === 200` | Schema `"const": 200` | `pointBreakdown.{units,commanders,camp,total}` | ✅ |
| `units + commanders + camp === total` | `DATA_RULES_G1.md` §3 (manuell) | `pointBreakdown.*` | ✅ |
| `count` ∈ `sharedPool{min,max}` | `DATA_RULES_G1.md` §3, `DATA_RULES_G2.md` §3 | `corps[].units[].count` ↔ AL `troops[].sharedPool` | ✅ |
| per-unit `points` = Katalog-Profil | `DATA_RULES_G1.md` §4, `DATA_RULES_G2.md` §4 | `corps[].units[].points` ↔ AL `profiles[].points` | ✅ |
| `category` ∈ Enum (13 Werte) | Schema `"enum": [...]` | `corps[].units[].category` | ✅ |
| `quality` ∈ Enum (3 Werte) | Schema `"enum": [...]` | `corps[].units[].quality` | ✅ |

#### §5: Quellen-Verzeichnis

Alle in diesem Trace zitierten Quellen mit Pfad + Stufe (analog `DATA_RULES_G2.md` §6).

**Geschätzte Länge DATA_TRACE_G2.md: ~220 Zeilen.**

---

### Aufgabe 2: `effectiveDate` in Schema + Contract definieren

#### 2a: Schema-Erweiterung (`schemas/prebuilt-roster.schema.json`)

Füge im `"properties"`-Block (z.B. nach `"isReadOnly"`) eine neue OPTIONALE Property ein:

```json
"effectiveDate": {
  "type": "object",
  "additionalProperties": false,
  "description": "Concrete date chosen by the player for this roster build. Resolves date-dependent constraints (after/from/von-bis). Distinct from dateRange (catalog period). @source User requirement (Spieler wählt mindestens ein konkretes Jahr); FACT_MISMATCH_LOG.md T2-N1",
  "required": ["year"],
  "properties": {
    "year": {
      "type": "integer",
      "description": "Year BC (negative integer, e.g. -935 = 935 BC). Mandatory. @source User requirement (mindestens ein konkretes Jahr)"
    },
    "month": {
      "type": ["integer", "null"],
      "minimum": 1,
      "maximum": 12,
      "description": "Month 1-12, or null if not specified. Nullable for future granularity. @source User requirement (month/day nullable vorbereiten)"
    },
    "day": {
      "type": ["integer", "null"],
      "minimum": 1,
      "maximum": 31,
      "description": "Day 1-31, or null if not specified. Nullable for future granularity. @source User requirement (month/day nullable vorbereiten)"
    }
  }
}
```

⚠️ **DESIGN-ENTSCHEIDUNG (TIER 2):** `year` als negative Integer (BC). `-935` = 935 BC.
Alternative: `{ year: 935, era: "BC" }`. Entscheidung für negative Integer:
- Maschinell einfach vergleichbar (`-935 > -550` = true → 935 BC ist FRÜHER als 550 BC)
- Ein Feld weniger als `{year, era}`
- ISO 8601 verwendet dasselbe Prinzip (`-0935`)
- @source: NONE (TIER 2 — diese Entscheidung selbst)

`required`-Array des Schemas UNVERÄNDERT lassen (effectiveDate ist OPTIONAL).
`schemaVersion` bei `"1.0"` belassen (non-breaking).
`additionalProperties: false` UNVERÄNDERT (effectiveDate ist jetzt im Schema).

#### 2b: Contract-Erweiterung (`contracts/contract-roster.json`)

Ergänze im `provenanceModel` einen neuen Eintrag:

```json
"effectiveDate": {
  "type": "object",
  "required": false,
  "properties": {
    "year": { "type": "integer", "required": true },
    "month": { "type": ["integer", "null"], "required": false },
    "day": { "type": ["integer", "null"], "required": false }
  },
  "description": "Player-chosen concrete date for this roster. Used to resolve date-conditional constraints (after/from/von-bis). Year BC as negative integer (e.g. -935 = 935 BC). month/day nullable for future granularity. Distinct from dateRange which is the catalog period. @source User requirement; TIER-2 negative-integer convention."
}
```

Füge `"effectiveDate"` zu `optionalFields` hinzu (NICHT zu `requiredFields` — NICHT jedes Roster braucht ein Datum, aber Premades mit Dated-Constraints brauchen es).

Ergänze ein neues `_gaps`-Element:
```json
{
  "gapId": "GAP-C12",
  "field": "effectiveDate",
  "issue": "year BC als negative Integer ist eine TIER-2-Konvention. Keine autoritative Quelle definiert dieses Format.",
  "severity": "info",
  "resolution": "In DATA_TRACE_G2.md und GENERATED_SPECS.md dokumentiert."
}
```

---

### Aufgabe 3: `GENERATED_SPECS.md` aktualisieren

#### 3a: §Roster-Contract ergänzen

Im Constraints-Block (nach dem TIER-2 generatedAt-Eintrag) hinzufügen:

```markdown
- **TIER-2-Design-Entscheidung (effectiveDate.year als negative Integer):**
  `year: -935` = 935 BC. Maschinell vergleichbar (`-935 > -550` → 935 BC früher).
  month/day nullable (`null` = nicht spezifiziert). Erweiterbar für spätere Granularität.
  @source: NONE (TIER 2 — diese Entscheidung selbst).
  @source User: "Spieler wählt mindestens ein konkretes Jahr; month/day nullable vorbereiten."
```

#### 3b: §Roster-Contract — Gaps aktualisieren

GAP-C11 (Facts existieren noch nicht) ist OBSOLET (Facts existieren seit G2-DATA-REWORK2).
Streiche GAP-C11 ODER markiere als "✅ Behoben in G2-DATA-REWORK2".
Füge GAP-C12 hinzu (effectiveDate negative-integer Konvention).

#### 3c: Neuen §DATA-TRACE einfügen (NACH §Roster-Contract)

```markdown
## §DATA-TRACE — Kanonischer Feld-Trace Contract→Schema→Roster

- **Typ:** Dokumentation (Trace)
- **Erstellt in:** Gate G2 (AUTO-RESOLVE G2-DATA-A)
- **Grund:** Kein Dokument zeigt den vollständigen Trace von Contract-Feldern über
  Schema-Properties zu konkreten Roster-Werten. Wird benötigt für @rules-reviewer,
  Schema-Migrationen und Builder-Validierung.
- **Erstellt:** `DATA_TRACE_G2.md` — kanonischer Feld-Trace (Contract→Schema→Roster)
- **Verwendet von:** @rules-reviewer (Quellen-Validierung), Army Builder (Feld-Validierung),
  Schema-Migrationen (v1.0→v2.0 Impact-Analyse)
- **Constraints:** Jedes Feld im Trace hat @source auf Contract/Schema/Roster.
  Cross-Field-Constraints separat dokumentiert (§4).
```

**Geschätzte Länge GENERATED_SPECS-Update: ~30 Zeilen.**

---

## ERWARTETE DATEIEN

| # | Datei | Aktion | Typ |
|:--:|-------|:---:|-----|
| 1 | `DATA_TRACE_G2.md` | NEU | Dokumentation (MD) |
| 2 | `schemas/prebuilt-roster.schema.json` | ÄNDERN (add effectiveDate property) | Schema (JSON) |
| 3 | `contracts/contract-roster.json` | ÄNDERN (add effectiveDate + GAP-C12) | Contract (JSON) |
| 4 | `GENERATED_SPECS.md` | ÄNDERN (§Roster-Contract + §DATA-TRACE) | Dokumentation (MD) |

---

## ERWARTETE EXPORTE / SCHLÜSSEL

### DATA_TRACE_G2.md (Datei #1):
- Header: `@gate: G2`, `@version: 1`, `@generated: 2026-08-03`
- §1 Trace-Methodik (3-Schicht-Modell)
- §2 Contract→Schema Feld-Trace (Tabelle, ≥20 Felder, jedes mit @source+Typ+Constraint)
- §3 Schema→Roster Wert-Trace (4 Abschnitte, je ~25 Zeilen, jedes Feld mit @source)
- §4 Constraint-Trace (Cross-Field, ≥7 Constraints)
- §5 Quellen-Verzeichnis

### Schema-Ergänzung (Datei #2):
- `effectiveDate` Property im `properties`-Block (NACH `isReadOnly`)
- `type: "object"`, `additionalProperties: false`
- `required: ["year"]`
- `year`: `type: "integer"`, `description` mit @source
- `month`: `type: ["integer", "null"]`, `minimum: 1`, `maximum: 12`
- `day`: `type: ["integer", "null"]`, `minimum: 1`, `maximum: 31`
- KEINE Änderung an: `required`-Array, `additionalProperties`, `schemaVersion`

### Contract-Ergänzung (Datei #3):
- `provenanceModel.effectiveDate` (neuer Eintrag)
- `optionalFields` um `"effectiveDate"` ergänzt
- `_gaps` um GAP-C12 ergänzt
- GAP-C11-Status aktualisiert (Facts existieren → obsolet oder behoben)

### GENERATED_SPECS (Datei #4):
- §Roster-Contract: TIER-2 effectiveDate-Entscheidung ergänzt
- §Roster-Contract: GAP-C11-Status aktualisiert
- §DATA-TRACE: Neuer Eintrag (nach §Roster-Contract)

---

## ERLAUBTE NEBENPRODUKTE

| Nebenprodukt | Erlaubt? | Begründung |
|-------------|:---:|-----------|
| Roster-JSON-Änderungen (effectiveDate-Werte) | ❌ NEIN | Card B/C/D setzen konkrete effectiveDate-Werte |
| Neue Facts | ❌ NEIN | Keine neuen Daten — nur Modell-Definition |
| `FACT_MISMATCH_LOG.md` Änderungen | ❌ NEIN | Keine Fact-Mismatches in dieser Card |
| `DATA_RULES_G2.md` Änderungen | ❌ NEIN | DATA_RULES dokumentiert Feld→Quelle; TRACE dokumentiert Contract→Schema→Roster. Orthogonal. |
| `FACT_AUDIT_G2.md` Änderungen | ❌ NEIN | Fact-Audit unverändert |
| Tests | ❌ NEIN | Keine Code-Änderungen |

---

## ERWARTETE AENDERUNGEN

1. **`DATA_TRACE_G2.md` (NEU):**
   - ~220 Zeilen, 5 Sektionen
   - Vollständiger Contract→Schema→Roster Feld-Trace für alle 4 existierenden Roster
   - Cross-Field-Constraint-Dokumentation
   - Jedes Feld mit @source

2. **`schemas/prebuilt-roster.schema.json` (ÄNDERN):**
   - 1 neue Property `effectiveDate` (~25 Zeilen) im `properties`-Block
   - `required`, `additionalProperties`, `schemaVersion` UNVERÄNDERT

3. **`contracts/contract-roster.json` (ÄNDERN):**
   - `provenanceModel.effectiveDate` (~15 Zeilen)
   - `optionalFields` +1
   - `_gaps` +1 (GAP-C12)
   - GAP-C11 Status-Update

4. **`GENERATED_SPECS.md` (ÄNDERN):**
   - §Roster-Contract: +TIER-2 effectiveDate, +GAP-C11-Update (~5 Zeilen)
   - §DATA-TRACE: Neuer Eintrag (~25 Zeilen)

---

## ALLOWLIST

**Exakt diese Pfade darf @worker ändern oder erstellen:**

| Pfad | Erstellen | Ändern | Löschen |
|------|:---:|:---:|:---:|
| `DATA_TRACE_G2.md` | ✅ | — | — |
| `schemas/prebuilt-roster.schema.json` | — | ✅ (nur effectiveDate property) | — |
| `contracts/contract-roster.json` | — | ✅ (nur effectiveDate + GAP-C12 + GAP-C11-Update) | — |
| `GENERATED_SPECS.md` | — | ✅ (nur §Roster-Contract + §DATA-TRACE) | — |

**ALLE ANDEREN DATEIEN SIND GESPERRT.** Insbesondere:
- `data/prebuilt-armies/` — Roster (effectiveDate-Werte kommen in Card B/C/D)
- `data/army-lists/` — Kataloge (Stufe 2)
- `data/tables/` — Regel-Tabellen (Stufe 2)
- `data/troop-type-category-mapping.json` — Mapping
- `facts/` — Facts
- `src/` — Code
- `specs/` — Specs
- `DATA_RULES_G1.md`, `DATA_RULES_G2.md` — Daten-Regeln
- `DATA_BRIEF_G2.md`, `FACT_AUDIT_G2.md` — Artefakte
- `FACT_MISMATCH_LOG.md` — Mismatch-Log
- **G1-Markdown-Artefakte** (`GATE_PLAN_G1.md`, `SPEC_BRIEF_G1.md`, etc.)
- **temp/ Task Cards** (außer dieser)

---

## QUELLENREFERENZEN (Lese-Pflicht)

| # | Datei | Zweck |
|:--:|-------|-------|
| 1 | `contracts/contract-roster.json` | Bestehender Contract (verstehen, was ergänzt wird) |
| 2 | `schemas/prebuilt-roster.schema.json` | Bestehendes Schema (verstehen, wo effectiveDate eingefügt wird) |
| 3 | `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` | Trace-Quelle (Roster 1/4) |
| 4 | `data/prebuilt-armies/17-ancient-bedouin.200pt.json` | Trace-Quelle (Roster 2/4) |
| 5 | `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json` | Trace-Quelle (Roster 3/4) |
| 6 | `data/prebuilt-armies/34-indus-valley.200pt.json` | Trace-Quelle (Roster 4/4) |
| 7 | `GENERATED_SPECS.md` | Bestehende Einträge (wo ergänzt wird) |
| 8 | `FACT_MISMATCH_LOG.md` G2-PREMADE-5-FULL-REVIEW | T2-N1 effectiveDate-Lücke |
| 9 | `FACT_MISMATCH_LOG.md` G2-REPLACEMENT-DEFINITION-REVIEW | U-REPL-5 effectiveDate-Lücke |
| 10 | `DATA_RULES_G2.md` | Feld-zu-Quelle-Referenz für Trace |
| 11 | `FACT_AUDIT_G2.md` §2.7 | Roster-Facts für Trace-Referenz |

---

## SELBSTCHECKS (MUSS vor "done" vom @worker ausgeführt werden)

### Check 1: DATA_TRACE_G2.md
- [ ] Header: `@gate: G2`, `@version: 1`, `@generated: 2026-08-03`
- [ ] §1 erklärt 3-Schicht-Modell (Contract/Schema/Roster)
- [ ] §2 enthält ≥20 Feld-Zeilen (jede mit Contract-§, Schema-Property, Typ, required?, Beschreibung)
- [ ] §2 enthält `effectiveDate` und `rosterOptions` (NEU) als separate Zeilen
- [ ] §3 enthält 4 Abschnitte (Assyrian, Bedouin, Phoenician, Indus)
- [ ] §3 pro Roster ≥20 Feld-Zeilen mit konkreten Werten + @source
- [ ] §4 enthält ≥7 Cross-Field-Constraints
- [ ] §5 Quellen-Verzeichnis mit ≥10 Einträgen
- [ ] JEDES Feld in §2–§4 hat @source-Verweis
- [ ] Datei ≤ 300 Zeilen

### Check 2: Schema-Ergänzung
- [ ] `effectiveDate` Property im `properties`-Block vorhanden
- [ ] `effectiveDate.type: "object"`, `additionalProperties: false`
- [ ] `effectiveDate.required: ["year"]`
- [ ] `effectiveDate.properties.year`: `type: "integer"`, description mit @source
- [ ] `effectiveDate.properties.month`: `type: ["integer", "null"]`, min 1, max 12
- [ ] `effectiveDate.properties.day`: `type: ["integer", "null"]`, min 1, max 31
- [ ] `required`-Array UNVERÄNDERT (effectiveDate NICHT hinzugefügt)
- [ ] `schemaVersion` UNVERÄNDERT ("1.0")
- [ ] `additionalProperties` UNVERÄNDERT (false)
- [ ] Keine bestehenden Properties verändert oder gelöscht
- [ ] Schema ist valides JSON

### Check 3: Contract-Ergänzung
- [ ] `provenanceModel.effectiveDate` vorhanden mit `required: false`
- [ ] `effectiveDate.properties` enthält year (required true), month (required false), day (required false)
- [ ] `optionalFields` enthält `"effectiveDate"`
- [ ] `_gaps` enthält GAP-C12 (effectiveDate negative-integer Konvention)
- [ ] GAP-C11 Status aktualisiert (Facts existieren → ✅ Behoben)
- [ ] Keine anderen Contract-Felder verändert
- [ ] Contract ist valides JSON

### Check 4: GENERATED_SPECS
- [ ] §Roster-Contract: TIER-2 effectiveDate-Entscheidung ergänzt
- [ ] §Roster-Contract: GAP-C11-Status aktualisiert
- [ ] §DATA-TRACE: Neuer Eintrag vorhanden (nach §Roster-Contract)
- [ ] §DATA-TRACE enthält: Typ, Erstellt in, Grund, Erstellt, Verwendet von, Constraints
- [ ] Keine bestehenden Einträge gelöscht

### Check 5: ALLOWLIST
- [ ] `git status` zeigt NUR Änderungen in den 4 ALLOWLIST-Pfaden
- [ ] Keine Änderungen an `data/prebuilt-armies/` (Roster-JSONs)
- [ ] Keine Änderungen an `data/army-lists/`, `facts/`, `src/`, `specs/`
- [ ] Keine Änderungen an G1-Markdown-Artefakten

### Check 6: Datei-Größen
- [ ] `DATA_TRACE_G2.md`: ≤ 300 Zeilen
- [ ] `schemas/prebuilt-roster.schema.json`: ≤ 165 Zeilen (~136 + ~29)
- [ ] `contracts/contract-roster.json`: ≤ 105 Zeilen (~87 + ~18)
- [ ] `GENERATED_SPECS.md`: ≤ 205 Zeilen (~172 + ~33)

### Check 7: Konsistenz mit User-Semantik
- [ ] `effectiveDate.year` = negative Integer (BC); `-935` = 935 BC
- [ ] `month`/`day` nullable (`null` = nicht spezifiziert)
- [ ] Datums-Constraints-Vokabular dokumentiert: `from`/`ab` inklusiv; `after` exklusiv; `von-bis` inklusiv (in §2 des DATA_TRACE_G2.md)
- [ ] User-Datumssemantik in Schema-`description` und Contract-`description` referenziert

---

## REVIEWER (nach erfolgreichem Selbstcheck)

| Reviewer | Grund | Pflicht? |
|----------|-------|:---:|
| **@code-reviewer** | Immer (IMMER-Invariant) — prüft JSON-Validität, Schema-Validierung, ALLOWLIST, Datei-Größen | ✅ |
| **@rules-reviewer** | Contract/Schema enthalten @rule factIds (`relevantFactIds`) + neue Datenmodell-Definition mit @source auf autoritative Quellen. Prüft: effectiveDate-Modell widerspricht keinen Specs/Facts? Datums-Semantik konsistent mit User-Vorgabe? | ✅ |
| @game-designer | Keine UI-Änderungen | ❌ |
| @visual-artist | Keine DOM/CSS-Änderungen | ❌ |

---

## 24GB-VRAM-PRÜFUNG

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 2 (Feld-Trace-Dokumentation + effectiveDate-Modell) | ≤2 | ✅ |
| Geschätzte Output-Zeilen | ~220 (Trace) + ~29 (Schema) + ~18 (Contract) + ~33 (GENERATED_SPECS) = ~300 | Daten/Schema/Doku = beliebig | ✅ |
| Source-Code | 0 Zeilen | ≤200 | ✅ (kein Code) |
| Test-Code | 0 Zeilen | ≤200 | ✅ (keine Tests) |
| Reviewer-Domänen | 2 (@code-reviewer + @rules-reviewer) | Daten-Modell-Task mit @rule-Referenzen | ✅ |
| Spec-Lesen | ~11 Dateien, ~2000 Zeilen | ~32K Token | ✅ |

---

## ABHÄNGIGKEITEN

- **VOR dieser Task:** G2-DATA-01 + G2-DATA-REWORK1 + G2-DATA-REWORK2 completed ✅
- **NACH dieser Task:** Card B (Bedouin + Roster-Migration), Card C (Phoenician Rosters), Card D (Assyrian + Indus Traces)
- Card B, C, D bauen auf dem in Card A definierten `effectiveDate`-Modell auf

---

## BASELINE-VOLLSTÄNDIGKEIT (Selbstprüfung @senior-worker)

| Baseline-Element | Vorhanden? |
|------------------|:---:|
| ERWARTETE DATEIEN | ✅ (4 Dateien, alle mit Pfad+Aktion+Typ) |
| ERWARTETE EXPORTE/SCHLUESSEL | ✅ (Trace-Struktur, Schema-Property, Contract-Feld, GENERATED_SPECS-Eintrag) |
| ERLAUBTE NEBENPRODUKTE | ✅ (5 explizit verneint mit Begründung) |
| ERWARTETE AENDERUNGEN | ✅ (4 konkrete Änderungen beschrieben) |
| ALLOWLIST | ✅ (4 Pfade mit create/modify, alle anderen GESPERRT, geschützte Dateien aufgelistet) |
| Quellenreferenzen | ✅ (11 Lese-Pflicht-Dateien) |
| Selbstchecks | ✅ (7 Checks, 30+ Prüfpunkte) |
| Reviewer-Liste | ✅ (2 Reviewer, beide begründet) |
| 24GB-Prüfung | ✅ (bestanden) |
| @profile | ✅ (UI_PRODUCT — konsistent mit GATE_PLAN/G2-DATA-Tasks) |
| Trace-Scope | ✅ (N/A — Daten/Doku-Modell-Arbeit, keine GAME_VISION-§2-Gameplay-Schritte) |
| @profile in erlaubter Menge | ✅ |
| G1-Artefakte geschützt | ✅ (explizit in ALLOWLIST ausgeschlossen) |
| Keine erfundenen Werte | ✅ (effectiveDate negative-integer als TIER 2 dokumentiert) |
| User-Datumssemantik abgebildet | ✅ (in Schema- und Contract-Beschreibung; §2 des Trace-Dokuments) |
