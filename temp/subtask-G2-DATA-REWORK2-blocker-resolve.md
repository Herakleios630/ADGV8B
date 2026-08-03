# G2 DATA-REWORK #2 — VISION-DATA-Blocker: Contract-Conformance + Facts + Documentation

@gate: G2
@subtask: G2-DATA-REWORK2
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@rework-of: G2-DATA-REWORK1, G2-DATA-01

> **Pipeline-Schritt:** REWORK — @game-director VISION-DATA-ABGLEICH [0.55] hat Blocker identifiziert.
> **Auftrag:** Daten-/Dokumentationskorrekturen. KEIN UI. KEIN Planner. KEIN GATE_PLAN.
> KEIN State-/Engine-Code. KEINE Army-List-Dateien ändern.

---

## SPEC_BRIEF-Referenz

@source `contracts/contract-roster.json` §provenanceModel.generatedAt (Z. 37–42): `"format": "date-time"` verlangt ISO-8601 date-time, aktuelle Roster verwenden date-only `"2026-08-03"`
@source `schemas/prebuilt-roster.schema.json` Z. 45–48: `generatedAt`-Property — Typ `string`, Description `"ISO 8601 timestamp"`, kein `"format": "date-time"`-Constraint (Schema erlaubt date-only, Contract verlangt date-time)
@source `GENERATED_SPECS.md` §Neue-Facts (Z. 151–164): factIds `roster-phoenician-200` und `roster-indus-valley-200` als "in [5] CLEANUP" geplant — existieren als Datei NICHT
@source `FACT_AUDIT_G2.md` §2.7 (Z. 139–148): listet 4 Prebuilt-Roster-Facts (F41–F44), die zwei neuen (Phoenician, Indus) sind NICHT gelistet
@source `FACT_AUDIT_G2.md` §4.3 (Z. 224–233): Gap #5 listet "2 weitere Roster in PASS_2" — überholt durch G2-DATA-01 (Roster existieren jetzt)
@source `facts/army-builder/product.army-builder.army-selection.json` Z. 6: `statement` enthält falsche dateRange/region für Phoenicians und Indus Valley
@source `data/army-lists/32-phoenicians-of-cyprus.json` Z. 3–5: autoritativer Katalog Stufe 2 — `dateRange: "1000 - 330 BC"`, `region: "Early Europe"`
@source `data/army-lists/34-indus-valley.json` Z. 3–5: autoritativer Katalog Stufe 2 — `dateRange: "2700 - 1500 BC"`, `region: "Early Asia, Indian"`
@source `DATA_RULES_G2.md` §1.2: Schema-Eignungsentscheidung referenziert bestehende Facts F41–F44
@source `FACT_MISMATCH_LOG.md`: keine Einträge zu diesen beiden Mismatches
@source `facts/prebuilt-armies/operational.prebuilt-armies.roster-assyrian-200.json` — Muster-Fact (Format für neue Facts)
@source `facts/prebuilt-armies/operational.prebuilt-armies.roster-bedouin-200.json` — Muster-Fact (Format für neue Facts)

---

## KONTEXT: Was @game-director gefunden hat

### Blocker 1: `generatedAt` ist date-only, Contract verlangt date-time

```
IST (alle 4 Roster):   "generatedAt": "2026-08-03"          ← date-only (ISO 8601 calendar date)
SOLL (Contract):        "generatedAt": "2026-08-03T00:00:00Z" ← date-time (ISO 8601 / RFC 3339)

Contract contracts/contract-roster.json Z. 39: "format": "date-time"
Schema schemas/prebuilt-roster.schema.json Z. 45–48: type "string", kein format-Constraint
```

**Warum das ein Blocker ist:** Der Contract (`provenanceModel.generatedAt`) definiert
`"format": "date-time"` als semantische Anforderung. Der Army Builder (späteres Gate)
wird Roster gegen diesen Contract validieren und date-only-Werte als
`ROSTER_MISSING_PROVENANCE`-Diagnostic ablehnen. Das Schema erlaubt date-only
(kein `"format"`-Constraint), aber Contract-konform ≠ Schema-valide — genau die
Trennlinie, die G2-DATA-REWORK1 etabliert hat.

**TIER-2-Design-Entscheidung (Datumswahl):**
- **Datum (2026-08-03):** G1-Roster (Assyrian, Bedouin) wurden in G1 erstellt. Das
  ursprüngliche Erstellungsdatum ist nicht im Roster gespeichert (GAP-C5).
  G2-Roster (Phoenician, Indus) wurden in G2-DATA-01 am 2026-08-03 erstellt.
  Einheitliches Datum = Datum der Contract-Anwendung (G2-DATA-REWORK1).
  → @source: `contracts/contract-roster.json` GAP-C5
- **Uhrzeit (T00:00:00Z):** KEINE autoritative Quelle zeichnet die exakte Erstellungsuhrzeit
  auf. TIER-2-Konvention: Midnight UTC ist der kanonische Default für date-only-Provenance.
  → @source: NONE (TIER 2 — zu dokumentieren in GENERATED_SPECS.md)

### Blocker 2: Zwei Prebuilt-Roster-Facts fehlen

```
Fehlend:
  facts/prebuilt-armies/operational.prebuilt-armies.roster-phoenician-200.json   ❌ existiert nicht
  facts/prebuilt-armies/operational.prebuilt-armies.roster-indus-valley-200.json  ❌ existiert nicht

Vorhanden (G1):
  facts/prebuilt-armies/operational.prebuilt-armies.roster-assyrian-200.json      ✅
  facts/prebuilt-armies/operational.prebuilt-armies.roster-bedouin-200.json       ✅
```

**Warum das ein Blocker ist:**
- `contracts/contract-roster.json` `relevantFactIds` (Z. 12–13) referenziert beide factIds
- `FACT_AUDIT_G2.md` braucht diese Facts für @rules-reviewer
- `GENERATED_SPECS.md` §Neue-Facts plant sie in [5] CLEANUP — aber @game-director
  kann ohne existierende Facts keinen VISION-DATA-ABGLEICH abschließen
- Der Contract `contract-roster.json` GAP-C11 dokumentiert das Fehlen explizit

### Blocker 3: Historischer Army-Builder-Fact hat falsche Daten

