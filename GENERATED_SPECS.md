# GENERATED_SPECS.md — Build-Entscheidungen und emergente Artefakte

> NUR Dokumentation — NIE autoritativ (AGENTS.md Autoritaets-Hierarchie, Stufe 6).
> Erfasst: emergente Daten, Schemas, Typen und Design-Entscheidungen ohne existierende
> autoritative Quelle. Angelegt in G1-AUTO-RESOLVE [0.55]; G0-TIER-2-Eintraege (RNG,
> FACING_CONVENTION) werden in [5] CLEANUP ergaenzt.

---

## §Prebuilt-Roster — Konkrete 200-Punkt-Armeen aus Army-List-Katalogen

- **Typ:** Daten + Schema + Design-Entscheidung
- **Erstellt in:** Gate G1 (AUTO-RESOLVE [0.55] — VISION-DATA-ABGLEICH, GAP #3/#4/#5 aus `DATA_BRIEF_G1.md`)
- **Grund:** VISION-DATA-ABGLEICH fand Gap: `GAME_VISION.md` §3 verlangt "2 FERTIGE Armeen (200 Pkt, 3 Corps, konkrete Einheiten)", aber `data/army-lists/*.json` sind Kataloge mit Bandbreiten (`sharedPool{min,max}`), keine konkreten Roster. Zudem fehlt ein deterministisches Mapping von Profil-Type-Strings auf das TroopCategory-Enum (GAP #4).
- **Erstellt:**
  - `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` (200 Pkt, 3 Corps, 27 Einheiten)
  - `data/prebuilt-armies/17-ancient-bedouin.200pt.json` (200 Pkt, 3 Corps, 31 Einheiten)
  - `schemas/prebuilt-roster.schema.json` (Roster-Schema, `schemaVersion: 1.0`)
  - `data/troop-type-category-mapping.json` (27 Katalog-Strings → 13 Kategorien, 2 excludiert)
  - `DATA_RULES_G1.md` (Feld-zu-Quelle-Mapping, Pool- und Punkte-Validierung)
- **Verwendet von:** G1 (Army-Selection-Metadaten-Anzeige), G2 (Setup: Roster→UnitInstances), spaetere Gates (Deployment, Battle-HUD)
- **Constraints:**
  - Budget exakt 200 Punkte = units + commanders + camp (@source `army-composition.md` §budget)
  - Genau 3 Corps left/centre/right (@source `army-composition.md` §structure)
  - Genau 1 Commander-in-Chief (@source `army-composition.md` §commander-in-chief)
  - Pflicht-Camp, Standard-Camp = 0 Punkte (@source `standard-200.md` §project-default)
  - Commander-Kosten aus `Table_Page_81_Top` (200-Punkte-Spalte): Ordinary 0, Competent 3, Brilliant 6
  - `count` pro Katalog-Eintrag innerhalb `sharedPool{min,max}` (Katalog = Stufe 2)
  - Einheiten-Punkte 1:1 aus Katalog-Profilen (Stufe 2); Konsistenz gegen `Table_Page_81_Middle/Bottom` verifiziert (23/23)
  - Kategorie je profileType deterministisch aus `data/troop-type-category-mapping.json`
  - Roster speichert KEINE Format-Regeln (Punkt-Cap, Corps-Zahl, Camp-Pflicht) — die kommen aus dem Standard-200-Profil (@source `standard-200.md` §data-separation)
- **Facts:**
  - `operational.troop-types.type-to-category-mapping`
  - `operational.prebuilt-armies.roster-schema`
  - `operational.prebuilt-armies.roster-construction-rules`
  - `operational.prebuilt-armies.roster-assyrian-200`
  - `operational.prebuilt-armies.roster-bedouin-200`
- **Schema:** `schemas/prebuilt-roster.schema.json`
- **Design-Entscheidungen (TIER 2, dokumentiert):**
  - Roster ist eine Katalog-AUFLÖSUNG (FIXE Anzahl), kein Builder-State. `entryName`/`profileType` bleiben als Traceability-Felder zum Katalog erhalten.
  - `points` = per-unit-Kosten aus dem Katalogprofil (inklusiv bepreister Optionen wie +2 Impact, +2 bow, +1 camelry, +1 2HW, +2 mixed unit) — keine Neuberechnung im Roster.
  - Corps-Organisation ist eine Spieler-Entscheidung (@source `army-composition.md` §player-agency); die hier gewaehlte Verteilung ist EINE gueltige Ausfuehrung.
  - Bedouin-Roster hat 31 Einheiten (ueber der "20-30"-Heuristik aus `standard-200.md` §project-default): erzwungen durch das Warriors-on-foot-Pool-Minimum 8; Heuristik ist kein hartes Limit, Legalitaet kommt aus List+Budget.
  - `rosterId`-Konvention `roster.{armyListId}.{points}` — synthetisch, stabil, fuer Player.armyId-Nutzung in G1-Army-Selection.

---

## §TroopType→Category-Mapping — Ambiguitaets-Entscheidungen

- **Typ:** Design-Entscheidung (Mapping)
- **Erstellt in:** Gate G1 (AUTO-RESOLVE [0.55], GAP #4)
- **Grund:** Army-List-Profile haben freie Type-Strings ohne 1:1-Kategoriename (z.B. "Light chariot bow", "Medium camelry").
- **Entscheidungen (vgl. `DATA_RULES_G1.md` §5.3):**
  - Light chariot bow → **Cv** (TT §cavalry 'Light chariots'; T81B Cv-Zeile)
  - Medium camelry(-bow) → **Cv** (TT §cavalry 'Medium camelry'; NICHT Ct — Ct = Heavy armour)
  - Light camelry bow → **LH** (TT §light-cavalry inkl. Kamel)
  - Bowmen → **LMI** (TT §loose-medium-infantry; NICHT LI)
  - Javelinmen → **LMI** (TT §loose-medium-infantry; NICHT LI)
  - Levy → **HI** (TT §heavy-infantry 'HI Levy'; NICHT MI)
  - Medium swordsmen impetuous/2HW → **MI** (Modifier, keine eigene Kategorie)
  - Mixed units → Basis-Komponente MI bzw. HI
  - Fortifications/Fortified camp → **keine TroopCategory** (Strukturen, excludiert)
- **Quelle je Entscheidung:** `data/troop-type-category-mapping.json` (je Eintrag) + `DATA_RULES_G1.md` §5
- **Verwendet von:** G1 Army-Selection-Preview, G2 Setup (UnitInstance.category), alle spaeteren Engine-Gates
- **Constraints:** Mapping ist deterministisch (exakter String-Match, keine Fuzzy-Logik); neue Katalog-Strings muessen explizit ergaenzt werden, bevor sie im Code verwendet werden duerfen.

---

## §Prebuilt-Roster-Schema — Datenmodell

- **Typ:** Schema
- **Erstellt in:** Gate G1
- **Grund:** Kein bestehendes Schema validierte konkrete Roster-Dateien (Kataloge waren untypisiert).
- **Constraints:** siehe `schemas/prebuilt-roster.schema.json` (additionalProperties=false, Pflicht-Felder, 3 Corps, total=200)
- **Verwendet von:** G1 (Lade-Validierung der Army-Selection), G2 (Roster-Resolver → UnitInstances)
- **Facts:** `operational.prebuilt-armies.roster-schema`

---

## §Phoenicians-of-Cyprus-Roster — 200-Punkt-Prebuilt-Roster — ⚠️ ERSETZT (Card C)

- **Typ:** Daten
- **Erstellt in:** Gate G2 (AUTO-RESOLVE [0.55] — VISION-DATA-ABGLEICH, GAP #5 aus `DATA_BRIEF_G2.md`)
- **Grund:** VISION-DATA-ABGLEICH fand Gap: Phoenicians of Cyprus (List 32) hatte keinen
  Prebuilt-Roster für G2 Army-Selection. Nur 2 von 4 Katalogen waren abgedeckt.
- **Erstellt (ursprünglich):** `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json`
- **Status (Card C, 2026-08-03):** 🔴 **ERSETZT** — das Roster enthielt Sardinier/Spanier
  (800–550 BC) UND griechische Söldner (from 353 BC), zeitlich disjunkt (kein Einzeldatum,
  🔴 TIER-1-BLOCKER @source `FACT_MISMATCH_LOG.md` G2-PREMADE-5-FULL-REVIEW). Es wurde durch
  3 datierte Roster ersetzt (siehe §Phoenician-Early/Late/Middle-Roster) und zu
  `32-phoenicians-of-cyprus.200pt.INVALID.json` umbenannt (Extension verhindert versehentliches Laden).

---

## §Phoenician-Early-Roster — 935-BC-Prebuilt-Roster

- **Typ:** Daten
- **Erstellt in:** Gate G2 (AUTO-RESOLVE [0.55] — Card C, G2-DATA-C)
- **Grund:** Zeitfenster-Blocker (Sardinier/Griechen) durch zeitliche Trennung auflösen;
  Early deckt die 5 Basis-Einträge ohne dated constraints ab (1000–900 BC).
- **Erstellt:** `data/prebuilt-armies/32-phoenicians-of-cyprus-early.200pt.json`
  (200 Pkt, 3 Corps, 29 Einheiten, effectiveDate -935)
- **Verwendet von:** G2 (Army-Selection), G3 (Setup: Roster→UnitInstances)
- **Constraints:** siehe `schemas/prebuilt-roster.schema.json` v1.0; `DATA_RULES_G2.md` §8
- **Facts:** `operational.prebuilt-armies.roster-phoenician-200` (F45a — Statement-Update in [5] CLEANUP)
- **Design-Notizen:**
  - KEINE dated constraints aktiv (-935 < -900 exklusiv): Light chariot bow 6, Warriors 15,
    Bowmen/LI bow 5, LI javelin 3, LI sling 0. Punkte 197+3+0.
  - rosterOptions[] 7 Einträge (replace-all 0× nicht aktiv, replace-some 0× nicht aktiv,
    upgrades/downgrades 0×, profile-choices Warriors 9× / Bowmen 1×).

---

## §Phoenician-Late-Roster — 600-BC-Prebuilt-Roster

- **Typ:** Daten
- **Erstellt in:** Gate G2 (AUTO-RESOLVE [0.55] — Card C, G2-DATA-C)
- **Grund:** Late deckt das effektive Fenster 680–550 BC ab (HCh nach 900 BC, Sardinier/Spanier 800–550 BC, Warriors nach 680 BC): KEINE Griechen (vor 353 BC), KEINE Art (vor 350 BC).
  (600 BC ∈ [550,680] ✅ — effectiveDate -600 liegt im effektiven Fenster; Sardinier/Spanier legal 600 ∈ [800,550]).
- **Erstellt:** `data/prebuilt-armies/32-phoenicians-of-cyprus-late.200pt.json`
  (200 Pkt, 3 Corps, 29 Einheiten, effectiveDate -600)
- **Verwendet von:** G2 (Army-Selection), G3 (Setup: Roster→UnitInstances)
- **Constraints:** siehe `schemas/prebuilt-roster.schema.json` v1.0; `DATA_RULES_G2.md` §8
- **Facts:** `operational.prebuilt-armies.roster-phoenician-200` (F45b — Statement-Update in [5] CLEANUP)
- **Design-Notizen:**
  - HCh replace-all: 4 HCh ⇔ origin 4 Light-Chariots (Pool-Min 2 gilt für origin, C-OPEN-1).
  - Warriors replace-some: originTotal 12 (10 regular + 2 HI) ∈ [6,16]; HI ≤ 16.
  - Sardinier/Spanier: 3 MS + 1 Span Kav; MCv gesamt 2+1=3 (0–3, zwei Katalog-Einträge).
  - rosterOptions[] 7 Einträge (replace-all 4×, replace-some 2×, MCv-Herkunft 3×, etc.).

---

## §Phoenician-Middle-Roster — 334-BC-Prebuilt-Roster

- **Typ:** Daten
- **Erstellt in:** Gate G2 (AUTO-RESOLVE [0.55] — Card C, G2-DATA-C)
- **Grund:** Middle deckt das Fenster 353–330 BC ab: HCh, MCv, Griechen (min 2) — KEINE
  Sardinier/Spanier (-334 > -550, außerhalb).
- **Erstellt:** `data/prebuilt-armies/32-phoenicians-of-cyprus-middle.200pt.json`
  (200 Pkt, 3 Corps, 29 Einheiten, effectiveDate -334)
- **Verwendet von:** G2 (Army-Selection), G3 (Setup: Roster→UnitInstances)
- **Constraints:** siehe `schemas/prebuilt-roster.schema.json` v1.0; `DATA_RULES_G2.md` §8
- **Facts:** `operational.prebuilt-armies.roster-phoenician-200` (F45c — Statement-Update in [5] CLEANUP)
- **Design-Notizen:**
  - HCh replace-all: 4 HCh ⇔ origin 4 (Pool-Min 2 gilt für origin).
  - Warriors replace-some: originTotal 11 (9 regular + 2 HI) ∈ [6,16].
  - Griechische Söldner: 2 (Pool 2–4, min 2 erfüllt); Art 0 (0–2, nicht gewählt; after -350 aktiv).
  - rosterOptions[] 7 Einträge (replace-all 4×, replace-some 2×, Griechen-elite 0×, etc.).

---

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

---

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
- **TIER-2-Design-Entscheidung (generatedAt-Uhrzeit):** Die `generatedAt`-Werte aller
  Prebuilt-Roster verwenden `T00:00:00Z` (Midnight UTC) als Uhrzeit-Komponente. Keine
  autoritative Quelle zeichnet die exakte Erstellungsuhrzeit der G1- oder G2-Roster auf.
  Der Contract verlangt ISO-8601 `date-time`-Format (`contracts/contract-roster.json`
  `provenanceModel.generatedAt.format: "date-time"`). Midnight UTC ist der kanonische
  TIER-2-Default für date-only-Provenance. @source: NONE (TIER 2 — diese Entscheidung
  selbst).
- **TIER-2-Design-Entscheidung (effectiveDate.year als negative Integer):**
  `year: -935` = 935 BC. Maschinell vergleichbar (`-935 < -550` → 935 BC früher; je negativer, desto weiter in der Vergangenheit).
  month/day nullable (`null` = nicht spezifiziert). Erweiterbar für spätere Granularität.
  @source: NONE (TIER 2 — diese Entscheidung selbst).
  @source User: "Spieler wählt mindestens ein konkretes Jahr; month/day nullable vorbereiten."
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
  - GAP-C11: ✅ Behoben in G2-DATA-REWORK2 — factIds roster-phoenician-200 / roster-indus-valley-200 existieren als Fact-Dateien (FACT_AUDIT_G2.md §2.7 F45/F46)
  - GAP-C12: effectiveDate.year als negative Integer ist TIER-2-Konvention (in DATA_TRACE_G2.md dokumentiert)
  - GAP-C13: rosterOptions[].mode enum + Struktur ist Contract-Design, keine Regelbuch-Autorität.
  - GAP-C14: effectiveDate -999 für Bedouin: TIER-2-Entscheidung (frühestes legales Jahr bei after=exklusiv).

---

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

---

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

---

## §Assyrian-Option-Trace — AL09 Upgrade/Downgrade-Entscheidungen

- **Typ:** Daten + Design-Entscheidung
- **Erstellt in:** Gate G2 (AUTO-RESOLVE G2-DATA-D)
- **Grund:** Upgrade-/Downgrade-/Profil-Entscheidungen im Assyrian-Roster waren nur implizit.
- **Erstellt:** `rosterOptions[]` im Assyrian-Roster (14 Einträge)
- **Verwendet von:** Army Builder (Option-Validierung), @rules-reviewer
- **Constraints:** Schema `schemas/prebuilt-roster.schema.json` §rosterOptions; alle @source in `DATA_RULES_G2.md` §9
- **Design-Notizen:**
  - Keine dated constraints → effectiveDate -745 (Katalog-Start, TIER 2)
  - HCv-Max 4 ist ein Profil-Note-Constraint (F5), kein sharedPool-Max
  - "add support" = +1 Pkt (T81M), Support-Typ (Melee/Missile, F6) im Builder aufzulösen
  - Foot guardsmen + Poor infantry count=0 (geprüft, nicht gewählt)
  - "add armour" (Foot guardsmen HS, Profil-Note) als eigener Eintrag (appliedCount=0)

## §Indus-Valley-Option-Trace — AL34 Downgrade-Entscheidungen

- **Typ:** Daten + Design-Entscheidung
- **Erstellt in:** Gate G2 (AUTO-RESOLVE G2-DATA-D)
- **Grund:** Downgrade-Entscheidungen im Indus-Valley-Roster waren nur implizit.
- **Erstellt:** `rosterOptions[]` im Indus-Valley-Roster (7 Einträge)
- **Verwendet von:** Army Builder (Option-Validierung), @rules-reviewer
- **Constraints:** Schema `schemas/prebuilt-roster.schema.json` §rosterOptions; alle @source in `DATA_RULES_G2.md` §10
- **Design-Notizen:**
  - Keine dated constraints → effectiveDate -2700 (Katalog-Start, TIER 2)
  - "javelinmen downgrade" = profil-selektiv (nur LMI, nicht LI) → exclusions
  - Alle 3 Downgrades NICHT gewählt (appliedCount=0)

---

## §Neue-Facts — G2 Phoenician + Indus Valley Roster

- **Typ:** Facts
- **Erstellt in:** Gate G2
- **Grund:** Neue Roster benötigen korrespondierende Facts für @rules-reviewer.
- **Erstellt (in G2-DATA-REWORK2):**
  - `facts/prebuilt-armies/operational.prebuilt-armies.roster-phoenician-200.json`
  - `facts/prebuilt-armies/operational.prebuilt-armies.roster-indus-valley-200.json`
- **Verwendet von:** G2 (FACT_AUDIT), @rules-reviewer
- **Constraints:** Fact-Format wie bestehende Roster-Facts (F43/F44):
  - `factId`, `ruleset`, `kind: "fact"`, `operationalType: "data-model"`
  - `status: "source-locked"`, `provenance: "adr-and-operation-spec"`
  - `statement`: Roster-Metadaten (Name, Einheitenzahl, Budget-Verteilung, Pool-Abdeckung)
  - `sources[]`: Katalog, T81T, AC, S200, Mapping
  - `status: "source-locked"`, `provenance: "adr-and-operation-spec"` (identisch mit F43/F44)

---

## §Protection-Cohesion-Mapping — profileType → Protection/Cohesion (G3)

- **Typ:** Daten + Schema + Design-Entscheidung (Mapping)
- **Erstellt in:** Gate G3 (AUTO-RESOLVE [0.55] — VISION-DATA-ABGLEICH, GAP #2 aus `DATA_BRIEF_G3.md`)
- **Grund:** `DATA_BRIEF_G3.md` Gap 🔴2: `profileType`-Strings der Army-List-Kataloge sind nicht auf
  Table_Page_22-Zeilen abbildbar → `UnitInstance.protection`/`.cohesion` können nicht befüllt werden.
  Analog zu `data/troop-type-category-mapping.json` (G1) wurde ein deterministisches Mapping-Artefakt gebaut.
- **Erstellt:**
  - `data/profile-protection-cohesion-mapping.json` (25 Kampf-Profile → T22-Zeile + protection/cohesion)
  - `schemas/profile-protection-cohesion-mapping.schema.json` (schemaVersion 1.0)
  - `facts/troop-types/operational.troop-types.protection-cohesion-mapping.json`
- **Verwendet von:** G3 (Roster→UnitInstance-Resolver: protection/cohesion/maxCohesion), alle späteren Engine-Gates
- **Constraints:**
  - 25/25 combatUnit-Profile aus `data/troop-type-category-mapping.json` abgedeckt; Fortifications/Fortified camp excludiert
  - `protection` als reine Zahl 0/1/2/3 (Fußnoten geparst; Klammer-Wert = Armour bereits eingerechnet, T22 Fußnote 6)
  - Modifier (bow, impetuous, 2HW, camelry, mixed unit) ändern Protection/Cohesion NICHT (@source TT §type-and-combat-factor)
  - Maschinell verifiziert: alle protection/cohesion == Table_Page_22-Zellenwerte; 21/21 Roster-profileType-Paare abgedeckt
- **Facts:** `operational.troop-types.protection-cohesion-mapping`
- **Schema:** `schemas/profile-protection-cohesion-mapping.schema.json`
- **Design-Entscheidungen (TIER 2, dokumentiert):**
  - `table22Row` enthält den exakten T22-Zeilen-Label inkl. Fußnoten-Marker (Traceability); `table22RawProtection` ist die verbatim-Zelle
  - Gemischte Einheiten (Mixed units) erben Protection/Cohesion ihrer Nahkampf-Basis-Komponente (MI/HI swordsmen)
  - Das Mapping ist deterministisch (exakter String-Match); neue Katalog-Strings müssen explizit ergänzt werden

---

## §Terrain-Region-Modell — Strukturiertes Terrain-Datenmodell (G3)

- **Typ:** Daten + Schema
- **Erstellt in:** Gate G3 (AUTO-RESOLVE [0.55] — VISION-DATA-ABGLEICH, GAP #6 aus `DATA_BRIEF_G3.md`)
- **Grund:** Terrain-Typen existierten nur als Spec-Prosa/Facts — kein JSON/Schema für Kategorien,
  Typ-Eigenschaften, Region→Compulsory und Region→Verfügbarkeits-Matrix.
- **Erstellt:**
  - `data/terrain-region-model.json` (4 Kategorien, 14 Terrain-Typen, 5 Regionen, 12×5 Verfügbarkeits-Matrix)
  - `schemas/terrain-region-model.schema.json` (schemaVersion 1.0)
  - `facts/terrain-and-setup/operational.terrain-and-setup.terrain-region-model.json`
- **Verwendet von:** G3 (Terrain-Auswahl/Platzierung, Region-Resolver), alle späteren Terrain-Gates
- **Constraints:**
  - Werte 1:1 aus Table_Page_72/73/74 (Stufe 2) — maschinell verifiziert (12/12, 5/5, 14/14)
  - Größen-Constraint 6-UD-Kreis / 2×3-UD-Rechteck aus `terrain-and-setup.md` §terrain-size-and-shape
  - Felder/Plantagen/Dörfer = rechteckig; alle anderen Elemente irregular
- **Dokumentierte Abweichungen (Table vs. höhere Autorität):**
  - Road-Ambush: T72-Zelle "Not possible" → Errata (Stufe 1) `errata.terrain.roads-ambush` = "Depending on terrain" (Spec §terrain-table @errata + Fact F93)
  - Village-Ambush: T72-Zelle "All except elephants" → Spec §village + Fact F95 = "All except elephants & WWg"
- **Facts:** `operational.terrain-and-setup.terrain-region-model`
- **Schema:** `schemas/terrain-region-model.schema.json`

---

## §Army-List-Region-Mapping — Katalog-Region → Gameplay-Region (G3, MVP)

- **Typ:** Daten + Schema + Design-Entscheidung (TIER 2, MVP)
- **Erstellt in:** Gate G3 (AUTO-RESOLVE [0.55] — FACT_AUDIT_G3 GAP-02, 🔴 DATEN-GAP)
- **Grund:** Katalog-Region-Strings ("Ancient Period", "Middle East", "Early Europe", "Early Asia, Indian")
  korrespondieren NICHT 1:1 mit den fünf Gameplay-Regionen (Plain/Forest/Mountain/Desert/Steppes) aus
  `terrain-and-setup.md` §terrain-selection. Ohne Mapping kann der Region-Selection-Schritt (GAME_VISION §2
  Schritt 3) nicht regelkonform implementiert werden.
- **Erstellt:**
  - `data/army-list-region-mapping.json` (4 Army-List-IDs → 1 Gameplay-Region je Liste)
  - `schemas/army-list-region-mapping.schema.json` (schemaVersion 1.0)
  - `facts/terrain-and-setup/operational.terrain-and-setup.army-list-region-mapping.json`
- **Verwendet von:** G3 (Region-Selection nach Initiative), späteres volles Region-Mapping (PASS_2)
- **Constraints:**
  - `catalogRegion` = verbatim `region`-Feld der Army-List (Stufe 2, verifiziert 4/4)
  - MVP: genau EINE Gameplay-Region ("Plain") je Armee — @source `DATA_BRIEF_G3.md` §2.6 und
    `FACT_AUDIT_G3.md` §7 Empfehlung Option 3 ("alle Rosters auf Plain für den ersten Golden-Thread-Durchlauf")
  - Keine historische Quelle mappt die Katalog-Regionen auf die 5 Gameplay-Regionen → Entscheidung ist
    explizit TIER-2; volles historisches Mapping folgt in PASS_2 (@planner kann in GATE_PLAN_G3 verfeinern)
- **Facts:** `operational.terrain-and-setup.army-list-region-mapping`
- **Schema:** `schemas/army-list-region-mapping.schema.json`
