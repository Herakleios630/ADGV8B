# SG-Agents.md — Scenario-Generator (SG_V3)

## Was das ist

Scenario-Generator. Liest Domain-Contracts + Facts aus `facts/` und produziert Test-Szenarien (.json) fuer jede Contract-Fact-Kombination.

Generiert 5 Varianten pro Fact: `legal`, `error`, `replay`, `negative-1`, `negative-2`.

---

## Workflow

```
@scenario-manager → @scenario-author → @scenario-reviewer → Pre-Approval-Validation → approved/
```

---

## Agent-Rollen

| Agent | Aufgabe |
|-------|---------|
| **scenario-manager** | Liest Contracts + Facts. Startet Author. Fuehrt Pre-Approval-Validation aus. |
| **scenario-author** | Generiert Scenario-JSONs aus Contract + Fact. Pro Fact 5 Varianten. |
| **scenario-reviewer** | Prueft Scenario gegen Contract-Schema, Fact-Referenzen, physikalische Konsistenz. |

---

## Output-Struktur

```
output/
├── scenarios/
│   └── [contractKind]/
│       └── [scenarioId].json          ← pro Scenario eine Datei
├── review-reports/
│   └── [contractKind].md
└── approved/
    └── scenarios/                      ← validierte Scenarios
```

---

## 1. Scenario-Schema (bindend)

Jedes Scenario MUSS:

```json
{
  "$schema": "https://adg-online.local/schemas/scenario-contract.schema.json",
  "scenarioId": "charge.range-check.legal",
  "contractKind": "charge-range",
  "recordDependencies": {
    "factIds": ["operational.charge.range-requirements"],
    "contractId": "charge-range-check"
  },
  "topic": "Charge range: Heavy Infantry (MA=3) charges target at 2.5 UD",
  "initialState": { ... },
  "units": [ ... ],
  "expected": {
    "result": "ALLOWED",
    "events": [{ "eventType": "charge-declared" }]
  }
}
```

**Pflichtfelder:** scenarioId, contractKind, recordDependencies (mit factIds[] und contractId), topic, initialState, units[], expected

**scenarioId-Format:** `[contractKind].[factPrefix].[variant]` — keine Abkuerzungen, keine Nummern als alleiniger Identifier

---

## 2. Dateiname = scenarioId (bindend)

```
scenarioId: charge.range-check.legal
Dateiname: charge.range-check.legal.json ✅
```

**Verboten:** `scenario-001.json`, `CHARGE-VAR1.json`, inkonsistente Prefixes

---

## 3. Varianten (verpflichtend)

Pro Fact MUSS der Generator 5 Varianten produzieren:

| Variante | Datei-Suffix | Beschreibung |
|----------|-------------|-------------|
| **legal** | `.legal.json` | Regel korrekt angewendet — Positiv-Test |
| **error** | `.error.json` | Regel verletzt — Fehler-Test |
| **replay** | `.replay.json` | Replay-Determinismus — Snapshot-Vergleich |
| **negative-1** | `.negative-1.json` | Grenzfall unterhalb der Schwelle |
| **negative-2** | `.negative-2.json` | Grenzfall oberhalb der Schwelle |

**Der Manager MUSS ALLE 5 Varianten als Batch generieren, nicht einzeln.**

---

## 4. Contract-Einschraenkung

NUR Contracts mit `contractKind` aus der ALLOWED-Liste duerfen verarbeitet werden:

```
ALLOWED: geometry-observation, rule-resolution, persistence-roundtrip, projection-observation
```

NICHT erlaubt: `playback-ui`, `product-ui`, oder andere nicht-regelbasierte Contracts.

---

## 5. Pre-Approval-Validation (6 Checks — verpflichtend)

```
VALIDATE_SCENARIO(scenario):
  
  1. ID_FILENAME_MATCH
     scenario.scenarioId === basename(file, '.json')
     Bei Mismatch → BLOCKED
  
  2. NO_DUPLICATE_IDS
     scenarioId ist eindeutig ueber ALLE output/scenarios/**/*.json
     Bei Duplikat → BLOCKED
  
  3. NO_DUMMY_VALUES
     initialState enthaelt KEINE Strings wie "valid-value", "__INVALID__", "__WRONG_PHASE__"
     observationResult enthaelt KEINE exakt vordefinierten Koordinaten {xUd:10, yUd:20}
     Bei Dummy-Werten → BLOCKED
  
  4. CONTRACT_HAS_TEMPLATE
     contractKind ist in ALLOWED-Liste
     Bei nicht-erlaubtem contractKind → BLOCKED
  
  5. ALL_VARIANTS_PRESENT
     Fuer jede scenarioId-Basis existieren alle 5 Varianten
     Bei fehlender Variante → ERROR (Batch nachgenerieren)
  
  6. NON_EMPTY_FACT_REFS
     recordDependencies.factIds hat mindestens 1 Eintrag
      Jeder factId existiert in facts/
     Bei fehlender Referenz → BLOCKED
```

---

## 6. Physikalische Konsistenz (optional, empfohlen)

```
GEOMETRY_SANITY (optional deep-check):
  - Alle facingDegrees: 0 <= value < 360
  - Keine zwei Einheiten ueberlappen (bounding-rect intersection)
  - Alle Koordinaten innerhalb Tabellen-Grenzen (0-40 UD Standard)
  - Distanz-Angaben stimmen mit Einheiten-Positionen ueberein
```

---

## 7. Batch-Ablauf

```
1. Lese Contracts aus contracts/
2. Lese Facts aus facts/
3. Filtere: Nur Contracts mit contractKind in ALLOWED
4. Pro Contract-Fact-Paar:
   a) Generiere ALLE 5 Varianten parallel
   b) VALIDATE_SCENARIO (6 Checks) fuer JEDE Variante
   c) Bei PASS → kopiere nach output/scenarios/[contractKind]/
   d) Bei FAIL → Fehlerliste an User
5. Batch-Status-Report
```

---

## 8. Reviewer-Check

Der scenario-reviewer prueft:
- Schema-Konformitaet (AJV gegen scenario-contract.schema.json)
- Fact-Referenzen: Jeder factId existiert und ist source-locked
- Physikalische Plausibilitaet (facingDegrees, Ueberlappungen, Distanzen)
- Erwartete Events passen zum Scenario-Typ (legal = success, error = rejection, etc.)