```
FACT STATEMENT (IST):   "32 Phoenicians of Cyprus (1200-700 BC, Mediterranean)"
                        "34 Indus Valley (2500-1000 BC, Indian)"

ARMY-LIST KATALOG:      AL32: dateRange "1000 - 330 BC", region "Early Europe"
(Stufe 2, autoritativ)  AL34: dateRange "2700 - 1500 BC", region "Early Asia, Indian"
```

**Warum das ein Blocker ist:** Der Fact `product.army-builder.army-selection` ist als
`source-locked` markiert, enthält aber Werte, die der autoritativen Stufe-2-Quelle
(Army-List-Katalog) widersprechen. Dies untergräbt die Fact-Autorität (Stufe 5) und
würde bei @rules-reviewer einen Mismatch auslösen.

---

## AUFGABEN

### Aufgabe 1: `generatedAt` in allen 4 Rostern auf ISO-8601 date-time korrigieren

Ändere in JEDEM der 4 Prebuilt-Roster das Feld `generatedAt`:

```
VON:  "generatedAt": "2026-08-03"
NACH: "generatedAt": "2026-08-03T00:00:00Z"
```

**Betroffene Dateien:**
1. `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` (Z. 14)
2. `data/prebuilt-armies/17-ancient-bedouin.200pt.json` (Z. 14)
3. `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json` (Z. 14)
4. `data/prebuilt-armies/34-indus-valley.200pt.json` (Z. 14)

**Keine weiteren Änderungen** an diesen Dateien. Kein Feld hinzufügen, keines löschen,
keinen Wert außer `generatedAt` ändern.

### Aufgabe 2: Zwei fehlende Prebuilt-Roster-Facts als source-locked Facts anlegen

Erstelle ZWEI neue Fact-Dateien nach exakt dem Format der bestehenden Roster-Facts
(`operational.prebuilt-armies.roster-assyrian-200.json` / `roster-bedouin-200.json`).

#### 2a: `facts/prebuilt-armies/operational.prebuilt-armies.roster-phoenician-200.json`

```json
{
  "factId": "operational.prebuilt-armies.roster-phoenician-200",
  "ruleset": "adg-v4",
  "kind": "operational",
  "operationalType": "data",
  "statement": "Prebuilt-Roster 'roster.32-phoenicians-of-cyprus.200' (data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json): 200 Punkte, 3 Corps, Standard-Camp (0), 29 Einheiten. Left (cmd ordinary 0): Heavy chariot impact x2 (22), Medium cavalry x2 (14). Centre (cmd competent/CiC 3): Medium swordsmen x3 (18), Medium spearmen x3 (21), Heavy spearmen mediocre x3 (18), Bowmen x3 (21), Heavy spearmen ordinary x2 (16). Right (cmd ordinary 0): Heavy chariot impact x2 (22), Medium swordsmen x2 (12), Medium swordsmen impetuous x1 (6), Medium cavalry x1 (7), Light infantry sling x2 (8), Light infantry javelin x2 (8), Light infantry bow x1 (4). Units 197 + Commanders 3 + Camp 0 = 200. Alle sharedPools erfuellt (Heavy chariot impact 4/0-6, Warriors 6/6-16, Bowmen/LI bow 4/2-6, LI javelin 2/0-3, LI sling 2/0-3, Heavy artillery 0/0-2, Medium cavalry 3/0-3, Sardinian/Spanish mercenaries 3/0-4, Spanish cavalry 1/0-2, Warriors after 680 BC 3/0-16, Greek mercenaries 2/2-4). Implizites Datum 353-330 BC (Griechische Soeldner). Heavy chariot impact ersetzt leichte 2-Pferde-Streitwagen (Option 'After 900 BC').",
  "status": "source-locked",
  "provenance": "adr-and-operation-spec",
  "sources": [
    { "sourceId": "army-lists/32-phoenicians-of-cyprus", "location": "alle troops[].profiles[].points + sharedPool", "sourceType": "army-list" },
    { "sourceId": "Table_Page_81_Top", "location": "Ordinary 0 / Competent 3 (200 pts)", "sourceType": "data-table", "status": "user-transcribed" },
    { "sourceId": "army-composition", "location": "§structure, §budget", "sourceType": "operation-spec", "version": "1.0" },
    { "sourceId": "troop-type-category-mapping", "location": "data/troop-type-category-mapping.json", "sourceType": "data" }
  ],
  "authorityOrder": ["army-lists/32-phoenicians-of-cyprus", "Table_Page_81_Top"],
  "domainTags": ["prebuilt-armies", "roster", "phoenician"],
  "taskType": { "primary": "adapter", "allowed": ["adapter"] }
}
```

Alle Einheitenzahlen, Punkte und Corps-Verteilungen sind 1:1 aus dem Roster
`32-phoenicians-of-cyprus.200pt.json` übernommen und gegen den Katalog
`data/army-lists/32-phoenicians-of-cyprus.json` verifiziert (DATA_RULES_G2.md §3.1, §4.1).

#### 2b: `facts/prebuilt-armies/operational.prebuilt-armies.roster-indus-valley-200.json`

