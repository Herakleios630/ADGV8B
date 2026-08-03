# G2 DATA-RESOLVE B — Bedouin Replacement-Trace + Roster-Migration

@gate: G2
@subtask: G2-DATA-B
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@depends-on: G2-DATA-A (canonical-trace)

> **Pipeline-Schritt:** [0.55] AUTO-RESOLVE — Replacement-/Option-Trace-Implementierung
> **Auftrag:** Bedouin-Roster (AL17) um strukturierte Replacement-/Option-/Downgrade-Traces
> erweitern + `effectiveDate` setzen. Pattern für Card C/D definieren.
> **KEIN UI. KEIN Planner. KEIN GATE_PLAN. KEIN State/Engine-Code.**
> **REINE Roster-Daten + Dokumentationsarbeit.**

---

## SPEC_BRIEF-Referenz

@source `data/army-lists/17-ancient-bedouin.json` — autoritativer Katalog (Stufe 2)
@source `data/prebuilt-armies/17-ancient-bedouin.200pt.json` — bestehendes Roster (zu migrieren)
@source `schemas/prebuilt-roster.schema.json` — Schema (effectiveDate aus Card A)
@source `contracts/contract-roster.json` — Contract (effectiveDate aus Card A)
@source User-Vorgabe — AL17: Warriors on foot Ursprung 8–32; Camel-Replacement 4–16 daraus
@source User-Vorgabe — replace some/all verändern immer den Ursprungspool, kein unabhängiger Zielpool
@source User-Vorgabe — replace all ersetzt alle tatsächlich aufgestellten Ursprungseinheiten
@source User-Vorgabe — from/ab inklusive; after exklusiv; von-bis inklusive
@source User-Vorgabe — Jede Option/Replacement/Downgrade: sourcePool/sourceProfile/targetProfile/appliedCount/allowedMax/pointsDelta/dateCondition/mode/exclusions/exactSource
@source `FACT_MISMATCH_LOG.md` G2-REPLACEMENT-MODEL U1–U8 — Semantic Gaps (User-geklärt)
@source `FACT_MISMATCH_LOG.md` G2-REPLACEMENT-DEFINITION-REVIEW — User-Definition = ZULÄSSIG
@source `FACT_MISMATCH_LOG.md` G2-PREMADE-5-FULL-REVIEW — AL17 PASS ✅
@source `DATA_RULES_G2.md` §3 — Pool-Validierung Bedouin
@source `DATA_RULES_G1.md` §3–§4 — Pool-/Punkte-Validierung Assyrian+Bedouin

---

## KONTEXT: AL17 Replacement-Modell (User-definiert)

### AL17 Bedouin — Replacement-Struktur

```
Katalog-Einträge mit Dated-Constraints:

troops[0] Warriors on foot    sharedPool {8,32}
  profiles: Javelinmen o7, Medium swordsmen o6 (from 2500 BC)
  abilities: "downgrade to mediocre (max 8) -2"

troops[5] Warriors on camels (after 1000 BC)    sharedPool {4,16}
  profiles: Medium camelry o8, Medium camelry bow m8
  abilities: "replaces some warriors on foot after 1000 BC"

options[0]: "After 1000 BC — Replace some Warriors on foot by warriors on camels"
```

### User-Definition (aus G2-REPLACEMENT-DEFINITION-REVIEW bestätigt, User-präzisiert):

- **replace some** = DERIVATIVER Pool: Camels ziehen aus dem Foot-Pool ab.
  Origin total (Foot verbleibend + Camels) muss Foot-Pool {8,32} respektieren.
  Camels {4,16} sind Replacement-Grenze, kein unabhängiger Zielpool.
  Foot verbleibend = originTotal − replacement. KEIN separates Minimum für Verbleibend
  (nur ≥0). Das Pool-Min 8 gilt für originTotal, NICHT für verbleibend nach Replacement.
- **after 1000 BC** = NICHT inklusiv (User-Semantik: after = exklusiv).
  Exakt 1000 BC → keine Camels. 999 BC oder später → Camels verfügbar.
- **Downgrade "on bowmen"** (troops[3]) = Profil-selektiv: NUR Bowmen (nicht LI bow) können auf mediocre gedowngraded werden. Max 8 Downgrades auf Warriors on foot.

### Aktuelles Roster (IST-Zustand):

