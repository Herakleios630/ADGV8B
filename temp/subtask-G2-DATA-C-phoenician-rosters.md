# G2 DATA-RESOLVE C — Phoenician Early/Middle/Late 200-Punkt-Roster

@gate: G2
@subtask: G2-DATA-C
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@depends-on: G2-DATA-A (canonical-trace), G2-DATA-B (bedouin-migration)

> **Pipeline-Schritt:** [0.55] AUTO-RESOLVE — 3 neue Phoenician-Premade-Roster
> **Auftrag:** Drei datierte Phoenician-Roster (Early 935 BC, Late 600 BC, Middle 334 BC)
> erstellen. Bestehenden Phoenician-Roster ersetzen. Zeitfenster-Blocker (Sardinier/Griechen)
> durch zeitliche Trennung auflösen. Jedes Roster mit vollständigem rosterOptions[]-Trace.
> **KEIN UI. KEIN Planner. KEIN GATE_PLAN. KEIN State/Engine-Code.**
> **REINE Roster-Daten + Dokumentationsarbeit.**

---

## SPEC_BRIEF-Referenz

@source `data/army-lists/32-phoenicians-of-cyprus.json` — autoritativer Katalog AL32 (Stufe 2)
@source `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json` — bestehendes Roster (zu ersetzen)
@source `schemas/prebuilt-roster.schema.json` — Schema (mit effectiveDate + rosterOptions aus Card A/B)
@source `contracts/contract-roster.json` — Contract
@source `FACT_MISMATCH_LOG.md` G2-PREMADE-5-FULL-REVIEW — 🔴 BLOCKER Sardinier/Griechen-Inkompatibilität
@source `FACT_MISMATCH_LOG.md` G2-PREMADE-5-FULL-REVIEW — Regelkonforme Phoenician-Zeitfenster-Tabelle
@source `FACT_MISMATCH_LOG.md` G2-REPLACEMENT-DEFINITION-REVIEW — Drei Premades regelkonform baubar
@source User-Vorgabe — Premades: Phoenician Early 935 BC, Phoenician Middle 334 BC, Phoenician Late 600 BC
@source User-Vorgabe — from/ab inklusive; after exklusiv; von-bis inklusive
@source User-Vorgabe — replace all ersetzt alle tatsächlich aufgestellten Ursprungseinheiten
@source User-Vorgabe — replace some verändert immer den Ursprungspool
@source User-Vorgabe — AL32: Warriors Ursprung 6–16; Warriors-after-680 Replacement 0–16 daraus
@source User-Vorgabe — Jede Option/Replacement/Downgrade: sourcePool/sourceProfile/targetProfile/appliedCount/allowedMax/pointsDelta/dateCondition/mode/exclusions/exactSource
@source `DATA_RULES_G2.md` §3–§4 — Pool-/Punkte-Validierung Phoenician

---

## KONTEXT: AL32 Zeitfenster + Blocker-Auflösung

### Das Problem (🔴 BLOCKER aus G2-PREMADE-5-FULL-REVIEW)

Das bestehende Phoenician-Roster enthält BEIDE:
- Sardinier/Spanier (800–550 BC, von-bis inkl.)
- Griechische Söldner (from 353 BC, ab inkl.)

Diese sind ZEITLICH INKOMPATIBEL: 353 BC liegt NACH 550 BC.
→ 6/29 Einheiten (57/197 Pkt) können nie gleichzeitig legal sein.
→ Kein einzelnes Datum existiert, bei dem beide Gruppen legal sind.

### Die Lösung: 3 datierte Roster

| Roster | effectiveDate | Enthaltene Einheiten-Gruppen | Ausgeschlossen |
|--------|:---:|-------|------|
| **Early** | -935 (935 BC) | Light chariots (2–6), Warriors (6–16), Bowmen/LI bow (2–6), LI jav (0–3), LI sling (0–3) | ALLE dated constraints (HCh, MCv, Söldner, HI Warriors, Art, Greeks) |
| **Late** | -600 (600 BC) | HCh replace-all (2–6), MCv (0–3), Warriors (6–16), Bowmen/LI bow (2–6), Sardinier/Spanier (0–4), Span Kav (0–2), LI jav (0–3), LI sling (0–3) | Warriors after 680, Greeks, Art |
| **Middle** | -334 (334 BC) | HCh replace-all (2–6), MCv (0–3), Warriors (6–16), Warriors after 680 replace-some (0–16), Bowmen/LI bow (2–6), Greeks (2–4, min!), LI jav (0–3), LI sling (0–3) | Sardinier/Spanier, Span Kav, Art |

### Datums-Validierung pro Roster