```json
{
  "factId": "operational.prebuilt-armies.roster-indus-valley-200",
  "ruleset": "adg-v4",
  "kind": "operational",
  "operationalType": "data",
  "statement": "Prebuilt-Roster 'roster.34-indus-valley.200' (data/prebuilt-armies/34-indus-valley.200pt.json): 200 Punkte, 3 Corps, Standard-Camp (0), 30 Einheiten. Left (cmd ordinary 0): Medium swordsmen x2 (12), Medium spearmen x2 (14), Bowmen x3 (21), Light infantry javelin x1 (4), Light infantry sling x2 (8). Centre (cmd competent/CiC 3): Elephant x1 (13), Medium swordsmen 2HW elite x2 (18), Medium spearmen elite x2 (18), Bowmen x3 (21), Light infantry bow x1 (4). Right (cmd ordinary 0): Medium swordsmen x1 (6), Medium spearmen x1 (7), Bowmen x3 (21), Javelinmen x2 (14), Light infantry sling x2 (8), Light infantry bow x2 (8). Units 197 + Commanders 3 + Camp 0 = 200. Alle sharedPools erfuellt (Elephant 1/0-1, Guardsmen 4/0-4, Core infantry 6/4-12, Bowmen 9/4-12, Hill tribesmen 3/0-4, LI sling/bow 7/0-8). Reinste Infanterie-Armee ohne Kavallerie/Streitwagen.",
  "status": "source-locked",
  "provenance": "adr-and-operation-spec",
  "sources": [
    { "sourceId": "army-lists/34-indus-valley", "location": "alle troops[].profiles[].points + sharedPool", "sourceType": "army-list" },
    { "sourceId": "Table_Page_81_Top", "location": "Ordinary 0 / Competent 3 (200 pts)", "sourceType": "data-table", "status": "user-transcribed" },
    { "sourceId": "army-composition", "location": "§structure, §budget", "sourceType": "operation-spec", "version": "1.0" },
    { "sourceId": "troop-type-category-mapping", "location": "data/troop-type-category-mapping.json", "sourceType": "data" }
  ],
  "authorityOrder": ["army-lists/34-indus-valley", "Table_Page_81_Top"],
  "domainTags": ["prebuilt-armies", "roster", "indus-valley"],
  "taskType": { "primary": "adapter", "allowed": ["adapter"] }
}
```

Alle Einheitenzahlen, Punkte und Corps-Verteilungen sind 1:1 aus dem Roster
`34-indus-valley.200pt.json` übernommen und gegen den Katalog
`data/army-lists/34-indus-valley.json` verifiziert (DATA_RULES_G2.md §3.2, §4.2).

---

### Aufgabe 3: Historischen Army-Builder-Fact korrigieren

Korrigiere in `facts/army-builder/product.army-builder.army-selection.json` das `statement`-Feld
anhand der autoritativen Army-List-Kataloge (Stufe 2):

```
VON (FALSCH):
  "32 Phoenicians of Cyprus (1200-700 BC, Mediterranean)"
  "34 Indus Valley (2500-1000 BC, Indian)"

NACH (KORREKT — 1:1 aus den autoritativen Katalogen):
  "32 Phoenicians of Cyprus (1000-330 BC, Early Europe)"
  "34 Indus Valley (2700-1500 BC, Early Asia, Indian)"
```

**KEINE weiteren Änderungen** am Fact-Statement. Die restlichen Armeen (Assyrian, Bedouin)
werden NICHT geändert — sie waren nicht Teil des @game-director-Reports.

**@source für die Korrektur:**
- `data/army-lists/32-phoenicians-of-cyprus.json` Z. 4–5: `"dateRange": "1000 - 330 BC"`, `"region": "Early Europe"`
- `data/army-lists/34-indus-valley.json` Z. 4–5: `"dateRange": "2700 - 1500 BC"`, `"region": "Early Asia, Indian"`

**Design-Notiz:** Die ursprünglichen Werte ("1200-700 BC", "2500-1000 BC", "Mediterranean",
"Indian") stammen vermutlich aus einer veralteten V4-Quelle oder OCR-Extraktion (300DPI, Stufe 3).
Die Army-List-Kataloge (Stufe 2) und Tabellen (Stufe 2) sind gemäß AGENTS.md-Autoritätshierarchie
höherrangig und gewinnen bei Widerspruch. Alternativ: Der Fact wurde aus dem `army-builder` Spec
(Stufe 4) abgeleitet, der seinerseits veraltete Werte enthielt. In jedem Fall gewinnt die
Stufe-2-Katalog-Quelle.

---

### Aufgabe 4: `FACT_MISMATCH_LOG.md` mit beiden tatsächlichen Mismatches führen

Füge ZWEI neue Einträge in `FACT_MISMATCH_LOG.md` am ENDE der Datei ein (nach dem
bestehenden G1-C-Eintrag). Kein bestehenden Eintrag löschen oder verändern.

#### Mismatch 1: `generatedAt` — date-only vs. date-time

```markdown
## G2-DATA-REWORK2 | @rules-reviewer | 2026-08-03
- **factId `operational.prebuilt-armies.roster-schema` / `contracts.contract-roster.provenanceModel.generatedAt`**: Contract definiert `generatedAt` mit `"format": "date-time"` (ISO 8601 date-time, z.B. `2026-08-03T00:00:00Z`). Alle vier Roster (`09-assyrian`, `17-bedouin`, `32-phoenician`, `34-indus`) verwenden date-only-Format `"2026-08-03"`. Das Schema `prebuilt-roster.schema.json` Z. 45–48 hat KEINEN `"format": "date-time"`-Constraint (type: `"string"` ohne format) — Schema-valide, aber NICHT Contract-konform. **Entscheidung:** Contract (Level 2, abgeleitet) gewinnt. Alle vier `generatedAt`-Werte werden auf ISO 8601 date-time `"2026-08-03T00:00:00Z"` korrigiert. Die Uhrzeit `T00:00:00Z` ist eine TIER-2-Design-Entscheidung (kein autoritativer Zeitstempel existiert). Dokumentiert in GENERATED_SPECS.md §Roster-Contract.
  → @source: `contracts/contract-roster.json` Z. 39 (`"format": "date-time"`)
  → @source: `schemas/prebuilt-roster.schema.json` Z. 45–48 (kein format-Constraint)
  → @source: `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` Z. 14 (date-only)
  → @source: `data/prebuilt-armies/17-ancient-bedouin.200pt.json` Z. 14 (date-only)
  → @source: `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json` Z. 14 (date-only)
  → @source: `data/prebuilt-armies/34-indus-valley.200pt.json` Z. 14 (date-only)

- **factId `product.army-builder.army-selection`**: Fact-Statement enthält falsche dateRange/region für Phoenicians of Cyprus und Indus Valley. Fact: "32 Phoenicians of Cyprus (1200-700 BC, Mediterranean)" → autoritativer Katalog (Stufe 2): `dateRange "1000 - 330 BC"`, `region "Early Europe"`. Fact: "34 Indus Valley (2500-1000 BC, Indian)" → autoritativer Katalog (Stufe 2): `dateRange "2700 - 1500 BC"`, `region "Early Asia, Indian"`. Die ursprünglichen Werte stammen vermutlich aus V4/300DPI-Quellen (Stufe 3) oder Spec-Ableitungen (Stufe 4), aber der Katalog (Stufe 2) ist gemäß AGENTS.md-Autoritätshierarchie höherrangig. **Entscheidung:** Katalog (Stufe 2) gewinnt. Fact-Statement wird auf die Katalog-Werte korrigiert.
  → @source: `facts/army-builder/product.army-builder.army-selection.json` Z. 6 (falsche dateRange/region)
  → @source: `data/army-lists/32-phoenicians-of-cyprus.json` Z. 4–5 (korrekte Werte)
  → @source: `data/army-lists/34-indus-valley.json` Z. 4–5 (korrekte Werte)
```