```
effectiveDate: FEHLT (implizit: nach 1000 BC, da Camels enthalten)
Camels: 4× Medium camelry o8 (count=4, right wing)
Foot verbleibend: 9 (left 3 + centre 4 + right 2)
Foot originTotal: 13 (9 verbleibend + 4 durch Camels ersetzt)
  originTotal 13 ∈ [8,32] ✅ — Pool-Min 8 gilt für originTotal, NICHT für Verbleibend.
  Camels 4 ∈ [4,16] ✅ — Replacement-Grenze, derivativ aus Foot-Pool.

Downgrades:
  - Warriors on foot: 9× Javelinmen o7 (kein downgrade gewählt)
  - Bowmen: 4× Bowmen o7 + 2× Bowmen o7 (tethered) (kein downgrade gewählt)
  - "Warriors with swords": 4× MS impetuous o6 (keine downgrade-Option)

Optionen:
  - "from 2500 BC" MS-Profil: NICHT gewählt (alle Foot = Javelinmen)
  - "add stakes +1" auf Bowmen with tethered camels: NICHT gewählt (Bowmen o7 = 7, nicht 8)
```

---

## AUFGABEN

### Aufgabe 1: `effectiveDate` im Bedouin-Roster setzen

Füge im Roster-JSON (nach `"isReadOnly"` und vor `"camp"`) ein:

```json
"effectiveDate": {
  "year": -999,
  "month": null,
  "day": null
}
```

**Datumswahl (TIER-2-Design-Entscheidung):**
- Das Roster enthält Camels ("after 1000 BC").
- `after` = exklusiv → Camels erst AB 999 BC verfügbar.
- Der `effectiveDate`-Wert ist das FRÜHESTE Datum, bei dem alle enthaltenen Einheiten legal sind.
- Früheste Einheit: Warriors on foot (immer). Späteste datierte Einheit: Camels (after 1000 BC).
- Frühestes legales Datum: 999 BC (erstes Jahr NACH 1000 BC).
- **Entscheidung: -999 (999 BC)** — das Jahr, in dem alle Einheiten erstmals gemeinsam legal sind.
- @source: User-Semantik `after`=exklusiv → 999 BC. TIER 2 (keine autoritative Quelle für effDate-Wahl).
- Dokumentiert in GENERATED_SPECS.md.

---

### Aufgabe 2: `rosterOptions[]` im Bedouin-Roster anlegen

Erstelle ein NEUES Top-Level-Feld `rosterOptions` (nach `effectiveDate`, vor `camp`).
Dieses Array dokumentiert JEDE getroffene und abgelehnte Option.

**ACHTUNG:** `additionalProperties: false` im Schema! `rosterOptions` ist NOCH NICHT im Schema.
Card A hat es nicht hinzugefügt (das ist Absicht — Card B/C/D implementieren zuerst,
dann wird das Schema in [5] CLEANUP aktualisiert).

**Workaround:** `rosterOptions` wird NACH `camp` eingefügt und in `sources[]` referenziert.
ODER: Schema-Änderung in DIESER Card vornehmen (non-breaking, da optional).

**Entscheidung des @senior-worker:** Schema in dieser Card um `rosterOptions` als OPTIONALE
Property ergänzen (analog zu effectiveDate in Card A). Dann kann `rosterOptions` an beliebiger
Stelle im Roster-JSON stehen.

#### Schema-Ergänzung für `rosterOptions`:

In `schemas/prebuilt-roster.schema.json` im `"properties"`-Block (nach `"effectiveDate"`):

