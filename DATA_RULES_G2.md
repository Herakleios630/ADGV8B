# DATA_RULES_G2 — Daten-Regeln und Feld-zu-Quelle-Mapping (AUTO-RESOLVE)

@gate: G2
@version: 1
@generated: 2026-08-03
@step: Pipeline [0.55] VISION-DATA-ABGLEICH — AUTO-RESOLVE (2 neue Prebuilt-Roster + Doku)
@scope: Prebuilt-Roster Phoenicians of Cyprus + Indus Valley, Schema-Eignung, neue Facts (referenziert)

> Zweck: Jedes Feld und jeder Zahlenwert der beiden neuen Roster ist auf eine
> autoritative Quelle (Stufe 1–4 gem. AGENTS.md Autoritaets-Hierarchie) zurueckgefuehrt.
> Gelesen und gejagt von @rules-reviewer. Kein Wert ohne @source.
> Vorlage: `DATA_RULES_G1.md` (G1-AUTO-RESOLVE, identische Konstruktionsregeln).

---

## 1. Kanonische Roster-Modellgrenze + Schema-Eignungsentscheidung

### 1.1 Modellgrenze (Katalog → Roster → UnitInstances)

@source `DATA_BRIEF_G2.md` §3; `units-and-bases.md` §core-separation; `standard-200.md` §data-separation; `GENERATED_SPECS.md` §Prebuilt-Roster

```
ARMY-LIST-KATALOG (data/army-lists/*.json, Stufe 2)
  sharedPool{min,max}, profiles[], points — "Was KANN die Armee enthalten?"
        ↓ AUFLOESUNG (Player-Agency)
PREBUILT-ROSTER (data/prebuilt-armies/*.200pt.json, abgeleitet Stufe 2)
  FIXE count, 3 Corps, Commander, Camp — "Was ENTHÄLT diese konkrete Armee?"
  ⬅ G2 ARMY SELECTION arbeitet HIER (1:1 laden + anzeigen)
        ↓ RESOLVER (G3 Setup)
UNIT-INSTANCES (Battle-State)
  id, pose, cohesion, protection, baseProfile, corpsId — "Wo steht die Einheit JETZT?"
  ⬅ G3 SETUP arbeitet HIER
```

**Modellgrenze (nicht überschreiten):**
- Roster speichert KEINE Positionen, Facing, Cohesion — Setup/Battle-Konzepte.
- Roster speichert `count` (Aggregat) — Resolver expandiert count→N UnitInstances (G3).
- Format-Regeln (200 Pkt, 3 Corps, Pflicht-Camp) kommen aus dem Standard-200-Profil, NICHT ins Roster (@source `standard-200.md` §data-separation).
- `rosterId` ist der STABILE Identifikator für Player.armyId.

### 1.2 Schema-Eignungsentscheidung (G2 Army-Selection)

@source `DATA_BRIEF_G2.md` §4.1; `schemas/prebuilt-roster.schema.json` (schemaVersion "1.0")

**ENTSCHEIDUNG:** Das bestehende Prebuilt-Roster-Schema v1.0 ist **VOLL GEEIGNET** für die
G2 Army-Selection. **KEINE Schema-Änderung erforderlich.** Die beiden neuen Roster werden
GEGEN dieses Schema gebaut und validiert (AJV-2020-12, beide ✅).

| Prüfpunkt | Status |
|-----------|:---:|
| Pflichtfelder für Metadaten-Anzeige (rosterId, armyName, points, dateRange, region, commandValue) | ✅ |
| Corps-Struktur für Einheiten-Übersicht (corps[].units[].category, count) | ✅ |
| pointBreakdown für Budget-Anzeige (units, commanders, camp, total) | ✅ |
| additionalProperties: false | ✅ |
| schemaVersion: "1.0" | ✅ |
| sources[] für Herkunfts-Rückverfolgung | ✅ |

> **Hinweis (G2-DATA-REWORK2):** Die Contract-Provenance-Felder (`contractVersion`, `generatedBy`,
> `generatedAt`, `releaseId`, `isReadOnly`) sind im Schema OPTIONAL, aber im Contract PFLICHT bzw.
> EMPFOHLEN — siehe `contracts/contract-roster.json` `provenanceModel`. `generatedAt` verlangt dort
> `"format": "date-time"` (ISO 8601 date-time, z.B. `2026-08-03T00:00:00Z`); das Schema hat keinen
> format-Constraint. Schema-valide ≠ Contract-konform.

### 1.3 Was das Schema für den Army Builder NICHT abdeckt

@source `DATA_BRIEF_G2.md` §4.2

| Builder-Anforderung | Im Prebuilt-Schema? |
|---------------------|:---:|
| sharedPool-Bandbreiten | ❌ (sind aufgelöst) |
| Profile-Auswahl / Upgrades | ❌ |
| Validierungs-State | ❌ (Roster sind IMMER valid) |
| Dated replacements | ❌ (auf einen Wert fixiert) |

**Das ist KORREKTES Design:** Der Army Builder (späteres Gate) braucht ein EIGENES Schema,
das auf dem `army-validation-fixture.schema.json`-Datenmodell aufbaut. G2 lädt NUR fertige,
vorvalidierte Roster und zeigt sie an. Kein Builder in G2.

