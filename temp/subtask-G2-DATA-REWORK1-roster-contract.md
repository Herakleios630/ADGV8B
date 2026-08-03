# G2 DATA-REWORK #1 — Kanonischer Roster-Datenvertrag + Provenance

@gate: G2
@subtask: G2-DATA-REWORK1
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@rework-of: G2-DATA-01

> **Pipeline-Schritt:** REWORK — AUTO-RESOLVE [0.55] Nachbesserung
> **Auftrag:** G2-DATA-01 hat die fehlenden Roster (Phoenicians, Indus Valley) erstellt,
> aber den ausdrücklich geforderten **kanonischen, für Prebuilt und späteren Army Builder
> wiederverwendbaren Roster-Datenvertrag** nicht umgesetzt.
>
> Das vorhandene `schemas/prebuilt-roster.schema.json` v1.0 validiert die Datenstruktur
> (ausreichend für Army Selection), definiert aber KEINEN gemeinsamen Vertrag für
> Builder-Herkunft, Version und Provenienz. Der Builder braucht mehr als JSON-Validierung:
> Er braucht einen Vertrag, der sagt: „Dieses Roster wurde von X erzeugt (prebuilt / builder),
> am Y, unter Regelsatz Z, gemäß Contract-Version V. Es ist readonly/editierbar."
>
> **KEIN Code. KEIN State. KEIN UI. KEINE Engine. KEIN Planner. KEIN GATE_PLAN.**
> **REINE Contract- und Daten-Definitionsarbeit.**

---

## SPEC_BRIEF-Referenz

