# VISION_DATA_REVIEW_G1 — UI_PRODUCT: Start-Screen & Army-Selection

@gate: G1
@version: 3
@generated: 2026-08-02
@profile: UI_PRODUCT

> Pipeline-Schritt [0.55] VISION-DATA-ABGLEICH — Ergebnis NACH AUTO-RESOLVE
> @game-director: GAME_VISION.md §3/§4 gegen Daten-Eignung (Existenz ≠ Eignung).
> Jede Behauptung mit @source.

---

## 1. VERDICT: ✅ APPROVED

GAME_VISION.md §3 (Daten-Reife) und §4 (ARMY-SELECTION) sind nach AUTO-RESOLVE [0.55]
durch die neuen Daten-Artefakte gedeckt. Verbleibende Luecken betreffen ausschliesslich
Spaet-Gates (G2+) und blockieren G1 nicht.

@source: `GAME_VISION.md` §3, §4; `DATA_RULES_G1.md` §1; `GENERATED_SPECS.md` §Prebuilt-Roster

---

## 2. DATEN-BASIS FUER G1 (Inventar)

| # | Artefakt | Pfad | Beleg |
|:--:|----------|------|-------|
| 1 | Prebuilt-Roster Assyrian | `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` | @source `DATA_RULES_G1.md` §1 Zeile 1 |
| 2 | Prebuilt-Roster Bedouin | `data/prebuilt-armies/17-ancient-bedouin.200pt.json` | @source `DATA_RULES_G1.md` §1 Zeile 2 |
| 3 | Roster-Schema | `schemas/prebuilt-roster.schema.json` | @source `DATA_RULES_G1.md` §1 Zeile 3 |
| 4 | Type→Category-Mapping | `data/troop-type-category-mapping.json` | @source `DATA_RULES_G1.md` §1 Zeile 4 |
| 5 | 5 neue Facts | `facts/prebuilt-armies/*.json` (4) + `facts/troop-types/operational.troop-types.type-to-category-mapping.json` | @source `DATA_RULES_G1.md` §1 Zeilen 5–9 |

**Roster-Inhalt (geprueft):**
- Assyrian: 200 Pkt, 3 Corps, 27 Einheiten, 1 CiC, Standard-Camp, total 200.
  @source `09-assyrian-empire-sargonid.200pt.json` Felder `points`, `corps[]`, `pointBreakdown`;
  `facts/prebuilt-armies/operational.prebuilt-armies.roster-assyrian-200.json` `statement`
- Bedouin: 200 Pkt, 3 Corps, 31 Einheiten, 1 CiC, Standard-Camp, total 200.
  @source `17-ancient-bedouin.200pt.json` Felder `points`, `corps[]`, `pointBreakdown`;
  `facts/prebuilt-armies/operational.prebuilt-armies.roster-bedouin-200.json` `statement`

---

## 3. FELD-FUER-FELD-EIGNUNG (G1: START-SCREEN + ARMY-SELECTION)

### 3.1 START-SCREEN (statisches DOM — keine Daten-Lade-Anforderung)