---

## 2. Feld-zu-Quelle-Mapping — Neue Roster

### 2.1 Roster-Kopf-Felder

| Feld | Phoenicians | Indus Valley | @source | Anmerkung |
|------|-------------|--------------|---------|-----------|
| `rosterId` | `roster.32-phoenicians-of-cyprus.200` | `roster.34-indus-valley.200` | Konvention `roster.{armyListId}.{points}` — TIER 2 (GENERATED_SPECS.md §Prebuilt-Roster) | Stabil, eindeutig |
| `armyListId` | `32-phoenicians-of-cyprus` | `34-indus-valley` | Katalog-Dateiname `data/army-lists/*.json` (Stufe 2) | Exakter Datei-Slug |
| `armyName` | `Phoenicians of Cyprus` | `Indus Valley` | AL32 `listName` / AL34 `listName` | 1:1 aus Katalog |
| `dateRange` | `1000 - 330 BC` | `2700 - 1500 BC` | AL32 `dateRange` / AL34 `dateRange` | 1:1 aus Katalog (Header bleibt Katalog-Wert; implizites Roster-Datum aus Einheiten-Auswahl, siehe §2.6) |
| `region` | `Early Europe` | `Early Asia, Indian` | AL32 `region` / AL34 `region` | 1:1 aus Katalog |
| `commandValue` | `3` | `3` | AL32 `commandValue` / AL34 `commandValue` | 1:1 aus Katalog; Initiative-Nutzung G2 |
| `points` | `200` | `200` | S200 §project-default ("200 points per army"); AC §budget ("budget of 200 points") | Konstante |
| `format` | `standard-200` | `standard-200` | S200 §profile-fields (`formatId: standard-200`) | Konstante |

### 2.2 Camp

| Feld | Wert | @source | Anmerkung |
|------|------|---------|-----------|
| `camp.type` | `standard` | S200 §project-default ("each army has a mandatory camp"; "standard camp is free") | Standard = 0 Punkte |
| `camp.cost` | `0` | S200 §project-default (standard camp free); T81T enthaelt nur Fortified (6) / Sacred (2) — Standard implizit 0 | Standard-Camp hat keine Kostenzeile |

### 2.3 Corps

| Feld | Wert | @source | Anmerkung |
|------|------|---------|-----------|
| `corps[]` Laenge | exakt 3 | AC §structure ("three corps: centre, right wing and left wing"); S200 §project-default ("3 corps per army") | left/centre/right |
| `corps[].commander.quality` | left/right `ordinary`, centre `competent` | T81T row 'Ordinary Commander' / 'Competent Commander' (200-Punkte-Spalte) | Beide Roster identisch |
| `corps[].commander.cost` | `0` / `3` / `0` | T81T: Ordinary 0, Competent 3 (cost200Pts) | 1:1 Tabelle |
| `corps[].commander.isCic` | genau 1× `true` (centre) | AC §commander-in-chief ("One of the commanders is designated as the commander in chief") | Eindeutigkeit |
| `corps[].units[]` | min 1 (alle Corps ≥1) | AC §corps-composition ("Each corps ... must include one or more units") | |

### 2.4 Unit-Zeile

| Feld | Wert-Beispiel (Phoen) | @source | Anmerkung |
|------|-----------------------|---------|-----------|
| `entryName` | `Warriors` / `Heavy chariot impact (after 900 BC)` | AL32 `troops[].entry` (exakter Katalog-Eintragsname) | 1:1 Katalog-Eintragsname |
| `profileType` | `Medium swordsmen` / `Heavy chariot impact` | AL32 `troops[].profiles[].type` (exakter String) | 1:1 Katalog-Profiltyp |
| `category` | `MI` / `HCh` | `data/troop-type-category-mapping.json` (je profileType); Basis TT §category | Deterministisches Mapping (§5) |
| `quality` | `ordinary` / `mediocre` / `elite` | AL32 `troops[].profiles[].quality` | 1:1 Katalog |
| `points` (per-unit) | `6` / `11` | AL32 `troops[].profiles[].points` | **Katalog-Profilpunkte sind autoritativ** (Stufe 2) — enthalten bereits bepreiste Optionen (z.B. HCh o9 +2 Impact = 11). Konsistenz gegen T81M/T81B in §4 verifiziert. |
| `count` | `3` / `2` | Innerhalb AL32 `troops[].sharedPool{min,max}` | Muss in sharedPool-Range liegen (§3) |

### 2.5 pointBreakdown

| Feld | Phoenicians | Indus Valley | @source |
|------|:---:|:---:|---------|
| `units` | 197 | 197 | Summe Σ(points × count) ueber alle Corps — Werte aus Katalog-Profilen (Stufe 2). Phoen: 36+94+67=197; Indus: 59+74+64=197 |
| `commanders` | 3 | 3 | T81T (Competent 3 + 2× Ordinary 0) |
| `camp` | 0 | 0 | S200 §project-default |
| `total` | 200 | 200 | S200 §project-default; AC §budget |

### 2.6 sources-Array

| Feld | @source |
|------|---------|
| `sources[]` | Verkettung der in §2.1–2.5 verwendeten Quellen (Katalog, T81T, AC, S200, Mapping) — 5 Einträge je Roster |