```json
"rosterOptions": {
  "type": "array",
  "description": "Structured trace of all option, replacement, and downgrade decisions made in this roster. Each entry documents source pool, target profile, applied count, constraints, and provenance. @source User requirement (Option/Replacement/Downgrade trace); FACT_MISMATCH_LOG.md T2-N4",
  "items": {
    "type": "object",
    "additionalProperties": false,
    "required": ["mode", "targetProfile", "appliedCount", "pointsDelta", "exactSource"],
    "properties": {
      "mode": {
        "enum": ["replace-some", "replace-all", "upgrade", "downgrade", "add-armour", "add-support", "add-stakes", "profile-choice"],
        "description": "Decision type"
      },
      "sourceEntry": {
        "type": "string",
        "description": "Catalog entryName of the source pool (for replacements). @source data/army-lists/<armyListId>.json troops[].entry"
      },
      "sourcePool": {
        "type": "object",
        "description": "Source pool constraints (for replacements).",
        "properties": {
          "min": { "type": "integer" },
          "max": { "type": "integer" }
        }
      },
      "sourceProfile": {
        "type": "object",
        "description": "Profile being replaced/upgraded/downgraded (or the base profile for profile-choice). @source data/army-lists/<armyListId>.json troops[].profiles[]",
        "required": ["type", "quality", "points"],
        "properties": {
          "type": { "type": "string" },
          "quality": { "enum": ["mediocre", "ordinary", "elite"] },
          "points": { "type": "integer" }
        }
      },
      "targetProfile": {
        "type": "object",
        "description": "Resulting profile after replacement/upgrade/downgrade.",
        "required": ["type", "quality", "points"],
        "properties": {
          "type": { "type": "string" },
          "quality": { "enum": ["mediocre", "ordinary", "elite"] },
          "points": { "type": "integer" }
        }
      },
      "appliedCount": {
        "type": "integer",
        "minimum": 0,
        "description": "Number of units this option was applied to. 0 = option considered but not selected."
      },
      "allowedMax": {
        "type": ["integer", "null"],
        "description": "Maximum units this option can apply to. null = no explicit max (pool-limited)."
      },
      "pointsDelta": {
        "type": "integer",
        "description": "Per-unit point difference (targetPoints - sourcePoints)."
      },
      "dateCondition": {
        "type": ["object", "null"],
        "description": "Date constraint for this option. null = always available.",
        "properties": {
          "after": { "type": "integer", "description": "Year BC (negative). Exclusive. @source User-Semantik: after = nicht inklusiv." },
          "from": { "type": "integer", "description": "Year BC (negative). Inclusive. @source User-Semantik: from/ab = inklusiv." },
          "to": { "type": "integer", "description": "Year BC (negative). Inclusive end of range. @source User-Semantik: von-bis = inklusiv." }
        }
      },
      "exclusions": {
        "type": "array",
        "items": { "type": "string" },
        "description": "Profiles/entries this option does NOT apply to (e.g. downgrade 'on bowmen')."
      },
      "exactSource": {
        "type": "string",
        "description": "Exact source reference: data/army-lists/<file>.json troops[N]+troops[M], options[N]. @source requirement."
      }
    }
  }
}
```

**`required`-Array des Schemas UNVERÄNDERT.** `rosterOptions` ist OPTIONAL.
**`schemaVersion` UNVERÄNDERT ("1.0").**

⚠️ **TIER-2-GAP GAP-C13:** `rosterOptions[].mode` enum + gesamte Struktur ist Contract-Design,
keine Regelbuch-Autorität. Dokumentiert in GENERATED_SPECS.md und contract-roster.json `_gaps`.

---

### Aufgabe 3: Konkrete `rosterOptions[]`-Einträge für Bedouin

Erstelle im Roster-JSON (nach `"camp"`, vor `"corps"`) das `rosterOptions`-Array mit
MINDESTENS diesen 6 Einträgen:

#### Eintrag 1: Camel-Replacement (replace-some, ANGEWANDT)

```json
{
  "mode": "replace-some",
  "sourceEntry": "Warriors on foot",
  "sourcePool": { "min": 8, "max": 32 },
  "sourceProfile": { "type": "Javelinmen", "quality": "ordinary", "points": 7 },
  "targetProfile": { "type": "Medium camelry", "quality": "ordinary", "points": 8 },
  "appliedCount": 4,
  "allowedMax": 16,
  "pointsDelta": 1,
  "dateCondition": { "after": -1000 },
  "exclusions": [],
  "exactSource": "data/army-lists/17-ancient-bedouin.json troops[0]+troops[5], options[0]"
}
```

**Validierung (User-korrigiert):**
- Origin total = Foot verbleibend (9) + Camels (4) = 13. 13 ∈ [8,32] ✅.
- Pool-Min 8 gilt für originTotal, NICHT für Foot verbleibend (9 muss nicht ≥8 sein).
- Camels 4 ∈ [4,16] ✅ — Replacement-Grenze derivativ aus Foot-Pool.
- `after: -1000` = after 1000 BC → exklusiv. effectiveDate -999 ≥ -999 ✅.

#### Eintrag 2: Warriors on foot downgrade (downgrade, NICHT ANGEWANDT)

```json
{
  "mode": "downgrade",
  "sourceProfile": { "type": "Javelinmen", "quality": "ordinary", "points": 7 },
  "targetProfile": { "type": "Javelinmen", "quality": "mediocre", "points": 5 },
  "appliedCount": 0,
  "allowedMax": 8,
  "pointsDelta": -2,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/17-ancient-bedouin.json troops[0].abilities[0]"
}
```

#### Eintrag 3: Bowmen downgrade (downgrade, NICHT ANGEWANDT)