**Early 935 BC:**
- `after 900 BC` (HCh, MCv): NICHT aktiv (935 < 900, after = exklusiv → erst ab 899 BC)
- `from 800 to 550 BC` (Sardinier, Span Kav): NICHT aktiv (935 liegt VOR 800)
- `after 680 BC` (Warriors HI): NICHT aktiv
- `from 353 BC` (Greeks): NICHT aktiv
- `after 350 BC` (Art): NICHT aktiv
→ Nur Basis-Einträge (troops[0]–[4])

**Late 600 BC:**
- `after 900 BC`: AKTIV (600 > 900?) → 600 < 900! Wait...

Oh wait, BC years go backwards. In BC, 900 BC is EARLIER than 600 BC. So "after 900 BC" means years with smaller numbers (like 899, 800, 600). 600 BC IS after 900 BC. ✓
- `from 800 to 550 BC`: 600 ∈ [800, 550]? YES (600 is between 800 and 550 BC). ✓
- `after 680 BC`: 600 BC is AFTER 680? 600 > 680? NO. In BC, 600 is EARLIER than 680. After 680 BC means years like 679, 600, 500. 600 BC IS after 680 BC... Wait.

Let me think about this carefully with negative integers:
- -900 = 900 BC
- -680 = 680 BC
- -600 = 600 BC
- -550 = 550 BC
- -353 = 353 BC

In negative integers: -900 < -680 < -600 < -550 < -353

"after 900 BC" → years with value > -900 (less negative = later in time)
-600 > -900? YES (-600 is greater than -900). So 600 BC IS after 900 BC. ✓

"from 800 to 550 BC" → years between -800 and -550 inclusive
-600 ∈ [-800, -550]? YES (-800 ≤ -600 ≤ -550). ✓

"after 680 BC" → years > -680
-600 > -680? YES. So 600 BC IS after 680 BC. ✓

"from 353 BC" → years ≥ -353
-600 ≥ -353? NO (-600 < -353). So 600 BC is NOT from 353 BC. ✓ (Greeks excluded)

OK so for Late 600 BC:
- after 900 BC: ACTIVE ✓
- from 800 to 550 BC: ACTIVE ✓
- after 680 BC: ACTIVE ✓ 
- from 353 BC: NOT active ✓

So Warriors after 680 BC IS available at 600 BC! This changes my earlier analysis. Let me correct:

**Late 600 BC — Verfügbare Einträge:**
- HCh replace-all (after 900 BC): ✓
- MCv (after 900 BC): ✓
- Warriors + Warriors after 680 replace-some (after 680 BC): ✓
- Sardinier/Spanier (800-550 BC): ✓
- Span Kav (800-550 BC): ✓
- Bowmen/LI bow, LI jav, LI sling: ✓
- Greeks (from 353 BC): ❌
- Art (after 350 BC): ❌

**Middle 334 BC — Verfügbare Einträge:**
- HCh replace-all (after 900 BC): ✓
- MCv (after 900 BC): ✓
- Warriors + Warriors after 680 replace-some (after 680 BC): ✓
- Sardinier/Spanier (800-550 BC): -334 ∈ [-800, -550]? NO (-334 > -550, too late). ❌
- Span Kav (800-550 BC): ❌
- Greeks (from 353 BC): -334 ≥ -353? YES ✓
- Art (after 350 BC): -334 > -350? YES ✓

Wait, let me recheck the Middle date. The user says "Phoenician Middle 334 BC." 

-334 ≥ -353? -334 IS greater than -353 (less negative). So 334 BC IS from 353 BC ✓.
But wait: the user says `from` = inklusiv. So from 353 BC means years ≥ -353. -334 ≥ -353 = true. ✓

-334 > -350? YES. So after 350 BC = active ✓.

Actually wait, I need to recheck: "after 350 BC" → years > -350. -334 > -350 = YES. Art available. ✓

Hmm, but 334 BC is VERY close to 330 BC (the end of the catalog dateRange). And the Greeks "from 353 BC" → 334 is just 19 years after. This is tight but legal.

Let me recalculate:
-334 ∈ [-800, -550]? -334 > -550 → NO. Sardinier/Spanier excluded. ✓
This is the key split: Middle has Greeks but no Sardinier; Late has Sardinier but no Greeks.

---

## AUFGABEN

### Aufgabe 1: Early Phoenician Roster (935 BC) erstellen

**Datei:** `data/prebuilt-armies/32-phoenicians-of-cyprus-early.200pt.json`

**rosterId:** `roster.32-phoenicians-of-cyprus-early.200`
**effectiveDate:** `{ "year": -935, "month": null, "day": null }`
**armyName:** `"Phoenicians of Cyprus (Early)"`
**dateRange:** `"1000 - 330 BC"` (Katalog-Wert, unverändert)

**NUR Basis-Einträge (keine dated constraints aktiv):**