**Implizites Roster-Datum (Design-Notiz):** Die enthaltenen Einheiten bedingen ein implizites
Datum innerhalb des Katalog-dateRange:
- **Phoenicians:** Griechische Söldner (353 BC) → Roster-Datum 353–330 BC; Heavy chariot impact
  setzt "After 900 BC" voraus; Sardinier/Spanier (800–550 BC) liegen im Fenster. Header bleibt
  `"1000 - 330 BC"` (Katalog-Wert) — konsistent mit Bedouin-Roster (enthält "Warriors on camels
  after 1000 BC" bei Header "3000 - 300 BC").
- **Indus Valley:** Alle Einheiten sind undatiert → Roster-Datum = gesamter Katalog-Zeitraum 2700–1500 BC.

---

## 3. Pool-Validierung (count gegen sharedPool)

### 3.1 Phoenicians of Cyprus (AL32) — 11 Einträge

| Eintrag | Profile(s) verwendet | count gesamt | sharedPool | @source | OK |
|---------|----------------------|:---:|------------|---------|:---:|
| Heavy chariot impact (after 900 BC) | HCh o11 | 2+0+2 = 4 | 0–6 | AL32 troops[6] | ✅ |
| Warriors | MS o6 + MSp o7 | 3+3 = 6 | 6–16 | AL32 troops[1] | ✅ |
| Bowmen / Light infantry bow | Bowmen o7 + LI bow o4 | 3+1 = 4 | 2–6 | AL32 troops[2] | ✅ |
| Light infantry javelin | LI javelin o4 | 2 | 0–3 | AL32 troops[3] | ✅ |
| Light infantry sling | LI sling o4 | 2 | 0–3 | AL32 troops[4] | ✅ |
| Heavy artillery (after 350 BC) | — (nicht verwendet) | 0 | 0–2 | AL32 troops[5] | ✅ |
| Medium cavalry (after 900 BC) | MCv o7 | 2 | 0–3 | AL32 troops[7] | ✅ |
| Sardinian and Spanish mercenaries (800-550 BC) | MS o6 + MS impetuous o6 | 2+1 = 3 | 0–4 | AL32 troops[8] | ✅ |
| Spanish cavalry (800-550 BC) | MCv o7 | 1 | 0–2 | AL32 troops[9] | ✅ |
| Warriors after 680 BC | Heavy spearmen m6 | 3 | 0–16 | AL32 troops[10] | ✅ |
| Greek mercenaries from Egypt (353 BC) | Heavy spearmen o8 | 2 | 2–4 | AL32 troops[11] | ✅ |

**Hinweis Chariots:** Katalog-Option "After 900 BC — replace all chariots" (AL32 `options[0]`)
ersetzt die leichten 2-Pferde-Streitwagen ("Chariots with 2 horses", AL32 troops[0]) durch
"Heavy chariot impact" (AL32 troops[6]). Der count wird gegen den Pool des VERWENDETEN Eintrags
(HCh, 0–6) validiert, nicht gegen den ersetzten (Light chariot bow, 2–6).

### 3.2 Indus Valley (AL34) — 6 Einträge

| Eintrag | Profile(s) verwendet | count gesamt | sharedPool | @source | OK |
|---------|----------------------|:---:|------------|---------|:---:|
| Elephant | El o13 | 1 | 0–1 | AL34 troops[0] | ✅ |
| Guardsmen | MS 2HW e9 + MSp e9 | 2+2 = 4 | 0–4 | AL34 troops[1] | ✅ |
| Core infantry | MS o6 + MSp o7 | 2+2+1+1 = 6 | 4–12 | AL34 troops[2] | ✅ |
| Bowmen | Bowmen o7 | 3+3+3 = 9 | 4–12 | AL34 troops[3] | ✅ |
| Hill tribesmen | Javelinmen o7 + LI javelin o4 | 2+1 = 3 | 0–4 | AL34 troops[4] | ✅ |
| Light infantry sling / Light infantry bow | LI sling o4 + LI bow o4 | 2+2+1+2 = 7 | 0–8 | AL34 troops[5] | ✅ |

---

## 4. Punkte-Konsistenz (Katalog-Profilpunkte vs. T81M/T81B)

Jeder im Roster verwendete Profilpunkt wurde gegen die Kosten-Tabelle kreuzgeprueft:
`Profilpunkte = Basis(kategorie, qualitaet) + Optionsaufschlag(e)`.
Kreuzverweis je Eintrag: `data/troop-type-category-mapping.json` (Profileintrag mit Punkt-Check).

### 4.1 Phoenicians of Cyprus — 11 Profile

| profileType (quality) | count | per-unit | total | @source (Katalog) | T81-Rechnung | Mapping-Eintrag | OK |
|-----------------------|:---:|:---:|:---:|---------|--------------|:---:|:---:|
| Heavy chariot impact (ordinary) | 4 | 11 | 44 | AL32 troops[6] | T81B HCh o9 +2 Impact = 11 | "Heavy chariot impact" | ✅ |
| Medium cavalry (ordinary) | 3 | 7 | 21 | AL32 troops[7]+troops[9] | T81B Cv o7 | "Medium cavalry" | ✅ |
| Medium swordsmen (ordinary) | 5 | 6 | 30 | AL32 troops[1]+troops[8] | T81M MI o6 | "Medium swordsmen" | ✅ |
| Medium spearmen (ordinary) | 3 | 7 | 21 | AL32 troops[1] | T81M MI o7 | "Medium spearmen" | ✅ |
| Medium swordsmen impetuous (ordinary) | 1 | 6 | 6 | AL32 troops[8] | T81M MI o6 (kein Impetuous-Aufschlag) | "Medium swordsmen impetuous" | ✅ |
| Heavy spearmen (mediocre) | 3 | 6 | 18 | AL32 troops[10] | T81M HI m6 | "Heavy spearmen" | ✅ |
| Heavy spearmen (ordinary) | 2 | 8 | 16 | AL32 troops[11] | T81M HI o8 | "Heavy spearmen" | ✅ |
| Bowmen (ordinary) | 3 | 7 | 21 | AL32 troops[2] | T81M LMI Bowmen o7 | "Bowmen" | ✅ |
| Light infantry bow (ordinary) | 1 | 4 | 4 | AL32 troops[2] | T81M LI o4 | "Light infantry bow" | ✅ |
| Light infantry sling (ordinary) | 2 | 4 | 8 | AL32 troops[4] | T81M LI o4 | "Light infantry sling" | ✅ |
| Light infantry javelin (ordinary) | 2 | 4 | 8 | AL32 troops[3] | T81M LI o4 | "Light infantry javelin" | ✅ |
| **Σ** | **29** | — | **197** | — | — | — | ✅ |

### 4.2 Indus Valley — 10 Profile

| profileType (quality) | count | per-unit | total | @source (Katalog) | T81-Rechnung | Mapping-Eintrag | OK |
|-----------------------|:---:|:---:|:---:|---------|--------------|:---:|:---:|
| Elephant (ordinary) | 1 | 13 | 13 | AL34 troops[0] | T81B El o13 | "Elephant" | ✅ |
| Medium swordsmen 2HW (elite) | 2 | 9 | 18 | AL34 troops[1] | T81M MI e8 +1 2HW = 9 | "Medium swordsmen 2HW" | ✅ |
| Medium spearmen (elite) | 2 | 9 | 18 | AL34 troops[1] | T81M MI e9 | "Medium spearmen" | ✅ |
| Medium swordsmen (ordinary) | 3 | 6 | 18 | AL34 troops[2] | T81M MI o6 | "Medium swordsmen" | ✅ |
| Medium spearmen (ordinary) | 3 | 7 | 21 | AL34 troops[2] | T81M MI o7 | "Medium spearmen" | ✅ |
| Bowmen (ordinary) | 9 | 7 | 63 | AL34 troops[3] | T81M LMI Bowmen o7 | "Bowmen" | ✅ |
| Javelinmen (ordinary) | 2 | 7 | 14 | AL34 troops[4] | T81M LMI Javelinmen o7 | "Javelinmen" | ✅ |
| Light infantry javelin (ordinary) | 1 | 4 | 4 | AL34 troops[4] | T81M LI o4 | "Light infantry javelin" | ✅ |
| Light infantry sling (ordinary) | 4 | 4 | 16 | AL34 troops[5] | T81M LI o4 | "Light infantry sling" | ✅ |
| Light infantry bow (ordinary) | 3 | 4 | 12 | AL34 troops[5] | T81M LI o4 | "Light infantry bow" | ✅ |
| **Σ** | **30** | — | **197** | — | — | — | ✅ |

**Ergebnis: 21/21 Profile konsistent. Keine erfundenen Punkte.**

---

## 5. Kategorie-Mapping

@source `DATA_RULES_G1.md` §5; `data/troop-type-category-mapping.json` (27 Einträge)

- Beide neuen Roster verwenden NUR profileTypes, die bereits im bestehenden Mapping enthalten sind.
- **Neue Profile, die bereits im Mapping erfasst sind:**
  - `Heavy spearmen` (HI) — bereits erfasst (Mapping-Eintrag #15 in DATA_RULES_G1 §5.2)
  - `Heavy spearmen` mediocre — bereits erfasst (Qualität ≠ Kategorie; Kategorie unabhängig von Qualität)
- **KEINE neuen Mapping-Einträge erforderlich.** Alle 10 verschiedenen profileTypes der neuen
  Roster (HCh, MCv, MS, MSp, MS impetuous, HI, Bowmen, LI bow, LI sling, LI javelin, MS 2HW,
  El, Javelinmen) sind durch das bestehende 27-Einträge-Mapping abgedeckt.
- Alle Kategorien liegen im 13er-Enum (`LI | LMI | MI | HI | WWg | Art | LH | Cv | HCh | Ct | Kn | SCh | El`).
- Alle Qualitäten im Enum (`mediocre | ordinary | elite`).

---

## 6. Quellen-Verzeichnis

| Quelle | Sigel | Pfad | Stufe |
|--------|-------|------|:---:|
| Army-List-Katalog Phoenicians | AL32 | `data/army-lists/32-phoenicians-of-cyprus.json` | 2 |
| Army-List-Katalog Indus Valley | AL34 | `data/army-lists/34-indus-valley.json` | 2 |
| Commander-/Camp-Kosten | T81T | `data/tables/Table_Page_81_Top.json` | 2 |
| Foot-Unit-Kosten | T81M | `data/tables/Table_Page_81_Middle.json` | 2 |
| Mounted-Unit-Kosten | T81B | `data/tables/Table_Page_81_Bottom.json` | 2 |
| Type→Category-Mapping | — | `data/troop-type-category-mapping.json` | 2 (abgeleitet) |
| Prebuilt-Roster-Schema | — | `schemas/prebuilt-roster.schema.json` | 2 (abgeleitet) |
| troop-types Spec | TT | `specs/01-regelwerk/troop-types.md` | 4 |
| army-composition Spec | AC | `specs/01-regelwerk/army-composition.md` | 4 |
| standard-200 Spec | S200 | `specs/01-regelwerk/standard-200.md` | 4 |
| army-builder Spec | AB | `specs/01-regelwerk/army-builder.md` | 4 |
| units-and-bases Spec | UB | `specs/01-regelwerk/units-and-bases.md` | 4 |
| melee Spec | ME | `specs/01-regelwerk/melee.md` | 4 |
| Daten-Brief G2 | — | `DATA_BRIEF_G2.md` §3–§4 | Artefakt |
| Fact-Audit G2 | — | `FACT_AUDIT_G2.md` §2.7, §4.3–§4.4 | Artefakt |
| G1-Daten-Regeln | — | `DATA_RULES_G1.md` | Artefakt |
| GENERATED_SPECS | — | `GENERATED_SPECS.md` §Prebuilt-Roster | 6 (Doku) |
| Roster-Contract | — | `contracts/contract-roster.json` | 2 (abgeleitet) |
| Prebuilt-Roster-Fact Phoenician | — | `facts/prebuilt-armies/operational.prebuilt-armies.roster-phoenician-200.json` | 5 |
| Prebuilt-Roster-Fact Indus Valley | — | `facts/prebuilt-armies/operational.prebuilt-armies.roster-indus-valley-200.json` | 5 |

---

## 7. Replacement-Trace — AL17 Bedouin

@source `FACT_MISMATCH_LOG.md` G2-REPLACEMENT-DEFINITION-REVIEW (User-Definition = ZULÄSSIG);
`FACT_MISMATCH_LOG.md` G2-REPLACEMENT-MODEL (U1–U8 Semantic Gaps);
`FACT_MISMATCH_LOG.md` G2-PREMADE-5-FULL-REVIEW (AL17 PASS ✅)

### 7.1 User-Definition (replace some = derivativ)

- **replace some** = DERIVATIVER Pool: Der Zielpool (Camels) zieht aus dem Ursprungspool (Foot) ab.
  Es existiert KEIN unabhängiger Zielpool.
- `originTotal` (Foot verbleibend + Camels) muss im Foot-Pool {8,32} liegen.
- Camels {4,16} sind die Replacement-GRENZE (maximal ersetzbare Menge), kein eigener Pool.
- `remaining Foot` = originTotal − replacement. KEIN separates Minimum für Verbleibend (nur ≥ 0).
- Das Pool-Minimum 8 gilt für `originTotal`, NICHT für den verbleibenden Foot-Bestand.
- `replace all` ersetzt ALLE tatsächlich aufgestellten Ursprungseinheiten.
- Datums-Semantik: `from`/`ab` = inklusiv, `after` = exklusiv, `von-bis` = inklusiv beider Jahre.
- @source: User-Vorgabe; `FACT_MISMATCH_LOG.md` G2-REPLACEMENT-DEFINITION-REVIEW (U-REPL-1 bis U-REPL-6)

### 7.2 Konkrete Werte (AL17 Bedouin)

| Größe | Wert | @source | OK |
|-------|------|---------|:---:|
| Foot `originTotal` | 13 (9 verbleibend + 4 ersetzt) | AL17 troops[0] sharedPool {8,32} | ✅ |
| `originTotal` ∈ [8,32] | 13 ∈ [8,32] | AL17 troops[0] sharedPool | ✅ |
| Camel-Replacement | 4 (right wing) | AL17 troops[5] sharedPool {4,16} | ✅ |
| Camels ∈ [4,16] | 4 ∈ [4,16] | AL17 troops[5] sharedPool | ✅ |
| `remaining Foot` | 9 (left 3 + centre 4 + right 2) | Roster `corps[].units[]` | ✅ (≥ 0; Pool-Min 8 gilt für originTotal) |
| `effectiveDate` | -999 (999 BC) | `after` 1000 BC exklusiv → 999 BC = erstes legales Jahr | ✅ |

**Rechnung:** originTotal 13 = remaining Foot 9 + Camel replacement 4. Pool-Min 8 gilt für
originTotal, NICHT für Verbleibend — remaining Foot DARF unter 8 liegen, solange originTotal ≥ 8.

### 7.3 effectiveDate -999 (Begründung)

- Das Roster enthält "Warriors on camels (after 1000 BC)" → Camels erst AB 999 BC legal
  (`after` = exklusiv, User-Semantik).
- Der `effectiveDate` ist das FRÜHESTE Datum, bei dem ALLE enthaltenen Einheiten legal sind.
- Früheste Einheit: Warriors on foot (immer). Späteste datierte Einheit: Camels (after 1000 BC).
- **Entscheidung: -999 (999 BC)** — das Jahr, in dem alle Einheiten erstmals gemeinsam legal sind.
- TIER-2-Design-Entscheidung (keine autoritative Quelle für die effDate-Wahl).
- @source: User-Semantik `after` = exklusiv; `FACT_MISMATCH_LOG.md` U-REPL-2/U-REPL-5;
  `GENERATED_SPECS.md` §Bedouin-Replacement (GAP-C14)

### 7.4 rosterOptions[]-Einträge (6, alle mit @source)

| # | mode | appliedCount | @source | Anmerkung |
|:--:|------|:---:|---------|-----------|
| 1 | replace-some (Camel) | 4 | AL17 troops[0]+troops[5], options[0] | derivativ aus Foot-Pool; `after` -1000 exklusiv |
| 2 | downgrade (Javelinmen → mediocre) | 0 | AL17 troops[0].abilities[0] | max 8; nicht gewählt |
| 3 | downgrade (Bowmen → mediocre) | 0 | AL17 troops[3].abilities[0] | exclusions: ["Light infantry bow"] (on bowmen) |
| 4 | profile-choice (Javelinmen) | 9 | AL17 troops[0].profiles[0]+[1] | `from` 2500 BC inklusiv; MS-Profil nicht gewählt |
| 5 | add-stakes (tethered Bowmen) | 0 | AL17 troops[7].abilities[1] | +1; nicht gewählt |
| 6 | downgrade (tethered Bowmen → mediocre) | 0 | AL17 troops[7].abilities[0] | -2; nicht gewählt |

**Hinweis:** `appliedCount: 0` = Option geprüft, nicht gewählt (Nachvollziehbarkeit,
@source `FACT_MISMATCH_LOG.md` T2-N3/T2-N4). Offene Grenzfragen B-OPEN-1..3 (100%-Replacement,
Downgrade-Kontingent vs. Replacement, from-2500-Profile) sind in `temp/subtask-G2-DATA-B-bedouin-migration.md`
dokumentiert und NICHT eigenmächtig entschieden.

---

## 8. Replacement-Trace — AL32 Phoenicians of Cyprus (3 datierte Roster)

@source `FACT_MISMATCH_LOG.md` G2-PREMADE-5-FULL-REVIEW (Blocker Sardinier/Griechen),
G2-REPLACEMENT-DEFINITION-REVIEW (3 Premades regelkonform), U-REPL-1..6 (Replacement-Semantik);
`temp/subtask-G2-DATA-C-phoenician-rosters.md` (Card C)

### 8.1 Zeitfenster-Matrix (3 Roster, effectiveDate)

| Roster | effectiveDate | Chariots | MCv | Warriors reg+HI | Sardinier/Span Kav | Griechen | Art |
|--------|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Early | -935 (935 BC) | Light 6 (2–6) | — | 15+0 (6–16 ✅) | — (vor 800) | — (vor 353) | — |
| Late | -600 (600 BC) | HCh 4 (replace-all) | 2+1=3 | 10+2=12 (6–16 ✅) | 3 / 1 (600 ∈ [800,550] ✅) | — (vor 353) | — (vor 350) |
| Middle | -334 (334 BC) | HCh 4 (replace-all) | 3 | 9+2=11 (6–16 ✅) | — (nach 550 ❌) | 2 (2–4, min 2 ✅) | 0 (0–2, nicht gewählt) |

- Datums-Semantik (User): `after` = exklusiv, `from`/`ab` = inklusiv, `von-bis` = inklusiv beider Jahre.
- **Late-Fenster (Klarstellung G2-DATA-REWORK4):** effektiv 680–550 BC (HCh `after` 900 BC,
  Sardinier/Spanier 800–550 BC, Warriors `after` 680 BC); effectiveDate -600 (600 BC) ∈ [550,680] ✅ —
  KEINE Griechen (vor 353 BC), KEINE Art (vor 350 BC).
- **Blocker-Auflösung:** Sardinier/Spanier (800–550 BC) und Griechen (from 353 BC) sind zeitlich
  disjunkt → Late enthält Sardinier (KEINE Griechen), Middle enthält Griechen (KEINE Sardinier).

### 8.2 Replace-all (Chariots → HCh)

- AL32 `options[0]` "After 900 BC — replace all chariots": ersetzt ALLE tatsächlich aufgestellten
  "Chariots with 2 horses" (troops[0]) durch "Heavy chariot impact" (troops[6]).
- Origin-basiert (C-OPEN-1): HCh-Count = Light-Chariot-Count. Pool-Min 2 (Light) gilt für Origin →
  Late/Middle: 4 HCh ⇔ origin 4 ≥ 2 ✅. HCh {0,6} = Obergrenze (4 ≤ 6 ✅).
- Early (-935): Option NICHT aktiv (`after` -900 exklusiv, -935 < -900) → 6 Light chariot bow o9.

### 8.3 Replace-some (Warriors → HI after 680)

- AL32 troops[10] "After 680 BC — replace some warriors": ersetzt EINIGE Warriors (troops[1])
  durch Heavy spearmen m6. Derivativ (User-Modell §7.1): originTotal = regular + HI ∈ Warriors {6,16};
  HI ∈ {0,16} = Replacement-Grenze; Verbleibend ohne separates Minimum (C-OPEN-2).
- Late: originTotal 12 (10+2) ∈ [6,16] ✅. Middle: originTotal 11 (9+2) ∈ [6,16] ✅.
- Early: nicht aktiv → 0 HI.

### 8.4 Altes Roster INVALID

- `32-phoenicians-of-cyprus.200pt.json` (Sardinier 800–550 + Griechen from 353) war zeitlich
  inkompatibel (6/29 Einheiten, 57/197 Pkt). Umbenannt zu `32-phoenicians-of-cyprus.200pt.INVALID.json`
  (Extension verhindert versehentliches Laden). Ersetzt durch Early/Late/Middle.

### 8.5 Pool-Validierung je Roster

| Roster | Chariot | Warriors | HI (after 680) | Bowmen/LI | LI jav | LI sling | MCv | Sard | Span Kav | Griechen |
|--------|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Early | LC 6/2–6 | 15/6–16 | 0/0–16 | 5/2–6 | 3/0–3 | 0/0–3 | — | — | — | — |
| Late | HCh 4 (origin 4/2–6) | 10 | 2/0–16 | 4/2–6 | 2/0–3 | 1/0–3 | 3/0–3 | 3/0–4 | 1/0–2 | — |
| Middle | HCh 4 (origin 4/2–6) | 9 | 2/0–16 | 4/2–6 | 3/0–3 | 2/0–3 | 3/0–3 | — | — | 2/2–4 |

- Alle counts innerhalb AL32 `troops[0]–[11]` sharedPool; Punkte 1:1 aus Katalog-Profilen (Stufe 2).
- rosterOptions[] je Roster: 7 Einträge (replace-all, replace-some, upgrades, downgrades,
  profile-choices; appliedCount 0 = geprüft/nicht gewählt) — siehe Roster-JSONs.

---

## 9. Option-Trace — AL09 Assyrian (effectiveDate + rosterOptions[])

@source `FACT_MISMATCH_LOG.md` G2-OPTIONS-REVIEW (F1–F9: abilities unstrukturiert, Profil-Notizen als Constraints,
"add support" Ambiguität); `G2-PREMADE-5-FULL-REVIEW` (AL09 PASS ✅); `DATA_RULES_G1.md` §3–§4 (Pool-/Punkte-Validierung);
`FACT_MISMATCH_LOG.md` T2-N3/T2-N4 (appliedCount: 0 = geprüft, nicht gewählt)

### 9.1 effectiveDate -745 (Begründung)

- Katalog-dateRange: "745 - 609 BC" (AL09 `dateRange`). Enthaltene dated constraints: KEINE — alle Einheiten
  sind im gesamten Zeitraum verfügbar.
- **Entscheidung:** `-745` (745 BC) = das FRÜHESTE Datum des Katalog-Zeitraums. Da keine dated constraints
  existieren, ist jedes Datum innerhalb [609, 745] legal. Das früheste Datum ist die konservativste Wahl
  (keine impliziten Annahmen über spätere Perioden).
- @source: NONE (TIER 2 — Entscheidung des @senior-worker; dokumentiert in `GENERATED_SPECS.md` §Assyrian-Option-Trace)

### 9.2 rosterOptions[] — 14 Einträge (alle mit @source)

| # | mode | appliedCount | allowedMax | ΔPkt | @source | Anmerkung |
|:--:|------|:---:|:---:|:---:|---------|-----------|
| 1 | upgrade (Chariots → elite) | 0 | 4 | +2 | AL09 troops[0].abilities[0] | max 4 = sharedPool max; nicht gewählt |
| 2 | upgrade (Horsemen MCv → elite) | 0 | 2 | +2 | AL09 troops[1].abilities[0] | max 2 (abilities-Text); nicht gewählt |
| 3 | profile-choice (MCv → HCv) | 2 | 4 | +2 | AL09 troops[1].profiles[1].note | HCv-Max 4 = Profil-Note (F5); 2 gewählt ≤ 4 |
| 4 | profile-choice (Foot guardsmen) | 0 | 2 | 0 | AL09 troops[4] | nicht im Roster (count 0); sharedPool max 2 |
| 5 | add-support (Foot guardsmen) | 0 | null | +1 | AL09 troops[4].abilities[0] | nicht gewählt |
| 6 | add-armour (Foot guardsmen HS) | 0 | null | +2 | AL09 troops[4].profiles[1].note | Profil-Note "add armour +2" (F5); T81M HI "+2 if armour" |
| 7 | add-support (Line infantry) | 0 | null | +1 | AL09 troops[5].abilities[0] | nicht gewählt |
| 8 | profile-choice (mixed-unit HS) | 0 | null | +2 | AL09 troops[5].profiles[2]+[3] | beide Mixed-Profile (MS-/HS-Basis) nicht gewählt |
| 9 | profile-choice (Poor infantry) | 0 | 4 | 0 | AL09 troops[6] | nicht im Roster (count 0); sharedPool max 4 |
| 10 | add-support (Poor infantry) | 0 | null | +1 | AL09 troops[6].abilities[0] | nicht gewählt |
| 11 | downgrade (Egyptians Bowmen → mediocre) | 0 | null | -2 | AL09 troops[7].abilities[0] | Bowmen o7→m5 (T81M LMI); nicht gewählt |
| 12 | profile-choice (Line infantry MS→HS) | 6 | null | +2 | AL09 troops[5].profiles[0]+[1] | 6× HS o8 gewählt; 2× MS o6 verbleiben (Pool 2–8: 6+2=8 ✅) |
| 13 | profile-choice (Javelinmen) | 1 | 2 | +3 | AL09 troops[9].profiles[0]+[1] | 1× Javelinmen o7 gewählt (LMI); LI javelin o4 nicht gewählt (implizit 0); Pool 0–2 → 1 ∈ [0,2] ✅ |
| 14 | profile-choice (Line infantry MS identity) | 2 | 8 | 0 | AL09 troops[5].profiles[0] | 2× MS o6 verbleiben (nicht zu HS konvertiert); Gesamt 6 HS + 2 MS = 8 ∈ [2,8] ✅ |

**Hinweise:**
- Keine dated constraints → keine Datums-Validierung nötig (alle Einheiten bei -745 legal).
- HCv-Max 4 ist ein Profil-Note-Constraint (F5), KEIN sharedPool-Max.
- "add support"-Ambiguität (F6): unklar ob Melee-Support oder Missile-Support — beide kosten +1 Pkt
  (T81M MI/HI Options-Spalten). targetProfile dokumentiert +1 Pkt; der genaue Support-Typ wird im Builder-Gate aufgelöst.
- `appliedCount: 0` = Option geprüft, nicht gewählt (Nachvollziehbarkeit, T2-N3/T2-N4).
- Profile-choice-Trace vollständig (G2-DATA-REWORK4): Javelinmen 1× gewählt (AL09 troops[9]),
  Line-infantry-MS-identity 2× dokumentiert — Gesamt 14 Einträge.

---

## 10. Option-Trace — AL34 Indus Valley (effectiveDate + rosterOptions[])

@source `FACT_MISMATCH_LOG.md` G2-OPTIONS-REVIEW (F9: profil-spezifische Downgrade-Einschränkungen);
`G2-PREMADE-5-FULL-REVIEW` (AL34 PASS ✅); `DATA_RULES_G2.md` §3.2/§4.2 (Pool-/Punkte-Validierung);
`FACT_MISMATCH_LOG.md` T2-N4 (Downgrade-Entscheidungen tracebar)

### 10.1 effectiveDate -2700 (Begründung)

- Katalog-dateRange: "2700 - 1500 BC" (AL34 `dateRange`). Enthaltene dated constraints: KEINE — alle
  Einheiten sind immer verfügbar.
- **Entscheidung:** `-2700` (2700 BC) = das FRÜHESTE Datum des Katalog-Zeitraums. Konservativste Wahl.
- @source: NONE (TIER 2 — Entscheidung des @senior-worker; dokumentiert in `GENERATED_SPECS.md` §Indus-Valley-Option-Trace)

### 10.2 rosterOptions[] — 7 Einträge (alle mit @source)

| # | mode | appliedCount | allowedMax | ΔPkt | @source | Anmerkung |
|:--:|------|:---:|:---:|:---:|---------|-----------|
| 1 | downgrade (Core infantry MS → mediocre) | 0 | null | -2 | AL34 troops[2].abilities[0] | MS o6→m4 (T81M MI); Downgrade gilt für BEIDE Core-Profile |
| 2 | downgrade (Core infantry MSp → mediocre) | 0 | null | -2 | AL34 troops[2].abilities[0] | MSp o7→m5 (T81M MI); zweiter Eintrag für 2. Profil |
| 3 | downgrade (Bowmen → mediocre) | 0 | null | -2 | AL34 troops[3].abilities[0] | Bowmen o7→m5 (T81M LMI); nicht gewählt |
| 4 | downgrade (Hill tribesmen Javelinmen → mediocre) | 0 | null | -2 | AL34 troops[4].abilities[0] | profil-selektiv (F9): NUR LMI Javelinmen; exclusions ["Light infantry javelin"] |
| 5 | profile-choice (Hill tribesmen LI jav → Javelinmen) | 2 | null | +3 | AL34 troops[4].profiles[0]+[1] | 2× Javelinmen o7 gewählt; 1× LI jav o4 verbleibt (Pool 0–4: 2+1=3 ✅) |
| 6 | profile-choice (Guardsmen MS 2HW) | 2 | 4 | 0 | AL34 troops[1].profiles[0] | 2× MS 2HW e9 gewählt; identity-choice |
| 7 | profile-choice (Guardsmen MSp) | 2 | 4 | 0 | AL34 troops[1].profiles[1] | 2× MSp e9 gewählt; identity-choice; Gesamt 2+2=4 ∈ [0,4] ✅ |

**Hinweise:**
- Profil-selektiver Downgrade "javelinmen downgrade to mediocre" (F9): betrifft NUR das LMI Javelinmen-Profil,
  NICHT das LI javelin-Profil → `exclusions: ["Light infantry javelin"]`.
- Alle 3 Downgrades NICHT gewählt (appliedCount=0).
- Guardsmen profile-choices (G2-DATA-REWORK4): MS 2HW 2× + MSp 2× als identity-choices dokumentiert — Gesamt 7 Einträge.
- Keine dated constraints → keine Datums-Validierung nötig.