```json
{
  "mode": "downgrade",
  "sourceProfile": { "type": "Bowmen", "quality": "ordinary", "points": 7 },
  "targetProfile": { "type": "Bowmen", "quality": "mediocre", "points": 5 },
  "appliedCount": 0,
  "allowedMax": null,
  "pointsDelta": -2,
  "dateCondition": null,
  "exclusions": ["Light infantry bow"],
  "exactSource": "data/army-lists/17-ancient-bedouin.json troops[3].abilities[0]"
}
```

**Hinweis:** `exclusions: ["Light infantry bow"]` — downgrade gilt NUR für Bowmen, nicht LI bow.
@source AL17 troops[3].abilities "downgrade to mediocre -2 on bowmen".

#### Eintrag 4: Profile-Wahl Warriors on foot (profile-choice, ANGEWANDT)

```json
{
  "mode": "profile-choice",
  "sourceProfile": { "type": "Medium swordsmen", "quality": "ordinary", "points": 6 },
  "targetProfile": { "type": "Javelinmen", "quality": "ordinary", "points": 7 },
  "appliedCount": 9,
  "allowedMax": null,
  "pointsDelta": 1,
  "dateCondition": { "from": -2500 },
  "exclusions": [],
  "exactSource": "data/army-lists/17-ancient-bedouin.json troops[0].profiles[0]+[1]"
}
```

**Hinweis:** Javelinmen gewählt (o7), Medium swordsmen (o6, from 2500 BC) NICHT gewählt.
`appliedCount: 9` = alle Foot sind Javelinmen. `from: -2500` = ab 2500 BC inklusiv.
Eigentlich wäre der mode hier eher "not-selected" für MS, aber da das Roster die ENDGÜLTIGE
Auswahl speichert, dokumentieren wir die getroffene Wahl als `profile-choice`.

#### Eintrag 5: Bowmen with tethered camels stakes (add-stakes, NICHT ANGEWANDT)

```json
{
  "mode": "add-stakes",
  "sourceProfile": { "type": "Bowmen", "quality": "ordinary", "points": 7 },
  "targetProfile": { "type": "Bowmen", "quality": "ordinary", "points": 8 },
  "appliedCount": 0,
  "allowedMax": null,
  "pointsDelta": 1,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/17-ancient-bedouin.json troops[7].abilities[1]"
}
```

#### Eintrag 6: Bowmen with tethered camels downgrade (downgrade, NICHT ANGEWANDT)

```json
{
  "mode": "downgrade",
  "sourceProfile": { "type": "Bowmen", "quality": "ordinary", "points": 7 },
  "targetProfile": { "type": "Bowmen", "quality": "mediocre", "points": 5 },
  "appliedCount": 0,
  "allowedMax": null,
  "pointsDelta": -2,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/17-ancient-bedouin.json troops[7].abilities[0]"
}
```

---

### Aufgabe 4: `DATA_RULES_G2.md` um Replacement-Dokumentation ergänzen

In `DATA_RULES_G2.md` einen NEUEN §7 einfügen (nach §6 Quellen-Verzeichnis):

#### §7: Replacement-Trace — AL17 Bedouin

Dokumentiert das Replacement-Modell für Bedouin mit:
- User-Definition (replace some = derivativ, Ursprungspool)
- Konkrete Werte (Foot 8–32 → Camels 4–16)
- effectiveDate -999 (erstes legales Jahr)
- Alle 6 rosterOptions-Einträge mit @source

**Geschätzte Länge: ~40 Zeilen.**

---

### Aufgabe 5: `GENERATED_SPECS.md` aktualisieren

#### 5a: §Roster-Contract — neue Gaps

Ergänze im Gaps-Block:
```markdown
  - GAP-C13: rosterOptions[].mode enum + Struktur ist Contract-Design, keine Regelbuch-Autorität.
  - GAP-C14: effectiveDate -999 für Bedouin: TIER-2-Entscheidung (frühestes legales Jahr bei after=exklusiv).
```

#### 5b: §Bedouin-Replacement — neuer Eintrag

