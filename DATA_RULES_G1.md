# DATA_RULES_G1 — Daten-Regeln und Feld-zu-Quelle-Mapping (AUTO-RESOLVE)

@gate: G1
@version: 3
@generated: 2026-08-02
@step: Pipeline [0.55] VISION-DATA-ABGLEICH — AUTO-RESOLVE (Daten + Schema + Facts + DATA_RULES)
@scope: Prebuilt-Roster, TroopType→Category-Mapping, Roster-Schema, neue Facts

> Zweck: Jedes Feld und jeder Zahlenwert der neuen Daten-Artefakte ist auf eine
> autoritative Quelle (Stufe 1–4 gem. AGENTS.md Autoritaets-Hierarchie) zurueckgefuehrt.
> Gelesen und gejagt von @rules-reviewer. Kein Wert ohne @source.

---

## 1. Erzeugte Artefakte (Uebersicht)

| # | Artefakt | Pfad | Typ |
|:--:|----------|------|-----|
| 1 | Prebuilt-Roster Assyrian | `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` | Daten |
| 2 | Prebuilt-Roster Bedouin | `data/prebuilt-armies/17-ancient-bedouin.200pt.json` | Daten |
| 3 | Roster-Schema | `schemas/prebuilt-roster.schema.json` | Schema |
| 4 | Type→Category-Mapping | `data/troop-type-category-mapping.json` | Daten |
| 5 | Mapping-Fact | `facts/troop-types/operational.troop-types.type-to-category-mapping.json` | Fact |
| 6 | Roster-Schema-Fact | `facts/prebuilt-armies/operational.prebuilt-armies.roster-schema.json` | Fact |
| 7 | Konstruktionsregeln-Fact | `facts/prebuilt-armies/operational.prebuilt-armies.roster-construction-rules.json` | Fact |
| 8 | Assyrian-Roster-Fact | `facts/prebuilt-armies/operational.prebuilt-armies.roster-assyrian-200.json` | Fact |
| 9 | Bedouin-Roster-Fact | `facts/prebuilt-armies/operational.prebuilt-armies.roster-bedouin-200.json` | Fact |
| 10 | GENERATED_SPECS-Eintrag | `GENERATED_SPECS.md` §Prebuilt-Roster | Doku |

**Quellen-Sigel (Stufe 1–4 gem. AGENTS.md):**
- `AL09` = `data/army-lists/09-assyrian-empire-sargonid.json` (Stufe 2)
- `AL17` = `data/army-lists/17-ancient-bedouin.json` (Stufe 2)
- `AL32` = `data/army-lists/32-phoenicians-of-cyprus.json` (Stufe 2)
- `AL34` = `data/army-lists/34-indus-valley.json` (Stufe 2)
- `T7` = `data/tables/Table_Page_7.json` (Stufe 2)
- `T81T` = `data/tables/Table_Page_81_Top.json` (Stufe 2)
- `T81M` = `data/tables/Table_Page_81_Middle.json` (Stufe 2)
- `T81B` = `data/tables/Table_Page_81_Bottom.json` (Stufe 2)
- `TT` = `specs/01-regelwerk/troop-types.md` (Stufe 4)
- `AC` = `specs/01-regelwerk/army-composition.md` (Stufe 4)
- `S200` = `specs/01-regelwerk/standard-200.md` (Stufe 4)
- `AB` = `specs/01-regelwerk/army-builder.md` (Stufe 4)
- `UB` = `specs/01-regelwerk/units-and-bases.md` (Stufe 4)
- `ME` = `specs/01-regelwerk/melee.md` (Stufe 4)

---

## 2. Feld-zu-Quelle-Mapping — Prebuilt-Roster (Schema `schemas/prebuilt-roster.schema.json`)

### 2.1 Roster-Kopf-Felder

| Feld | Wert-Beispiel | @source | Anmerkung |
|------|---------------|---------|-----------|
| `rosterId` | `roster.09-assyrian-empire-sargonid.200` | Konvention: `roster.{armyListId}.{points}` — abgeleitet, TIER 2 (in GENERATED_SPECS dokumentiert) | Stabil, eindeutig |
| `armyListId` | `09-assyrian-empire-sargonid` | Katalog-Dateiname `data/army-lists/*.json` (Stufe 2) | Exakter Datei-Slug |
| `armyName` | `Assyrian Empire and Sargonid` | AL09 `listName` | 1:1 aus Katalog |
| `dateRange` | `745 - 609 BC` | AL09 `dateRange` | 1:1 aus Katalog |
| `region` | `Ancient Period` | AL09 `region` | 1:1 aus Katalog |
| `commandValue` | `6` / `2` | AL09 `commandValue` / AL17 `commandValue` | 1:1 aus Katalog; Initiative-Nutzung G2 |
| `points` | `200` | S200 §project-default ("200 points per army"); AC §budget ("budget of 200 points") | Konstante |
| `format` | `standard-200` | S200 §profile-fields (`formatId: standard-200`) | Konstante |