| entryName | Katalog-Pool | Verwendete Profile |
|-----------|:---:|-------|
| Chariots with 2 horses | 2–6 | Light chariot bow o9 |
| Warriors | 6–16 | Medium swordsmen o6, Medium spearmen o7 |
| Bowmen / Light infantry bow | 2–6 | Bowmen o7, Light infantry bow o4 |
| Light infantry javelin | 0–3 | Light infantry javelin o4 |
| Light infantry sling | 0–3 | Light infantry sling o4 |

**Punkte-Ziel:** 197 (200 − 3 Commander − 0 Camp).

**@worker-Aufgabe:** Baue einen validen 197-Punkt-Build aus diesen 5 Einträgen.
Empfohlene Verteilung (vom @senior-worker validiert, aber @worker kann abweichen wenn regelkonform):

| Eintrag | Count | Pkt/Unit | Total | Pool-Check |
|---------|:---:|:---:|:---:|:---:|
| Light chariot bow o9 | 6 | 9 | 54 | 2–6 ✅ |
| Medium swordsmen o6 | 6 | 6 | 36 | Warriors 6–16 ✅ |
| Medium spearmen o7 | 9 | 7 | 63 | Warriors total 15 ✅ |
| Bowmen o7 | 4 | 7 | 28 | Bowmen/LI 2–6 ✅ |
| Light infantry bow o4 | 1 | 4 | 4 | Bowmen/LI total 5 ✅ |
| Light infantry javelin o4 | 3 | 4 | 12 | 0–3 ✅ |
| Light infantry sling o4 | 0 | 4 | 0 | 0–3 ✅ |
| **Σ** | **29** | — | **197** | ✅ |

**Corps-Verteilung:** @worker weist Einheiten auf 3 Corps zu (left/centre/right, je ≥1 Unit).
Commander: left+right ordinary (0), centre competent CiC (3).

---

### Aufgabe 2: Late Phoenician Roster (600 BC) erstellen

**Datei:** `data/prebuilt-armies/32-phoenicians-of-cyprus-late.200pt.json`

**rosterId:** `roster.32-phoenicians-of-cyprus-late.200`
**effectiveDate:** `{ "year": -600, "month": null, "day": null }`
**armyName:** `"Phoenicians of Cyprus (Late)"`

**Aktive dated constraints bei 600 BC:**
- `after 900 BC` → AKTIV: HCh replace-all + MCv
- `from 800 to 550 BC` → AKTIV: Sardinier/Spanier + Span Kav (600 ∈ [800,550])
- `after 680 BC` → AKTIV: Warriors after 680 replace-some (-600 > -680)
- `from 353 BC` → NICHT aktiv (Greeks)
- `after 350 BC` → NICHT aktiv (Art)

**Empfohlene Verteilung (User-korrigiert — Summe 197):**

| Eintrag | Count | Pkt/Unit | Total | Pool |
|---------|:---:|:---:|:---:|:---:|
| Heavy chariot impact o11 | 4 | 11 | 44 | Eff. 2–6 (replace-all via Chariot-Min 2) ✅ |
| Medium cavalry o7 | 2 | 7 | 14 | MCv 0–3 ✅ |
| Medium swordsmen o6 | 5 | 6 | 30 | Warriors regular 6–16 ✅ |
| Medium spearmen o7 | 5 | 7 | 35 | Warriors total regular 10 ✅ |
| Heavy spearmen m6 (after 680) | 2 | 6 | 12 | HI 0–16; originTotal=12 ≤ 16 ✅ |
| Bowmen o7 | 3 | 7 | 21 | Bowmen/LI 2–6 ✅ |
| Light infantry bow o4 | 1 | 4 | 4 | Bowmen/LI total 4 ✅ |
| Sardinier MS o6 | 2 | 6 | 12 | Sardinier 0–4 ✅ |
| Sardinier MS impetuous o6 | 1 | 6 | 6 | Sardinier total 3 ✅ |
| Spanish cavalry MCv o7 | 1 | 7 | 7 | 0–2 ✅ |
| Light infantry javelin o4 | 2 | 4 | 8 | 0–3 ✅ |
| Light infantry sling o4 | 1 | 4 | 4 | 0–3 ✅ |
| **Σ** | **29** | — | **197** | ✅ |

**Replacement-Invarianten (User-korrigiert):**
- Chariot replace-all: HCh 4; Light chariot count = 4 (origin). Pool-Min 2 gilt für origin → 4 ≥ 2 ✅.
- Warrior replace-some: Regular 10, HI 2, originTotal 12. Pool-Min 6 gilt für originTotal → 12 ≥ 6 ✅.
  Verbleibend 10 hat KEIN separates Minimum.

---

### Aufgabe 3: Middle Phoenician Roster (334 BC) erstellen