```markdown
## §Bedouin-Replacement — AL17 Camel-Replacement-Trace

- **Typ:** Daten + Design-Entscheidung
- **Erstellt in:** Gate G2 (AUTO-RESOLVE G2-DATA-B)
- **Grund:** Replacement-/Option-/Downgrade-Entscheidungen waren nur implizit aus
  Einheiten-Counts ableitbar. Keine maschinelle Validierung möglich.
- **Erstellt:** `rosterOptions[]` im Bedouin-Roster (6 Einträge)
- **Verwendet von:** Army Builder (Option-Validierung), @rules-reviewer
- **Constraints:** User-Definition: replace some = derivativ (zieht aus Ursprungspool).
  effectiveDate = -999 (after 1000 BC, exklusiv → 999 BC = erstes legales Jahr).
- **Design-Notizen:**
  - Camel-Replacement: 4 Camels (4–16) ersetzen 4 Foot (aus 8–32 Pool)
  - Downgrades alle auf 0 (nicht gewählt)
  - profile-choice dokumentiert Javelinmen als gewählte Foot-Ausrüstung
```

**Geschätzte Länge GENERATED_SPECS-Update: ~25 Zeilen.**

---

### Aufgabe 6: `DATA_TRACE_G2.md` um Bedouin-Werte ergänzen

Falls `DATA_TRACE_G2.md` aus Card A bereits existiert:
- §3 Bedouin-Abschnitt um `effectiveDate`- und `rosterOptions`-Zeilen ergänzen
- Konkrete Werte aus dem migrierten Roster eintragen

Falls noch nicht existiert (Card A noch nicht completed):
- Diese Ergänzung wird in Card A's §3 bereits vorbereitet sein (als "TBD — wird in Card B befüllt")
- → Dann HIER die TBD-Werte durch konkrete Werte ersetzen

**Geschätzte Länge: ~8 Zeilen (bestehende Zeilen aktualisieren).**

---

## ERWARTETE DATEIEN

| # | Datei | Aktion | Typ |
|:--:|-------|:---:|-----|
| 1 | `data/prebuilt-armies/17-ancient-bedouin.200pt.json` | ÄNDERN (add effectiveDate + rosterOptions) | Daten (JSON) |
| 2 | `schemas/prebuilt-roster.schema.json` | ÄNDERN (add rosterOptions property) | Schema (JSON) |
| 3 | `DATA_RULES_G2.md` | ÄNDERN (add §7) | Dokumentation (MD) |
| 4 | `GENERATED_SPECS.md` | ÄNDERN (add GAP-C13/C14 + §Bedouin-Replacement) | Dokumentation (MD) |
| 5 | `DATA_TRACE_G2.md` | ÄNDERN (Bedouin-Werte aktualisieren) | Dokumentation (MD) |

---

## ERWARTETE EXPORTE / SCHLÜSSEL

### Bedouin-Roster (Datei #1):
- `effectiveDate`: `{ "year": -999, "month": null, "day": null }`
- `rosterOptions[]`: Array mit ≥6 Einträgen
- Eintrag 1: `mode: "replace-some"`, `sourceEntry: "Warriors on foot"`, `appliedCount: 4`, `pointsDelta: 1`, `dateCondition.after: -1000`
- Einträge 2–3: `mode: "downgrade"`, `appliedCount: 0` (nicht gewählt)
- Eintrag 4: `mode: "profile-choice"`, `appliedCount: 9`, `dateCondition.from: -2500`
- Einträge 5–6: `mode: "add-stakes"` / `"downgrade"`, `appliedCount: 0`
- JEDER Eintrag: `exactSource` mit Pfad+Zeilen-Referenz
- Alle bestehenden Felder UNVERÄNDERT (pointBreakdown, corps, units, sources)
- `pointBreakdown.total` weiterhin 200

### Schema-Ergänzung (Datei #2):
- `rosterOptions` Property im `properties`-Block (nach `effectiveDate`)
- `type: "array"`, `items` mit vollständiger Property-Definition
- `items.required: ["mode", "targetProfile", "appliedCount", "pointsDelta", "exactSource"]`
- `mode` enum: 8 Werte
- `required`-Array UNVERÄNDERT
- `schemaVersion` UNVERÄNDERT

### DATA_RULES_G2.md (Datei #3):
- §7 Replacement-Trace — AL17 Bedouin
- Enthält: User-Definition, konkrete Werte, effectiveDate-Begründung, 6 Einträge mit @source

### GENERATED_SPECS.md (Datei #4):
- GAP-C13 + GAP-C14 im §Roster-Contract Gaps-Block
- §Bedouin-Replacement (neuer Eintrag nach §DATA-TRACE)

### DATA_TRACE_G2.md (Datei #5):
- §3 Bedouin-Abschnitt: effectiveDate + rosterOptions Zeilen mit konkreten Werten
- Keine anderen Abschnitte verändert

---

## ERLAUBTE NEBENPRODUKTE