@source `DATA_BRIEF_G2.md` §4.2 — Schema-Eignung für Army Builder: ❌ („nicht geeignet")
@source `DATA_BRIEF_G2.md` §3 — Kanonische Roster-Modellgrenze (Katalog→Roster→UnitInstances)
@source `DATA_BRIEF_G2.md` §5 — Stabile IDs, Versionen, Herkunft: rosterId-Konvention, schemaVersion, Herkunftskette
@source `DATA_RULES_G2.md` §1.2 — Schema-Eignungsentscheidung: bestehendes Schema v1.0 ist VOLL GEEIGNET für G2 Army-Selection
@source `DATA_RULES_G2.md` §1.3 — Was das Schema für den Army Builder NICHT abdeckt (sharedPool, Profile-Auswahl, Validierungs-State)
@source `FACT_AUDIT_G2.md` §2.7 — Prebuilt-Roster-Facts F41-F44 (roster-schema, construction-rules, assyrian-200, bedouin-200)
@source `GENERATED_SPECS.md` §Prebuilt-Roster — Design-Entscheidungen TIER 2 (rosterId-Konvention, Format-Regeln extern, corps-Organisation = Spieler-Entscheidung)
@source `contracts/contract-army-lists.json` — Muster-Contract (contractId, domain, contractKind, relevantFactIds, scenarioFamilies, requiredFields, releaseId)
@source `schemas/domain-contract.schema.json` — Contract-Schema (domain-Enum, contractKind-Enum)
@source `schemas/prebuilt-roster.schema.json` — Bestehendes Roster-Schema v1.0 (`additionalProperties: false`)

---

## KONTEXT: Die Lücke im Detail

### Was G2-DATA-01 geliefert hat

```
✅ 4 Prebuilt-Roster (Assyrian, Bedouin, Phoenician, Indus)
✅ Schema-Validierung via prebuilt-roster.schema.json v1.0
✅ DATA_RULES_G2.md (Feld-zu-Quelle-Mapping, Pool- und Punkte-Validierung)
✅ GENERATED_SPECS.md (neue Roster dokumentiert)
```

### Was FEHLT

```
🔴 Kein contracts/contract-roster.json — kein kanonischer Datenvertrag
🔴 Kein Roster hat Provenance-Felder (generatedBy, generatedAt, contractVersion)
🔴 Kein gemeinsamer Vertrag zwischen Producer (Prebuilt/Builder) und Consumer (Army Selection/Builder)
🔴 Schema v1.0 validiert Datenintegrität, aber nicht semantische Vertragskonformität
```

### Warum das für den Army Builder kritisch ist

@source `DATA_BRIEF_G2.md` §4.2, §5; `GENERATED_SPECS.md` §Prebuilt-Roster (TIER-2-Design-Entscheidungen)

Der Army Builder (späteres Gate) muss:
1. **Roster LADEN können** (auch Prebuilt-Roster als Startpunkt) — er braucht `generatedBy: "prebuilt"` um zu wissen: „Das ist readonly, ich kann es als Vorlage kopieren, aber nicht editieren."
2. **Roster SPEICHERN können** — er muss `generatedBy: "army-builder"`, `generatedAt: "<ISO-8601>"` und `contractVersion` setzen, damit der Lader später weiß: „Das wurde mit Builder vX unter Regelsatz Y erstellt."
3. **Regelsatz-Version nachverfolgen** — der Builder validiert gegen einen bestimmten Regelsatz-Release (`releaseId`). Wenn ein Roster mit Regelsatz R1 gespeichert wurde und der Builder jetzt R2 verwendet, muss er warnen: „Roster wurde unter älterem Regelsatz erstellt."
4. **Roster-Versionierung** — wenn das Contract-Schema von v1 auf v2 wechselt, müssen alte Roster als `contractVersion: "1.0"` erkennbar sein, damit der Builder Migrations- oder Kompatibilitätslogik anwenden kann.

**Ohne diesen Vertrag** kann der Builder nicht zwischen einem Prebuilt-Roster (readonly) und einem selbst gespeicherten (editierbar) unterscheiden, kennt die Regelsatz-Version nicht und hat keine Upgrade-Pfade für Contract-Änderungen.

### Warum das bestehende Schema nicht reicht

@source `schemas/prebuilt-roster.schema.json` (Zeile 8: `additionalProperties: false`)

| Anforderung | Im Schema v1.0? |
|-------------|:---:|
| JSON-Struktur validieren (required fields, types, enums) | ✅ |
| `additionalProperties: false` — keine Überraschungsfelder | ✅ |
| `schemaVersion: "1.0"` — Schema-Version (Validation-Layer) | ✅ |
| `sources[]` — Daten-Provenance (woher kommen die Punktwerte?) | ✅ |
| **`contractVersion`** — Contract-Version (Semantik-Layer) | ❌ |
| **`generatedBy`** — Producer-Identität (prebuilt vs. builder) | ❌ |
| **`generatedAt`** — Erzeugungszeitpunkt | ❌ |
| **`releaseId`** — Regelsatz-Release (z.B. "standard-200-core-r1") | ❌ |
| **`isReadOnly`** — Editierbarkeit | ❌ |

**Die ersten 4 sind VALIDIERUNG. Die letzten 5 sind VERTRAG.** Das Schema macht Validierung. Der Contract macht Semantik. Beide werden gebraucht.

---

## AUFGABEN

### Aufgabe 1: `contracts/contract-roster.json` erstellen

Erstelle den kanonischen Roster-Datenvertrag nach dem Muster von `contracts/contract-army-lists.json`.
Der Contract definiert, was ein „Roster" auf SEMANTISCHER Ebene ist — ergänzend zum Schema,
das auf SYNTAKTISCHER Ebene validiert.

#### 1.1 Contract-Identität

```json
{
  "contractId": "roster-v1",
  "domain": "army-lists",
  "contractKind": "rule-resolution",
  "releaseId": "standard-200-core-r1"
}
```

⚠️ **QUELLENLÜCKE GAP-C1 — `domain`-Enum:** Das `domain-contract.schema.json`-Enum erlaubt
`["replay", "projection", "army-lists", "network", "ai", "ui"]`. „roster" ist nicht im Enum.
**Entscheidung des Workers:** `"army-lists"` verwenden (Roster ist eine aufgelöste Army-List)
und den Gap in der Contract-Datei unter einem `_gaps`-Feld dokumentieren. Kein eigenmächtiges
Erweitern des domain-contract.schema.json.

⚠️ **QUELLENLÜCKE GAP-C2 — `contractKind`-Enum:** Das Enum erlaubt
`["rule-resolution", "geometry-observation", "projection-observation", "persistence-roundtrip", "network-protocol", "policy-legality", "ui-capability"]`.
„data-contract" ist nicht im Enum. **Entscheidung des Workers:** `"rule-resolution"` verwenden
(Roster-Contract regelt, welche Felder für regelkonforme Roster-Konsumption nötig sind) und
den Gap unter `_gaps` dokumentieren.

#### 1.2 Contract-Struktur (Welche Felder muss das Contract-JSON haben?)

**Pflichtfelder (laut domain-contract.schema.json):**
- `contractId`
- `domain`
- `contractKind`
- `relevantFactIds`
- `scenarioFamilies`

**Contract-spezifische Erweiterungen (Muster von contract-army-lists.json):**
- `relevantSchemaIds` — referenziert `schemas/prebuilt-roster.schema.json` als Validierungs-Layer
- `requiredFields` — Felder, die ein Roster haben MUSS, um vertragskonform zu sein
- `optionalFields` — Felder, die ein Roster haben KANN (Provenance-Felder)
- `provenanceModel` — Definition der Provenance-Felder und ihrer Semantik
- `releaseId` — Ziel-Regelsatz-Release

#### 1.3 Provenance-Modell (CONTRACT-DEFINITION — das ist der KERN des REWORKS)

Definiere die folgenden Provenance-Felder ALS CONTRACT (nicht als Schema-Änderung).
Der Contract SAGT, was der Builder erwartet. Das Schema validiert nur die JSON-Struktur.

| Feld | Typ | Pflicht? | Beschreibung | @source / Gap |
|------|-----|:---:|-------|------|
| `contractVersion` | string (`"1.0"`) | ✅ JA | Contract-Version, gegen die dieses Roster geschrieben wurde. NICHT zu verwechseln mit `schemaVersion` (die ist Validation-Layer). | ⚠️ GAP-C3: Keine autoritative Quelle für Contract-Versionierung. Design-Entscheidung (TIER 2) des Workers — dokumentieren in GENERATED_SPECS.md. |
| `generatedBy` | enum `["prebuilt", "army-builder"]` | ✅ JA | Producer-Identität. `"prebuilt"` = hand-konstruiertes Readonly-Roster. `"army-builder"` = vom Builder gespeichert, editierbar. | ⚠️ GAP-C4: Enum-Werte sind ein Contract-Design. Keine Regelbuch-Autorität. Worker dokumentiert Entscheidung. |
| `generatedAt` | string (ISO 8601) | ✅ JA | Erzeugungszeitpunkt. Für G2-Prebuilt-Roster: aktuelles Datum. Für G1-Prebuilt-Roster (Assyrian, Bedouin): ⚠️ GAP-C5 — das genaue Erstellungsdatum der G1-Roster ist nicht autoritativ dokumentiert. Worker verwendet 2026-08-03 als Erstellungsdatum DIESES REWORKS (Datum der Contract-Anwendung) und dokumentiert, dass das ursprüngliche G1-Erstellungsdatum nicht im Roster gespeichert war. |
| `releaseId` | string | 🟡 EMPFOHLEN | Regelsatz-Release zum Zeitpunkt der Roster-Erstellung (z.B. `"standard-200-core-r1"`). Entspricht dem `releaseId`-Feld aus `contracts/contract-army-lists.json`. | ⚠️ GAP-C6: `releaseId` ist ein Contract-Konzept. Die Zuordnung „standard-200-core-r1" stammt aus contract-army-lists.json. Kein Regelbuch-Paragraph — Contract-Design-Entscheidung. |
| `isReadOnly` | boolean | 🟡 EMPFOHLEN | `true` für Prebuilt-Roster (vom Builder nicht editierbar), `false` für Builder-gespeicherte Roster. | ⚠️ GAP-C7: Reine Contract-Semantik. Keine Regel-Autorität. |

**Wichtig:** Der `sources[]`-Array im Roster (bereits vorhanden) dokumentiert die DATEN-HERKUNFT
(Woher kommen die Punktwerte?). Das Provenance-Modell dokumentiert die ROSTER-HERKUNFT
(Wer hat das Roster gebaut, wann, unter welchem Contract?). Beide sind orthogonal.

#### 1.4 `requiredFields` und `optionalFields`

```json
"requiredFields": [
  "rosterId", "armyListId", "armyName", "dateRange", "region",
  "commandValue", "points", "format", "schemaVersion",
  "contractVersion", "generatedBy", "generatedAt",
  "camp", "corps", "pointBreakdown", "sources"
],
"optionalFields": ["releaseId", "isReadOnly"]
```

#### 1.5 `relevantFactIds`

Aus FACT_AUDIT_G2.md §2.7:
```json
"relevantFactIds": [
  "operational.prebuilt-armies.roster-schema",
  "operational.prebuilt-armies.roster-construction-rules",
  "operational.prebuilt-armies.roster-assyrian-200",
  "operational.prebuilt-armies.roster-bedouin-200",
  "operational.prebuilt-armies.roster-phoenician-200",
  "operational.prebuilt-armies.roster-indus-valley-200",
  "operational.standard-200.roster-validation-model",
  "operational.standard-200.unit-instance-constraint"
]
```

#### 1.6 `relevantSchemaIds`

```json
"relevantSchemaIds": ["schemas/prebuilt-roster.schema.json"]
```

#### 1.7 `scenarioFamilies` (minimal — Roster-Contract, keine Validierungs-Szenarien)

Anders als `contract-army-lists.json` (das Army-List-Validierung definiert) definiert der
Roster-Contract primär DATEN-STRUKTUR, nicht Validierungs-Regeln. Die `scenarioFamilies`
sind daher minimal und dokumentieren Contract-Konformität, nicht Fehlerfälle:

```json
"scenarioFamilies": [
  {
    "familyId": "valid-prebuilt-roster",
    "description": "Prebuilt-Roster ist vertragskonform (alle requiredFields + contractVersion + generatedBy + generatedAt)",
    "variants": ["legal"],
    "expectedDiagnostics": []
  },
  {
    "familyId": "missing-provenance",
    "description": "Roster ohne contractVersion/generatedBy/generatedAt → vom Builder nicht konsumierbar",
    "variants": ["error"],
    "expectedDiagnostics": ["ROSTER_MISSING_PROVENANCE"]
  },
  {
    "familyId": "unknown-contract-version",
    "description": "Roster mit contractVersion, die der Builder nicht kennt",
    "variants": ["error"],
    "expectedDiagnostics": ["ROSTER_UNKNOWN_CONTRACT_VERSION"]
  }
]
```

⚠️ **QUELLENLÜCKE GAP-C8 — Diagnostic-Codes:** `ROSTER_MISSING_PROVENANCE` und
`ROSTER_UNKNOWN_CONTRACT_VERSION` sind neue Diagnostic-Codes, die nicht in
`contracts/contract-army-lists.json` existieren. Sie sind Contract-Design, keine
Regel-Entscheidung. Worker dokumentiert sie im Contract. Ob sie ins zentrale
Diagnostic-Code-Register aufgenommen werden müssen, ist eine spätere Entscheidung.

#### 1.8 `_gaps` — Dokumentation aller Quellenlücken

Der Contract MUSS ein `_gaps`-Array enthalten, das JEDE Quellenlücke dokumentiert:

```json
"_gaps": [
  {
    "gapId": "GAP-C1",
    "field": "domain",
    "issue": "domain-contract.schema.json erlaubt 'roster' nicht als domain-Wert. Verwendet: 'army-lists'.",
    "severity": "cosmetic",
    "resolution": "domain-contract.schema.json bei nächster Gelegenheit um 'roster' erweitern."
  },
  {
    "gapId": "GAP-C2",
    "field": "contractKind",
    "issue": "domain-contract.schema.json erlaubt 'data-contract' nicht als contractKind. Verwendet: 'rule-resolution'.",
    "severity": "cosmetic",
    "resolution": "domain-contract.schema.json bei nächster Gelegenheit erweitern."
  },
  {
    "gapId": "GAP-C3",
    "field": "contractVersion",
    "issue": "Keine autoritative Quelle für Contract-Versionierung. Design-Entscheidung TIER 2.",
    "severity": "info",
    "resolution": "In GENERATED_SPECS.md dokumentiert."
  },
  {
    "gapId": "GAP-C4",
    "field": "generatedBy enum",
    "issue": "Enum-Werte ['prebuilt', 'army-builder'] sind Contract-Design, keine Regelbuch-Autorität.",
    "severity": "info",
    "resolution": "In GENERATED_SPECS.md dokumentiert."
  },
  {
    "gapId": "GAP-C5",
    "field": "generatedAt (G1-Roster)",
    "issue": "Assyrian- und Bedouin-Roster wurden in G1 erstellt. Das ursprüngliche Erstellungsdatum ist nicht im Roster gespeichert. Worker verwendet 2026-08-03 (Datum der Contract-Anwendung).",
    "severity": "info",
    "resolution": "Kein Datenverlust (ursprüngliches Datum war nie gespeichert)."
  },
  {
    "gapId": "GAP-C6",
    "field": "releaseId",
    "issue": "releaseId ist ein Contract-Konzept, kein Regelbuch-Paragraph. Wert 'standard-200-core-r1' aus contract-army-lists.json.",
    "severity": "info",
    "resolution": "Contract-Design-Entscheidung."
  },
  {
    "gapId": "GAP-C7",
    "field": "isReadOnly",
    "issue": "Reine Contract-Semantik, keine Regel-Autorität.",
    "severity": "info",
    "resolution": "Contract-Design-Entscheidung."
  },
  {
    "gapId": "GAP-C8",
    "field": "diagnosticCodes",
    "issue": "Neue Diagnostic-Codes ROSTER_MISSING_PROVENANCE, ROSTER_UNKNOWN_CONTRACT_VERSION sind nicht im zentralen Diagnostic-Code-Register.",
    "severity": "info",
    "resolution": "Später ins Diagnostic-Code-Register aufnehmen, wenn der Builder implementiert wird."
  }
]
```

**Geschätzte Länge Contract-Datei: ~120 Zeilen.**

---

### Aufgabe 2: Alle 4 Prebuilt-Roster auf den Contract bringen

Füge in ALLE 4 Roster-JSONs die vom Contract definierten Provenance-Felder ein.

⚠️ **KRITISCHER DESIGN-KONFLIKT:** Das bestehende Schema hat `additionalProperties: false`
(Zeile 8 in `schemas/prebuilt-roster.schema.json`). Das bedeutet: JEDES neue Feld im Roster-JSON
würde die Schema-Validierung brechen.

**Der Worker MUSS diesen Konflikt lösen. Zwei Pfade stehen zur Wahl:**

#### Pfad A: Schema minimal erweitern (EMPFOHLEN)

1. `schemas/prebuilt-roster.schema.json` um die 3-5 neuen Felder als OPTIONALE Properties ergänzen:
   ```json
   "contractVersion": { "type": "string", "description": "..." },
   "generatedBy": { "enum": ["prebuilt", "army-builder"], "description": "..." },
   "generatedAt": { "type": "string", "format": "date-time", "description": "..." },
   "releaseId": { "type": "string", "description": "..." },
   "isReadOnly": { "type": "boolean", "description": "..." }
   ```
2. `required`-Array im Schema UNVERÄNDERT lassen (die neuen Felder sind OPTIONAL)
3. `schemaVersion` im Schema auf `"1.0"` BELASSEN (das sind non-breaking Erweiterungen)
4. Das Schema bleibt rückwärtskompatibel — alte Roster ohne die neuen Felder sind weiterhin valide.

⚠️ **QUELLENLÜCKE GAP-C9:** Die Entscheidung, ob `contractVersion` und `generatedBy` im
SCHEMA als `required` oder optional definiert werden, ist eine DESIGN-ENTSCHEIDUNG.
Der Contract (Aufgabe 1) sagt: „Der Builder BRAUCHT diese Felder." Das Schema (diese Aufgabe)
definiert: „JSON mit diesen Feldern ist valide." Die Unterscheidung zwischen „Schema-valide"
und „Contract-konform" ist genau der Punkt dieses REWORKS: Der Contract ist die strengere
Spezifikation. Das Schema validiert, dass die JSON-Struktur nicht kaputt ist. Der Contract
validiert, dass der Builder damit arbeiten kann.

**Empfehlung des @senior-worker:** Pfad A wählen. Schema um die 5 optionalen Properties
ergänzen, `schemaVersion` bei `"1.0"` belassen. Die `required`-Validierung des Contracts
übernimmt der Builder zur Laufzeit, nicht das Schema statisch.

#### Pfad B: Schema unverändert, Contract als eigenständige Schicht

1. `schemas/prebuilt-roster.schema.json` NICHT ändern
2. Die Provenance-Felder in eine SEPARATE `*.provenance.json`-Sidecar-Datei auslagern
3. Nachteil: Zwei Dateien pro Roster, Synchronisations-Risiko

**@senior-worker-Präferenz: Pfad A** — minimal-invasiv, ein File pro Roster, Schema bleibt
rückwärtskompatibel (keine `schemaVersion`-Erhöhung nötig, da nur optional properties ergänzt werden).

---

### Aufgabe 2a–2d: Provenance-Felder pro Roster einfügen

**Gleiche Felder für alle 4 Roster — einzufügen NACH `"format"` und VOR `"camp"`**
(Position analog zu den Kopf-Metadaten, vor den Daten-Blöcken):

```json
"contractVersion": "1.0",
"generatedBy": "prebuilt",
"generatedAt": "2026-08-03",
"releaseId": "standard-200-core-r1",
"isReadOnly": true,
```

**Roster-spezifische Anmerkungen:**

| Roster | Anmerkung |
|--------|-----------|
| `09-assyrian-empire-sargonid.200pt.json` | `generatedAt`: ⚠️ GAP-C5 — ursprüngliches G1-Erstellungsdatum unbekannt. Verwende 2026-08-03 (Datum der Contract-Anwendung). |
| `17-ancient-bedouin.200pt.json` | `generatedAt`: ⚠️ GAP-C5 — dito. |
| `32-phoenicians-of-cyprus.200pt.json` | `generatedAt`: 2026-08-03 ✅ (G2-DATA-01 hat es HEUTE erstellt). |
| `34-indus-valley.200pt.json` | `generatedAt`: 2026-08-03 ✅ (G2-DATA-01 hat es HEUTE erstellt). |

---

### Aufgabe 3: `schemas/prebuilt-roster.schema.json` ergänzen (NUR bei Pfad A)

Wenn Pfad A gewählt wird (Empfehlung), füge im Schema-JSON folgende Properties
in den `"properties"`-Block ein (z.B. nach `"format"` und vor `"camp"`):

```json
"contractVersion": {
  "type": "string",
  "description": "Version of the roster data contract this file conforms to. Distinct from schemaVersion (JSON validation layer). @source contracts/contract-roster.json; GENERATED_SPECS.md §Roster-Contract"
},
"generatedBy": {
  "enum": ["prebuilt", "army-builder"],
  "description": "Producer identity. 'prebuilt' = hand-crafted, read-only. 'army-builder' = saved by the Army Builder, editable. @source contracts/contract-roster.json §provenance-model"
},
"generatedAt": {
  "type": "string",
  "description": "ISO 8601 timestamp of roster generation. @source contracts/contract-roster.json §provenance-model"
},
"releaseId": {
  "type": "string",
  "description": "Ruleset release at time of roster creation (e.g. 'standard-200-core-r1'). @source contracts/contract-army-lists.json (releaseId field)"
},
"isReadOnly": {
  "type": "boolean",
  "description": "When true, the Army Builder treats this roster as a read-only template. Prebuilt rosters are read-only. @source contracts/contract-roster.json §provenance-model"
}
```

⚠️ **WICHTIG:** Das `"required"`-Array des Schemas NICHT ändern. Die neuen Felder sind OPTIONAL
im Schema (Schema-Validiert structural integrity), aber PFLICHT im Contract (Builder braucht sie).
Diese Trennung ist DESIGN-ABSICHT.

**Schema-Versionierung:** `schemaVersion` bei `"1.0"` belassen. Optionale Properties sind
non-breaking. Erst wenn ein PFLICHT-Feld hinzukommt oder sich ein existierendes Feld ändert,
wäre das ein Breaking Change → `schemaVersion: "2.0"`.

⚠️ **QUELLENLÜCKE GAP-C10:** Es gibt keine autoritative Regel dafür, ob das Hinzufügen
optionaler Properties eine Minor- oder Patch-Version rechtfertigt. Worker dokumentiert
die Entscheidung (non-breaking = kein schemaVersion-Bump) in den Selbstchecks.

---

### Aufgabe 4: `GENERATED_SPECS.md` um Roster-Contract-Eintrag ergänzen

Füge NACH dem bestehenden §Indus-Valley-Roster einen neuen Eintrag ein:

```markdown
## §Roster-Contract — Kanonischer Roster-Datenvertrag v1.0

- **Typ:** Contract + Design-Entscheidung
- **Erstellt in:** Gate G2 (REWORK G2-DATA-REWORK1 — Contract-Ergänzung)
- **Grund:** G2-DATA-01 erstellte fehlende Roster, aber keinen kanonischen Datenvertrag
  für Builder-Herkunft/Version/Provenienz. Das Schema `prebuilt-roster.schema.json`
  validiert JSON-Struktur (ausreichend für Army Selection), aber der Army Builder
  braucht einen semantischen Vertrag mit Provenance-Feldern.
- **Erstellt:**
  - `contracts/contract-roster.json` — kanonischer Roster-Datenvertrag
  - `schemas/prebuilt-roster.schema.json` — um 5 optionale Provenance-Properties ergänzt (non-breaking, schemaVersion bleibt 1.0)
- **Verwendet von:** G2 (Army Selection — Contract-Definition), zukünftiger Army Builder (Roster-Konsumption und -Produktion mit Provenance)
- **Constraints:**
  - `contractVersion`, `generatedBy`, `generatedAt` sind PFLICHT im Contract, OPTIONAL im Schema
  - `releaseId`, `isReadOnly` sind EMPFOHLEN im Contract, OPTIONAL im Schema
  - `generatedBy: "prebuilt"` → `isReadOnly: true` (Prebuilt-Roster sind Templates)
  - `generatedBy: "army-builder"` → `isReadOnly: false` (Builder speichert editierbar)
  - Provenance-Felder dokumentieren die ROSTER-HERKUNFT (orthogonal zu `sources[]`, die die DATEN-HERKUNFT dokumentieren)
  - Diagnostic-Codes `ROSTER_MISSING_PROVENANCE`, `ROSTER_UNKNOWN_CONTRACT_VERSION` sind reserviert für Builder-Validierung
- **Facts:** Keine neuen Facts (Contract ist TIER-2-Design-Entscheidung, keine Fact-Domäne)
- **Gaps (dokumentiert in contract-roster.json `_gaps`):**
  - GAP-C1: domain-Enum ('roster' fehlt in domain-contract.schema.json)
  - GAP-C2: contractKind-Enum ('data-contract' fehlt)
  - GAP-C3: Keine autoritative Quelle für Contract-Versionierung
  - GAP-C4: generatedBy-Enum ist Contract-Design
  - GAP-C5: G1-Roster haben kein ursprüngliches generatedAt
  - GAP-C6: releaseId ist Contract-Konzept
  - GAP-C7: isReadOnly ist Contract-Semantik
  - GAP-C8: Neue Diagnostic-Codes nicht im zentralen Register
  - GAP-C9: Schema-required vs. Contract-required Unterscheidung
  - GAP-C10: Keine autoritative Regel für Schema-Versionierung bei optionalen Properties
```

**Geschätzte Länge GENERATED_SPECS-Update: ~45 Zeilen.**

---

### Aufgabe 5: `FACT_MISMATCH_LOG.md` prüfen

**Vor dem Schreiben PRÜFEN:** Verursacht die Contract-Ergänzung einen Fact-Mismatch?

@source `FACT_AUDIT_G2.md` §4.1 — GAP-01: Schema-Fact `operational.prebuilt-armies.roster-schema`
(F41) hat isCic-Constraint der nicht maschinell prüfbar ist. **Diese Lücke bleibt bestehen**
und wird durch diesen REWORK nicht verschärft.

@source `FACT_AUDIT_G2.md` §4.4 — Keine roster-bezogenen Mismatches.

**Erwartung: KEINE neuen Mismatches.** Der Contract führt keine Regel-Änderungen ein,
sondern dokumentiert nur die semantische Schicht über dem bestehenden Schema.
Falls der Worker einen Widerspruch entdeckt → Eintrag in FACT_MISMATCH_LOG.md.
Sonst: Datei UNVERÄNDERT lassen.

---

## ERWARTETE DATEIEN

| # | Datei | Aktion | Typ |
|:--:|-------|:---:|-----|
| 1 | `contracts/contract-roster.json` | NEU | Contract (JSON) |
| 2 | `schemas/prebuilt-roster.schema.json` | ÄNDERN (add 5 optional properties) | Schema (JSON) |
| 3 | `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` | ÄNDERN (add 5 provenance fields) | Daten (JSON) |
| 4 | `data/prebuilt-armies/17-ancient-bedouin.200pt.json` | ÄNDERN (add 5 provenance fields) | Daten (JSON) |
| 5 | `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json` | ÄNDERN (add 5 provenance fields) | Daten (JSON) |
| 6 | `data/prebuilt-armies/34-indus-valley.200pt.json` | ÄNDERN (add 5 provenance fields) | Daten (JSON) |
| 7 | `GENERATED_SPECS.md` | ÄNDERN (append §Roster-Contract) | Dokumentation (MD) |
| 8 | `FACT_MISMATCH_LOG.md` | PRÜFEN (nur bei Mismatch ändern) | Dokumentation (MD) |

---

## ERWARTETE EXPORTE / SCHEMA-SCHLÜSSEL

### Contract-Datei (Datei #1):

```json
{
  "contractId": "roster-v1",
  "domain": "army-lists",
  "contractKind": "rule-resolution",
  "releaseId": "standard-200-core-r1",
  "relevantFactIds": ["operational.prebuilt-armies.roster-schema", "..."],
  "relevantSchemaIds": ["schemas/prebuilt-roster.schema.json"],
  "requiredFields": ["rosterId", "armyListId", "armyName", "...", "contractVersion", "generatedBy", "generatedAt"],
  "optionalFields": ["releaseId", "isReadOnly"],
  "provenanceModel": {
    "contractVersion": { "type": "string", "required": true, "description": "..." },
    "generatedBy": { "type": "string", "enum": ["prebuilt", "army-builder"], "required": true, "description": "..." },
    "generatedAt": { "type": "string", "format": "date-time", "required": true, "description": "..." },
    "releaseId": { "type": "string", "required": false, "description": "..." },
    "isReadOnly": { "type": "boolean", "required": false, "description": "..." }
  },
  "scenarioFamilies": [
    { "familyId": "valid-prebuilt-roster", "variants": ["legal"], "expectedDiagnostics": [] },
    { "familyId": "missing-provenance", "variants": ["error"], "expectedDiagnostics": ["ROSTER_MISSING_PROVENANCE"] },
    { "familyId": "unknown-contract-version", "variants": ["error"], "expectedDiagnostics": ["ROSTER_UNKNOWN_CONTRACT_VERSION"] }
  ],
  "_gaps": [
    { "gapId": "GAP-C1", "..." },
    "..."
  ]
}
```

### Schema-Ergänzung (Datei #2):

5 neue Properties im `"properties"`-Objekt:
- `contractVersion` (type: string)
- `generatedBy` (enum: ["prebuilt", "army-builder"])
- `generatedAt` (type: string)
- `releaseId` (type: string)
- `isReadOnly` (type: boolean)

**KEINE Änderung an:** `required`-Array, `additionalProperties`, `schemaVersion` (bleibt "1.0").

### Je Roster (Dateien #3–#6):

5 neue Felder, eingefügt nach `"format"` und vor `"camp"`:

```json
"contractVersion": "1.0",
"generatedBy": "prebuilt",
"generatedAt": "2026-08-03",
"releaseId": "standard-200-core-r1",
"isReadOnly": true,
```

Für ALLE 4 Roster identisch (bis auf den `generatedAt`-GAP-C5-Hinweis, der aber den gleichen
Wert "2026-08-03" verwendet — Datum der Contract-Anwendung).

### GENERATED_SPECS-Update (Datei #7):

Neuer §Roster-Contract-Eintrag mit: Typ, Erstellt in, Grund, Erstellt, Verwendet von, Constraints, Facts, Gaps.

---

## ERLAUBTE NEBENPRODUKTE

| Nebenprodukt | Erlaubt? | Begründung |
|-------------|:---:|-----------|
| `contracts/contract-roster.schema.json` (Schema für den Contract) | ❌ NEIN | Contract validiert gegen `domain-contract.schema.json` oder ist self-describing |
| Neue Fact-Dateien in `facts/` | ❌ NEIN | Keine neuen Facts — Contract ist TIER-2-Design, keine Fact-Domäne |
| `contracts/contract-army-lists.json` Änderungen | ❌ NEIN | Nicht im Scope dieses REWORKS |
| Tests | ❌ NEIN | Keine Code-Änderungen |
| `data/army-lists/` Änderungen | ❌ NEIN | Kataloge sind Stufe-2-Autorität, unantastbar |
| `DATA_RULES_G2.md` Änderungen | ❌ NEIN | DATA_RULES_G2 dokumentiert Feld→Quelle der Roster-DATEN. Provenance-Felder sind Contract, nicht Daten-Regeln. |

---

## ERWARTETE AENDERUNGEN

1. **`contracts/contract-roster.json` (NEU):**
   - Kanonischer Roster-Datenvertrag v1.0
   - Definiert Provenance-Modell (contractVersion, generatedBy, generatedAt, releaseId, isReadOnly)
   - Definiert requiredFields + optionalFields
   - Enthält `_gaps`-Dokumentation (GAP-C1 bis GAP-C10)
   - 3 scenarioFamilies (valid-prebuilt-roster, missing-provenance, unknown-contract-version)

2. **`schemas/prebuilt-roster.schema.json` (ÄNDERN):**
   - 5 neue optionale Properties im `properties`-Block
   - `required`-Array UNVERÄNDERT
   - `schemaVersion` UNVERÄNDERT ("1.0")
   - `additionalProperties` UNVERÄNDERT (false)

3. **4 Roster-JSONs (ÄNDERN):**
   - Je 5 Provenance-Felder hinzugefügt (identische Werte)
   - Assyrian + Bedouin: `generatedAt: "2026-08-03"` mit GAP-C5-Hinweis
   - Phoenician + Indus: `generatedAt: "2026-08-03"` (heutiges Datum)
   - Alle: `generatedBy: "prebuilt"`, `isReadOnly: true`

4. **`GENERATED_SPECS.md` (ÄNDERN):**
   - §Roster-Contract-Eintrag (NEU, nach §Indus-Valley-Roster)
   - Dokumentiert alle 10 Gaps

5. **`FACT_MISMATCH_LOG.md` (NUR BEI BEDARF):**
   - Nur wenn Worker einen Widerspruch Contract↔Fact entdeckt
   - Sonst: UNVERÄNDERT lassen

---

## ALLOWLIST

**Exakt diese Pfade darf @worker ändern oder erstellen:**

| Pfad | Erstellen | Ändern | Löschen |
|------|:---:|:---:|:---:|
| `contracts/contract-roster.json` | ✅ | — | — |
| `schemas/prebuilt-roster.schema.json` | — | ✅ (nur properties ergänzen) | — |
| `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` | — | ✅ (nur 5 Felder einfügen) | — |
| `data/prebuilt-armies/17-ancient-bedouin.200pt.json` | — | ✅ (nur 5 Felder einfügen) | — |
| `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json` | — | ✅ (nur 5 Felder einfügen) | — |
| `data/prebuilt-armies/34-indus-valley.200pt.json` | — | ✅ (nur 5 Felder einfügen) | — |
| `GENERATED_SPECS.md` | — | ✅ (nur append) | — |

**ALLE ANDEREN DATEIEN SIND GESPERRT.** Keine Änderungen an:
- `data/army-lists/` (Kataloge, Stufe 2)
- `data/tables/` (Regel-Tabellen)
- `data/troop-type-category-mapping.json` (Mapping)
- `facts/` (Facts)
- `src/` (Code)
- `specs/` (Specs)
- `contracts/contract-army-lists.json` (bestehender Contract)
- `DATA_RULES_G1.md`, `DATA_RULES_G2.md` (Daten-Regeln)
- `DATA_BRIEF_G2.md` (Daten-Brief)
- `FACT_AUDIT_G2.md` (Fact-Audit)
- `FACT_MISMATCH_LOG.md` (nur bei tatsächlichem Mismatch)
- **Alle G1-Markdown-Artefakte** (`GATE_PLAN_G1.md`, `SPEC_BRIEF_G1.md`, `SPEC_TRACE_G1.md`, `GOLDEN_ACTIONS_G1.md`, `INTERACTION_BRIEF_G1.md`, etc.)
- **temp/** (Task-Cards)

---

## QUELLENREFERENZEN (Lese-Pflicht)

Vor Arbeitsbeginn MUSS @worker folgende Dateien gelesen haben:

| # | Datei | Zweck |
|:--:|-------|-------|
| 1 | `schemas/prebuilt-roster.schema.json` | Ziel-Schema (verstehen, wo Properties ergänzt werden) |
| 2 | `contracts/contract-army-lists.json` | Muster-Contract (Format, Felder, Struktur) |
| 3 | `schemas/domain-contract.schema.json` | Contract-Schema (Enum-Limits verstehen → GAP-C1, GAP-C2) |
| 4 | `GENERATED_SPECS.md` | Bestehende Einträge (wo §Roster-Contract eingefügt wird) |
| 5 | `DATA_BRIEF_G2.md` §4.2, §5 | Schema-Eignung für Builder, Stabile IDs |
| 6 | `DATA_RULES_G2.md` §1 | Modellgrenze + Schema-Eignungsentscheidung |
| 7 | `FACT_AUDIT_G2.md` §2.7, §4.1, §4.4 | Roster-Facts, GAP-01, Mismatch-Status |
| 8 | Alle 4 Prebuilt-Roster-JSONs | Verstehen der aktuellen Feld-Struktur + Einfügeposition |

---

## SELBSTCHECKS (MUSS vor "done" vom @worker ausgeführt werden)

### Check 1: Contract-Validierung
- [ ] `contracts/contract-roster.json` ist gültiges JSON
- [ ] `contractId: "roster-v1"` gesetzt
- [ ] `provenanceModel` enthält alle 5 Felder mit type + required-Flag
- [ ] `requiredFields` enthält `contractVersion`, `generatedBy`, `generatedAt`
- [ ] `optionalFields` enthält `releaseId`, `isReadOnly`
- [ ] `_gaps` enthält alle 10 Gaps (GAP-C1 bis GAP-C10) mit gapId, field, issue, severity, resolution
- [ ] `scenarioFamilies` enthält mindestens 3 Einträge
- [ ] `relevantFactIds` enthält mindestens 8 factIds aus FACT_AUDIT_G2.md

### Check 2: Schema-Ergänzung (nur bei Pfad A)
- [ ] 5 neue Properties im `properties`-Block vorhanden
- [ ] `required`-Array UNVERÄNDERT
- [ ] `schemaVersion` UNVERÄNDERT ("1.0")
- [ ] `additionalProperties` UNVERÄNDERT (false)
- [ ] Jede neue Property hat `type` + `description` mit @source
- [ ] Keine bestehenden Properties verändert oder gelöscht

### Check 3: Roster-Provenance-Felder
- [ ] Assyrian-Roster: 5 neue Felder eingefügt (nach `"format"`, vor `"camp"`)
- [ ] Bedouin-Roster: 5 neue Felder eingefügt
- [ ] Phoenician-Roster: 5 neue Felder eingefügt
- [ ] Indus-Roster: 5 neue Felder eingefügt
- [ ] Alle 4 Roster: `contractVersion: "1.0"`, `generatedBy: "prebuilt"`, `isReadOnly: true`, `releaseId: "standard-200-core-r1"`
- [ ] Alle 4 Roster: `generatedAt: "2026-08-03"`
- [ ] Keine bestehenden Felder verändert oder gelöscht
- [ ] `pointBreakdown` weiterhin korrekt (197+3+0=200)

### Check 4: JSON-Validität (alle Roster)
- [ ] Alle 4 Roster sind valides JSON (kein Syntax-Fehler durch die Einfügung)
- [ ] Alle 4 Roster validieren gegen `schemas/prebuilt-roster.schema.json` (nach Schema-Ergänzung mit den neuen optionalen Properties)
- [ ] `additionalProperties: false` wird nicht verletzt (die neuen Properties sind jetzt im Schema definiert)

### Check 5: GENERATED_SPECS
- [ ] §Roster-Contract-Eintrag vorhanden (nach §Indus-Valley-Roster)
- [ ] Enthält: Typ, Erstellt in, Grund, Erstellt, Verwendet von, Constraints, Facts, Gaps
- [ ] Keine bestehenden Einträge gelöscht oder verändert
- [ ] Alle 10 Gaps referenziert

### Check 6: FACT_MISMATCH_LOG
- [ ] Entweder unverändert ODER neuer Eintrag mit konkretem @source
- [ ] Keine Änderung ohne triftigen Grund

### Check 7: ALLOWLIST
- [ ] `git status` zeigt NUR Änderungen in den 7 ALLOWLIST-Pfaden
- [ ] Keine Änderungen an `data/army-lists/`, `data/tables/`, `facts/`, `src/`, `specs/`
- [ ] Keine Änderungen an G1-Markdown-Artefakten
- [ ] Keine neuen Dateien außerhalb der ALLOWLIST

### Check 8: Datei-Größen
- [ ] `contracts/contract-roster.json`: ≤ 150 Zeilen
- [ ] `schemas/prebuilt-roster.schema.json`: ≤ 140 Zeilen (115 bestehende + ~25 neue Properties)
- [ ] Jedes Roster-JSON: ≤ 70 Zeilen (55–60 bestehende + 5 neue Felder)
- [ ] `GENERATED_SPECS.md`-Append: ≤ 50 Zeilen

---

## REVIEWER (nach erfolgreichem Selbstcheck)

| Reviewer | Grund | Pflicht? |
|----------|-------|:---:|
| **@code-reviewer** | Immer (IMMER-Invariant) — prüft JSON-Validität, Schema-Validierung, ALLOWLIST | ✅ |
| **@rules-reviewer** | Contract enthält @rule factIds (`relevantFactIds`) + referenziert autoritative Quellen. Prüft: Contract-Fact-Referenzen korrekt? Provenance-Modell widerspricht keinen Facts? | ✅ |
| @game-designer | Keine UI-Änderungen | ❌ |
| @visual-artist | Keine DOM/CSS-Änderungen | ❌ |

---

## 24GB-VRAM-PRÜFUNG

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 1 (Contract + Provenance) | ≤2 | ✅ |
| Geschätzte Output-Zeilen | ~120 (Contract) + ~25 (Schema) + ~20 (4×5 Roster-Felder) + ~45 (GENERATED_SPECS) = ~210 | Daten/Schema/Contract=beliebig, Doku ≤300 | ✅ |
| Source-Code | 0 Zeilen | ≤200 | ✅ (kein Code) |
| Test-Code | 0 Zeilen | ≤200 | ✅ (keine Tests) |
| Reviewer-Domänen | 2 (@code-reviewer + @rules-reviewer) | Daten-Task mit @rule-Referenzen erfordert @rules-reviewer | ✅ |
| Spec-Lesen | ~8 Dateien, ~1500 Zeilen | ~32K Token | ✅ |

---

## ABHÄNGIGKEITEN

- **VOR dieser Task:** G2-DATA-01 muss completed sein (4 Roster existieren) ✅
- **NACH dieser Task:** @rules-reviewer validiert contract-roster.json + Schema-Ergänzung → @game-director prüft Contract gegen GAME_VISION.md → [0.55] VISION-DATA-ABGLEICH erneut

---

## BASELINE-VOLLSTÄNDIGKEIT (Selbstprüfung @senior-worker)

| Baseline-Element | Vorhanden? |
|------------------|:---:|
| ERWARTETE DATEIEN | ✅ (8 Dateien, alle mit Pfad+Aktion+Typ) |
| ERWARTETE EXPORTE/SCHLUESSEL | ✅ (Contract-Struktur, Schema-Properties, Roster-Felder, GENERATED_SPECS-Eintrag) |
| ERLAUBTE NEBENPRODUKTE | ✅ (5 explizit verneint mit Begründung) |
| ERWARTETE AENDERUNGEN | ✅ (5 konkrete Änderungen beschrieben) |
| ALLOWLIST | ✅ (7 Pfade mit create/modify, alle anderen GESPERRT) |
| Quellenreferenzen | ✅ (8 Lese-Pflicht-Dateien) |
| Selbstchecks | ✅ (8 Checks, 30+ Prüfpunkte) |
| Reviewer-Liste | ✅ (2 Reviewer, beide begründet) |
| 24GB-Prüfung | ✅ (bestanden) |
| @profile | ✅ (UI_PRODUCT aus FACT_AUDIT_G2.md) |
| Trace-Scope | ✅ (G2 UI_PRODUCT: ARMY-SELECTION. Keine GAME_VISION-§2-Gameplay-Schritte. Contract = Daten-Artefakt.) |
| Quellenlücken markiert | ✅ (10 Gaps: GAP-C1 bis GAP-C10, alle mit gapId/field/issue/severity/resolution) |
| G1-Markdown-Artefakte geschützt | ✅ (explizit in ALLOWLIST ausgeschlossen) |
| Keine eigenmächtigen Regelwert-Entscheidungen | ✅ (alle Design-Entscheidungen als TIER 2 / Contract-Design markiert) |