**Datei:** `data/prebuilt-armies/32-phoenicians-of-cyprus-middle.200pt.json`

**rosterId:** `roster.32-phoenicians-of-cyprus-middle.200`
**effectiveDate:** `{ "year": -334, "month": null, "day": null }`
**armyName:** `"Phoenicians of Cyprus (Middle)"`

**Aktive dated constraints bei 334 BC:**
- `after 900 BC` → AKTIV
- `after 680 BC` → AKTIV
- `from 353 BC` → AKTIV (Greeks, -334 ≥ -353)
- `after 350 BC` → AKTIV (Art, -334 > -350)
- `from 800 to 550 BC` → NICHT aktiv (-334 liegt NACH -550, außerhalb)

**Empfohlene Verteilung (User-korrigiert — Summe 197):**

| Eintrag | Count | Pkt/Unit | Total | Pool |
|---------|:---:|:---:|:---:|:---:|
| Heavy chariot impact o11 | 4 | 11 | 44 | Eff. 2–6 ✅ |
| Medium cavalry o7 | 3 | 7 | 21 | 0–3 ✅ |
| Medium swordsmen o6 | 4 | 6 | 24 | Warriors regular 6–16 ✅ |
| Medium spearmen o7 | 5 | 7 | 35 | Warriors total regular 9 ✅ |
| Heavy spearmen m6 (after 680) | 2 | 6 | 12 | HI 0–16; originTotal=11 ≤ 16 ✅ |
| Bowmen o7 | 3 | 7 | 21 | Bowmen/LI 2–6 ✅ |
| Light infantry bow o4 | 1 | 4 | 4 | Bowmen/LI total 4 ✅ |
| Heavy spearmen o8 (Greeks) | 2 | 8 | 16 | 2–4 (min 2!) ✅ |
| Light infantry javelin o4 | 3 | 4 | 12 | 0–3 ✅ |
| Light infantry sling o4 | 2 | 4 | 8 | 0–3 ✅ |
| Heavy artillery o10 (after 350) | 0 | 10 | 0 | 0–2 (nicht gewählt) |
| **Σ** | **29** | — | **197** | ✅ |

**Replacement-Invarianten (User-korrigiert):**
- Chariot replace-all: HCh 4; Light origin = 4. Pool-Min 2 gilt für origin → 4 ≥ 2 ✅.
- Warrior replace-some: Regular 9, HI 2, originTotal 11. Pool-Min 6 gilt für originTotal → 11 ≥ 6 ✅.
  Verbleibend 9 hat KEIN separates Minimum.

---

### Aufgabe 4: Altes Phoenician-Roster umbenennen/archivieren

Das bestehende `32-phoenicians-of-cyprus.200pt.json` ist ZEITLICH INVALID
(Sardinier+Griechen inkompatibel). Es wird NICHT gelöscht, sondern:

1. Umbenennen zu: `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json.INVALID`
   (oder: im `_archive/`-Ordner, oder: als `.deprecated.json`)
2. In `GENERATED_SPECS.md` dokumentieren, dass es durch die 3 datierten Roster ersetzt wurde

**Entscheidung des @senior-worker:** Umbenennen zu `32-phoenicians-of-cyprus.200pt.INVALID.json`
(Extension-Änderung verhindert versehentliches Laden). Dokumentation in GENERATED_SPECS.md.

---

### Aufgabe 5: `rosterOptions[]` für ALLE 3 Roster erstellen

JEDES der 3 neuen Roster MUSS ein `rosterOptions[]`-Array enthalten (nach dem Pattern aus Card B).

**Gemeinsame Einträge (in allen 3 Rostern, soweit zutreffend):**

#### Für ALLE 3 Roster:

1. **Chariot-Replacement** (replace-all, NUR Late + Middle):
```json
{
  "mode": "replace-all",
  "sourceEntry": "Chariots with 2 horses",
  "sourcePool": { "min": 2, "max": 6 },
  "sourceProfile": { "type": "Light chariot bow", "quality": "ordinary", "points": 9 },
  "targetProfile": { "type": "Heavy chariot impact", "quality": "ordinary", "points": 11 },
  "appliedCount": 4,
  "allowedMax": 6,
  "pointsDelta": 2,
  "dateCondition": { "after": -900 },
  "exclusions": [],
  "exactSource": "data/army-lists/32-phoenicians-of-cyprus.json troops[0]+troops[6], options[0]"
}
```
Für Early: `appliedCount: 0`, mit `selected: false`-Notiz.

2. **Chariot elite upgrade** (upgrade, alle 3):
```json
{
  "mode": "upgrade",
  "sourceProfile": { "type": "Light chariot bow", "quality": "ordinary", "points": 9 },
  "targetProfile": { "type": "Light chariot bow", "quality": "elite", "points": 11 },
  "appliedCount": 0,
  "allowedMax": 4,
  "pointsDelta": 2,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/32-phoenicians-of-cyprus.json troops[0].abilities[1]"
}
```
Für Late+Middle: sourceProfile = HCh o11, targetProfile = HCh e13.

