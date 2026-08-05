# VISION_DATA_REVIEW_G3 — SETUP (Initiative → Dismounting → Battle Start)

@gate: G3
@version: 1
@generated: 2026-08-05
@step: Pipeline [0.55] VISION-DATA-ABGLEICH — Ergebnis NACH AUTO-RESOLVE
@profile: STATE_MACHINE

> @game-director: GAME_VISION.md §2 (Setup-Schritte 2–9) und §3 (Daten-Reife) gegen
> Daten-Eignung (Existenz ≠ Eignung). Jede Behauptung mit @source/@table/@spec/@fact.
> Geprueft gegen: GAME_VISION.md, DATA_BRIEF_G3.md, FACT_AUDIT_G3.md, DATA_RULES_G3.md,
> GENERATED_SPECS.md sowie die neuen G3-Daten-/Schema-/Fact-Artefakte.

---

## 1. VERDICT: ✅ APPROVED

GAME_VISION.md §2 (Setup-Sequenz, Schritte 2–9) und §3 (Daten-Reife der Einheiten)
sind nach AUTO-RESOLVE [0.55] durch die **drei neuen Daten-Artefakte** gedeckt:

1. Protection/Cohesion-Mapping — `data/profile-protection-cohesion-mapping.json`
2. Terrain-Region-Modell — `data/terrain-region-model.json`
3. Army-List-Region-Mapping — `data/army-list-region-mapping.json`

Die drei in DATA_BRIEF_G3 / FACT_AUDIT_G3 identifizierten Daten-Gaps sind geschlossen
(siehe §4). Verbleibende Luecken (Roster→UnitInstance-Resolver, GameSetupState, Setup-UI)
sind **Implementierungs-Subtasks des GATE_PLAN**, KEINE Daten-Gaps (siehe §6).

@source: `GAME_VISION.md` §2, §3; `DATA_RULES_G3.md` §6 Abdeckungs-Matrix;
`FACT_AUDIT_G3.md` §6 VERDICT (163/163 Facts, 0 Blocker)

---

## 2. ABDECKUNG GAME_VISION §2 (SETUP-SEQUENZ) — Daten-Eignung je Schritt

### Schritt 2 — Initiative
| Anforderung (GAME_VISION) | Daten-Eignung | @source |
|---------------------------|---------------|---------|
| Beide wuerfeln 1D6; hoeherer Wert addiert Differenz (max +4); Gewinner waehlt Attacker/Defender + Region | Initiative-Formel `floor(Summe CV/2) + Strategist + Scouting` als Facts existent; Commander-Values/Strategist/Scouting aus Roster-Daten berechenbar | @source `GAME_VISION.md` §2 Schritt 2; @fact `facts/setup/operational.setup.initiative-calculation.json` (F49); @fact `facts/setup/operational.setup.initiative-flow.json` (F50); @fact `facts/terrain-and-setup/operational.terrain-and-setup.scouting-bonus.json` (F102); @source `DATA_BRIEF_G3.md` §2.4 (Eignung: ✅ VOLLSTÄNDIG) |

### Schritt 3 — Region (Attacker)
| Anforderung (GAME_VISION) | Daten-Eignung | @source |
|---------------------------|---------------|---------|
| Gewinner waehlt Region → bestimmt Compulsory Terrain + verfuegbare optionale Gelaendestuecke | NEU: `army-list-region-mapping.json` (Katalog-Region → Gameplay-Region, MVP); NEU: `terrain-region-model.json` `regions[].compulsoryTerrain` (5/5 gegen Table_Page_73) + `availability[]` (12×5 gegen Table_Page_74) | @source `GAME_VISION.md` §2 Schritt 3; @data `data/army-list-region-mapping.json` `entries[]`; @data `data/terrain-region-model.json` `regions`, `availability`; @table `data/tables/Table_Page_73.json`, `data/tables/Table_Page_74.json`; @fact `facts/terrain-and-setup/operational.terrain-and-setup.region-compulsory.json` (F64); @fact `facts/terrain-and-setup/operational.terrain-and-setup.region-terrain-availability.json` (F65) |