| Nebenprodukt | Erlaubt? | Begründung |
|-------------|:---:|-----------|
| Andere Roster-JSONs ändern | ❌ NEIN | Nur Bedouin in dieser Card |
| `contracts/contract-roster.json` Änderungen | ❌ NEIN | Contract-Ergänzung in Card A |
| Neue Facts | ❌ NEIN | Fact-Erstellung ist [5] CLEANUP |
| `data/army-lists/` Änderungen | ❌ NEIN | Kataloge (Stufe 2) |
| `FACT_MISMATCH_LOG.md` Änderungen | ❌ NEIN | Keine neuen Mismatches |

---

## ERWARTETE AENDERUNGEN

1. **Bedouin-Roster (ÄNDERN):**
   - `effectiveDate` eingefügt (nach `isReadOnly`, vor `camp`)
   - `rosterOptions[]` eingefügt (nach `camp`, vor `corps`)
   - 6 Option-Einträge: 1 replace-some (angewandt), 2 downgrade (0), 1 profile-choice (9), 1 add-stakes (0), 1 downgrade (0)
   - Alle bestehenden Felder unverändert

2. **Schema (ÄNDERN):**
   - `rosterOptions` Property (~50 Zeilen) im `properties`-Block
   - `required`, `additionalProperties`, `schemaVersion` UNVERÄNDERT

3. **DATA_RULES_G2.md (ÄNDERN):**
   - §7 Replacement-Trace (~40 Zeilen) NACH §6

4. **GENERATED_SPECS.md (ÄNDERN):**
   - GAP-C13/C14 + §Bedouin-Replacement (~25 Zeilen)

5. **DATA_TRACE_G2.md (ÄNDERN):**
   - Bedouin-Werte aktualisiert (~8 Zeilen)

---

## ALLOWLIST

| Pfad | Erstellen | Ändern | Löschen |
|------|:---:|:---:|:---:|
| `data/prebuilt-armies/17-ancient-bedouin.200pt.json` | — | ✅ | — |
| `schemas/prebuilt-roster.schema.json` | — | ✅ (nur rosterOptions property) | — |
| `DATA_RULES_G2.md` | — | ✅ (nur §7 append) | — |
| `GENERATED_SPECS.md` | — | ✅ (nur Gaps + §Bedouin-Replacement) | — |
| `DATA_TRACE_G2.md` | — | ✅ (nur Bedouin-Abschnitt) | — |

**ALLE ANDEREN DATEIEN SIND GESPERRT.** Insbesondere:
- Andere Roster-JSONs (Assyrian, Phoenician, Indus) — kommen in Card C/D
- `data/army-lists/` — Kataloge (Stufe 2)
- `contracts/contract-roster.json` — Contract
- `facts/`, `src/`, `specs/`
- G1-Markdown-Artefakte
- `FACT_MISMATCH_LOG.md`
- `DATA_BRIEF_G2.md`, `FACT_AUDIT_G2.md`

---

## QUELLENREFERENZEN (Lese-Pflicht)

| # | Datei | Zweck |
|:--:|-------|-------|
| 1 | `data/army-lists/17-ancient-bedouin.json` | Autoritativer Katalog (Stufe 2) |
| 2 | `data/prebuilt-armies/17-ancient-bedouin.200pt.json` | Bestehendes Roster (IST-Zustand) |
| 3 | `schemas/prebuilt-roster.schema.json` | Schema (nach Card A — effectiveDate vorhanden) |
| 4 | `contracts/contract-roster.json` | Contract (nach Card A) |
| 5 | `DATA_RULES_G2.md` | Bestehende Pool-/Punkte-Validierung |
| 6 | `DATA_RULES_G1.md` §3–§4 | G1-Validierung Assyrian+Bedouin |
| 7 | `GENERATED_SPECS.md` | Bestehende Einträge |
| 8 | `DATA_TRACE_G2.md` | Trace-Dokument (nach Card A) |
| 9 | `FACT_MISMATCH_LOG.md` G2-REPLACEMENT-MODEL | U1–U8 Semantic Gaps |
| 10 | `FACT_MISMATCH_LOG.md` G2-REPLACEMENT-DEFINITION-REVIEW | User-Definition = ZULÄSSIG |
| 11 | `FACT_MISMATCH_LOG.md` G2-PREMADE-5-FULL-REVIEW | AL17 PASS ✅ |

---

## SELBSTCHECKS (MUSS vor "done" vom @worker ausgeführt werden)

