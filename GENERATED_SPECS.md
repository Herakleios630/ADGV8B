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