### Schritt 4 — Terrain
| Anforderung (GAME_VISION) | Daten-Eignung | @source |
|---------------------------|---------------|---------|
| 2–4 optionale Stuecke pro Spieler; Defender platziert Compulsory, dann River/Coastal (4+), dann Village (4+), dann abwechselnd, Road zuletzt, Adjustments | NEU: `terrain-region-model.json` deckt 4 Kategorien, 14 Terrain-Typen (Kategorie/Ambush/Cover), 5 Regionen + 12×5-Verfuegbarkeits-Matrix ab; Platzierungs-Regeln als Facts (F57–F72) vollstaendig | @source `GAME_VISION.md` §2 Schritt 4; @data `data/terrain-region-model.json` `categories`, `terrainTypes`, `availability`; @fact `facts/setup/operational.setup.terrain-placement-order.json` (F57); @fact `facts/terrain-and-setup/operational.terrain-and-setup.selection-rules.json` (F66); @fact `facts/terrain-and-setup/operational.terrain-and-setup.placement-dice.json` (F68); @fact `facts/terrain-and-setup/operational.terrain-and-setup.adjustment-table.json` (F71) |

### Schritt 5 — Camps
| Anforderung (GAME_VISION) | Daten-Eignung | @source |
|---------------------------|---------------|---------|
| Defender zuerst, dann Attacker; Camp an eigener Table-Edge oder neben River/Coastal; Fortified Camp ueberall in Deployment-Zone | Camp-Regeln als Facts vollstaendig (Pflicht-Camp, Platzierung, Fortifications); `Camp`-Type aus G0 passt (`id, type, position`) | @source `GAME_VISION.md` §2 Schritt 5; @fact `facts/setup/operational.setup.camps-fortifications.json` (F106); @fact `facts/terrain-and-setup/operational.terrain-and-setup.camp-placement.json` (F107); @fact `facts/terrain-and-setup/operational.terrain-and-setup.fortifications.json` (F108); @source `DATA_BRIEF_G3.md` §2.7 (Camp-Type ✅) |

### Schritt 6 — Battle Plans (PRIVAT)
| Anforderung (GAME_VISION) | Daten-Eignung | @source |
|---------------------------|---------------|---------|
| Jeder Spieler legt fest: Corps links/Mitte/rechts, Flank March, Ambush-Komposition | Battle-Plan- und Hidden-Info-Facts vollstaendig (canonical vs. playerView, PRIVAT-Modell); Flank-March-Deklarations-Facts vorhanden | @source `GAME_VISION.md` §2 Schritt 6; @fact `facts/setup/operational.setup.battle-plans.json` (F110); @fact `facts/terrain-and-setup/operational.terrain-and-setup.battle-plan.json` (F111); @fact `facts/hidden-info/operational.hidden-info.core-private-data.json` (F147); @fact `facts/hidden-info/operational.hidden-info.two-layer-model.json` (F148); @fact `facts/setup/operational.setup.flank-march.json` (F138) |

### Schritt 7 — Ambush Markers (PRIVAT)
| Anforderung (GAME_VISION) | Daten-Eignung | @source |
|---------------------------|---------------|---------|
| Max 2 (3 mit Strategist); in legalem Terrain; max 5 UD von eigener Edge (7 UD Light Troops) | Ambush-Facts vollstaendig (Platzierung, Content, Visibility-Modell); `terrain-region-model.json` liefert je Typ die Ambush-Erlaubnis (`ambush`-Spalte aus Table_Page_72 inkl. Errata) | @source `GAME_VISION.md` §2 Schritt 7; @fact `facts/setup/operational.setup.ambush-marker-placement.json` (F112); @fact `facts/terrain-and-setup/operational.terrain-and-setup.ambush-placement.json` (F117); @fact `facts/hidden-info/operational.hidden-info.ambush-marker-visibility-model.json` (F152); @data `data/terrain-region-model.json` `terrainTypes[].ambush`; @table `data/tables/Table_Page_72.json` |