### Check 1: effectiveDate
- [ ] `"effectiveDate": { "year": -999, "month": null, "day": null }` im Roster
- [ ] Position: nach `"isReadOnly"`, vor `"camp"`
- [ ] `year: -999` = 999 BC (after 1000 BC, exklusiv → 999 BC = frühstes legales Jahr)
- [ ] Begründung in DATA_RULES_G2.md §7 dokumentiert

### Check 2: rosterOptions[] — Vollständigkeit
- [ ] Array mit ≥6 Einträgen
- [ ] Eintrag 1 (replace-some): appliedCount=4, pointsDelta=1, dateCondition.after=-1000, allowedMax=16
- [ ] Eintrag 2 (downgrade Warriors): appliedCount=0, allowedMax=8, pointsDelta=-2
- [ ] Eintrag 3 (downgrade Bowmen): appliedCount=0, exclusions=["Light infantry bow"]
- [ ] Eintrag 4 (profile-choice): appliedCount=9, dateCondition.from=-2500
- [ ] Eintrag 5 (add-stakes): appliedCount=0, pointsDelta=1
- [ ] Eintrag 6 (downgrade tethered): appliedCount=0, pointsDelta=-2
- [ ] JEDER Eintrag hat `exactSource` mit konkreter Datei+Zeilen-Referenz

### Check 3: rosterOptions[] — User-Regeln eingehalten
- [ ] replace-some: sourcePool + targetPool im selben Eintrag (derivativer Pool)
- [ ] dateCondition Semantik: `after: -1000` = after 1000 BC = exklusiv ✅
- [ ] `from: -2500` = from 2500 BC = inklusiv ✅
- [ ] `appliedCount=0` bei nicht gewählten Optionen (Nachvollziehbarkeit)
- [ ] `exclusions` bei profil-selektiven Downgrades ("on bowmen")

### Check 4: Roster-Integrität
- [ ] Alle bestehenden Felder unverändert
- [ ] `pointBreakdown.total` weiterhin 200
- [ ] `corps[].units[]` unverändert
- [ ] `sources[]` unverändert (oder rosterOptions als zusätzliche Source?)
- [ ] Roster ist valides JSON
- [ ] `additionalProperties: false` nicht verletzt (rosterOptions ist jetzt im Schema)

### Check 5: Schema-Ergänzung
- [ ] `rosterOptions` Property im `properties`-Block (nach `effectiveDate`)
- [ ] `type: "array"`, `items` vollständig definiert
- [ ] `items.required` enthält 5 Felder
- [ ] `mode` enum mit 8 Werten
- [ ] `required`-Array UNVERÄNDERT
- [ ] `schemaVersion` UNVERÄNDERT

### Check 6: Dokumentation
- [ ] DATA_RULES_G2.md §7: Überschrift, User-Definition, konkrete Werte, effectiveDate-Begründung
- [ ] GENERATED_SPECS.md: GAP-C13 + GAP-C14 + §Bedouin-Replacement
- [ ] DATA_TRACE_G2.md §3 Bedouin: effectiveDate + rosterOptions Zeilen aktualisiert

### Check 7: ALLOWLIST
- [ ] `git status` zeigt NUR Änderungen in den 5 ALLOWLIST-Pfaden
- [ ] Keine Änderungen an anderen Roster-JSONs
- [ ] Keine Änderungen an `data/army-lists/`, `facts/`, `src/`, `specs/`

### Check 8: Datei-Größen
- [ ] Bedouin-Roster: ≤ 120 Zeilen (~59 bestehende + ~50 rosterOptions + ~5 effectiveDate + ~6 Formatierung)
- [ ] Schema: ≤ 215 Zeilen (~136 + ~29 Card A + ~50 rosterOptions)
- [ ] DATA_RULES_G2.md: ≤ 310 Zeilen (~268 + ~42)
- [ ] GENERATED_SPECS.md: ≤ 230 Zeilen (~205 + ~25)

---

## REVIEWER (nach erfolgreichem Selbstcheck)

| Reviewer | Grund | Pflicht? |
|----------|-------|:---:|
| **@code-reviewer** | Immer (IMMER-Invariant) — JSON-Validität, Schema-Validierung, ALLOWLIST, Datei-Größen | ✅ |
| **@rules-reviewer** | Enthält @rule factIds + Replacement-Definition gegen autoritative Quellen (AL17). Prüft: effectiveDate -999 korrekt? replace-some Semantik korrekt? Downgrade-Exclusions korrekt? | ✅ |
| @game-designer | Keine UI-Änderungen | ❌ |
| @visual-artist | Keine DOM/CSS-Änderungen | ❌ |