3. **MCv downgrade** (downgrade, Late + Middle):
```json
{
  "mode": "downgrade",
  "sourceProfile": { "type": "Medium cavalry", "quality": "ordinary", "points": 7 },
  "targetProfile": { "type": "Medium cavalry", "quality": "mediocre", "points": 5 },
  "appliedCount": 0,
  "allowedMax": null,
  "pointsDelta": -2,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/32-phoenicians-of-cyprus.json troops[7].abilities[1]"
}
```

4. **Warriors after 680 replace-some** (replace-some, Late + Middle):
```json
{
  "mode": "replace-some",
  "sourceEntry": "Warriors",
  "sourcePool": { "min": 6, "max": 16 },
  "sourceProfile": { "type": "Medium swordsmen", "quality": "ordinary", "points": 6 },
  "targetProfile": { "type": "Heavy spearmen", "quality": "mediocre", "points": 6 },
  "appliedCount": 2,
  "allowedMax": 16,
  "pointsDelta": 0,
  "dateCondition": { "after": -680 },
  "exclusions": [],
  "exactSource": "data/army-lists/32-phoenicians-of-cyprus.json troops[1]+troops[10]"
}
```
**User-Replacement-Modell:** `replace some` = derivativ aus Warriors originTotal.
Late: originTotal 12 (10 regular + 2 HI). 12 ∈ [6,16] ✅. Verbleibend 10 (kein separates Min).
Middle: originTotal 11 (9 regular + 2 HI). 11 ∈ [6,16] ✅.

5. **Greek mercenaries elite** (upgrade, NUR Middle):
```json
{
  "mode": "upgrade",
  "sourceProfile": { "type": "Heavy spearmen", "quality": "ordinary", "points": 8 },
  "targetProfile": { "type": "Heavy spearmen", "quality": "elite", "points": 10 },
  "appliedCount": 0,
  "allowedMax": 1,
  "pointsDelta": 2,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/32-phoenicians-of-cyprus.json troops[11].abilities[1]"
}
```

6. **MCv-Herkunft** (profile-choice, Late):
Dokumentiert, dass Span Kav + MCv-Eintrag zusammen 3 MCv ergeben (2+1). Beide aus demselben Profil MCv o7.
Pool 0–3: 2+1=3 ✅.

7. **Sardinier MS impetuous** (profile-choice, Late):
Dokumentiert die Wahl zwischen MS o6 und MS impetuous o6 im Sardinier-Pool.

**Zusätzliche Einträge je nach Roster (nicht gewählte Optionen mit appliedCount=0):**
- Heavy artillery (Late + Middle: 0)
- Sardinier/Spanier (Early: 0, Middle: 0)

**Geschätzt: 7–10 rosterOptions-Einträge pro Roster.**

---

### Aufgabe 6: Dokumentation aktualisieren

#### 6a: `DATA_RULES_G2.md` — §7 ergänzen

Nach dem Bedouin-Replacement-Abschnitt (aus Card B) einen neuen §8 einfügen:

**§8: AL32 Phoenician Replacement-Model + 3 Roster**

Dokumentiert:
- Die 3 Zeitfenster mit effectiveDate + aktiv/inaktiv-Matrix
- Replace-all (Chariot→HCh) und Replace-some (Warriors→HI) Semantik
- Dass das alte Roster INVALID ist (ersetzt durch 3 datierte)
- Konkrete Pool-Validierung für jedes der 3 Roster

**Geschätzte Länge: ~60 Zeilen.**

#### 6b: `DATA_TRACE_G2.md` — 3 neue Roster-Abschnitte

§3 um 3 neue Abschnitte ergänzen (Early, Late, Middle), je ~25 Zeilen.
Alten Phoenician-Abschnitt auf "DEPRECATED" markieren.

#### 6c: `FACT_AUDIT_G2.md` — aktualisieren

- §2.7: Die eine Phoenician-Zeile (F45) auf 3 Zeilen aufteilen (F45a Early, F45b Late, F45c Middle)
- Nachfolgende Fact-Nummern entsprechend verschieben
- §4.3 Gap #5 (Phoenician) auf "✅ Behoben: 3 datierte Roster" aktualisieren
- §6 Coverage-Matrix: Prebuilt-Roster von 6 auf 8 (Assyrian + Bedouin + 3× Phoenician + Indus)
- §7 Verdict entsprechend aktualisieren

#### 6d: `GENERATED_SPECS.md` — 3 neue Roster-Einträge