### Schritt 8 — Deployment
| Anforderung (GAME_VISION) | Daten-Eignung | @source |
|---------------------------|---------------|---------|
| Abwechselnd corps-weise (Defender zuerst); Light ≤ 7 UD, andere ≤ 5 UD, nicht-Light ≥ 4 UD von Flanken | Deployment-Zonen-/Reihenfolge-/Validierungs-Facts vollstaendig; BaseProfile-Groessen aus Table_Page_7 (Kategorie→widthUd/depthUd 1:1) | @source `GAME_VISION.md` §2 Schritt 8; @fact `facts/terrain-and-setup/operational.terrain-and-setup.deployment-zone-standard.json` (F129); @fact `facts/setup/operational.setup.deployment-order.json` (F127); @fact `facts/terrain-and-setup/operational.terrain-and-setup.deployment-corps.json` (F132); @table `data/tables/Table_Page_7.json`; @source `DATA_BRIEF_G3.md` §2.2 (Base Sizes ✅ 1:1) |

### Schritt 9 — Dismounting
| Anforderung (GAME_VISION) | Daten-Eignung | @source |
|---------------------------|---------------|---------|
| Defender zuerst, dann Attacker; irreversibel | Dismounting-Facts vollstaendig (13 Facts; Abbildung deterministisch); MVP-Beschraenkung "keine Einheit dismountet" bewusst (keine Mounted→Foot-Option in Roster-Daten) | @source `GAME_VISION.md` §2 Schritt 9; @fact `facts/setup/operational.setup.dismounting-rules.json` (F135); @fact `facts/terrain-and-setup/operational.terrain-and-setup.dismounting.json` (F136); @fact `facts/setup/product.setup.dismounting-ui.json` (F137); @source `DATA_BRIEF_G3.md` §2.5 (Eignung ✅ VOLLSTÄNDIG; MVP-Hinweis) |

---

## 3. ABDECKUNG GAME_VISION §3 (Daten-Reife) — Einheiten-Felder