### 2.2 Camp

| Feld | Wert | @source | Anmerkung |
|------|------|---------|-----------|
| `camp.type` | `standard` | S200 §project-default ("each army has a mandatory camp"; "standard camp is free") | Standard = 0 Punkte |
| `camp.cost` | `0` | S200 §project-default (standard camp free); T81T enthaelt nur Fortified (6) / Sacred (2) — Standard implizit 0 | Standard-Camp hat keine Kostenzeile |

### 2.3 Corps

| Feld | Wert | @source | Anmerkung |
|------|------|---------|-----------|
| `corps[]` Laenge | exakt 3 | AC §structure ("three corps: centre, right wing and left wing"); S200 §project-default ("3 corps per army") | left/centre/right |
| `corps[].commander.quality` | `ordinary`/`competent` | T81T row 'Ordinary Commander' / 'Competent Commander' (200-Punkte-Spalte) | Kosten aus T81T |
| `corps[].commander.cost` | `0` / `3` | T81T: Ordinary 0, Competent 3 (cost200Pts) | 1:1 Tabelle |
| `corps[].commander.isCic` | genau 1× `true` | AC §commander-in-chief ("One of the commanders is designated as the commander in chief") | Eindeutigkeit |
| `corps[].units[]` | min 1 | AC §corps-composition ("Each corps ... must include one or more units") | |

### 2.4 Unit-Zeile

| Feld | Wert-Beispiel | @source | Anmerkung |
|------|---------------|---------|-----------|
| `entryName` | `Chariots with 4 horses` | AL09 `troops[0].entry` | 1:1 Katalog-Eintragsname |
| `profileType` | `Heavy chariot impact` | AL09 `troops[0].profiles[0].type` | 1:1 Katalog-Profiltyp (exakter String) |
| `category` | `HCh` | `data/troop-type-category-mapping.json` (je profileType); Basis TT §category | Deterministisches Mapping |
| `quality` | `ordinary` | AL09 `troops[0].profiles[0].quality` | 1:1 Katalog |
| `points` (per-unit) | `11` | AL09 `troops[0].profiles[0].points` | **Katalog-Profilpunkte sind autoritativ** (Stufe 2) — enthalten bereits bepreiste Optionen. Konsistenz gegen T81M/T81B in §4 verifiziert. |
| `count` | `2` | Innerhalb AL09 `troops[0].sharedPool{min:2,max:4}` | Muss in sharedPool-Range liegen (§3) |

### 2.5 pointBreakdown

| Feld | Wert | @source |
|------|------|---------|
| `units` | 197 (Assyrian) / 197 (Bedouin) | Summe Σ(points × count) ueber alle Corps — Werte aus Katalog-Profilen (Stufe 2) |
| `commanders` | 3 | T81T (Competent 3 + 2× Ordinary 0) |
| `camp` | 0 | S200 §project-default |
| `total` | 200 | S200 §project-default; AC §budget |

### 2.6 sources-Array

| Feld | @source |
|------|---------|
| `sources[]` | Verkettung der in §2.1–2.5 verwendeten Quellen (Katalog, T81T, AC, S200, Mapping) |

---

## 3. Pool-Validierung (count gegen sharedPool)

| Roster | Eintrag | count | sharedPool | @source | OK |
|--------|---------|:---:|------------|---------|:---:|
| Assyrian | Chariots with 4 horses | 2 | 2–4 | AL09 troops[0] | ✅ |
| Assyrian | Horsemen (MCv 4 + HCv 2) | 6 | 2–8 | AL09 troops[1] (HCv max 4 laut note) | ✅ |
| Assyrian | Cimmerians | 2 | 0–2 | AL09 troops[2] | ✅ |
| Assyrian | Scouts on camels | 1 | 0–1 | AL09 troops[3] | ✅ |
| Assyrian | Line infantry (HS 6 + MS 2) | 8 | 2–8 | AL09 troops[5] | ✅ |
| Assyrian | Egyptians and Kushites | 2 | 0–2 | AL09 troops[7] | ✅ |
| Assyrian | Light infantry bow/sling | 4 | 0–4 | AL09 troops[8] | ✅ |
| Assyrian | Javelinmen | 1 | 0–2 | AL09 troops[9] | ✅ |
| Assyrian | Levy | 1 | 0–2 | AL09 troops[10] | ✅ |
| Bedouin | Warriors on foot (Javelin 3+4+2=9) | 9 | 8–32 | AL17 troops[0] | ✅ |
| Bedouin | Warriors with swords | 4 | 0–4 | AL17 troops[1] | ✅ |
| Bedouin | Light infantry javelin | 4 | 0–8 | AL17 troops[2] | ✅ |
| Bedouin | Bowmen/LI bow (Bowmen 4) | 4 | 0–6 | AL17 troops[3] | ✅ |
| Bedouin | Light infantry sling | 0 | 0–4 | AL17 troops[4] | ✅ |
| Bedouin | Warriors on camels (MCamel 4) | 4 | 4–16 | AL17 troops[5] | ✅ |
| Bedouin | Scouts on camels (2+2) | 4 | 0–4 | AL17 troops[6] | ✅ |
| Bedouin | Bowmen with tethered camels | 2 | 0–6 | AL17 troops[7] | ✅ |