---

### Aufgabe 5: `DATA_RULES_G2.md` aktualisieren

**5a:** In §1.2 (Schema-Eignungsentscheidung) die Fußnote aktualisieren:
Der letzte Satz der Check-Tabelle referenziert `schemaVersion: "1.0"` und
`sources[]`. Ergänze einen Hinweis, dass die Contract-Provenance-Felder
(`contractVersion`, `generatedBy`, `generatedAt`, `releaseId`, `isReadOnly`) optional
im Schema, aber Pflicht im Contract sind — siehe `contracts/contract-roster.json`.

**5b:** In §6 (Quellen-Verzeichnis) folgende Zeilen ERGÄNZEN (unter den bestehenden Quellen):

```
| Roster-Contract | — | `contracts/contract-roster.json` | 2 (abgeleitet) |
| Prebuilt-Roster-Fact Phoenician | — | `facts/prebuilt-armies/operational.prebuilt-armies.roster-phoenician-200.json` | 5 |
| Prebuilt-Roster-Fact Indus Valley | — | `facts/prebuilt-armies/operational.prebuilt-armies.roster-indus-valley-200.json` | 5 |
```

**5c:** KEINE weiteren Änderungen an DATA_RULES_G2.md.

---

### Aufgabe 6: `FACT_AUDIT_G2.md` aktualisieren

**6a:** In §2.7 (PREBUILT-ROSTER-FACTS) die Tabelle um ZWEI Zeilen ERGÄNZEN (nach F44):

```
| F45 | `operational.prebuilt-armies.roster-phoenician-200` | ✅ | Phoenician 200 Pkt, 29 Einheiten. Korrekt (DATA_RULES_G2.md §3: 11/11 Pools ✅). | PRIMÄRDATEN: Army-Selection-Preview | `facts/prebuilt-armies/operational.prebuilt-armies.roster-phoenician-200.json` |
| F46 | `operational.prebuilt-armies.roster-indus-valley-200` | ✅ | Indus Valley 200 Pkt, 30 Einheiten. Korrekt (DATA_RULES_G2.md §3: 6/6 Pools ✅). | PRIMÄRDATEN: Army-Selection-Preview | `facts/prebuilt-armies/operational.prebuilt-armies.roster-indus-valley-200.json` |
```

Die nachfolgenden Fact-Nummern (derzeit F45 → F46, F46 → F47 usw.) werden dadurch
um 2 verschoben. Passe ALLE nachfolgenden #-Spalten-Werte entsprechend an.

**6b:** In §2.8 (TYPE→CATEGORY-MAPPING-FACT) die #-Nummer von F45 auf F47 korrigieren.

**6c:** In §2.9 (ARMY-BUILDER-FACTS) die #-Nummern F46→F48, F47→F49, ..., F53→F55 korrigieren.

**6d:** In §4.3 (OFFENE GAPS) die Zeile für Gap #5 aktualisieren:

```
VON: | 🟡5 Nur 2 Roster | Daten-Gap | 🟡 | 2 weitere Roster in PASS_2 |
NACH: | ✅5 Nur 2 Roster | Daten-Gap | ✅ | Behoben: 4 Roster existieren (G2-DATA-01 + G2-DATA-REWORK2). 4/4 Facts existieren. |
```

**6e:** In §6 (COVERAGE-MATRIX) die Prebuilt-Roster-Zeile aktualisieren:

```
VON: | Prebuilt-Roster (AUTO-RESOLVE) | 4 | 4 | 100% |
NACH: | Prebuilt-Roster (AUTO-RESOLVE) | 6 | 6 | 100% |
```

Und die GESAMT-Zeile aktualisieren (benötigt: 53 → 55, existierend: 65 → 67).

**6f:** In §7 (VERDICT) das Gaps-Feld prüfen und ggf. anpassen, falls es "2 dokumentarische Gaps" referenziert.

**6g:** KEINE weiteren Änderungen an FACT_AUDIT_G2.md.

---

### Aufgabe 7: `GENERATED_SPECS.md` aktualisieren

**7a:** In §Roster-Contract (Z. 116–148) nach dem Constraints-Block ein NEUES Feld einfügen:

```markdown
- **TIER-2-Design-Entscheidung (generatedAt-Uhrzeit):** Die `generatedAt`-Werte aller
  Prebuilt-Roster verwenden `T00:00:00Z` (Midnight UTC) als Uhrzeit-Komponente. Keine
  autoritative Quelle zeichnet die exakte Erstellungsuhrzeit der G1- oder G2-Roster auf.
  Der Contract verlangt ISO-8601 `date-time`-Format (`contracts/contract-roster.json`
  `provenanceModel.generatedAt.format: "date-time"`). Midnight UTC ist der kanonische
  TIER-2-Default für date-only-Provenance. @source: NONE (TIER 2 — diese Entscheidung
  selbst).
```

**7b:** In §Neue-Facts (Z. 151–164) den Status ändern:

```
VON: - **Erstellt (in [5] CLEANUP, nicht hier):**
NACH: - **Erstellt (in G2-DATA-REWORK2):**
```

**7c:** In §Neue-Facts Z. 164 das Constraints-Feld um den Hinweis ergänzen:

```
  - `status: "source-locked"`, `provenance: "adr-and-operation-spec"` (identisch mit F43/F44)
```

**7d:** KEINE weiteren Änderungen an GENERATED_SPECS.md.

---

## ERWARTETE DATEIEN