---

## 24GB-VRAM-PRÜFUNG

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 2 (effectiveDate + rosterOptions-Trace) | ≤2 | ✅ |
| Geschätzte Output-Zeilen | ~50 (rosterOptions JSON) + ~5 (effDate) + ~50 (Schema) + ~42 (Doku) + ~25 (GEN_SPECS) + ~8 (Trace) = ~180 | Daten/Schema/Doku = beliebig | ✅ |
| Source-Code | 0 Zeilen | ≤200 | ✅ |
| Test-Code | 0 Zeilen | ≤200 | ✅ |
| Reviewer-Domänen | 2 (@code-reviewer + @rules-reviewer) | Normal für @rule-Tasks | ✅ |
| Spec-Lesen | ~11 Dateien, ~1800 Zeilen | ~32K Token | ✅ |

---

## ABHÄNGIGKEITEN

- **VOR dieser Task:** Card A (Schema/Contract effectiveDate + DATA_TRACE_G2.md) completed ✅
- **NACH dieser Task:** Card C (Phoenician Rosters — nutzt dasselbe rosterOptions-Pattern), Card D (Assyrian + Indus Traces)
- Card C und D können parallel NACH Card B starten

---

## OFFENE GRENZFRAGEN (keine eigenmächtigen Regelwerte)

Diese Fragen haben keine autoritative Quelle (Stufe 1–4). Sie werden transparent dokumentiert
und NICHT durch @worker oder @senior-worker entschieden:

| ID | Frage | Betroffene Liste | Relevanz |
|:--:|-------|:---:|:---:|
| **B-OPEN-1** | Darf `replace some` 100% des Ursprungspools ersetzen? AL17: Foot originTotal=8, Camels=8 → verbleibend=0. Katalog unterscheidet `some` vs `all`, aber keine Quelle definiert eine Max-Prozent-Grenze. | AL17 | Falls ja: kein Unterschied zu replace-all. Falls nein: was ist die Grenze? |
| **B-OPEN-2** | Gilt AL17 `downgrade to mediocre (max 8)`-Kontingent für originTotal VOR Replacement oder verbleibend NACH Replacement? Wenn 4 Foot durch Camels ersetzt wurden, bleiben 8 downgrade-fähige Foot (von originTotal 12) oder nur 5 (von verbleibend 9)? | AL17 | Betrifft max 8 Downgrade-Kontingent |
| **B-OPEN-3** | AL17 `from 2500 BC` MS-Profil: Ist das Profil verfügbar wenn effectiveDate NACH 2500 BC liegt (z.B. -999), aber nicht gewählt wurde? Oder MUSS es ab einem bestimmten Datum verwendet werden? | AL17 | Profil ist optional; keine Quelle erzwingt es |

Diese Fragen werden im `exactSource`-Feld des rosterOptions-Eintrags referenziert
und in FACT_MISMATCH_LOG.md dokumentiert. Keine eigenmächtige Entscheidung.

---

## BASELINE-VOLLSTÄNDIGKEIT (Selbstprüfung @senior-worker)

| Baseline-Element | Vorhanden? |
|------------------|:---:|
| ERWARTETE DATEIEN | ✅ (5 Dateien, alle mit Pfad+Aktion+Typ) |
| ERWARTETE EXPORTE/SCHLUESSEL | ✅ (effectiveDate, rosterOptions-Struktur, 6 Einträge, Schema-Property, Dokumentation) |
| ERLAUBTE NEBENPRODUKTE | ✅ (5 explizit verneint mit Begründung) |
| ERWARTETE AENDERUNGEN | ✅ (5 konkrete Änderungsblöcke) |
| ALLOWLIST | ✅ (5 Pfade mit create/modify, alle anderen GESPERRT) |
| Quellenreferenzen | ✅ (11 Lese-Pflicht-Dateien) |
| Selbstchecks | ✅ (8 Checks, 35+ Prüfpunkte) |
| Reviewer-Liste | ✅ (2 Reviewer, beide begründet) |
| 24GB-Prüfung | ✅ (bestanden) |
| @profile | ✅ (UI_PRODUCT) |
| Trace-Scope | ✅ (N/A — Daten/Doku, keine GAME_VISION-§2-Gameplay-Schritte) |
| User-Definition implementiert | ✅ (replace-some derivativ, after exklusiv, from inklusiv) |
| G1-Artefakte geschützt | ✅ |