---

## 4. Punkte-Konsistenz (Katalog-Profilpunkte vs. T81M/T81B)

Jeder im Roster verwendete Profilpunkt wurde gegen die Kosten-Tabelle kreuzgeprueft:
`Profilpunkte = Basis(kategorie, qualitaet) + Optionsaufschlag(e)`.

| profileType (quality) | Katalog-Punkte | @source | T81-Rechnung | OK |
|-----------------------|:---:|---------|--------------|:---:|
| Heavy chariot impact (ordinary) | 11 | AL09/AL32 | T81B HCh o9 +2 Impact | ✅ |
| Medium cavalry bow (ordinary) | 9 | AL09 | T81B Cv o7 +2 bow | ✅ |
| Heavy cavalry bow (ordinary) | 11 | AL09 | T81B Heavy Cv o9 +2 bow | ✅ |
| Light cavalry bow (ordinary) | 6 | AL09 | T81B LH o6 | ✅ |
| Light camelry bow (mediocre) | 5 | AL09/AL17 | T81B LH m4 +1 light camelry | ✅ |
| Medium camelry (ordinary) | 8 | AL17 | T81B Cv o7 +1 medium camelry | ✅ |
| Medium camelry bow (mediocre) | 8 | AL17 | T81B Cv m5 +2 bow +1 camelry | ✅ |
| Medium swordsmen (ordinary/elite/mediocre) | 6/8/4 | AL09/AL17/AL32/AL34 | T81M MI o6/e8/m4 | ✅ |
| Medium swordsmen impetuous (ordinary) | 6 | AL17/AL32 | T81M MI o6 (kein Impetuous-Aufschlag) | ✅ |
| Medium swordsmen 2HW (elite) | 9 | AL34 | T81M MI e8 +1 2HW | ✅ |
| Heavy swordsmen (ordinary) | 8 | AL09 | T81M HI o8 | ✅ |
| Medium spearmen (ordinary/elite) | 7/9 | AL32/AL34 | T81M MI o7/e9 | ✅ |
| Heavy spearmen (ordinary/mediocre) | 8/6 | AL32 | T81M HI o8/m6 | ✅ |
| Mixed unit 1/2 MS + 1/2 Bowmen (ordinary) | 8 | AL09 | T81M MI o6 +2 mixed unit | ✅ |
| Mixed unit 1/2 HS + 1/2 Bowmen (ordinary) | 10 | AL09 | T81M HI o8 +2 mixed unit | ✅ |
| Bowmen (ordinary) | 7 | AL09/AL17/AL32/AL34 | T81M LMI Bowmen o7 | ✅ |
| Light infantry bow/sling/javelin (ordinary) | 4 | AL09/AL17/AL32/AL34 | T81M LI o4 | ✅ |
| Javelinmen (ordinary) | 7 | AL09/AL17/AL34 | T81M LMI Javelinmen o7 | ✅ |
| Levy (ordinary) | 3 | AL09 | T81M Levies (HI) o3 | ✅ |
| Elephant (ordinary) | 13 | AL34 | T81B El o13 | ✅ |
| Heavy artillery (ordinary) | 10 | AL32 | T81M Heavy Artillery o10 | ✅ |
| Fortifications | 1 | AL09 | T81T row 'Fortifications (per piece)' 1 | ✅ |
| Fortified camp | 6 | AL09 | T81T row 'Fortified Camp' 6 (200 pts) | ✅ |

**Ergebnis: 23/23 Profile konsistent. Keine erfundenen Punkte.**

---

## 5. Type→Category-Mapping (data/troop-type-category-mapping.json)