| # | Datei | Aktion | Typ |
|:--:|-------|:---:|-----|
| 1 | `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` | ÄNDERN (nur generatedAt) | Daten (JSON) |
| 2 | `data/prebuilt-armies/17-ancient-bedouin.200pt.json` | ÄNDERN (nur generatedAt) | Daten (JSON) |
| 3 | `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json` | ÄNDERN (nur generatedAt) | Daten (JSON) |
| 4 | `data/prebuilt-armies/34-indus-valley.200pt.json` | ÄNDERN (nur generatedAt) | Daten (JSON) |
| 5 | `facts/prebuilt-armies/operational.prebuilt-armies.roster-phoenician-200.json` | NEU | Fact (JSON) |
| 6 | `facts/prebuilt-armies/operational.prebuilt-armies.roster-indus-valley-200.json` | NEU | Fact (JSON) |
| 7 | `facts/army-builder/product.army-builder.army-selection.json` | ÄNDERN (nur statement) | Fact (JSON) |
| 8 | `FACT_MISMATCH_LOG.md` | ÄNDERN (2 neue Einträge append) | Dokumentation (MD) |
| 9 | `DATA_RULES_G2.md` | ÄNDERN (§1.2 + §6) | Dokumentation (MD) |
| 10 | `FACT_AUDIT_G2.md` | ÄNDERN (§2.7, §2.8, §2.9, §4.3, §6, §7) | Dokumentation (MD) |
| 11 | `GENERATED_SPECS.md` | ÄNDERN (§Roster-Contract + §Neue-Facts) | Dokumentation (MD) |

---

## ERWARTETE EXPORTE / SCHLÜSSEL

### Je Roster (Dateien #1–#4):
- `"generatedAt": "2026-08-03T00:00:00Z"` (exakt dieser String, 1:1 in allen 4 Rostern)
- Kein anderes Feld geändert
- `pointBreakdown.total` weiterhin `200`
- Alle anderen Felder unverändert

### Je neuer Fact (Dateien #5–#6):
- `factId`: exakt `operational.prebuilt-armies.roster-phoenician-200` / `roster-indus-valley-200`
- `ruleset`: `"adg-v4"`
- `kind`: `"operational"`, `operationalType`: `"data"`
- `statement`: enthält rosterId, Pfad, 200 Pkt, 3 Corps, Corps-Aufteilung mit Einheiten/Summen, pointBreakdown 197+3+0=200, sharedPool-Status
- `status`: `"source-locked"`, `provenance`: `"adr-and-operation-spec"`
- `sources[]`: 4 Einträge (army-list, Table_Page_81_Top, army-composition, troop-type-category-mapping)
- `authorityOrder`: [army-lists/<id>, Table_Page_81_Top]
- `domainTags`: enthält `"prebuilt-armies"`, `"roster"`, und einen armee-spezifischen Tag

### Fact-Korrektur (Datei #7):
- `statement`-String enthält NICHT mehr "1200-700 BC" oder "Mediterranean" für Phoenicians
- `statement`-String enthält NICHT mehr "2500-1000 BC" oder "Indian" für Indus Valley
- `statement`-String enthält STATTDESSEN "1000-330 BC, Early Europe" und "2700-1500 BC, Early Asia, Indian"
- `sources[]`-Array UNVERÄNDERT (der Spec army-builder §3.1 bleibt als Referenz erhalten)

### FACT_MISMATCH_LOG.md (Datei #8):
- Enthält `## G2-DATA-REWORK2 | @rules-reviewer | 2026-08-03` als NEUEN Block
- Dieser Block enthält GENAU 2 Mismatch-Einträge (generatedAt + army-builder-fact)
- Jeder Eintrag hat `→ @source:` Referenzen
- Alle bestehenden Einträge (G0-C2 bis G1-C) UNVERÄNDERT

### DATA_RULES_G2.md (Datei #9):
- §1.2: Hinweis auf Contract-Provenance-Felder ergänzt
- §6: 3 neue Zeilen in der Quellen-Tabelle (Contract, Fact Phoenician, Fact Indus)

### FACT_AUDIT_G2.md (Datei #10):
- §2.7: ZWEI neue Fact-Zeilen (F45, F46) mit korrekten Werten
- Alle nachfolgenden #-Spalten-Werte um +2 verschoben
- §4.3 Gap #5: Status von 🟡 auf ✅, Text aktualisiert
- §6 Coverage-Matrix: Prebuilt-Roster 4→6, GESAMT aktualisiert
- §7 Verdict: Gaps-Zählung ggf. angepasst

### GENERATED_SPECS.md (Datei #11):
- §Roster-Contract: TIER-2-Design-Entscheidung für generatedAt-Uhrzeit ergänzt
- §Neue-Facts: Status von "[5] CLEANUP" auf "G2-DATA-REWORK2" geändert

---

## ERLAUBTE NEBENPRODUKTE

| Nebenprodukt | Erlaubt? | Begründung |
|-------------|:---:|-----------|
| Neue Schema-Dateien | ❌ NEIN | Schema v1.0 ist unverändert geeignet |
| Schema-Änderungen an `prebuilt-roster.schema.json` | ❌ NEIN | Kein Schema-Change nötig (generatedAt-Format ist Contract-Sache, nicht Schema) |
| Neue Contract-Dateien | ❌ NEIN | Contract existiert bereits |
| `contracts/contract-roster.json` Änderungen | ❌ NEIN | Contract ist bereits korrekt (definiert date-time-Format) |
| `data/army-lists/` Änderungen | ❌ NEIN | Kataloge sind Stufe-2-Autorität, unantastbar |
| `data/tables/` Änderungen | ❌ NEIN | Regel-Tabellen sind Stufe-2-Autorität |
| `data/troop-type-category-mapping.json` Änderungen | ❌ NEIN | Mapping unverändert |
| Tests | ❌ NEIN | Keine Code-Änderungen |
| `src/` Änderungen | ❌ NEIN | Kein Code |
| `specs/` Änderungen | ❌ NEIN | Specs sind Stufe 4 |
| `contracts/contract-army-lists.json` Änderungen | ❌ NEIN | Nicht im Scope |
| `schemas/` Änderungen (außer prebuilt-roster) | ❌ NEIN | Keine anderen Schemas betroffen |
| G1-Markdown-Artefakte | ❌ NEIN | Geschützt |
| `DATA_BRIEF_G2.md` Änderungen | ❌ NEIN | Nicht im Scope |
| `temp/` Änderungen (außer dieser Task Card) | ❌ NEIN | Task Cards sind readonly |