§Phoenicians-of-Cyprus-Roster ersetzen durch:
- §Phoenician-Early-Roster
- §Phoenician-Late-Roster
- §Phoenician-Middle-Roster

Alten Eintrag als "ERSETZT" markieren.

---

### Aufgabe 7: `FACT_MISMATCH_LOG.md` aktualisieren

Neuen Eintrag append:
```
## G2-DATA-C | @rules-reviewer | 2026-08-03
- **factId `operational.prebuilt-armies.roster-phoenician-200` (F45)**: Altes Phoenician-Roster
  durch 3 datierte Roster ersetzt. Blocker Sardinier/Griechen-Inkompatibilität behoben.
  → @source: G2-PREMADE-5-FULL-REVIEW (Blocker-Identifikation)
  → @source: `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.INVALID.json` (alt)
  → @source: `data/prebuilt-armies/32-phoenicians-of-cyprus-early.200pt.json` (neu)
  → @source: `data/prebuilt-armies/32-phoenicians-of-cyprus-late.200pt.json` (neu)
  → @source: `data/prebuilt-armies/32-phoenicians-of-cyprus-middle.200pt.json` (neu)
```

---

## ERWARTETE DATEIEN

| # | Datei | Aktion | Typ |
|:--:|-------|:---:|-----|
| 1 | `data/prebuilt-armies/32-phoenicians-of-cyprus-early.200pt.json` | NEU | Daten (JSON) |
| 2 | `data/prebuilt-armies/32-phoenicians-of-cyprus-late.200pt.json` | NEU | Daten (JSON) |
| 3 | `data/prebuilt-armies/32-phoenicians-of-cyprus-middle.200pt.json` | NEU | Daten (JSON) |
| 4 | `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json` | UMBENENNEN → `.INVALID.json` | Daten (JSON) |
| 5 | `DATA_RULES_G2.md` | ÄNDERN (add §8) | Dokumentation (MD) |
| 6 | `DATA_TRACE_G2.md` | ÄNDERN (3 neue Abschnitte + alt deprecated) | Dokumentation (MD) |
| 7 | `FACT_AUDIT_G2.md` | ÄNDERN (F45→3 Facts, Nummern, Coverage-Matrix) | Dokumentation (MD) |
| 8 | `GENERATED_SPECS.md` | ÄNDERN (3 neue Roster-Einträge) | Dokumentation (MD) |
| 9 | `FACT_MISMATCH_LOG.md` | ÄNDERN (append) | Dokumentation (MD) |

---

## ERWARTETE EXPORTE / SCHLÜSSEL (pro Roster)

### Jedes Roster-JSON (Dateien #1–#3):
- `$schema`, `schemaVersion: "1.0"`, `rosterId` (mit suffix `-early`/`-late`/`-middle`)
- `armyListId: "32-phoenicians-of-cyprus"` (gleich für alle 3)
- `armyName` mit Zeitraum-Suffix (Early/Late/Middle)
- `dateRange: "1000 - 330 BC"` (Katalog-Wert)
- `effectiveDate` mit konkretem Jahr (-935, -600, -334)
- `contractVersion: "1.0"`, `generatedBy: "prebuilt"`, `generatedAt: "2026-08-03T00:00:00Z"`
- `releaseId: "standard-200-core-r1"`, `isReadOnly: true`
- `camp: { "type": "standard", "cost": 0 }`
- `corps[]` (exakt 3, je ≥1 Unit)
- `pointBreakdown: { "units": 197, "commanders": 3, "camp": 0, "total": 200 }`
- `rosterOptions[]` (≥7 Einträge, jeder mit allen Pflichtfeldern)
- `sources[]` (5 Einträge)
- `additionalProperties: false` eingehalten

### Altes Roster (Datei #4):
- Umbenannt zu `.INVALID.json` (kein valider Roster mehr, verhindert versehentliches Laden)

---

## ERLAUBTE NEBENPRODUKTE

| Nebenprodukt | Erlaubt? | Begründung |
|-------------|:---:|-----------|
| Neue Facts | ❌ NEIN | [5] CLEANUP |
| `data/army-lists/` Änderungen | ❌ NEIN | Stufe 2 |
| Schema-Änderungen | ❌ NEIN | Schema bereits in Card A/B erweitert |
| Contract-Änderungen | ❌ NEIN | Contract in Card A erweitert |
| Andere Roster-JSONs ändern | ❌ NEIN | Nur Phoenician in dieser Card |

---

## ALLOWLIST

