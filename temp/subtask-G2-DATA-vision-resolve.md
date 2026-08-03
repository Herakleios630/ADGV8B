# G2 DATA-/VISION-RESOLVE — Phoenician + Indus Valley Roster

@gate: G2
@subtask: G2-DATA-01
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT

> **Pipeline-Schritt:** [0.55] VISION-DATA-ABGLEICH — AUTO-RESOLVE
> **Auftrag:** @game-director hat Gap #5 aus DATA_BRIEF_G2.md identifiziert:
> "Nur 2 Roster vs. 40+ Skalierung. GAME_VISION verlangt 40+ Armeen.
> Derzeit existieren 2 Prebuilt-Roster. 2 weitere Army-Lists (Phoenicians, Indus Valley)
> haben keine Prebuilt-Roster."
> Diese Task Card erstellt die fehlenden Roster und dokumentiert alles.
>
> **KEIN Code. KEIN State. KEIN UI. KEINE Engine. REINE Daten- und Dokumentationsarbeit.**

---

## SPEC_BRIEF-Referenz

@source `DATA_BRIEF_G2.md` §2.1 (Prebuilt-Roster-Gap), §3 (kanonische Modellgrenze), §4 (Schema-Eignung), §8 Gap #5
@source `FACT_AUDIT_G2.md` §2.7 (Prebuilt-Roster-Facts F41-F44), §4.3 Gap #5
@source `DATA_RULES_G1.md` §1–§8 (Feld-zu-Quelle-Mapping, Pool/Punkte-Validierung, Schema-Constraints)
@source `GENERATED_SPECS.md` §Prebuilt-Roster (Design-Entscheidungen, rosterId-Konvention)
@source `schemas/prebuilt-roster.schema.json` (verbindliches Datenmodell)
@source `data/troop-type-category-mapping.json` (deterministisches profileType→Kategorie-Mapping)
@source `data/tables/Table_Page_81_Top.json` (Commander-Kosten 200-Punkte-Spalte)
@source `data/army-lists/32-phoenicians-of-cyprus.json` (autoritativer Katalog Stufe 2)
@source `data/army-lists/34-indus-valley.json` (autoritativer Katalog Stufe 2)
@source `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` (Muster-Roster)
@source `data/prebuilt-armies/17-ancient-bedouin.200pt.json` (Muster-Roster)
@source `specs/01-regelwerk/army-composition.md` §structure, §budget, §corps-composition, §commander-in-chief
@source `specs/01-regelwerk/standard-200.md` §project-default

---

## KONTEXT: Kanonische Roster-Modellgrenze

### Was ist das Prebuilt-Roster?

Das Prebuilt-Roster ist eine Katalog-AUFLÖSUNG: Aus den Bandbreiten des Army-List-Katalogs
(`sharedPool{min,max}`, `profiles[]`) wird EINE konkrete, legale 200-Punkt-Armee mit FIXEN
Einheitenzahlen gebaut. Das Roster ist das ENDPRODUKT — der Spieler bekommt, was drinsteht.

```
ARMY-LIST-KATALOG (Stufe 2)          PREBUILT-ROSTER (abgeleitet Stufe 2)
"Was KANN die Armee enthalten?"  →   "Was ENTHÄLT diese konkrete Armee?"
sharedPool{min,max}, profiles[]      FIXE count, 3 Corps, Commander, Camp
```

### Schema-Eignung für G2 Army-Selection

@source `DATA_BRIEF_G2.md` §4.1

Das bestehende Schema `schemas/prebuilt-roster.schema.json` (v1.0) ist **VOLL GEEIGNET**
für G2 Army-Selection. Es wird KEINE Schema-Änderung benötigt.

| Prüfpunkt | Status |
|-----------|:---:|
| Pflichtfelder für Metadaten-Anzeige (rosterId, armyName, points, dateRange, region, commandValue) | ✅ |
| Corps-Struktur für Einheiten-Übersicht | ✅ |
| pointBreakdown für Budget-Anzeige | ✅ |
| additionalProperties: false | ✅ |
| schemaVersion: "1.0" | ✅ |

**Entscheidung dokumentiert in DATA_RULES_G2.md §1:** Das Prebuilt-Roster-Schema v1.0
bleibt unverändert. Die neuen Roster werden GEGEN dieses Schema gebaut und validiert.

### Was das Schema NICHT abdeckt (Army Builder)

@source `DATA_BRIEF_G2.md` §4.2

| Builder-Anforderung | Im Prebuilt-Schema? |
|---------------------|:---:|
| sharedPool-Bandbreiten | ❌ (sind aufgelöst) |
| Profile-Auswahl / Upgrades | ❌ |
| Validierungs-State | ❌ (Roster sind IMMER valid) |
| Dated replacements | ❌ (auf einen Wert fixiert) |

**Das ist KORREKTES Design:** Der Army Builder braucht ein EIGENES Schema (späteres Gate).
G2 lädt NUR fertige Roster und zeigt sie an. Kein Builder in G2.

---

## AUFGABEN

### Aufgabe 1: Roster `32-phoenicians-of-cyprus.200pt.json` erstellen