---

## ERWARTETE AENDERUNGEN

1. **4 Roster `generatedAt`-Feld (ÄNDERN):**
   - `"2026-08-03"` → `"2026-08-03T00:00:00Z"` in allen 4 Roster-JSONs
   - Exakt EINE Zeile pro Datei geändert
   - Alle anderen Felder bit-genau unverändert

2. **2 Neue Prebuilt-Roster-Facts (NEU):**
   - `facts/prebuilt-armies/operational.prebuilt-armies.roster-phoenician-200.json` — source-locked, alle Einheiten/Pools aus Roster + Katalog verifiziert
   - `facts/prebuilt-armies/operational.prebuilt-armies.roster-indus-valley-200.json` — source-locked, alle Einheiten/Pools aus Roster + Katalog verifiziert
   - Format identisch mit bestehenden Facts F43/F44

3. **Army-Builder-Fact Statement (ÄNDERN):**
   - dateRange + region für Phoenicians und Indus Valley auf Katalog-Werte korrigiert
   - Exakt EIN String im `statement`-Feld geändert
   - Alle anderen Felder (sources, authorityOrder, domainTags, taskType) unverändert

4. **FACT_MISMATCH_LOG.md (ÄNDERN):**
   - 2 neue Mismatch-Einträge appended (generatedAt date-time + army-builder fact dates/regions)
   - Bestehende Einträge unverändert

5. **DATA_RULES_G2.md (ÄNDERN):**
   - §1.2: Contract-Provenance-Hinweis
   - §6: 3 neue Quellen-Zeilen

6. **FACT_AUDIT_G2.md (ÄNDERN):**
   - §2.7: 2 neue Fact-Zeilen, nachfolgende Nummern +2
   - §4.3: Gap #5 Status aktualisiert
   - §6: Coverage-Matrix aktualisiert

7. **GENERATED_SPECS.md (ÄNDERN):**
   - §Roster-Contract: TIER-2 generatedAt-Uhrzeit-Entscheidung
   - §Neue-Facts: Status von "[5] CLEANUP" auf "G2-DATA-REWORK2"

---

## ALLOWLIST

**Exakt diese Pfade darf @worker ändern oder erstellen:**

| Pfad | Erstellen | Ändern | Löschen |
|------|:---:|:---:|:---:|
| `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` | — | ✅ (NUR generatedAt-Zeile) | — |
| `data/prebuilt-armies/17-ancient-bedouin.200pt.json` | — | ✅ (NUR generatedAt-Zeile) | — |
| `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json` | — | ✅ (NUR generatedAt-Zeile) | — |
| `data/prebuilt-armies/34-indus-valley.200pt.json` | — | ✅ (NUR generatedAt-Zeile) | — |
| `facts/prebuilt-armies/operational.prebuilt-armies.roster-phoenician-200.json` | ✅ | — | — |
| `facts/prebuilt-armies/operational.prebuilt-armies.roster-indus-valley-200.json` | ✅ | — | — |
| `facts/army-builder/product.army-builder.army-selection.json` | — | ✅ (NUR statement-Feld) | — |
| `FACT_MISMATCH_LOG.md` | — | ✅ (NUR append) | — |
| `DATA_RULES_G2.md` | — | ✅ (NUR §1.2 + §6) | — |
| `FACT_AUDIT_G2.md` | — | ✅ (NUR §2.7, §2.8, §2.9, §4.3, §6, §7) | — |
| `GENERATED_SPECS.md` | — | ✅ (NUR §Roster-Contract + §Neue-Facts) | — |

**ALLE ANDEREN DATEIEN SIND GESPERRT.** Insbesondere:
- `data/army-lists/` — Kataloge, Stufe 2
- `data/tables/` — Regel-Tabellen, Stufe 2
- `data/troop-type-category-mapping.json` — Mapping
- `schemas/` — Alle Schemas (prebuilt-roster.schema.json unverändert)
- `contracts/contract-roster.json` — Contract (ist bereits korrekt)
- `contracts/contract-army-lists.json` — bestehender Contract
- `src/` — Code
- `specs/` — Specs
- `GATE_PLAN_G*.md`, `SPEC_BRIEF_G*.md`, `SPEC_TRACE_G*.md`, `GOLDEN_ACTIONS_G*.md`, `INTERACTION_BRIEF_G*.md` — alle G*-Artefakte
- `DATA_BRIEF_G2.md` — Daten-Brief
- `DATA_RULES_G1.md` — G1-Daten-Regeln
- `FACT_AUDIT_G0.md`, `FACT_AUDIT_G1.md` — frühere Fact-Audits
- `GAME_VISION.md` — Game Vision
- `AGENTS.md` — Agenten-Definitionen
- `temp/` — andere Task Cards

---

## QUELLENREFERENZEN (Lese-Pflicht)

Vor Arbeitsbeginn MUSS @worker folgende Dateien gelesen haben:

| # | Datei | Zweck |
|:--:|-------|-------|
| 1 | `contracts/contract-roster.json` | generatedAt-Format-Anforderung verstehen |
| 2 | `schemas/prebuilt-roster.schema.json` | generatedAt-Property-Definition verstehen |
| 3 | `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` | Ist-Zustand generatedAt |
| 4 | `data/prebuilt-armies/17-ancient-bedouin.200pt.json` | Ist-Zustand generatedAt |
| 5 | `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json` | Ist-Zustand generatedAt + Einheiten-Daten für Fact |
| 6 | `data/prebuilt-armies/34-indus-valley.200pt.json` | Ist-Zustand generatedAt + Einheiten-Daten für Fact |
| 7 | `data/army-lists/32-phoenicians-of-cyprus.json` | Autoritativer Katalog für Fact-Korrektur |
| 8 | `data/army-lists/34-indus-valley.json` | Autoritativer Katalog für Fact-Korrektur |
| 9 | `facts/prebuilt-armies/operational.prebuilt-armies.roster-assyrian-200.json` | Muster-Fact (Format-Referenz) |
| 10 | `facts/prebuilt-armies/operational.prebuilt-armies.roster-bedouin-200.json` | Muster-Fact (Format-Referenz) |
| 11 | `facts/army-builder/product.army-builder.army-selection.json` | Ist-Zustand des zu korrigierenden Facts |
| 12 | `FACT_MISMATCH_LOG.md` | Bestehende Einträge (wo neue appended werden) |
| 13 | `DATA_RULES_G2.md` | Bestehende Inhalte (wo §6 ergänzt wird) |
| 14 | `FACT_AUDIT_G2.md` | Bestehende Inhalte (wo Fact-Nummern +2 verschoben werden) |
| 15 | `GENERATED_SPECS.md` | Bestehende Inhalte (wo TIER-2-Entscheidung + Status-Update) |
| 16 | `DATA_RULES_G1.md` §3–§4 | Vorlage für Fact-Statement-Format (Assyrian/Bedouin) |