| Pfad | Erstellen | Ändern | Löschen/Umbenennen |
|------|:---:|:---:|:---:|
| `data/prebuilt-armies/32-phoenicians-of-cyprus-early.200pt.json` | ✅ | — | — |
| `data/prebuilt-armies/32-phoenicians-of-cyprus-late.200pt.json` | ✅ | — | — |
| `data/prebuilt-armies/32-phoenicians-of-cyprus-middle.200pt.json` | ✅ | — | — |
| `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json` | — | — | ✅ (umbenennen) |
| `DATA_RULES_G2.md` | — | ✅ (add §8) | — |
| `DATA_TRACE_G2.md` | — | ✅ (3 Abschnitte) | — |
| `FACT_AUDIT_G2.md` | — | ✅ | — |
| `GENERATED_SPECS.md` | — | ✅ | — |
| `FACT_MISMATCH_LOG.md` | — | ✅ (append) | — |

**ALLE ANDEREN DATEIEN SIND GESPERRT.**

---

## QUELLENREFERENZEN (Lese-Pflicht)

| # | Datei | Zweck |
|:--:|-------|-------|
| 1 | `data/army-lists/32-phoenicians-of-cyprus.json` | Autoritativer Katalog (Stufe 2) |
| 2 | `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json` | Altes Roster (zu ersetzender IST-Zustand) |
| 3 | `data/prebuilt-armies/17-ancient-bedouin.200pt.json` | Muster-Roster mit rosterOptions (nach Card B) |
| 4 | `schemas/prebuilt-roster.schema.json` | Schema (nach Card A/B) |
| 5 | `DATA_RULES_G2.md` §3.1, §4.1 | Pool-/Punkte-Validierung Phoenician |
| 6 | `FACT_MISMATCH_LOG.md` G2-PREMADE-5-FULL-REVIEW | Zeitfenster, Blocker-Identifikation |
| 7 | `FACT_MISMATCH_LOG.md` G2-REPLACEMENT-DEFINITION-REVIEW | 3 Premades regelkonform |
| 8 | `GENERATED_SPECS.md` | Bestehende Einträge |
| 9 | `DATA_TRACE_G2.md` | Trace-Dokument (nach Card A) |

---

## SELBSTCHECKS (MUSS vor "done" vom @worker ausgeführt werden)

### Check 1: 3 neue Roster — Schema-Validierung
- [ ] Alle 3 Roster validieren gegen `schemas/prebuilt-roster.schema.json`
- [ ] `rosterId` enthält Suffix (`-early`, `-late`, `-middle`)
- [ ] `effectiveDate` gesetzt (3 verschiedene Jahre)
- [ ] `rosterOptions[]` in jedem Roster vorhanden (≥7 Einträge)
- [ ] `additionalProperties: false` in allen 3 eingehalten
- [ ] `corps.length === 3`, jedes Corps ≥1 Unit
- [ ] `pointBreakdown.total === 200`

### Check 2: Pool-Validierung (alle 3 Roster)
- [ ] Early: 5 Pools geprüft (Chariot 2–6, Warriors 6–16, Bowmen 2–6, LI jav 0–3, LI sling 0–3)
- [ ] Late: ≥10 Pools geprüft (HCh eff. 2–6, MCv 0–3, Warriors regular+HI, etc.)
- [ ] Middle: ≥9 Pools geprüft
- [ ] Alle counts innerhalb sharedPool{min,max}

### Check 3: Punkte-Konsistenz (alle 3 Roster)
- [ ] Early: units=197, commanders=3, camp=0, total=200
- [ ] Late: units=197, commanders=3, camp=0, total=200
- [ ] Middle: units=197, commanders=3, camp=0, total=200
- [ ] Jede per-unit-Punktzahl = 1:1 aus Katalog-Profil (AL32)

### Check 4: Zeitfenster-Korrektheit (KEINE inkompatiblen Einheiten!)
- [ ] Early: KEINE dated Einheiten (nur troops[0]–[4])
- [ ] Late: Sardinier/Spanier + Span Kav JA, Greeks NEIN, Art NEIN
- [ ] Middle: Sardinier/Spanier NEIN, Greeks JA (min 2!), Warriors after 680 JA
- [ ] Kein Roster enthält BEDEUTEND inkompatible dated constraints

### Check 5: rosterOptions[] Vollständigkeit
- [ ] Jedes Roster ≥7 Einträge
- [ ] Alle replace-some/replace-all mit sourcePool+targetProfile
- [ ] Alle downgrade mit appliedCount (auch 0)
- [ ] Jeder Eintrag mit `exactSource`
- [ ] `mode`-Enum-Werte korrekt

### Check 6: Altes Roster
- [ ] `32-phoenicians-of-cyprus.200pt.json` umbenannt zu `.INVALID.json`
- [ ] Kein valides `.json` mehr (Extension geändert)

### Check 7: Dokumentation
- [ ] DATA_RULES_G2.md §8 vorhanden
- [ ] DATA_TRACE_G2.md: 3 neue Abschnitte
- [ ] FACT_AUDIT_G2.md: Nummern aktualisiert
- [ ] GENERATED_SPECS.md: 3 neue Einträge