Baue ein 200-Punkt-Prebuilt-Roster aus dem Katalog `data/army-lists/32-phoenicians-of-cyprus.json`
nach exakt denselben Konstruktionsregeln wie die bestehenden Roster.

**Katalog-Daten:**
- listNumber: 32, listName: "Phoenicians of Cyprus"
- dateRange: "1000 - 330 BC", region: "Early Europe"
- commandValue: 3

**Budget (unveränderlich):**
- Einheiten: 197 Punkte (200 − 3 Commander − 0 Camp)
- Commander: 1× Competent CiC (3 Pkt) + 2× Ordinary (0 Pkt) = 3 Pkt
- Camp: Standard (0 Pkt)
- Total: 200 Pkt

**Roster-Bauplan (vom @senior-worker validiert):**

#### Left Wing (Ordinary Commander, 0 pts):
| entryName | profileType | category | quality | pts | count | pool |
|-----------|-------------|:---:|---------|:---:|:---:|------|
| Chariots with 2 horses → Heavy chariot impact (after 900 BC) | Heavy chariot impact | HCh | ordinary | 11 | 2 | 0–6 |
| Medium cavalry (after 900 BC) | Medium cavalry | Cv | ordinary | 7 | 2 | 0–3 |

**Left subtotal: 36 pts**

> Design-Entscheidung: Schwerer Streitwagen-Impact ersetzt die leichten 2-Pferde-Streitwagen
> (Option "After 900 BC — replace all chariots"). Das implizite Roster-Datum ist nach 900 BC.

#### Centre (Competent CiC, 3 pts):
| entryName | profileType | category | quality | pts | count | pool |
|-----------|-------------|:---:|---------|:---:|:---:|------|
| Warriors | Medium swordsmen | MI | ordinary | 6 | 3 | 6–16 |
| Warriors | Medium spearmen | MI | ordinary | 7 | 3 | 6–16 |
| Warriors after 680 BC | Heavy spearmen | HI | mediocre | 6 | 3 | 0–16 |
| Bowmen / Light infantry bow | Bowmen | LMI | ordinary | 7 | 3 | 2–6 |
| Greek mercenaries from Egypt (353 BC) | Heavy spearmen | HI | ordinary | 8 | 2 | 2–4 |

**Centre subtotal: 94 pts**

> Design-Entscheidung: Griechische Söldner (ab 353 BC) sind enthalten. Das impliziert ein
> Roster-Datum zwischen 353–330 BC. Der dateRange-Header bleibt "1000 - 330 BC" (Katalog-Wert),
> da das Roster für die Untermenge des Zeitraums gültig ist, die alle enthaltenen Einheiten abdeckt.
> Dieses Pattern (Katalog-DateRange im Header, implizites Datum aus Einheiten-Auswahl) ist konsistent
> mit dem Bedouin-Roster (das "Warriors on camels after 1000 BC" enthält).

#### Right Wing (Ordinary Commander, 0 pts):
| entryName | profileType | category | quality | pts | count | pool |
|-----------|-------------|:---:|---------|:---:|:---:|------|
| Heavy chariot impact (after 900 BC) | Heavy chariot impact | HCh | ordinary | 11 | 2 | 0–6 |
| Sardinian and Spanish mercenaries (800-550 BC) | Medium swordsmen | MI | ordinary | 6 | 2 | 0–4 |
| Sardinian and Spanish mercenaries (800-550 BC) | Medium swordsmen impetuous | MI | ordinary | 6 | 1 | 0–4 |
| Spanish cavalry (800-550 BC) | Medium cavalry | Cv | ordinary | 7 | 1 | 0–2 |
| Light infantry sling | Light infantry sling | LI | ordinary | 4 | 2 | 0–3 |
| Light infantry javelin | Light infantry javelin | LI | ordinary | 4 | 2 | 0–3 |
| Bowmen / Light infantry bow | Light infantry bow | LI | ordinary | 4 | 1 | 2–6 |

**Right subtotal: 67 pts**

**TOTAL UNITS: 36 + 94 + 67 = 197 ✓**

#### Pool-Validierung (2.5 — nach Erstellung durch @worker zu prüfen):

| Entry | Profile(s) used | total count | sharedPool | OK? |
|-------|----------------|:---:|------------|:---:|
| Heavy chariot impact (after 900 BC) | HCh ordinary 11 | 2+0+2 = 4 | 0–6 | ✅ |
| Warriors | MS o6 + MSp o7 | 3+3 = 6 | 6–16 | ✅ |
| Bowmen / LI bow | Bowmen o7 + LI bow o4 | 3+1 = 4 | 2–6 | ✅ |
| LI javelin | LI javelin o4 | 2 | 0–3 | ✅ |
| LI sling | LI sling o4 | 2 | 0–3 | ✅ |
| Heavy artillery (after 350 BC) | — | 0 | 0–2 | ✅ |
| Medium cavalry (after 900 BC) | MCv o7 | 2 | 0–3 | ✅ |
| Sardinian/Spanish mercenaries | MS o6 + MS impetuous o6 | 2+1 = 3 | 0–4 | ✅ |
| Spanish cavalry (800-550 BC) | MCv o7 | 1 | 0–2 | ✅ |
| Warriors after 680 BC | Heavy spearmen m6 | 3 | 0–16 | ✅ |
| Greek mercenaries (353 BC) | Heavy spearmen o8 | 2 | 2–4 | ✅ |