### 5.1 Mapping-Prinzip

| Regel | @source |
|-------|---------|
| 13 Kategorien (6 foot, 7 mounted); LI+LH = Light Troops | TT §category |
| Kategorie = Manoeuvrability/Effektivitaet; Type = Kampfstil/Waffe innerhalb der Kategorie | TT §type-and-combat-factor |
| Modifier (2HW, impetuous, bow, camelry, mixed unit) aendern die Kategorie NICHT | TT §type-and-combat-factor; T81M/T81B Options-Spalten |
| Punktkosten der Army-List-Profile bestaetigen die Kategorie-Interpretation | T81M/T81B (siehe §4) |

### 5.2 Alle 27 Katalog-Strings — Zuordnung + Entscheidungstyp

| # | typeString (exakt) | Kategorie | Entscheidung | @source |
|:--:|--------------------|:---:|--------------|---------|
| 1 | Heavy chariot impact | HCh | authoritative | TT §heavy-chariots; T81B HCh |
| 2 | Light chariot bow | Cv | ambiguous-resolved | TT §cavalry 'Light chariots'; T81B row 'Medium Cavalry, Light Chariots' (Typ Cv) |
| 3 | Medium cavalry bow | Cv | authoritative | TT §cavalry 'Medium cavalry'; T81B |
| 4 | Heavy cavalry bow | Cv | authoritative | TT §cavalry 'Heavy cavalry'; T81B |
| 5 | Medium cavalry | Cv | authoritative | TT §cavalry 'Medium cavalry'; T81B |
| 6 | Light cavalry bow | LH | authoritative | TT §light-cavalry; T81B LH |
| 7 | Light camelry bow | LH | ambiguous-resolved | TT §light-cavalry ("Also includes light units mounted on camels"); T81B LH +1 light camelry |
| 8 | Medium camelry | Cv | ambiguous-resolved | TT §cavalry 'Medium camelry'; T81B Cv +1 camelry; NICHT Ct (TT §cataphracts = Heavy armour) |
| 9 | Medium camelry bow | Cv | ambiguous-resolved | wie #8; T81B Cv +2 bow +1 camelry |
| 10 | Medium swordsmen | MI | authoritative | TT §medium-infantry; T81M MI |
| 11 | Medium swordsmen impetuous | MI | ambiguous-resolved | TT §medium-infantry (Impetuous = Verhalten); T81M MI ohne Impetuous-Aufschlag |
| 12 | Medium swordsmen 2HW | MI | ambiguous-resolved | TT §medium-infantry; T81M MI +1 2HW |
| 13 | Heavy swordsmen | HI | authoritative | TT §heavy-infantry; T81M HI |
| 14 | Medium spearmen | MI | authoritative | TT §medium-infantry 'MI Medium Spearmen'; T81M |
| 15 | Heavy spearmen | HI | authoritative | TT §heavy-infantry 'HI Heavy Spearmen'; T81M |
| 16 | Mixed unit (1/2 Medium swordsmen + 1/2 Bowmen) | MI | ambiguous-resolved | UB §mixed-units-formation; T81M MI +2 mixed unit; Basis = MS-Komponente |
| 17 | Mixed unit (1/2 Heavy swordsmen + 1/2 Bowmen) | HI | ambiguous-resolved | UB §mixed-units-formation; T81M HI +2 mixed unit; Basis = HS-Komponente |
| 18 | Bowmen | LMI | ambiguous-resolved | TT §loose-medium-infantry 'LMI Bowmen'; T81M LMI o7 (LI waere 4) |
| 19 | Light infantry bow | LI | authoritative | TT §light-infantry; T81M LI |
| 20 | Light infantry sling | LI | authoritative | TT §light-infantry; T81M LI |
| 21 | Light infantry javelin | LI | authoritative | TT §light-infantry; T81M LI |
| 22 | Javelinmen | LMI | ambiguous-resolved | TT §loose-medium-infantry 'LMI Javelinmen'; T81M LMI o7 (LI waere 4) |
| 23 | Levy | HI | ambiguous-resolved | TT §heavy-infantry 'HI Levy'; T81M Levies (HI) o3; T7 row 'Levy' |
| 24 | Elephant | El | authoritative | TT §elephants; T81B El |
| 25 | Heavy artillery | Art | authoritative | TT §artillery 'Heavy artillery'; T81M |
| 26 | Fortifications | — (excluded) | excluded | ME §fortifications-and-obstacles; T81T 'Fortifications (per piece)' |
| 27 | Fortified camp | — (excluded) | excluded | S200 §project-default (Camp); T81T 'Fortified Camp' |