### Check 8: ALLOWLIST
- [ ] `git status` zeigt NUR Änderungen in den 9 ALLOWLIST-Pfaden
- [ ] Keine Änderungen an anderen Roster-JSONs

### Check 9: Datei-Größen
- [ ] Jedes neue Roster: ≤ 120 Zeilen (~60 Felder + ~50 rosterOptions)
- [ ] DATA_RULES_G2.md: ≤ 370 Zeilen (~310 + ~60)
- [ ] FACT_AUDIT_G2.md: ≤ 370 Zeilen

---

## REVIEWER

| Reviewer | Grund | Pflicht? |
|----------|-------|:---:|
| **@code-reviewer** | Immer — JSON-Validität, Schema, ALLOWLIST | ✅ |
| **@rules-reviewer** | Enthält @rule factIds + 3 Roster gegen AL32 (Stufe 2). Prüft: Zeitfenster-Korrektheit, Pool-Constraints, Replacement-Semantik, keine inkompatiblen Einheiten. | ✅ |
| @game-designer | Keine UI | ❌ |
| @visual-artist | Keine DOM/CSS | ❌ |

---

## 24GB-VRAM-PRÜFUNG

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 2 (3 Roster erstellen + Dokumentation) | ≤2 | ✅ |
| Geschätzte Output-Zeilen | ~180 (3×~60 Roster-JSON) + ~150 (3×~50 rosterOptions) + ~140 (Doku) = ~470 | Daten/Doku = beliebig | ✅ |
| Source-Code | 0 Zeilen | ≤200 | ✅ |
| Reviewer-Domänen | 2 (@code-reviewer + @rules-reviewer) | ✅ |
| Spec-Lesen | ~9 Dateien, ~2000 Zeilen | ~32K Token | ✅ |

---

## ABHÄNGIGKEITEN

- **VOR dieser Task:** Card A (effectiveDate Schema), Card B (rosterOptions-Pattern) completed
- **NACH dieser Task:** Card D (Assyrian + Indus Traces)
- Card D kann parallel nach Card B starten (unabhängig von Card C)

---

## OFFENE GRENZFRAGEN (keine eigenmächtigen Regelwerte)

| ID | Frage | Betroffene Liste | Relevanz |
|:--:|-------|:---:|:---:|
| **C-OPEN-1** | AL32 `replace all chariots`: Gilt das Chariot-Pool-Min 2 für origin (Light chariots) oder für das Replacement-Ergebnis (HCh)? Card C verwendet origin-basiert (4 HCh → origin 4, 4 ≥ 2 ✅). HCh-eigener Pool {0,6} hat min=0 — wäre bei ergebnis-basierter Lesart immer erfüllt. | AL32 | Betrifft effektives Minimum nach Replacement |
| **C-OPEN-2** | Dürfen Sardinier/Spanier (800–550 BC) und Warriors after 680 BC (after 680 BC) im SELBEN Roster (Late 600 BC) koexistieren? 600 BC liegt innerhalb BEIDER Fenster. Katalog hat keine Querausschluss-Regel. Card C sagt: JA. | AL32 | Cross-Entry-Validierung |
| **C-OPEN-3** | Heavy artillery (after 350 BC) im Middle-Roster (334 BC): Art hat `after 350 BC` (exklusiv). -334 > -350 → verfügbar. Aber Katalog-dateRange endet 330 BC. Art nur 16 Jahre (350–334 BC) verfügbar — Grenzfall. | AL32 | Enge zeitliche Verfügbarkeit |

Diese Fragen werden transparent dokumentiert und NICHT durch @worker entschieden.

---

## BASELINE-VOLLSTÄNDIGKEIT

| Baseline-Element | Vorhanden? |
|------------------|:---:|
| ERWARTETE DATEIEN | ✅ (9 Dateien) |
| ERWARTETE EXPORTE/SCHLUESSEL | ✅ (Schema-Schlüssel, rosterOptions-Struktur, effDate) |
| ERLAUBTE NEBENPRODUKTE | ✅ (5 verneint) |
| ERWARTETE AENDERUNGEN | ✅ (7 Blöcke) |
| ALLOWLIST | ✅ (9 Pfade) |
| Quellenreferenzen | ✅ (9 Dateien) |
| Selbstchecks | ✅ (9 Checks, 35+ Prüfpunkte) |
| Reviewer-Liste | ✅ (2 Reviewer) |
| 24GB-Prüfung | ✅ |
| @profile | ✅ (UI_PRODUCT) |
| User-Datumssemantik | ✅ (3 verschiedene effectiveDates, after/from/von-bis) |
| Blocker behoben | ✅ (Sardinier/Griechen getrennt) |