| GAME_VISION-Anforderung | Eignung | @source |
|-------------------------|---------|---------|
| Titel "ART DE LA GUERRE", Untertitel "ONLINE V2" | UI-Konstanten, keine Daten noetig; START ist derzeit `placeholder` und wird G1 `playable` | @source `GAME_VISION.md` §4 START-SCREEN; `specs/04-product/capability-states.md` §1-3 (via `DATA_BRIEF_G1.md` §2) |
| Buttons "Neues Spiel" (aktiv), "Szenario laden"/"Optionen" (deaktiviert) | Screen-Flow aus `screen-flows.md` §1-2 (6 Buttons — verbindlich, nicht GAME_VISION's 3) | @source `DATA_BRIEF_G1.md` §2 Relevante Specs; Pitfall #6 |
| State-Navigation: `ScreenId` enthaelt `'start'`, `Action.NAVIGATE_TO` existiert | G0-Code-Basis vorhanden; Reducer blockiert Navigation ausser `foundation-capability-status` → G1-Subtask | @source `src/domain/types.ts`, `src/state/game-state.ts` (via `DATA_BRIEF_G1.md` §2) |

### 3.2 ARMY-SELECTION (Roster-Metadaten-Anzeige)

| GAME_VISION-Anforderung | Roster-Feld | Eignung (geprueft) | @source |
|-------------------------|-------------|--------------------|---------|
| Name der Armee | `armyName` | "Assyrian Empire and Sargonid" / "Ancient Bedouin" — 1:1 aus Katalog-`listName` | @source `DATA_RULES_G1.md` §2.1 (`armyName`); Roster-Feld `armyName` |
| Region | `region` | "Ancient Period" / "Middle East" — 1:1 aus Katalog | @source `DATA_RULES_G1.md` §2.1 (`region`) |
| Zeitraum (Anzeige-Detail) | `dateRange` | "745 - 609 BC" / "3000 - 300 BC" — 1:1 aus Katalog | @source `DATA_RULES_G1.md` §2.1 (`dateRange`) |
| Punkte = 200 | `points` + `pointBreakdown.total` | const 200 (Schema) und 197+3+0=200 (beide Roster) | @source `schemas/prebuilt-roster.schema.json` `points: const 200`, `pointBreakdown.total: const 200`; `DATA_RULES_G1.md` §2.5 |
| Format | `format` | `standard-200` (Schema-const) | @source `schemas/prebuilt-roster.schema.json` `format: const "standard-200"` |
| Command-Wert (Detail-Anzeige; Initiative erst G2) | `commandValue` | 6 (Assyrian) / 2 (Bedouin) — 1:1 aus Katalog | @source `DATA_RULES_G1.md` §2.1 (`commandValue`, "Initiative-Nutzung G2") |
| Einheiten-Uebersicht | `corps[].units[]` (count/quality/category) | 27 bzw. 31 Einheiten, aggregiert je Eintrag; alle counts innerhalb sharedPool (15/15 ✅) | @source Roster `corps[].units[]`; `DATA_RULES_G1.md` §3 |
| Kategorie-Anzeige | `category` je Unit-Zeile | Deterministisches Mapping 27/27 Katalog-Strings (21 Zuordnungen, 2 excludiert) | @source `data/troop-type-category-mapping.json`; `DATA_RULES_G1.md` §5.2 |
| P1 waehlt → P2 waehlt → "Start Setup" aktiv wenn BEIDE gewaehlt | `rosterId` als `Player.armyId` | `roster.{armyListId}.{points}` — stabil, eindeutig, synthetisch (TIER 2) | @source `GENERATED_SPECS.md` §Prebuilt-Roster Design-Entscheidung (rosterId); `schemas/prebuilt-roster.schema.json` `rosterId`-pattern |
| Skalierung 40+ Armeen | Verzeichnis-basiert (`data/prebuilt-armies/*.200pt.json`); Katalog-Basis 4 Listen | UI-Struktur muss skalierbar bleiben (Cards/Dropdown), keine fixe 4-Element-Liste | @source `GAME_VISION.md` §4 ARMY-SELECTION ("40+ Armeen"); `DATA_BRIEF_G1.md` Pitfall #7 |

**⚠️ Kataloge ≠ Roster:** `data/army-lists/*.json` sind Kataloge mit `sharedPool{min,max}`-Bandbreiten — kein Code darf sie als konkrete Einheiten behandeln. G1 zeigt NUR Roster-Metadaten.
@source `DATA_BRIEF_G1.md` §5 Pitfall #1; `GENERATED_SPECS.md` §Prebuilt-Roster (Grund: Gap #3)

---

## 4. EXPLIZITE G1-ABGRENZUNG vs. SPAETERE UnitInstance-FELDER

Roster speichern bewusst NICHT die Runtime-Einheiten-Felder aus GAME_VISION.md §3.
Abgrenzung ist Teil der AUTO-RESOLVE-Entscheidung; Aufloesung erfolgt ab G2:

| Feld (GAME_VISION §3) | Im Roster? | G1-Nutzung | Spaetere Aufloesung | @source |
|-----------------------|:---:|------------|---------------------|---------|
| Typ (String) | ✅ `profileType` | Anzeige (exakter Katalog-String) | 1:1 in UnitInstance | @source `DATA_RULES_G1.md` §2.4 (`profileType`); Roster Unit-Zeile |
| Kategorie (Enum) | ✅ `category` | Anzeige/Filter | 1:1 in UnitInstance | @source `data/troop-type-category-mapping.json`; `GENERATED_SPECS.md` §TroopType→Category-Mapping |
| Qualitaet | ✅ `quality` | Anzeige | 1:1 in UnitInstance | @source `DATA_RULES_G1.md` §2.4 (`quality`) |
| Corps-Zugehoerigkeit | ✅ `corps[].corpsId` (fixed left/centre/right) | Einheiten-Uebersicht je Corps | Corps-Instanzierung in G2 | @source `schemas/prebuilt-roster.schema.json` `corps: minItems 3 maxItems 3`; `DATA_RULES_G1.md` §2.3 |
| Base-Groesse | ❌ NICHT im Roster | — | Aus `Table_Page_7` je Kategorie (12 Kategorien) | @source `DATA_BRIEF_G1.md` §2 Regel-Tabellen (`Table_Page_7` Base Sizes); `data/troop-type-category-mapping.json` authorities (Table_Page_7) |
| Position (xUd, yUd) | ❌ NICHT im Roster | — | Deployment (G2+ Setup) | @source `GAME_VISION.md` §3 (xUd, yUd); `GENERATED_SPECS.md` §Prebuilt-Roster (Roster = Katalog-AUFLÖSUNG, keine Format-/Positionsdaten) |
| Facing | ❌ NICHT im Roster | — | Deployment (G2+) | @source `GAME_VISION.md` §3 (Facing 0deg/90deg) |
| Cohesion | ❌ NICHT im Roster | — | UnitInstance-Initialisierung (G2+; Quality-basiert) | @source `GAME_VISION.md` §3 (Cohesion); Roster-Schema hat kein Cohesion-Feld |
| Anzahl (count) | ✅ `count` | Einheiten-Uebersicht (27/31) | count identische Einheiten → Instanzierung | @source `schemas/prebuilt-roster.schema.json` Unit-Zeile `count`; `DATA_RULES_G1.md` §3 |
| Camp | ✅ `camp{type,cost}` | Anzeige (optional) | Camp-Position in G2 Setup (Schritt 14) | @source `GAME_VISION.md` §4 Schritt 14; `DATA_RULES_G1.md` §2.2 |

**Begruendung der Abgrenzung:** Roster sind Katalog-Aufloesungen (fixe Anzahl, kein Builder-State);
Format-/Positions-/Cohesion-Regeln kommen aus dem Standard-200-Profil bzw. Spaet-Gates — nicht aus dem Roster.
@source `GENERATED_SPECS.md` §Prebuilt-Roster (Constraints: "Roster speichert KEINE Format-Regeln"; Design-Entscheidung "Roster ist eine Katalog-AUFLÖSUNG")

---

## 5. DURCH AUTO-RESOLVE GESCHLOSSENE GAPS (DATA_BRIEF_G1.md §3)

| Gap (DATA_BRIEF) | Geschlossen durch | @source |
|------------------|-------------------|---------|
| 🔴3 Kataloge ≠ Roster ("Einheiten-Uebersicht" fehlt) | 2 Prebuilt-Roster mit konkreten Einheiten-Zeilen (27/31) | @source `GENERATED_SPECS.md` §Prebuilt-Roster (Grund: Gap #3); `DATA_RULES_G1.md` §1 |
| 🔴4 Kein Type-String→Category-Mapping | `data/troop-type-category-mapping.json` (27/27 Strings, 21 Kategorien, 2 excludiert) + Fact | @source `DATA_RULES_G1.md` §5.2; `facts/troop-types/operational.troop-types.type-to-category-mapping.json` |
| 🟡5 Keine Corps-Struktur in Katalogen | Schema erzwingt exakt 3 Corps left/centre/right; Roster fuehren sie | @source `schemas/prebuilt-roster.schema.json` `corps: minItems 3 maxItems 3`; `DATA_RULES_G1.md` §2.3 |
| (Neu) Keine Schema-Validierung fuer Roster-Dateien | `schemas/prebuilt-roster.schema.json` + Schema-Fact | @source `GENERATED_SPECS.md` §Prebuilt-Roster-Schema; `facts/prebuilt-armies/operational.prebuilt-armies.roster-schema.json` |

**Nicht-G1-Gaps (verbleiben offen, kein Blocker):** 🟡6 State-Navigation (G1-Subtask), 🟡7 I5-Canvas (G1-Subtask), G2+-Fields laut §4.
@source `DATA_BRIEF_G1.md` §3 (Gaps #6, #7)

---

## 6. QUELLEN-VERZEICHNIS (in diesem Review zitiert)

| Quelle | Pfad | Stufe |
|--------|------|:---:|
| Game Vision | `GAME_VISION.md` §3, §4 | 4 |
| Army-List-Kataloge (via DATA_RULES) | `data/army-lists/*.json` | 2 |
| Prebuilt-Roster (2) | `data/prebuilt-armies/*.200pt.json` | 2 (abgeleitet) |
| Roster-Schema | `schemas/prebuilt-roster.schema.json` | 2 (abgeleitet) |
| Type→Category-Mapping | `data/troop-type-category-mapping.json` | 2 (abgeleitet) |
| Regel-Tabellen (via Mapping/DATA_RULES) | `data/tables/Table_Page_7.json`, `Table_Page_81_Top/Middle/Bottom.json` | 2 |
| Data Rules G1 | `DATA_RULES_G1.md` | Doku |
| Generated Specs | `GENERATED_SPECS.md` | 6 (Doku) |
| Product-Specs | `specs/04-product/capability-states.md`, `screen-flows.md` | 4 |
| Facts (neu) | `facts/prebuilt-armies/` (4), `facts/troop-types/operational.troop-types.type-to-category-mapping.json` | 5 |

**GESAMTURTEIL:** ✅ APPROVED — G1 (UI_PRODUCT) kann START-SCREEN und ARMY-SELECTION auf echten, validierten, quellen-rueckgefuehrten Daten bauen. Keine erfundenen Werte: alle 23 Profil-Punkte und 15 Pool-Counts gegen den Katalog verifiziert.
@source `DATA_RULES_G1.md` §3 (15/15 ✅), §4 (23/23 ✅)