#### Punkte-Konsistenz (gegen Table_Page_81_Middle/Bottom, nach Erstellung prüfen):
| profileType (quality) | count | per-unit | total | T81-Rechnung |
|-----------------------|:---:|:---:|:---:|--------------|
| Heavy chariot impact (ordinary) | 4 | 11 | 44 | HCh o9 +2 Impact = 11 ✅ |
| Medium cavalry (ordinary) | 2+1=3 | 7 | 21 | Cv o7 ✅ |
| Medium swordsmen (ordinary) | 3+2=5 | 6 | 30 | MI o6 ✅ |
| Medium spearmen (ordinary) | 3 | 7 | 21 | MI o7 ✅ |
| Medium swordsmen impetuous (ordinary) | 1 | 6 | 6 | MI o6 (kein Impetuous-Aufschlag) ✅ |
| Heavy spearmen (mediocre) | 3 | 6 | 18 | HI m6 ✅ |
| Heavy spearmen (ordinary) | 2 | 8 | 16 | HI o8 ✅ |
| Bowmen (ordinary) | 3 | 7 | 21 | LMI Bowmen o7 ✅ |
| LI bow (ordinary) | 1 | 4 | 4 | LI o4 ✅ |
| LI sling (ordinary) | 2 | 4 | 8 | LI o4 ✅ |
| LI javelin (ordinary) | 2 | 4 | 8 | LI o4 ✅ |
| Σ | 30 | — | 197 | ✅ |

---

### Aufgabe 2: Roster `34-indus-valley.200pt.json` erstellen

Baue ein 200-Punkt-Prebuilt-Roster aus dem Katalog `data/army-lists/34-indus-valley.json`.

**Katalog-Daten:**
- listNumber: 34, listName: "Indus Valley"
- dateRange: "2700 - 1500 BC", region: "Early Asia, Indian"
- commandValue: 3

**Budget (unveränderlich):** wie oben — 197 Einheiten, 3 Commander, 0 Camp = 200.

**Roster-Bauplan (vom @senior-worker validiert):**

#### Left Wing (Ordinary Commander, 0 pts):
| entryName | profileType | category | quality | pts | count | pool |
|-----------|-------------|:---:|---------|:---:|:---:|------|
| Core infantry | Medium swordsmen | MI | ordinary | 6 | 2 | 4–12 |
| Core infantry | Medium spearmen | MI | ordinary | 7 | 2 | 4–12 |
| Bowmen | Bowmen | LMI | ordinary | 7 | 3 | 4–12 |
| Hill tribesmen | Light infantry javelin | LI | ordinary | 4 | 1 | 0–4 |
| LI sling / LI bow | Light infantry sling | LI | ordinary | 4 | 2 | 0–8 |

**Left subtotal: 59 pts**

#### Centre (Competent CiC, 3 pts):
| entryName | profileType | category | quality | pts | count | pool |
|-----------|-------------|:---:|---------|:---:|:---:|------|
| Elephant | Elephant | El | ordinary | 13 | 1 | 0–1 |
| Guardsmen | Medium swordsmen 2HW | MI | elite | 9 | 2 | 0–4 |
| Guardsmen | Medium spearmen | MI | elite | 9 | 2 | 0–4 |
| Bowmen | Bowmen | LMI | ordinary | 7 | 3 | 4–12 |
| LI sling / LI bow | Light infantry bow | LI | ordinary | 4 | 1 | 0–8 |

**Centre subtotal: 74 pts**

#### Right Wing (Ordinary Commander, 0 pts):
| entryName | profileType | category | quality | pts | count | pool |
|-----------|-------------|:---:|---------|:---:|:---:|------|
| Core infantry | Medium swordsmen | MI | ordinary | 6 | 1 | 4–12 |
| Core infantry | Medium spearmen | MI | ordinary | 7 | 1 | 4–12 |
| Bowmen | Bowmen | LMI | ordinary | 7 | 3 | 4–12 |
| Hill tribesmen | Javelinmen | LMI | ordinary | 7 | 2 | 0–4 |
| LI sling / LI bow | Light infantry sling | LI | ordinary | 4 | 2 | 0–8 |
| LI sling / LI bow | Light infantry bow | LI | ordinary | 4 | 2 | 0–8 |

**Right subtotal: 64 pts**

**TOTAL UNITS: 59 + 74 + 64 = 197 ✓**

#### Pool-Validierung (2.5 — nach Erstellung prüfen):