---

## SELBSTCHECKS (MUSS vor "done" vom @worker ausgeführt werden)

### Check 1: generatedAt-Format (alle 4 Roster)
- [ ] `09-assyrian`: `"generatedAt": "2026-08-03T00:00:00Z"` (exakter String)
- [ ] `17-bedouin`: `"generatedAt": "2026-08-03T00:00:00Z"` (exakter String)
- [ ] `32-phoenician`: `"generatedAt": "2026-08-03T00:00:00Z"` (exakter String)
- [ ] `34-indus`: `"generatedAt": "2026-08-03T00:00:00Z"` (exakter String)
- [ ] Kein anderes Feld in den 4 Roster-JSONs verändert
- [ ] Alle 4 Roster bleiben valides JSON
- [ ] `pointBreakdown.total` weiterhin `200` in allen 4 Rostern

### Check 2: Neue Facts (Dateien #5–#6)
- [ ] `facts/prebuilt-armies/operational.prebuilt-armies.roster-phoenician-200.json` existiert und ist valides JSON
- [ ] `facts/prebuilt-armies/operational.prebuilt-armies.roster-indus-valley-200.json` existiert und ist valides JSON
- [ ] Beide Facts haben `factId`, `ruleset`, `kind`, `operationalType`, `statement`, `status`, `provenance`, `sources`, `authorityOrder`, `domainTags`, `taskType`
- [ ] `status: "source-locked"` in beiden Facts
- [ ] `statement` enthält rosterId, Pfad, 200 Pkt, 3 Corps, Corps-Aufteilung mit Einheiten-Summen, pointBreakdown 197+3+0=200, Pool-Status
- [ ] `sources[]` enthält genau 4 Einträge (army-list, T81T, army-composition, mapping)
- [ ] Einheitenzahlen im statement stimmen mit den Roster-JSONs überein
- [ ] Pool-Angaben im statement sind korrekt (gegen DATA_RULES_G2.md §3 verifiziert)

### Check 3: Fact-Korrektur (Datei #7)
- [ ] `product.army-builder.army-selection.json` statement enthält "1000-330 BC" (nicht "1200-700 BC")
- [ ] statement enthält "Early Europe" für Phoenicians (nicht "Mediterranean")
- [ ] statement enthält "2700-1500 BC" für Indus Valley (nicht "2500-1000 BC")
- [ ] statement enthält "Early Asia, Indian" für Indus Valley (nicht "Indian")
- [ ] Assyrian- und Bedouin-Angaben im statement UNVERÄNDERT
- [ ] `sources[]`, `authorityOrder`, `domainTags`, `taskType` UNVERÄNDERT
- [ ] Datei ist valides JSON

### Check 4: FACT_MISMATCH_LOG.md (Datei #8)
- [ ] Neuer Block `## G2-DATA-REWORK2 | @rules-reviewer | 2026-08-03` existiert
- [ ] Enthält genau 2 Mismatch-Einträge (generatedAt + army-builder-fact)
- [ ] Jeder Eintrag hat `→ @source:` Referenzen mit konkreten Dateipfaden + Zeilennummern
- [ ] generatedAt-Eintrag referenziert `contracts/contract-roster.json` Z. 39 + alle 4 Roster
- [ ] Army-builder-Eintrag referenziert den Fact + beide Katalog-Dateien
- [ ] Alle bestehenden Einträge (G0-C2 bis G1-C) UNVERÄNDERT und in derselben Reihenfolge
- [ ] Kein bestehender Eintrag gelöscht

### Check 5: DATA_RULES_G2.md (Datei #9)
- [ ] §1.2: Contract-Provenance-Hinweis ergänzt (nicht gelöscht)
- [ ] §6 Quellen-Verzeichnis: 3 neue Zeilen (Contract, Fact Phoenician, Fact Indus)
- [ ] Keine anderen Inhalte verändert

### Check 6: FACT_AUDIT_G2.md (Datei #10)
- [ ] §2.7: F45 + F46 als neue Zeilen vorhanden
- [ ] F45: factId `operational.prebuilt-armies.roster-phoenician-200`, Status ✅
- [ ] F46: factId `operational.prebuilt-armies.roster-indus-valley-200`, Status ✅
- [ ] §2.8: #-Spalte von F45 auf F47 korrigiert
- [ ] §2.9: #-Spalten F46→F48, F47→F49, ..., F53→F55 korrigiert
- [ ] §4.3 Gap #5: Status 🟡→✅, Text aktualisiert
- [ ] §6 Coverage-Matrix: Prebuilt-Roster 4→6, GESAMT-Zeilen aktualisiert
- [ ] §7 Verdict: Gaps-Zählung konsistent mit aktualisiertem §4.3

### Check 7: GENERATED_SPECS.md (Datei #11)
- [ ] §Roster-Contract: TIER-2-Design-Entscheidung für generatedAt-Uhrzeit vorhanden
- [ ] TIER-2-Eintrag enthält `@source: NONE (TIER 2 — diese Entscheidung selbst)`
- [ ] §Neue-Facts: Status von "[5] CLEANUP" auf "G2-DATA-REWORK2" geändert
- [ ] Keine bestehenden Einträge gelöscht

### Check 8: ALLOWLIST + git status
- [ ] `git status` zeigt NUR Änderungen in den 11 ALLOWLIST-Pfaden
- [ ] Keine Änderungen an `data/army-lists/` (Kataloge)
- [ ] Keine Änderungen an `schemas/` (Schema)
- [ ] Keine Änderungen an `contracts/` (außer — nicht in Allowlist)
- [ ] Keine neuen Dateien außerhalb der ALLOWLIST (speziell: facts/prebuilt-armies/ dürfen 2 neue haben)