| GAME_VISION §3-Anforderung | Daten-Eignung | @source |
|----------------------------|---------------|---------|
| Einheiten HABEN Typ (String) | `profileType` 1:1 im Roster; wird in UnitInstance als `type` uebernommen | @source `GAME_VISION.md` §3; @source `DATA_BRIEF_G3.md` §5.1 (`type` ← `profileType` 1:1); @data `data/prebuilt-armies/*.200pt.json` Unit-Zeilen |
| Einheiten HABEN Kategorie (Enum) | `category` 1:1 im Roster (via `troop-type-category-mapping.json`); NEU: Protection/Cohesion-Mapping traegt `category` je Eintrag | @source `GAME_VISION.md` §3; @data `data/troop-type-category-mapping.json`; @data `data/profile-protection-cohesion-mapping.json` `entries[].category`; @fact `facts/troop-types/operational.troop-types.type-to-category-mapping.json` (F47) |
| Einheiten HABEN Base-Groesse (widthUd, depthUd) | `Table_Page_7` je Kategorie (12 Zeilen, 1:1) — Resolver-Feld `baseProfile` | @source `GAME_VISION.md` §3 (1.0 UD breit, 0.5/0.75/1.0/2.0 UD tief); @table `data/tables/Table_Page_7.json`; @source `DATA_BRIEF_G3.md` §2.2/§5.1 (BaseProfile ✅) |
| Einheiten HABEN Protection + Cohesion | **GAP 🔴2 GESCHLOSSEN:** NEU `profile-protection-cohesion-mapping.json` (25/25 Kampf-Profile; protection 0–3, cohesion 1–4) → `UnitInstance.protection`/`.cohesion`/`.maxCohesion` befuellbar | @source `GAME_VISION.md` §3 (Cohesion); @data `data/profile-protection-cohesion-mapping.json` `entries[]`, `coverage` (25/25); @table `data/tables/Table_Page_22.json`; @fact `facts/troop-types/operational.troop-types.protection-cohesion-mapping.json` |
| Einheiten HABEN Position (xUd, yUd) + Facing | Von Spieler im Deployment gesetzt (Pose-Default (0,0,0)); Resolver setzt KEINE Positionen (Modellgrenze) | @source `GAME_VISION.md` §3 (xUd, yUd, Facing); @source `DATA_BRIEF_G3.md` §3 Modellgrenze („Der Resolver SETZT KEINE Positionen"); @source `DATA_BRIEF_G3.md` §5.1 (`pose` ← Spieler, Default (0,0,0)) |
| Einheiten HABEN Corps-Zugehoerigkeit + Qualitaet | `corpsId` und `quality` 1:1 im Roster; Corps left/centre/right via Schema erzwungen | @source `GAME_VISION.md` §3; @schema `schemas/prebuilt-roster.schema.json` (`corps: minItems 3 maxItems 3`); @source `DATA_BRIEF_G3.md` §5.1 (`corpsId`/`quality` 1:1) |
| Spielfeld HAT Groesse (30×20 UD) | `Battlefield`-Type (`widthUd: 30, depthUd: 20`) existiert aus G0; Fact F18 | @source `GAME_VISION.md` §3 (30x20 UD); @fact `facts/standard-200/operational.standard-200.battlefield-dimensions.json` (F18); @source `DATA_BRIEF_G3.md` §2.7 (Battlefield ✅) |
| Spielfeld HAT 1–3 Gelaendestuecke (Huegel, Feld, Wald) | **GAP 🔴6 GESCHLOSSEN:** NEU `terrain-region-model.json` (14 Terrain-Typen inkl. Hill/Feld/Wood; Region→Verfuegbarkeit bestimmt Auswahl-Quota) | @source `GAME_VISION.md` §3; @data `data/terrain-region-model.json` `terrainTypes`, `availability`; @fact `facts/terrain-and-setup/operational.terrain-and-setup.terrain-region-model.json` |

---

## 4. AUTO-RESOLVE: DIE DREI GESCHLOSSENEN GAPS

| # | Gap (Quelle) | Geschlossen durch | Verifikation |
|:--:|--------------|-------------------|--------------|
| 🔴2 | Kein Protection/Cohesion-Mapping — `profileType`-Strings nicht auf Table_Page_22 abbildbar (`DATA_BRIEF_G3.md` Gap #2; `UnitInstance.protection`/`.cohesion` nicht befuellbar) | `data/profile-protection-cohesion-mapping.json` (25 Kampf-Profile, 2 excludiert) + `schemas/profile-protection-cohesion-mapping.schema.json` + Fact `operational.troop-types.protection-cohesion-mapping` | 25/25 protection+cohesion == T22-Zeilenwerte; 21/21 im Roster verwendete profileType\|category-Paare abgedeckt; Fußnoten (`[1]⁶` → 1) geparst @source `DATA_RULES_G3.md` §2.3; @source `GENERATED_SPECS.md` §Protection-Cohesion-Mapping |
| 🔴6 | Kein strukturiertes Terrain-Datenmodell — Terrain-Typen/Regionen nur Spec-Prosa (`DATA_BRIEF_G3.md` Gap #6 / §2.3) | `data/terrain-region-model.json` (4 Kategorien, 14 Terrain-Typen, 5 Regionen, 12×5-Matrix) + `schemas/terrain-region-model.schema.json` + Fact `operational.terrain-and-setup.terrain-region-model` | Werte 1:1 aus Table_Page_72/73/74 (verifiziert 14/14, 5/5, 12/12); zwei dokumentierte Abweichungen (Road-Ambush per Errata Stufe 1, Village-Ambush per Spec-Detail §village + Fact F95) @source `DATA_RULES_G3.md` §3.4/§3.6; @source `GENERATED_SPECS.md` §Terrain-Region-Modell |
| GAP-02 | Army-List-Region → Gameplay-Region Mapping fehlt — Katalog-Regionen („Ancient Period" etc.) korrespondieren NICHT mit Plain/Forest/Mountain/Desert/Steppes (`FACT_AUDIT_G3.md` GAP-02, 🔴 DATEN-GAP) | `data/army-list-region-mapping.json` (4 Army-List-IDs → je 1 Gameplay-Region) + `schemas/army-list-region-mapping.schema.json` + Fact `operational.terrain-and-setup.army-list-region-mapping` | 4/4 `catalogRegion`-Werte verbatim gegen die Army-List-`region`-Felder verifiziert @source `DATA_RULES_G3.md` §4.2; @source `GENERATED_SPECS.md` §Army-List-Region-Mapping |

**Zusatz-Dokumentation:** Alle drei Artefakte sind in `GENERATED_SPECS.md` (§Protection-Cohesion-Mapping, §Terrain-Region-Modell, §Army-List-Region-Mapping) mit Typ, Grund, Verwendung, Constraints, Facts und Schema-Pfad dokumentiert.
@source `GENERATED_SPECS.md` Zeilen 300–369

---

## 5. BEWUSSTE MVP-GRENZE: PLAIN-REGION-MAPPING ALS TIER-2

| Aspekt | Entscheidung | @source |
|--------|--------------|---------|
| `decisionLevel` | `tier2-mvp-default` — KEINE historische Autoritaet mappt die Katalog-Regionen auf die 5 Gameplay-Regionen; daher EINE Gameplay-Region ("Plain") je Armee als MVP | @data `data/army-list-region-mapping.json` `decisionLevel`, `entries[].decision`; @source `DATA_RULES_G3.md` §4.1; @source `DATA_BRIEF_G3.md` §2.6 („Für MVP: 'Ancient Period' → Plain") |
| Empfehlungs-Herkunft | Option 3 der FACT_AUDIT-Empfehlung (alle 6 Roster auf "Plain" fuer den Golden-Thread-Durchlauf) — @planner-Option, im AUTO-RESOLVE umgesetzt | @source `FACT_AUDIT_G3.md` §7 Empfehlung Option 3; @source `FACT_AUDIT_G3.md` GAP-02 (🔴) |
| MVP-Klasse | VOLL fuer G3 (ein Region-Default pro Armee — GAME_VISION §2 Schritt 3 spielbar); volle Region-Auswahl = PASS_2 | @data `data/army-list-region-mapping.json` `notes[0]`; @source `GENERATED_SPECS.md` §Army-List-Region-Mapping (Constraints) |
| Verantwortung | Entscheidung ist dokumentiert, nicht erfunden: kein historisches Mapping behauptet; PASS_2 vermerkt | @source `DATA_RULES_G3.md` §8 („Region-Mapping ist explizit als TIER-2-MVP-Entscheidung gekennzeichnet"); @source `GENERATED_SPECS.md` §Army-List-Region-Mapping („kein erfundenes historisches Mapping") |
| Datenfluss | Region (Plain) → `terrain-region-model.json` `regions[].compulsoryTerrain` (Field) + `availability[]` (Plain-Spalte) → Terrain-Auswahl regelkonform | @data `data/terrain-region-model.json` `regions` (Plain→Field), `availability` (Plain-Spalten); @source `GAME_VISION.md` §2 Schritt 3 |

---

## 6. VERBLEIBENDE RESOLVER/STATE/UI = IMPLEMENTIERUNG, KEIN DATEN-GAP

Der VISION-DATA-ABGLEICH [0.55] prueft **Daten-Eignung**. Was weiterhin fehlt, sind Code-Artefakte
(Engine-Funktionen, State-Types, UI-Screen) — diese sind **Subtask-Material fuer GATE_PLAN_G3**,
nicht offene Daten-Luecken:

| # | Fehlend | Klassifizierung | @source |
|:--:|---------|-----------------|---------|
| 🔴1 | Roster→UnitInstance-Resolver `resolveRosterToUnits(roster, baseTable, protCohTable)` | **Code-Gate** — nutzt die neuen Daten (Mapping-Artefakt #1 + Table_Page_7); Modellgrenze definiert (count→N Instanzen, stabile IDs `{corpsId}-{entryName}-{n}`, setzt KEINE Positionen) | @source `DATA_RULES_G3.md` §6 („🔴1 ... — Code-Gate (nutzt Artefakt #1 + T7)"); @source `DATA_BRIEF_G3.md` §3 Modellgrenze; @source `DATA_BRIEF_G3.md` §7 Critical Path #1–2 |
| GAP-03 | Terrain-Groessen-Defaults je Typ (z.B. Wood = 4×5 UD) | **Implementierungs-Detail** — kein Fact-Gap; Groessen-Constraint (6-UD-Kreis, 2×3-UD-Rechteck) steckt als `sizeConstraint` im Terrain-Modell; konkrete Default-Masse werden in `src/constants` gesetzt, KEINE erfundenen Werte | @source `FACT_AUDIT_G3.md` §4.3 („🟡 IMPLEMENTIERUNG. Kein Fact-Gap"); @source `DATA_RULES_G3.md` §6 (GAP-03 → „🔸 KEIN Daten-Artefakt nötig"); @data `data/terrain-region-model.json` `sizeConstraint` |
| — | `GameSetupState` + Sub-Types (`TerrainPiece`, `DeploymentState`, `BattlePlan`, `AmbushMarker`, `SetupPhase`) | **Domain-Types (Code)** — `DATA_BRIEF_G3.md` §2.8/§4.3 stellt fest: „❌ KEIN SCHEMA ... G3 muss diese Types definieren" — Types sind TS-Code, kein Daten-Artefakt | @source `DATA_BRIEF_G3.md` §2.8 (NEU-Type-Liste), §4.3, Gap #3/#4 |
| — | Setup-Actions + Reducer (`CALCULATE_INITIATIVE`, `ROLL_INITIATIVE`, `CHOOSE_ROLE`, ...) | **State-Code** — Action-Namen sind bereits als Facts dokumentiert (F51) | @fact `facts/setup/operational.setup.initiative-actions.json` (F51); @fact `facts/setup/operational.setup.deployment-actions.json` (F128); @source `DATA_BRIEF_G3.md` Gap #5 |
| — | Engine-Resolver (Initiative, Terrain, Dismounting) | **Engine-Code** — Regelwerte als Facts/Tabellen vorhanden; MVP: Dismounting „keine Einheit dismountet" + `dismountResolver()`-Stub, Strategist-Bonus MVP-ohne | @source `DATA_BRIEF_G3.md` §2.5/§7/§8 Fallstrick 12; @fact `facts/setup/operational.setup.initiative-calculation.json` (F49); @fact `facts/setup/operational.setup.dismounting-rules.json` (F135) |
| — | Setup-SCREEN (Canvas, 30×20 UD, Grid, Terrain-Rendering, Unit-Platzierung) | **UI-Code** — I12/I13-Verdrahtung via Intent→Resolver→Reducer→State→UI | @source `DATA_BRIEF_G3.md` Gap #7, §7 (UI #9–12); @fact `facts/data-flow/operational.data-flow.core-sequence.json` (F05); @source `AGENTS.md` I12/I13 |

**Abgrenzungs-Prinzip:** Roster→UnitInstance, Setup-State-Types, Reducer, Terrain-/Initiative-/Dismounting-Engine und der Setup-Screen sind **GATE_PLAN-Subtasks** — sie werden in [1] @planner eingeplant und in [3.x] implementiert. Der VISION-DATA-ABGLEICH ist damit abgeschlossen: Es gibt **keine offenen Daten-Luecken mehr**, die G3 blockieren.
@source `DATA_BRIEF_G3.md` §7 (Implicationen für G3-Subtasks); @source `AGENTS.md` §[0.55]/§[1]

---

## 7. FACT-ABDECKUNG (Sicherheitsnetz)

| Pruefung | Ergebnis | @source |
|----------|----------|---------|
| Benoetigte Facts existieren | 163/163 benoetigte factIds vorhanden, alle `source-locked` | @source `FACT_AUDIT_G3.md` §6 VERDICT |
| Quellen-Konsistenz (Stichproben) | 9/10 Match; 1 dokumentarischer Notation-Hinweis (GAP-01: Strategist-CV +2 vs. +3 — Fact korrekt, CV- vs. Bonus-Trennung fuer Initiative-Engine entscheidend) | @source `FACT_AUDIT_G3.md` §3, §4.1 |
| Offene Fact-Mismatches mit G3-Relevanz | 0 — alle G0/G1/G2-Issues behoben oder non-blocking | @source `FACT_AUDIT_G3.md` §4.5; @source `FACT_MISMATCH_LOG.md` |
| Neue Facts (AUTO-RESOLVE) | 3 — `operational.troop-types.protection-cohesion-mapping`, `operational.terrain-and-setup.terrain-region-model`, `operational.terrain-and-setup.army-list-region-mapping` | @source `DATA_RULES_G3.md` §1 Artefakte 7–9; @source `facts/troop-types/operational.troop-types.protection-cohesion-mapping.json`; @source `facts/terrain-and-setup/operational.terrain-and-setup.terrain-region-model.json`; @source `facts/terrain-and-setup/operational.terrain-and-setup.army-list-region-mapping.json` |
| Historische Mismatch-Kandidaten (neue Artefakte) | 2 dokumentierte Abweichungen (Road-Ambush per Errata Stufe 1, Village-Ambush per Spec-Detail) — offengelegt, Kandidaten fuer FACT_MISMATCH_LOG sofern @rules-reviewer bestaetigt | @source `DATA_RULES_G3.md` §3.4, §8; @source `GENERATED_SPECS.md` §Terrain-Region-Modell (Dokumentierte Abweichungen) |

---

## 8. QUELLEN-VERZEICHNIS (in diesem Review zitiert)

| Quelle | Pfad | Stufe |
|--------|------|:---:|
| Game Vision | `GAME_VISION.md` §2 (Schritte 2–9), §3, §4 | 4 |
| Data Brief G3 | `DATA_BRIEF_G3.md` (§2.2–§2.8, §3, §5, §7, §8) | Gate-Artefakt |
| Fact Audit G3 | `FACT_AUDIT_G3.md` (§3–§7, GAP-01–GAP-04, VERDICT) | Gate-Artefakt |
| Data Rules G3 | `DATA_RULES_G3.md` (§1–§8, Abdeckungs-Matrix) | Gate-Artefakt |
| Generated Specs | `GENERATED_SPECS.md` (§Protection-Cohesion-Mapping, §Terrain-Region-Modell, §Army-List-Region-Mapping) | 6 (Doku) |
| Regel-Tabellen | `data/tables/Table_Page_7.json`, `Table_Page_22.json`, `Table_Page_72.json`, `Table_Page_73.json`, `Table_Page_74.json` | 2 |
| Type→Category-Mapping | `data/troop-type-category-mapping.json` | abgeleitet 2 |
| NEU: Protection/Cohesion-Mapping | `data/profile-protection-cohesion-mapping.json` + `schemas/profile-protection-cohesion-mapping.schema.json` + Fact | 2 / abgeleitet 2 / 5 |
| NEU: Terrain-Region-Modell | `data/terrain-region-model.json` + `schemas/terrain-region-model.schema.json` + Fact | 2 / abgeleitet 2 / 5 |
| NEU: Army-List-Region-Mapping | `data/army-list-region-mapping.json` + `schemas/army-list-region-mapping.schema.json` + Fact | abgeleitet 2 / 5 |
| Army-List-Kataloge | `data/army-lists/*.json` (`region`-Felder) | 2 |
| Prebuilt-Roster | `data/prebuilt-armies/*.200pt.json` (6 valide) | 2 |
| Facts | `facts/setup/`, `facts/terrain-and-setup/`, `facts/troop-types/`, `facts/standard-200/`, `facts/command-and-cp/`, `facts/hidden-info/`, `facts/data-flow/` (163 G3-relevante) | 5 |
| Roster-Schema | `schemas/prebuilt-roster.schema.json` | abgeleitet 2 |
| Specs | `specs/01-regelwerk/terrain-and-setup.md` (§terrain-categories, §terrain-size-and-shape, §terrain-table, §terrain-selection, §village, §roads) | 4 |
| Types | `src/domain/types.ts` (Protection-Type 0\|1\|2\|3, Category-Enum) | 7 |

---

## 9. GESAMTURTEIL

**✅ APPROVED — G3 (SETUP, STATE_MACHINE) kann die Setup-Sequenz (GAME_VISION §2 Schritte 2–9)
auf echten, validierten, quellen-rueckgefuehrten Daten bauen.** Die drei Daten-Gaps
(Protection/Cohesion-Mapping, Terrain-Datenmodell, Region-Mapping) sind durch AUTO-RESOLVE
mit 3 Daten-Artefakten + 3 Schemas + 3 Facts geschlossen und maschinell gegen die
autoritativen Tabellen (Stufe 2) verifiziert. Das Plain-Region-Mapping ist bewusst als
TIER-2-MVP-Entscheidung dokumentiert (PASS_2 fuer volles historisches Mapping). Resolver,
Setup-State-Types, Reducer und Setup-Screen sind Implementierungs-Subtasks des GATE_PLAN —
keine offenen Daten-Luecken.

@source: `GAME_VISION.md` §2–3; `DATA_BRIEF_G3.md` §10 FAZIT; `FACT_AUDIT_G3.md` §6 VERDICT;
`DATA_RULES_G3.md` §6 Abdeckungs-Matrix; `GENERATED_SPECS.md` §Army-List-Region-Mapping

`VISION-DATA-ABGLEICH: APPROVED`
`G3 DATA-/VISION-RESOLVE: abgeschlossen; @planner-Pipeline kann starten.`