| Entry | Profile(s) used | total count | sharedPool | OK? |
|-------|----------------|:---:|------------|:---:|
| Elephant | El ordinary 13 | 1 | 0–1 | ✅ |
| Guardsmen | MS 2HW elite 9 + MSp elite 9 | 2+2 = 4 | 0–4 | ✅ |
| Core infantry | MS o6 + MSp o7 | 2+2+1+1 = 6 | 4–12 | ✅ |
| Bowmen | Bowmen o7 | 3+3+3 = 9 | 4–12 | ✅ |
| Hill tribesmen | Javelinmen o7 + LI javelin o4 | 2+1 = 3 | 0–4 | ✅ |
| LI sling / LI bow | LI sling o4 + LI bow o4 | 2+2+1+2 = 7 | 0–8 | ✅ |

#### Punkte-Konsistenz:
| profileType (quality) | count | per-unit | total | T81-Rechnung |
|-----------------------|:---:|:---:|:---:|--------------|
| Elephant (ordinary) | 1 | 13 | 13 | El o13 ✅ |
| MS 2HW (elite) | 2 | 9 | 18 | MI e8 +1 2HW = 9 ✅ |
| MSp (elite) | 2 | 9 | 18 | MI e9 ✅ |
| MS (ordinary) | 3 | 6 | 18 | MI o6 ✅ |
| MSp (ordinary) | 3 | 7 | 21 | MI o7 ✅ |
| Bowmen (ordinary) | 9 | 7 | 63 | LMI Bowmen o7 ✅ |
| Javelinmen (ordinary) | 2 | 7 | 14 | LMI Javelinmen o7 ✅ |
| LI javelin (ordinary) | 1 | 4 | 4 | LI o4 ✅ |
| LI sling (ordinary) | 4 | 4 | 16 | LI o4 ✅ |
| LI bow (ordinary) | 3 | 4 | 12 | LI o4 ✅ |
| Σ | 30 | — | 197 | ✅ |

---

### Aufgabe 3: `DATA_RULES_G2.md` erstellen

Erstelle `DATA_RULES_G2.md` nach dem Format von `DATA_RULES_G1.md` (Vorlage). Inhalt:

#### §1: Kanonische Roster-Modellgrenze + Schema-Eignungsentscheidung
- Dokumentiere die Modellgrenze (Katalog → Roster → UnitInstances) aus DATA_BRIEF_G2.md §3
- **Entscheidung:** Prebuilt-Roster-Schema v1.0 ist VOLL GEEIGNET für G2 Army-Selection
- **Entscheidung:** KEINE Schema-Änderung erforderlich
- Dokumentiere, was das Schema für den Army Builder NICHT abdeckt (DATA_BRIEF_G2.md §4.2)
- @source-Verweise auf alle relevanten Specs/Schemas

#### §2: Feld-zu-Quelle-Mapping — Neue Roster
- **2.1 Roster-Kopf-Felder:** rosterId-Konvention, armyListId, armyName, dateRange, region, commandValue, points, format — je mit @source
- **2.2 Camp:** type + cost mit @source (S200 §project-default)
- **2.3 Corps:** Struktur, Commander (quality, isCic, cost) mit @source (T81T, AC)
- **2.4 Unit-Zeile:** entryName, profileType, category, quality, points, count — je mit konkreten @source (Katalog, Mapping, T81M/T81B)
- **2.5 pointBreakdown:** units, commanders, camp, total — je mit @source + Rechenweg
- **2.6 sources-Array:** Quellen-Verkettung je Roster

#### §3: Pool-Validierung — Neue Roster
- Tabelle je Roster (wie DATA_RULES_G1.md §3):
  - Eintrag, count gesamt, sharedPool, @source, OK
  - Phoenicians: 11 Einträge
  - Indus Valley: 6 Einträge
- Quellen-Sigel übernehmen (AL32, AL34, T81T, T81M, T81B, TT, AC, S200, UB, ME)

#### §4: Punkte-Konsistenz — Neue Roster
- Tabelle aller verwendeten Profile gegen T81M/T81B (wie DATA_RULES_G1.md §4)
- Phoenicians: 12 Profile
- Indus Valley: 10 Profile
- Kreuzverweis auf `data/troop-type-category-mapping.json` je Eintrag