### Check 9: Datei-Größen + Validität
- [ ] Alle 4 Roster-JSONs ≤ 70 Zeilen, valides JSON
- [ ] Beide neuen Facts: je ≤ 20 Zeilen, valides JSON
- [ ] `product.army-builder.army-selection.json`: ≤ 25 Zeilen, valides JSON
- [ ] `FACT_MISMATCH_LOG.md`: ≤ 100 Zeilen (66 bestehend + ~25 neue)
- [ ] `DATA_RULES_G2.md`: ≤ 270 Zeilen (258 bestehend + ~12 neue)
- [ ] `FACT_AUDIT_G2.md`: ≤ 355 Zeilen (341 bestehend + ~14 Änderungen)
- [ ] `GENERATED_SPECS.md`: ≤ 180 Zeilen (164 bestehend + ~16 neue)

---

## REVIEWER (nach erfolgreichem Selbstcheck)

| Reviewer | Grund | Pflicht? |
|----------|-------|:---:|
| **@code-reviewer** | Immer (IMMER-Invariant) — prüft JSON-Validität, Datei-Größen, ALLOWLIST, git status | ✅ |
| **@rules-reviewer** | Enthält @rule factIds: 2 neue Facts erstellt, 1 Fact-Statement korrigiert, FACT_MISMATCH_LOG erweitert. Prüft: Fact-Inhalte gegen autoritative Quellen (Kataloge Stufe 2), generatedAt-Design-Entscheidung gegen Contract, army-builder-Daten gegen Katalog-Werte. | ✅ |
| @game-designer | Keine UI-Änderungen | ❌ |
| @visual-artist | Keine DOM/CSS-Änderungen | ❌ |

---

## 24GB-VRAM-PRÜFUNG

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 3 (generatedAt-Korrektur + Fact-Erstellung + Fact-Korrektur) | ≤2? | ⚠️ 3 Features, aber alle sind Daten/Doku (kein Code), ~8 Zeilen Code-Äquivalent |
| Geschätzte Output-Zeilen | ~4 (Roster-Änderungen) + ~36 (2 Facts) + ~2 (Fact-Korrektur) + ~25 (FACT_MISMATCH_LOG) + ~12 (DATA_RULES_G2) + ~14 (FACT_AUDIT_G2) + ~16 (GENERATED_SPECS) = ~109 | Daten/Facts/Doku = beliebig, Code ≤200 | ✅ |
| Source-Code | 0 Zeilen | ≤200 | ✅ (kein Code) |
| Test-Code | 0 Zeilen | ≤200 | ✅ (keine Tests) |
| Reviewer-Domänen | 2 (@code-reviewer + @rules-reviewer) | ≤1? | ⚠️ 2 Reviewer, aber Daten-Task mit @rule factIds erfordert @rules-reviewer. @code-reviewer ist IMMER-Pflicht. Normal für Fact-Tasks. |
| Spec-Lesen | ~16 Dateien, ~3000 Zeilen | ~32K Token | ✅ |

> **Anmerkung zu 3 Features:** Die drei Features sind atomar miteinander verbunden
> (Contract-Conformance → Fact-Erstellung → Documentation-Update). Ein Split würde
> zirkuläre Abhängigkeiten erzeugen (FACT_MISMATCH_LOG referenziert die korrigierten
> generiertAt-Werte und den korrigierten Fact). Gemeinsame Bearbeitung ist effizienter
> und weniger fehleranfällig als 3 separate Task Cards mit komplexen
> Reihenfolge-Abhängigkeiten. Gesamter Output (~109 Zeilen) liegt weit unter dem
> 200-Zeilen-Limit für Code.

---

## ABHÄNGIGKEITEN

- **VOR dieser Task:** G2-DATA-01 + G2-DATA-REWORK1 müssen completed sein (4 Roster + Contract + Schema-Ergänzung existieren) ✅
- **NACH dieser Task:** @rules-reviewer validiert neue Facts + Fact-Korrektur → @game-director prüft VISION-DATA-ABGLEICH erneut → [0.55] APPROVED → weiter zu @planner [1]

---

## BASELINE-VOLLSTÄNDIGKEIT (Selbstprüfung @senior-worker)

| Baseline-Element | Vorhanden? |
|------------------|:---:|
| ERWARTETE DATEIEN | ✅ (11 Dateien, alle mit Pfad + Aktion + Typ) |
| ERWARTETE EXPORTE/SCHLUESSEL | ✅ (generatedAt-String, Fact-Struktur, statement-Korrektur, Mismatch-Log-Format, Dokumentations-Updates) |
| ERLAUBTE NEBENPRODUKTE | ✅ (15 explizit verneint mit Begründung) |
| ERWARTETE AENDERUNGEN | ✅ (7 konkrete Änderungsblöcke beschrieben) |
| ALLOWLIST | ✅ (11 Pfade mit create/modify-Matrix, alle anderen GESPERRT, geschützte Dateien aufgelistet) |
| Quellenreferenzen | ✅ (16 Lese-Pflicht-Dateien) |
| Selbstchecks | ✅ (9 Checks, 40+ Prüfpunkte) |
| Reviewer-Liste | ✅ (2 Reviewer, beide begründet) |
| 24GB-Prüfung | ✅ (bestanden, 3 Features begründet gebündelt) |
| @profile | ✅ (UI_PRODUCT — konsistent mit GATE_PLAN/FACT_AUDIT_G2.md) |
| Trace-Scope | ✅ (N/A — Daten/Doku-Rework, keine GAME_VISION-§2-Gameplay-Schritte betroffen) |
| @profile in erlaubter Menge | ✅ (UI_PRODUCT ∈ {FOUNDATION, UI_PRODUCT, DATA_RULES, STATE_MACHINE, ENGINE_GEOMETRY, COMBAT, MAJOR}) |
| Keine Army-List-Änderungen | ✅ (data/army-lists/ explizit gesperrt) |
| Keine erfundenen Werte | ✅ (generatedAt-Uhrzeit als TIER 2 dokumentiert, Fact-Daten 1:1 aus Rostern, Katalog-Werte 1:1 aus autoritativen Dateien) |