**Abdeckung: 27/27 Katalog-Strings. 21 Kategorie-Zuordnungen (davon 14 authoritative, 7 ambiguous-resolved), 2 excludiert.**

### 5.3 Dokumentierte Ambiguitaeten (Entscheidungen mit Begruendung)

| Entscheidung | Begruendung | Alternative verworfen |
|--------------|-------------|------------------------|
| Light chariot bow → Cv | TT §cavalry fuehrt 'Light chariots' explizit als Cv-Subtyp; T81B fasst 'Medium Cavalry, Light Chariots' in EINER Cv-Zeile | HCh (4-Pferde-Stoss-Streitwagen) verworfen: 2-Pferde-Schiess-Streitwagen; LH verworfen: nicht Kamel/Leichtkavallerie-Subtyp |
| Medium camelry(-bow) → Cv | TT §cavalry 'Medium camelry' explizit; Kostenformel T81B Cv +1 camelry passt exakt | Ct verworfen: Ct = Kataphrakten mit Heavy armour (TT §cataphracts); Kamelmedium ungepanzert |
| Light camelry bow → LH | TT §light-cavalry inkludiert Kamel-Einheiten explizit | LH mit +1 camelry-Kostenformel passt (m4+1=5) |
| Bowmen → LMI | TT §loose-medium-infantry definiert LMI Bowmen (geschlossener Haufen, wirft Salven) | LI verworfen: offene Ordnung, Kosten 4 ≠ 7 |
| Javelinmen → LMI | TT §loose-medium-infantry 'LMI Javelinmen' (Peltasten, koennen Heavy standhalten) | LI verworfen: Kosten 4 ≠ 7 |
| Levy → HI | TT §heavy-infantry 'HI Levy' (close order, Cohesion 3, Unmanoeuvrable) | MI verworfen: Levies-Zeile in T81M ist HI |
| Mixed unit → Basis-Komponente | UB §mixed-units-formation; T81M/HI +2 mixed unit | Eigene Kategorie existiert nicht im 13er-Enum |

---

## 6. Feld-zu-Quelle-Mapping — neue Facts

| Fact-Feld | @source |
|-----------|---------|
| `factId`, `ruleset`, `kind`, `operationalType` | Konvention aus bestehenden Facts (z.B. `facts/troop-types/operational.troop-types.categories.json`) |
| `statement` (Inhalt) | Siehe §2–§5 dieses Dokuments |
| `status: source-locked` | Konvention bestehender Facts |
| `provenance: adr-and-operation-spec` | Konvention bestehender Facts |
| `sources[]` | Exakte Quellen pro Fact (siehe Fact-Dateien) |

---

## 7. Schema-zu-Quelle-Mapping (schemas/prebuilt-roster.schema.json)

| Schema-Constraint | @source |
|-------------------|---------|
| `points: const 200` | S200 §project-default; AC §budget |
| `format: const standard-200` | S200 §profile-fields |
| `corps: minItems 3 maxItems 3` | AC §structure |
| `corps[].commander.cost` (Ordinary 0 / Competent 3 / Brilliant 6) | T81T 200-Punkte-Spalte |
| `camp.type` enum standard/fortified/sacred | S200 §project-default; T81T (Fortified 6, Sacred 2) |
| `category` enum (13 Werte) | TT §category; `src/domain/types.ts` TROOP_CATEGORIES |
| `quality` enum mediocre/ordinary/elite | TT §quality; `src/domain/types.ts` QUALITY_VALUES |
| `pointBreakdown.total: const 200` | AC §budget |
| Unit-Felder entryName/profileType/points | Katalog (Stufe 2), §2.4 |

---

## 8. Quellen-Verzeichnis

| Quelle | Pfad | Stufe |
|--------|------|:---:|
| Army-List-Kataloge (4) | `data/army-lists/*.json` | 2 |
| Regel-Tabellen (T7, T81T/M/B) | `data/tables/*.json` | 2 |
| troop-types Spec | `specs/01-regelwerk/troop-types.md` | 4 |
| army-composition Spec | `specs/01-regelwerk/army-composition.md` | 4 |
| standard-200 Spec | `specs/01-regelwerk/standard-200.md` | 4 |
| army-builder Spec | `specs/01-regelwerk/army-builder.md` | 4 |
| units-and-bases Spec | `specs/01-regelwerk/units-and-bases.md` | 4 |
| melee Spec | `specs/01-regelwerk/melee.md` | 4 |
| Types (Kategorie/Qualitaet-Enum) | `src/domain/types.ts` | 7 |
| Mapping-Daten | `data/troop-type-category-mapping.json` | 2 (aus Quellen abgeleitet) |