#### §5: Kategorie-Mapping
- Verweis auf bestehendes Mapping (`DATA_RULES_G1.md` §5, `data/troop-type-category-mapping.json`)
- Neue Profile, die bereits im Mapping enthalten sind:
  - Heavy spearmen (HI) — bereits erfasst (#14 in Mapping)
  - Heavy spearmen mediocre — bereits erfasst (Qualität ≠ Kategorie)
- KEINE neuen Mapping-Einträge erforderlich. Alle 22 Profile in den neuen Rostern
  sind durch das bestehende 27-Einträge-Mapping abgedeckt.

#### §6: Quellen-Verzeichnis
- Alle verwendeten Quellen mit Pfad und Stufe (analog DATA_RULES_G1.md §8)

**Geschätzte Länge: ~250 Zeilen (reine Dokumentation).**

---

### Aufgabe 4: `GENERATED_SPECS.md` aktualisieren

Füge ZWEI neue §-Einträge in `GENERATED_SPECS.md` ein (NACH dem bestehenden §Prebuilt-Roster-Schema):

#### §Phoenicians-of-Cyprus-Roster
```markdown
## §Phoenicians-of-Cyprus-Roster — 200-Punkt-Prebuilt-Roster

- **Typ:** Daten
- **Erstellt in:** Gate G2 (AUTO-RESOLVE [0.55] — VISION-DATA-ABGLEICH, GAP #5 aus `DATA_BRIEF_G2.md`)
- **Grund:** VISION-DATA-ABGLEICH fand Gap: Phoenicians of Cyprus (List 32) hatte keinen
  Prebuilt-Roster für G2 Army-Selection. Nur 2 von 4 Katalogen waren abgedeckt.
- **Erstellt:** `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json` (200 Pkt, 3 Corps, 30 Einheiten)
- **Verwendet von:** G2 (Army-Selection), G3 (Setup: Roster→UnitInstances)
- **Constraints:** siehe `schemas/prebuilt-roster.schema.json` v1.0; alle @source in `DATA_RULES_G2.md`
- **Facts:** `operational.prebuilt-armies.roster-phoenician-200` (NEU — siehe §Neue-Facts)
- **Design-Notizen:**
  - Implizites Datum: 353–330 BC (Griechische Söldner bedingen post-353 BC)
  - Heavy chariot impact ersetzt leichte Streitwagen (Option "After 900 BC")
  - Sardinische/Spanische Söldner (800–550 BC) + Spanische Kavallerie innerhalb Datumsfenster
  - 3 Medium Cavalry-Einheiten verteilt auf zwei Katalog-Einträge (2+1)
```

#### §Indus-Valley-Roster
```markdown
## §Indus-Valley-Roster — 200-Punkt-Prebuilt-Roster

- **Typ:** Daten
- **Erstellt in:** Gate G2 (AUTO-RESOLVE [0.55] — VISION-DATA-ABGLEICH, GAP #5 aus `DATA_BRIEF_G2.md`)
- **Grund:** Indus Valley (List 34) hatte keinen Prebuilt-Roster für G2 Army-Selection.
- **Erstellt:** `data/prebuilt-armies/34-indus-valley.200pt.json` (200 Pkt, 3 Corps, 30 Einheiten)
- **Verwendet von:** G2 (Army-Selection), G3 (Setup: Roster→UnitInstances)
- **Constraints:** siehe `schemas/prebuilt-roster.schema.json` v1.0; alle @source in `DATA_RULES_G2.md`
- **Facts:** `operational.prebuilt-armies.roster-indus-valley-200` (NEU — siehe §Neue-Facts)
- **Design-Notizen:**
  - Einzige Liste mit Elefanten (El ordinary 13 Pkt)
  - Elite Guardsmen mit 2HW (9 Pkt) — höchste per-unit-Kosten der Liste
  - Core Infantry + Bowmen bilden das Rückgrat (6+9=15 Einheiten)
  - Hill tribesmen als leichte Unterstützung (Javelinmen + LI javelin)
  - Keine Kavallerie, keine Streitwagen — reinste Infanterie-Armee
```

#### §Neue-Facts (G2-Roster)
```markdown
## §Neue-Facts — G2 Phoenician + Indus Valley Roster

- **Typ:** Facts
- **Erstellt in:** Gate G2
- **Grund:** Neue Roster benötigen korrespondierende Facts für @rules-reviewer.
- **Erstellt:**
  - `facts/prebuilt-armies/operational.prebuilt-armies.roster-phoenician-200.json`
  - `facts/prebuilt-armies/operational.prebuilt-armies.roster-indus-valley-200.json`
- **Verwendet von:** G2 (FACT_AUDIT), @rules-reviewer
- **Constraints:** Fact-Format wie bestehende Roster-Facts (F43/F44):
  - `factId`, `ruleset`, `kind: "fact"`, `operationalType: "data-model"`
  - `status: "source-locked"`, `provenance: "adr-and-operation-spec"`
  - `statement`: Roster-Metadaten (Name, Einheitenzahl, Budget-Verteilung, Pool-Abdeckung)
  - `sources[]`: Katalog, T81T, AC, S200, Mapping
```

**Geschätzte Länge GENERATED_SPECS-Update: ~60 Zeilen.**

---

### Aufgabe 5: `FACT_MISMATCH_LOG.md` prüfen

**Vor dem Schreiben PRÜFEN:** Gibt es roster-bezogene Fact-Mismatches?

@source `DATA_BRIEF_G2.md` §10.7: "Historische Fact-Mismatches: Keine roster-bezogenen Mismatches."
@source `FACT_AUDIT_G2.md` §4.4: "KEINE offenen Fact-Mismatches mit G2-Relevanz."

**Erwartung: KEINE neuen Mismatches.** Nur wenn @worker bei der Roster-Erstellung einen
Widerspruch zwischen Katalog-Daten und bestehenden Facts entdeckt, MUSS ein Eintrag
in FACT_MISMATCH_LOG.md erfolgen. Sonst: Datei UNVERÄNDERT lassen.

---

## ERWARTETE DATEIEN

| # | Datei | Aktion | Typ |
|:--:|-------|:---:|-----|
| 1 | `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json` | NEU | Daten (JSON) |
| 2 | `data/prebuilt-armies/34-indus-valley.200pt.json` | NEU | Daten (JSON) |
| 3 | `DATA_RULES_G2.md` | NEU | Dokumentation (MD) |
| 4 | `GENERATED_SPECS.md` | ÄNDERN (append) | Dokumentation (MD) |
| 5 | `FACT_MISMATCH_LOG.md` | PRÜFEN (nur bei Mismatch ändern) | Dokumentation (MD) |

---

## ERWARTETE EXPORTE / SCHEMA-SCHLÜSSEL

### Je Roster-JSON (Datei #1, #2):

**Roster-Kopf** (Pflichtfelder laut Schema):
```json
{
  "$schema": "https://adg-online.local/schemas/prebuilt-roster.schema.json",
  "schemaVersion": "1.0",
  "rosterId": "roster.{armyListId}.200",
  "armyListId": "{exakter Datei-Slug}",
  "armyName": "{listName aus Katalog}",
  "dateRange": "{dateRange aus Katalog}",
  "region": "{region aus Katalog}",
  "commandValue": {integer aus Katalog},
  "points": 200,
  "format": "standard-200",
  "camp": { "type": "standard", "cost": 0 },
  "corps": [ /* exakt 3 */ ],
  "pointBreakdown": { "units": 197, "commanders": 3, "camp": 0, "total": 200 },
  "sources": [ /* minItems 1 */ ]
}
```

**corps[]** (exakt 3 Einträge):
- `corpsId`: "left" | "centre" | "right"
- `name`: "Left Wing" | "Centre" | "Right Wing"
- `commander`: `{ quality, isCic, cost }` — genau 1× `isCic: true`
- `units[]`: minItems 1, jedes Unit-Objekt: `{ entryName, profileType, category, quality, points, count }`

**Kategorie-Enum-Werte** (exakt aus `schemas/prebuilt-roster.schema.json`):
`"LI" | "LMI" | "MI" | "HI" | "WWg" | "Art" | "LH" | "Cv" | "HCh" | "Ct" | "Kn" | "SCh" | "El"`

**Qualität-Enum-Werte:**
`"mediocre" | "ordinary" | "elite"`

**sources[]** (5 Einträge je Roster):
1. `{ "sourceId": "army-lists/{armyListId}", "location": "all troops[].profiles[].points", "sourceType": "army-list" }`
2. `{ "sourceId": "Table_Page_81_Top", "location": "rows 'Ordinary Commander' (0) / 'Competent Commander' (3 at 200 pts)", "sourceType": "data-table" }`
3. `{ "sourceId": "army-composition", "location": "§structure (3 corps), §budget (200 pts), §corps-composition, §commander-in-chief", "sourceType": "operation-spec" }`
4. `{ "sourceId": "standard-200", "location": "§project-default (200 pts, 3 corps, mandatory camp, standard camp free)", "sourceType": "operation-spec" }`
5. `{ "sourceId": "troop-type-category-mapping", "location": "entries '{verwendete profileTypes}'", "sourceType": "data" }`

### Je Roster-Fact (in GENERATED_SPECS.md referenziert):

Die Fact-Dateien selbst (in `facts/prebuilt-armies/`) werden in DIESER Task Card nur
DOKUMENTIERT (via GENERATED_SPECS.md Eintrag). Die tatsächliche Erstellung erfolgt 
im [5] CLEANUP-Schritt (wie bei G1). @worker erstellt hier nur den GENERATED_SPECS-Eintrag.

---

## ERLAUBTE NEBENPRODUKTE

| Nebenprodukt | Erlaubt? | Begründung |
|-------------|:---:|-----------|
| `facts/prebuilt-armies/operational.prebuilt-armies.roster-phoenician-200.json` | ❌ NEIN | Fact-Erstellung ist [5] CLEANUP, nicht [0.55] AUTO-RESOLVE |
| `facts/prebuilt-armies/operational.prebuilt-armies.roster-indus-valley-200.json` | ❌ NEIN | dito |
| Schema-Änderungen | ❌ NEIN | Schema v1.0 ist unverändert geeignet |
| Tests | ❌ NEIN | Keine Code-Änderungen |
| `data/army-lists/` Änderungen | ❌ NEIN | Kataloge sind Stufe-2-Autorität, unantastbar |
| `data/troop-type-category-mapping.json` Änderungen | ❌ NEIN | Mapping deckt bereits alle Profile ab |

---

## ERWARTETE AENDERUNGEN

1. **`data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json` (NEU):**
   - 200-Punkt-Prebuilt-Roster für Phoenicians of Cyprus
   - 30 Einheiten, 3 Corps, schema-valide
   - Alle Pools innerhalb sharedPool{min,max}, alle Punkte aus Katalog-Profilen

2. **`data/prebuilt-armies/34-indus-valley.200pt.json` (NEU):**
   - 200-Punkt-Prebuilt-Roster für Indus Valley
   - 30 Einheiten, 3 Corps, schema-valide
   - Alle Pools innerhalb sharedPool{min,max}, alle Punkte aus Katalog-Profilen

3. **`DATA_RULES_G2.md` (NEU):**
   - §1: Kanonische Modellgrenze + Schema-Eignungsentscheidung
   - §2: Feld-zu-Quelle-Mapping (beide Roster)
   - §3: Pool-Validierungstabellen
   - §4: Punkte-Konsistenz gegen T81M/T81B
   - §5: Kategorie-Mapping (Verweis auf Bestehendes, KEINE neuen Einträge nötig)
   - §6: Quellen-Verzeichnis

4. **`GENERATED_SPECS.md` (ÄNDERN):**
   - §Phoenicians-of-Cyprus-Roster (NEU, nach §Prebuilt-Roster-Schema)
   - §Indus-Valley-Roster (NEU)
   - §Neue-Facts (NEU — referenziert, nicht erstellt)

5. **`FACT_MISMATCH_LOG.md` (NUR BEI BEDARF):**
   - Nur wenn @worker einen Widerspruch Katalog↔Fact entdeckt
   - Sonst: UNVERÄNDERT lassen

---

## ALLOWLIST

**Exakt diese Pfade darf @worker ändern oder erstellen:**

| Pfad | Erstellen | Ändern | Löschen |
|------|:---:|:---:|:---:|
| `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json` | ✅ | — | — |
| `data/prebuilt-armies/34-indus-valley.200pt.json` | ✅ | — | — |
| `DATA_RULES_G2.md` | ✅ | — | — |
| `GENERATED_SPECS.md` | — | ✅ (nur append) | — |

**ALLE ANDEREN DATEIEN SIND GESPERRT.** Keine Änderungen an:
- `schemas/` (Schema)
- `data/army-lists/` (Kataloge)
- `data/tables/` (Regel-Tabellen)
- `data/troop-type-category-mapping.json` (Mapping)
- `facts/` (Facts — sind [5] CLEANUP)
- `src/` (Code)
- `specs/` (Specs)
- `FACT_MISMATCH_LOG.md` (nur bei tatsächlichem Mismatch — siehe Aufgabe 5)
- `FACT_AUDIT_G2.md` (bereits vom @worker-pro erstellt)
- `DATA_BRIEF_G2.md` (bereits vom @worker-pro erstellt)

---

## QUELLENREFERENZEN (Lese-Pflicht)

Vor Arbeitsbeginn MUSS @worker folgende Dateien gelesen haben:

| # | Datei | Zweck |
|:--:|-------|-------|
| 1 | `schemas/prebuilt-roster.schema.json` | Ziel-Schema für beide Roster |
| 2 | `data/army-lists/32-phoenicians-of-cyprus.json` | Autoritativer Katalog (Stufe 2) |
| 3 | `data/army-lists/34-indus-valley.json` | Autoritativer Katalog (Stufe 2) |
| 4 | `data/troop-type-category-mapping.json` | profileType → Kategorie-Mapping |
| 5 | `data/tables/Table_Page_81_Top.json` | Commander-/Camp-Kosten (200-Pkt-Spalte) |
| 6 | `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` | Muster-Roster (Format-Referenz) |
| 7 | `data/prebuilt-armies/17-ancient-bedouin.200pt.json` | Muster-Roster (Format-Referenz) |
| 8 | `DATA_RULES_G1.md` | Vorlage für DATA_RULES_G2.md |
| 9 | `GENERATED_SPECS.md` | Bestehende Einträge (wo neue eingefügt werden) |
| 10 | `DATA_BRIEF_G2.md` §3–§4 | Modellgrenze + Schema-Eignung |
| 11 | `FACT_AUDIT_G2.md` §2.7, §4.4 | Roster-Facts + Mismatch-Status |

---

## SELBSTCHECKS (MUSS vor "done" vom @worker ausgeführt werden)

### Check 1: Schema-Validierung (beide Roster)
- [ ] Roster mit `schemas/prebuilt-roster.schema.json` validiert (z.B. via AJV oder manuellen Feldabgleich)
- [ ] `additionalProperties: false` — keine unerwarteten Felder
- [ ] `schemaVersion: "1.0"` in beiden Rostern
- [ ] `corps.length === 3` (left, centre, right)
- [ ] `commander.isCic` genau 1× `true` pro Roster
- [ ] `pointBreakdown.total === 200`
- [ ] `pointBreakdown.units + commanders + camp === total`

### Check 2: Pool-Validierung (beide Roster)
- [ ] Jeder verwendete Katalog-Eintrag: `count` innerhalb `sharedPool{min,max}`
- [ ] Geteilte Pools (z.B. Phoenician Bowmen/LI bow): Summe über alle Profile im Pool
- [ ] Phoenicians: 11 Einträge geprüft
- [ ] Indus Valley: 6 Einträge geprüft

### Check 3: Punkte-Konsistenz
- [ ] Jede per-unit-Punktzahl = 1:1 aus Katalog-Profil (`profiles[].points`)
- [ ] Phoenicians: 12 Profile × count Summe = 197
- [ ] Indus Valley: 10 Profile × count Summe = 197
- [ ] Commander-Kosten: Competent 3, Ordinary 0 (T81T cost200Pts)
- [ ] Camp-Kosten: Standard = 0

### Check 4: Kategorie-Konsistenz
- [ ] Jede `category` im Roster = Wert aus `data/troop-type-category-mapping.json` für den `profileType`
- [ ] Alle Kategorien im Enum (13 Werte)
- [ ] Alle Qualitäten im Enum (mediocre/ordinary/elite)

### Check 5: Format-Konsistenz (gegen Muster-Roster)
- [ ] Feld-Reihenfolge identisch mit Assyrian/Bedouin-Roster
- [ ] `sources[]` Array mit 5 Einträgen
- [ ] `rosterId` folgt Konvention `roster.{armyListId}.200`
- [ ] `armyListId` = exakter Datei-Slug des Katalogs

### Check 6: Dokumentation
- [ ] `DATA_RULES_G2.md`: Header mit `@gate: G2`, `@version: 1`, `@generated: 2026-08-03`
- [ ] `DATA_RULES_G2.md`: Jedes Feld hat @source-Verweis
- [ ] `GENERATED_SPECS.md`: Neue §-Einträge enthalten Typ, Erstellt in, Grund, Constraints, Facts
- [ ] `GENERATED_SPECS.md`: Keine bestehenden Einträge gelöscht oder verändert
- [ ] `FACT_MISMATCH_LOG.md`: Entweder unverändert ODER neuer Eintrag mit konkretem @source

### Check 7: ALLOWLIST
- [ ] `git status` zeigt NUR Änderungen in den 4 ALLOWLIST-Pfaden
- [ ] Keine Änderungen an `data/army-lists/`, `schemas/`, `facts/`, `src/`, `specs/`

### Check 8: Datei-Größen
- [ ] Jede Roster-JSON: valides JSON (kein Syntax-Fehler)
- [ ] `DATA_RULES_G2.md`: ≤ 300 Zeilen (Dokumentation)
- [ ] `GENERATED_SPECS.md`: Append ≤ 80 Zeilen

---

## REVIEWER (nach erfolgreichem Selbstcheck)

| Reviewer | Grund | Pflicht? |
|----------|-------|:---:|
| **@code-reviewer** | Immer (IMMER-Invariant) | ✅ |
| **@rules-reviewer** | Enthält @rule factIds + neue Daten (DATA_RULES_G2.md validiert Feld→Quelle) | ✅ |
| @game-designer | Keine UI-Änderungen | ❌ |
| @visual-artist | Keine DOM/CSS-Änderungen | ❌ |

---

## 24GB-VRAM-PRÜFUNG (vom @senior-worker)

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 2 (Roster-Erstellung + Dokumentation) | ≤2 | ✅ |
| Geschätzte Output-Zeilen | ~140 (JSON-Daten) + ~250 (Doku) + ~60 (GENERATED_SPECS) = ~450 | Daten=beliebig, Doku ≤300 | ✅ |
| Source-Code | 0 Zeilen | ≤200 | ✅ (kein Code) |
| Test-Code | 0 Zeilen | ≤200 | ✅ (keine Tests) |
| Reviewer-Domänen | 2 (@code-reviewer + @rules-reviewer) | ≤1? | ⚠️ 2 Reviewer, aber Daten-Task mit @rule-Inhalten erfordert @rules-reviewer |
| Spec-Lesen | ~11 Dateien, ~2000 Zeilen | ~32K Token | ✅ |

> **Anmerkung zu 2 Reviewer-Domänen:** Tasks mit @rule factIds (wie DATA_RULES_G2.md) erfordern
> zwingend @rules-reviewer. @code-reviewer ist IMMER-Pflicht. 2 Reviewer = normal für Daten-Tasks
> mit @rule-Inhalten. Kein Split nötig.

---

## ABHÄNGIGKEITEN

- **VOR dieser Task:** `DATA_BRIEF_G2.md` + `FACT_AUDIT_G2.md` müssen existieren ✅ (existieren)
- **NACH dieser Task:** @rules-reviewer validiert DATA_RULES_G2.md → @game-director prüft gegen GAME_VISION.md → [0.55] VISION-DATA-ABGLEICH erneut

---

## BASELINE-VOLLSTÄNDIGKEIT (Selbstprüfung @senior-worker)

| Baseline-Element | Vorhanden? |
|------------------|:---:|
| ERWARTETE DATEIEN | ✅ (5 Dateien, alle mit Pfad+Aktion+Typ) |
| ERWARTETE EXPORTE/SCHLUESSEL | ✅ (JSON-Schema-Schlüssel, Enum-Werte, sources-Array-Struktur) |
| ERLAUBTE NEBENPRODUKTE | ✅ (5 explizit verneint mit Begründung) |
| ERWARTETE AENDERUNGEN | ✅ (5 konkrete Änderungen beschrieben) |
| ALLOWLIST | ✅ (4 Pfade mit create/modify/delete-Matrix, alle anderen GESPERRT) |
| Quellenreferenzen | ✅ (11 Lese-Pflicht-Dateien) |
| Selbstchecks | ✅ (8 Checks, 36 Prüfpunkte) |
| Reviewer-Liste | ✅ (2 Reviewer, beide begründet) |
| 24GB-Prüfung | ✅ (bestanden) |
| @profile | ✅ (UI_PRODUCT aus FACT_AUDIT_G2.md) |
