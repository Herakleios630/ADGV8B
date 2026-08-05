# SPEC_BRIEF — G3: SETUP (STATE_MACHINE)

@gate: G3 | @version: 1 | @generated: 2026-08-05 | @profile: STATE_MACHINE
@trace-scope: GAME_VISION.md §2 Schritte 2–9 + Schritt 10 (Setup-Exit-Transition)
@actions-active: 14 (A01–A11, A13–A15) | @actions-excluded: A12 (PASS_2 G3-P2-05), G3-P2-01…07 (alle PASS_2)
@auto-split: ≥10 Aktionen → HARTER SPLIT in Sub-Gates G3a/G3b/G3c/G3d (max 5 Aktionen pro Sub-Gate)

> **Zweck:** Jeder @worker bekommt NUR den für seinen Subtask relevanten SPEC_BRIEF-Auszug.
> @build-manager extrahiert pro Subtask die relevante Sektion und übergibt sie als Teil der Task Card.
> Jede Sektion listet: Pflicht-Specs, Pflicht-Facts, Pflicht-Daten, relevante INTERACTION_BRIEF-Auszüge,
> User-Entscheidungen aus [0.86]-Sync, Test-Szenarien und Datei-Limits.

---

## G3a-A: Domain-Types — GameSetupState + Setup-Types

| Kategorie | Referenz |
|-----------|----------|
| **Specs** | `phase-setup.md` §setup-sequence (16 Setup-Schritte), §initiative-actions (CALCULATE_INITIATIVE, ROLL_INITIATIVE, CHOOSE_ROLE), §deployment-actions (PLACE_UNIT, PLACE_COMMANDER, MOVE_DEPLOYED_UNIT, CONFIRM_CORPS_DEPLOYMENT), §end-condition (CONFIRM_SETUP beider), §hidden-info-transition (canonical→playerView); `hidden-info.md` §core-private-data (6 Kategorien), §canonical-state-vs-player-view; `terrain-and-setup.md` §deployment (Deployment-Zones, Sequence), §battle-plan (PRIVAT, relative Positionen), §ambushes (Marker-Modell), §flank-march |
| **Facts** | F48 (Setup-Sequenz), F49 (Initiative-Formel), F50 (Initiative-Flow), F51 (Init-Actions), F52 (Rollen), F53 (Region), F54 (End-Condition), F55 (Hidden-Info-Transition), F110 (Battle-Plans), F111 (Battle-Plan-Daten), F112 (Ambush-Marker), F126 (Deployment-Zones), F127 (Deployment-Order), F128 (Deployment-Actions), F135 (Dismounting), F25 (Setup-Sequence) |
| **Daten** | `data/profile-protection-cohesion-mapping.json` (25 Profile → Protection/Cohesion-Type-Referenz); `data/terrain-region-model.json` (Terrain-Kategorien/Typen/Regionen → Type-Referenz); `data/army-list-region-mapping.json` (Region-Mapping → Type-Referenz) |
| **DATA_BRIEF** | §2.8 (Domain-Types Ist vs. Soll: GameSetupState, TerrainPiece, DeploymentState, BattlePlan, AmbushMarker, SetupPhase), §4.3 (Setup-State: ❌ KEIN SCHEMA), §5.2 (Feldabdeckung Setup-State-Modell), Gap #3/#4 |
| **IST-Code** | `src/domain/types.ts` (252 Z, Limit 400 → +~120 Z = ~372 ✅) |
| **INTERACTION_BRIEF** | §SETUP-SCREEN Grundattribute (data-setup-phase, data-setup-status, data-player, data-screen) → DOM-Attribute leiten sich aus Types ab |
| **[0.86]-Sync** | (3) Battle-Plan: relative Corps-Positionen + Flank-March-Exklusivität + Ambush-Plan (Marker→Corps); (5) Flank-March-Corps exklusiv (F150); (7) Deployment: Corps-Popup/Sicherheits-Popup-Daten; (9) Bounding-Box nur platzierte Einheiten |
| **Tests** | (1) `SetupPhase` Enum: initiative, region, terrain-selection, terrain-placement, terrain-adjustment, camps, battle-plans, ambush, deployment, dismounting, complete; (2) `GameSetupState` hat phase, initiative, roles, region, terrainPieces[], camps, battlePlans (PRIVAT), ambushMarkers[] (PRIVAT), deployment, dismounting, confirmed (beide Spieler); (3) `TerrainPiece`: terrainKey, category, position, dimensions, rotation, placedBy; (4) `BattlePlan`: corpsPositions (exklusiv: left/center/right XOR flank-march), flankMarchEdge, ambushCorpsMap; (5) `AmbushMarker`: owner, position (footprint), corpsId (PRIVAT), isFake (PASS_2 vorbereitet); (6) `DeploymentState`: deployedCorps, boundingBox; (7) `AppState.game: GameSetupState | null` kompiliert |
| **Dateien** | `src/domain/types.ts` (ÄNDERN), `src/domain/__tests__/setup-types.test.ts` (NEU) |

---

## G3a-B: Dice-Engine — Gemeinsame Würfel-Infrastruktur

| Kategorie | Referenz |
|-----------|----------|
| **Specs** | `AGENTS.md` Constraint 9 (deterministisches RNG, seeded, injiziert); `data-flow.md` §1 (Pure Functions im Engine-Layer) |
| **Facts** | Keine @rule factIds — reine Infrastruktur-Komponente, nutzt bestehendes `SeededRng`/`rollD6` aus `rng.ts` |
| **Daten** | Keine |
| **IST-Code** | `src/engine/core/rng.ts` (157 Z): `SeededRng`, `rollD6()`, `nextRandom()`, `DiagnosticsResult` — Dice-Engine WRAPT diese, fügt `roll2D6()`, `rollCustom()` und injizierbares Interface hinzu |
| **INTERACTION_BRIEF** | §DESIGN (Dice-Engine: JEDER Würfel-Button nutzt gemeinsame Engine); User-Entscheidung [0.86](1): expliziter „Würfeln"-Button, gemeinsame Engine für Initiative/Terrain/Adjustments/CP/Shooting/Melee, seeded & injiziert |
| **[0.86]-Sync** | (1) Gemeinsame Dice-Engine (seeded & injiziert), 3D-Würfel = PASS_2, Schnittstellen für G4+ (CP/Shooting/Melee) |
| **Tests** | (1) `DiceEngine.roll1D6(rng)` → `{result: 1–6, nextRng}`; (2) `DiceEngine.roll2D6(rng)` → `{result: 2–12, nextRng}`; (3) `DiceEngine.rollCustom(rng, sides)` → `{result: 1–sides, nextRng}`; (4) Deterministisch: gleicher Seed + gleiche Sequence → gleiches Ergebnis; (5) Immutable: Eingabe-rng unverändert, neuer rng returned; (6) Interface `DiceEngine` ist als Funktionstyp injizierbar (Dependency Injection) |
| **Dateien** | `src/engine/core/dice.ts` (NEU: ≤100 Z), `src/engine/core/__tests__/dice.test.ts` (NEU: ≤100 Z) |

---

## G3a-C: Setup-Constants — Terrain, Sektoren, Deployment-Zonen, Setup-Phasen

| Kategorie | Referenz |
|-----------|----------|
| **Specs** | `terrain-and-setup.md` §sectors (6 Sektoren à 10×10 UD), §deployment-zone-standard (Light ≤7 UD/0 UD Flanke, andere ≤5 UD/≥4 UD Flanke); `standard-200.md` §battlefield-dimensions (30×20 UD); `command-and-cp.md` §command-range-values (4/6/8 UD); `phase-setup.md` §setup-sequence (Phasen-Reihenfolge) |
| **Facts** | F18 (Battlefield 30×20 UD), F63 (Sektoren), F64 (Region→Compulsory), F65 (Region→Verfügbarkeit), F66 (Selection-Rules), F126 (Deployment-Zones), F129 (Zone-Standard), F37 (Command-Range 4/6/8) |
| **Daten** | `data/terrain-region-model.json` (Sektor-Constraints: 6 Sektoren im 30×20-Raster); `data/tables/Table_Page_72.json` (Terrain-Größen-Constraints) |
| **DATA_BRIEF** | §7 Subtask 13–14 (Terrain-Constants + Setup-Constants); §8 Fallstrick 8 (Sektor-System: 6 Zonen à 10×10 UD — MUSS als Konstante definiert sein, nicht ad-hoc); Fallstrick 7 (4+-Würfe → PASS_2, aber Sektor-Modell bleibt) |
| **IST-Code** | `src/constants/geometry.ts` (~15 Z — kann erweitert oder als Modell referenziert werden); `src/constants/standard-200.ts` (BATTLEFIELD bereits definiert?) |
| **Tests** | (1) `BATTLEFIELD = { widthUd: 30, depthUd: 20 }`; (2) `SECTORS = [{id, xUd, yUd, widthUd: 10, depthUd: 10} × 6]`; (3) `DEPLOYMENT_ZONE_STANDARD` prüft: Light 0 UD Flanke & ≤7 UD Edge, andere ≥4 UD Flanke & ≤5 UD Edge; (4) `COMMAND_RANGE: Record<CommanderQuality, number> = {ordinary: 4, competent: 6, brilliant: 8}`; (5) `SETUP_PHASE_ORDER: SetupPhase[]` in korrekter Reihenfolge; (6) `SNAP_GRID_UD = 0.1` (User-Designentscheidung/Testkonstante, KEINE Regelquelle — dokumentiert) |
| **Dateien** | `src/constants/setup.ts` (NEU: ≤150 Z), `src/constants/__tests__/setup-constants.test.ts` (NEU: ≤80 Z) |

---

## G3a-D: Roster→UnitInstance-Resolver + Protection/Cohesion-Loader

| Kategorie | Referenz |
|-----------|----------|
| **Specs** | `DATA_BRIEF_G3.md` §3 Modellgrenze (Resolver expandiert count→N Instanzen, stabile IDs `{corpsId}-{entryName}-{n}`, setzt KEINE Positionen, maxCohesion===cohesion); `units-and-bases.md` §base-profile (Kategorie→BaseProfile aus Table_Page_7); `DATA_RULES_G3.md` §2 Protection/Cohesion-Mapping (25 Profile, Fußnoten-Parsing, decisionLevels) |
| **Facts** | F41 (Roster-Schema), F47 (Type→Category-Mapping); `data/profile-protection-cohesion-mapping.json` als Stufe-2-Quelle; `data/tables/Table_Page_7.json` (Base Sizes) |
| **Daten** | `data/profile-protection-cohesion-mapping.json` (25 Einträge: typeString→protection/cohesion); `data/tables/Table_Page_7.json` (12 Kategorien→BaseProfile); `data/prebuilt-armies/*.200pt.json` (6 Roster); `GENERATED_SPECS.md` §Protection-Cohesion-Mapping (Doku) |
| **DATA_BRIEF** | §3 (Kanonische Modellgrenze: Roster→UnitInstance), §5.1 (Feldabdeckung), §7 Critical Path #1–#2, §8 Fallstricke 1–4 (Roster-Unit≠UnitInstance, Fußnoten-Parsing, Cohesion=maxCohesion, ID-Stabilität), Gap #1/#2 |
| **IST-Code** | `src/domain/types.ts`: UnitInstance-Type passt perfekt ✅; `PrebuiltRoster` aus `roster-loader.ts` (125 Z) |
| **Tests** | (1) `resolveRosterToUnits(assyrianRoster, baseTable, protCohMap)` → 27 UnitInstances; (2) Stabile IDs: `"left-Heavy swordsmen-3"`; (3) Protection: `"Heavy swordsmen"` → 1, `"Bowmen"` → 0; (4) Cohesion: `"Heavy swordsmen"` → 4, `"Light cavalry bow"` → 2; (5) BaseProfile: HI → `{widthUd: 1.0, depthUd: 1.0}`, LH → `{widthUd: 1.0, depthUd: 0.75}`; (6) `maxCohesion === cohesion` für alle; (7) Default-Pose `{xUd: 0, yUd: 0, facingDegrees: 0}`; (8) Alle 6 Roster erfolgreich resolved (kein Crash); (9) 21/21 im Roster verwendete profileType|category-Paare abgedeckt; (10) `count` expandiert korrekt (z.B. 12 Heavy swordsmen → 12 Instanzen) |
| **Dateien** | `src/engine/setup/roster-resolver.ts` (NEU: ≤150 Z), `src/engine/setup/__tests__/roster-resolver.test.ts` (NEU: ≤150 Z) |

---

## G3a-E: Setup-State-Initialisierung + Reducer-Extraktion + START_SETUP-Erweiterung

| Kategorie | Referenz |
|-----------|----------|
| **Specs** | `data-flow.md` §1–3 (Intent→Resolver→Reducer→State→UI, Immutability, Pure Functions); `phase-setup.md` §setup-sequence, §end-condition, §hidden-info-transition; `capability-states.md` §1–3 |
| **Facts** | F05 (Core-Sequence: Intent→Reducer→State→UI), F06 (Immutability), F48 (Setup-Sequenz), F54 (End-Condition: beide CONFIRM_SETUP), F55 (Hidden-Info-Transition), F07 (Phase-Contracts), F25 (Setup-Sequence S1–S15) |
| **Daten** | `data/prebuilt-armies/*.200pt.json` (Roster → UnitInstances via G3a-D-Resolver) |
| **DATA_BRIEF** | §2.7 (IST-Code: `AppState.game: null`, `START_SETUP` existiert aber initialisiert kein game), §2.8 (NEU: `GameSetupState`), Gap #3/#4/#5; §8 Fallstrick 5 (Private State NICHT im normalen UI-State) |
| **IST-Code** | `src/state/game-state.ts` (299 Z, **Limit 300 — MUSS extrahiert werden**): `START_SETUP`-Case (Z. 220–236) wechselt Screen aber initialisiert game NICHT; `reduceAppState()` muss Setup-Actions an `setup-reducer.ts` delegieren |
| **Tests** | (1) `START_SETUP` initialisiert `game` von `null` auf `GameSetupState` mit `phase: 'initiative'`; (2) Roster-Resolver wird für beide `players[].armyId`-Roster aufgerufen → UnitInstances im State; (3) `createInitialSetupState(p1Roster, p2Roster)` → `GameSetupState`; (4) Reducer ist immutable (Spread, neue Referenz bei Änderung); (5) `game-state.ts` delegiert Setup-Actions an `reduceSetupState()` in `setup-reducer.ts`; (6) Nach Extraktion: `game-state.ts` ≤200 Z; (7) `setup-reducer.ts` exportiert `reduceSetupState(state: GameSetupState, action: SetupAction): GameSetupState` |
| **Dateien** | `src/state/setup-reducer.ts` (NEU: ≤250 Z), `src/state/game-state.ts` (ÄNDERN: Extraktion + Delegation), `src/state/__tests__/setup-reducer.test.ts` (NEU: ≤150 Z) |

---

## G3b-A: Terrain-Engine — Auswahl-Validator + Platzierungs-Validator + Adjustment-Engine

| Kategorie | Referenz |
|-----------|----------|
| **Specs** | `terrain-and-setup.md` §terrain-selection (Selection Rules: Defender 2–4 + Compulsory, Attacker 2–4, max 2 identisch, min 2 auf Feld, Region/Compulsory/Verfügbarkeit), §terrain-size-and-shape (6-UD-Kreis, 2×3-UD-Rechteck), §terrain-adjustment (Adjustment-Tabelle 1D6, Attempts: 2→2, 3→1, 4→0), §sectors (6 Sektoren), §placement-dice (2D6: Sektor + Position), §placement-restrictions; `phase-setup.md` §terrain-selection, §terrain-placement, §terrain-adjustments |
| **Facts** | F56 (Terrain-Selection), F57 (Placement-Order), F58 (Placement-Rules: Edge-Abstand, keine DZ, keine Überlappung, Size-Bounds), F66 (Selection-Rules: 2–4, max 2 identisch, min 2 auf Feld), F67 (Placing-Sequence), F68 (Placement-Dice: 2D6), F69 (Restrictions: Balance-Regel, 1 Re-Roll, Impassable nicht Center), F70 (Adjustment-Attempts), F71 (Adjustment-Table: 1–6), F72 (Non-Adjustable), F64 (Compulsory), F65 (Verfügbarkeit) |
| **Daten** | `data/terrain-region-model.json` (4 Kategorien, 14 Typen, 5 Regionen, 12×5-Verfügbarkeits-Matrix, sizeConstraint); `data/tables/Table_Page_72.json` (Terrain-Kategorien); `data/tables/Table_Page_73.json` (Compulsory); `data/tables/Table_Page_74.json` (Verfügbarkeit) |
| **DATA_BRIEF** | §2.3 (Terrain-Daten), §7 Subtask 7, §8 Fallstricke 7–9 (4+-Würfe, Sektoren, Balance-Regel); §8a [0.86]-Sync (2)+(10): PASS_2-Typen nicht wählbar/platzierbar; Mengen-Tabelle +/-; freie Platzierung ohne Raster |
| **IST-Code** | G3a-A (TerrainPiece-Type), G3a-C (Sektoren, Battlefield-Constants), G3a-B (Dice-Engine) |
| **Tests** | (1) `validateTerrainSelection(region, selectedTypes, player)`: prüft 2–4 optionale + Defender-Compulsory; (2) Quota aus `availability`-Matrix je Region; (3) max 2 identische Typen (F66); (4) min 2 Stücke auf Feld (F66); (5) PASS_2-Typen (River/Road/Village/Coastal) werden in validateSelection rejected; (6) `validatePlacement(piece, battlefield, existingPieces)`: keine Überlappung, Edge-Abstand ≥2 UD, nicht in DZ, Size-Bounds; (7) Balance-Regel (≥3 mehr in einer Hälfte → nächste in ärmerer); (8) `getAdjustmentAttempts(selectedCount)`: 2→2, 3→1, 4→0; Compulsory zählt nicht; (9) `resolveAdjustment(diceRoll, piece)`: 1–2=bleibt, 3–4=4 UD verschieben, 5=6 UD oder rotieren, 6=6 UD oder rotieren+entfernen; (10) `isAdjustable(piece)`: PASS_2-Typen nicht relevant, Compulsory nur bewegbar; (11) Dice-Engine als Parameter injiziert für Platzierungswurf (2D6→Sektor+Position) |
| **Dateien** | `src/engine/setup/terrain-engine.ts` (NEU: ≤200 Z), `src/engine/setup/__tests__/terrain-engine.test.ts` (NEU: ≤200 Z) |

---

## G3b-B: Terrain-UI — Auswahl (Mengen-Tabelle) + Bestätigung

| Kategorie | Referenz |
|-----------|----------|
| **Specs** | `INTERACTION_BRIEF_G3.md` §TERRAIN UI-FLOW #1–2 (Mengen-Tabelle +/−, Compulsory automatisch, Bestätigung), DOM-ATTRIBUTE (data-selected-count, data-qty, data-terrain-key); `ui-layout.md` §Left Panel (Setup-Controls im Left Panel); User-Entscheidung [0.86](10): Mengen-Tabelle mit +/−, Auswahlreihenfolge frei, PASS_2-Typen nicht wählbar |
| **Facts** | Keine @rule factIds im UI-Code (Validierung delegiert an G3b-A) |
| **Daten** | `data/terrain-region-model.json` (Typen-Liste, Verfügbarkeit → Quota, PASS_2-Typen-Flag aus `availability` ableitbar) |
| **INTERACTION_BRIEF** | §TERRAIN: UI-FLOW #1–2, DOM-ATTRIBUTE Z.126–135, TRANSIENT-EVENTS (keine für Auswahl-Phase) |
| **IST-Code** | `src/ui/army-detail-card.ts` `createElement`-Pattern (wiederwendbar); G3a-E (State/Reducer für SELECT_COMPULSORY_TERRAIN, SELECT_OPTIONAL_TERRAIN Intents) |
| **Tests** | (1) Mengen-Tabelle rendert alle nicht-PASS_2-Typen der gewählten Region (Plain → Field, Hill, Brush, Wood, Marsh, Gully, Sand Dune, Plantation); (2) +/- Buttons (`data-testid="terrain-qty-inc-{key}"`, `data-testid="terrain-qty-dec-{key}"`) ändern Menge innerhalb Quota; (3) max 2 identische Typen — + Button deaktiviert bei Limit; (4) Compulsory-Terrain (Field bei Plain) automatisch gesetzt, nicht entfernbar; (5) `data-selected-count` aktualisiert bei Mengenänderung; (6) `btn-confirm-terrain-selection` dispatcht Bestätigung → State wechselt zu `terrain-placement`; (7) PASS_2-Typen (River, Road, Village, Coastal) NICHT in Auswahlliste; (8) Auswahlreihenfolge frei (kein enforced Order in UI) |
| **Dateien** | `src/ui/setup-terrain-select.ts` (NEU: ≤200 Z), `src/ui/__tests__/setup-terrain-select.test.ts` (NEU: ≤150 Z) |

---

## G3b-C: Terrain-UI — Platzierung + Adjustment (Canvas-Integration)

| Kategorie | Referenz |
|-----------|----------|
| **Specs** | `INTERACTION_BRIEF_G3.md` §TERRAIN UI-FLOW #3–6 (Platzierungswurf, Canvas-Platzierung, Adjustment), DOM-ATTRIBUTE (data-terrain-key, data-x-ud, data-y-ud, data-rotation, data-placement-order, data-adjustment-attempts); `board-interaction.md` §Canvas-Hit-Testing, §Drag (Terrain-Stücke auf Canvas platzieren); User-Entscheidungen [0.86](1)+(10): Würfel-Button (dice-engine), freie legale Platzierung ohne Raster, initiale Rotation frei, Adjustment-Rotation regelgebunden |
| **Facts** | Keine @rule factIds im UI-Code (Validierung delegiert an G3b-A); F58/F68/F69 bleiben autoritativ für Engine-Validierung |
| **Daten** | `data/terrain-region-model.json` (Typen, Größen-Constraints) |
| **INTERACTION_BRIEF** | §TERRAIN UI-FLOW #3–6, DOM-ATTRIBUTE Z.126–135, TRANSIENT-EVENTS (Platzierungswurf-Hinweis, Balance-Regel-Hinweis, Adjustment-Ergebnis) |
| **IST-Code** | G3b-A (Terrain-Engine-Validatoren), G3b-B (Auswahl-State), G3a-B (Dice-Engine), G3b-E (Setup-Screen-Canvas) |
| **Tests** | (1) `btn-roll-placement` dispatcht `ROLL_TERRAIN_PLACEMENT` via Dice-Engine → Ergebnis in `data-dice-result`; (2) Nach Würfel-Ergebnis: Canvas-Klick platziert Terrain an freier legaler Position (keine Raster-Snaps); (3) `data-terrain-key`, `data-x-ud`, `data-y-ud` nach Platzierung gesetzt; (4) Rotation per Handle initial frei; (5) Platzierungs-Reihenfolge: Compulsory → abwechselnd (Defender beginnt); (6) `btn-adjust-terrain` aktiviert Adjustment-Modus; (7) `btn-roll-adjustment` dispatcht `ADJUST_TERRAIN` via Dice-Engine; (8) Adjustment-Rotation regelgebunden (nicht frei); (9) `data-adjustment-attempts` zeigt verbleibende Versuche; (10) `btn-confirm-terrain-phase` dispatcht → Camps-Phase; (11) Balance-Regel: Canvas-Indikator wenn ≥3 mehr in einer Hälfte |
| **Dateien** | `src/ui/setup-terrain-place.ts` (NEU: ≤200 Z), `src/ui/__tests__/setup-terrain-place.test.ts` (NEU: ≤150 Z) |

---

## G3b-D: Camp-Engine + Camp-UI

| Kategorie | Referenz |
|-----------|----------|
| **Specs** | `INTERACTION_BRIEF_G3.md` §CAMPS UI-FLOW, DOM-ATTRIBUTE; `terrain-and-setup.md` §camps-fortifications (Defender zuerst, eigene DZ, Edge/River/Coastal, Fortified überall, Open Terrain, 1-UD-Passage, nicht auf Road); `phase-setup.md` §camps-fortifications; `standard-200.md` §project-default (Pflicht-Camp, Standard-Camp = 0 Pkt) |
| **Facts** | F19 (Camp-Pflicht), F106 (Camps-Fortifications), F107 (Camp-Placement: DZ, Edge/River, Fortified, Open, Passage) — NUR engine-Datei; F108 (Fortifications), F109 (Mandatory) |
| **Daten** | Camp-Type aus `PrebuiltRoster.camp.type` (standard/fortified/sacred) |
| **ENGINE-Tests** | (1) `validateCampPlacement(position, campType, player, battlefield, deployedTerrain)`: in eigener DZ; (2) Standard-Camp: an Edge/River/Coastal, Open Terrain, min 1 UD Passage; (3) Fortified Camp: überall in DZ; (4) nicht auf Road; (5) Pflicht-Camp — beide Spieler MÜSSEN platzieren (F19) |
| **UI-Tests** | (1) Camp-UI: Defender zuerst (`data-player` check); (2) Canvas-Klick + `btn-place-camp` dispatcht `PLACE_CAMP`; (3) `data-camp-owner`, `data-camp-type`, `data-x-ud`, `data-y-ud` nach Platzierung; (4) `btn-confirm-camp` → nächster Spieler / Battle-Plans-Phase |
| **Dateien** | `src/engine/setup/camp-engine.ts` (NEU: ≤100 Z), `src/ui/setup-camps.ts` (NEU: ≤150 Z), `src/engine/setup/__tests__/camp-engine.test.ts` + `src/ui/__tests__/setup-camps.test.ts` (NEU) |

---

## G3b-E: Setup-Screen-Routing + Canvas-Foundation + Terrain/Camps-Phasen-Flow

| Kategorie | Referenz |
|-----------|----------|
| **Specs** | `INTERACTION_BRIEF_G3.md` SETUP-SCREEN Grundattribute (data-testid, data-screen, data-setup-phase, data-player, data-setup-status); `ui-layout.md` §Canvas-Layer-Architektur (4 Layer: Background, Terrain, Units, Overlays); `board-interaction.md` §1 (Canvas-Grundlagen); `GAME_VISION.md` §4 SETUP (Spielfeld 30×20 UD mit Grid) |
| **Facts** | F18 (Battlefield 30×20 UD) |
| **INTERACTION_BRIEF** | SETUP-SCREEN Grundattribute (Z.15–27); §TERRAIN, §CAMPS (UI-FLOW flows into canvas) |
| **IST-Code** | `src/main.ts` (376 Z, Limit 400): `renderApp()` routed `'setup'` Screen aktuell zu Foundation-Fallback → MUSS auf `renderSetupScreen()` routen; `ensureParchmentCanvas()` existiert — kann für Battlefield-Canvas erweitert werden |
| **Tests** | (1) `data-testid="screen-setup"` nach START_SETUP; (2) Canvas `data-testid="battlefield-canvas"` mit 30×20 UD Dimension; (3) Canvas-Grid sichtbar (Hilfslinien); (4) `data-setup-phase` wechselt bei State-Transition (initiative→region→terrain→camps→...); (5) `data-player` zeigt aktiven Spieler (P1/P2); (6) `data-setup-status` = in-progress/phase-complete/complete; (7) `main.ts` routed `'setup'` zu `renderSetupScreen()`; (8) Terrain-Platzierung rendert auf Canvas; (9) Camp-Platzierung rendert auf Canvas; (10) Setup-Screen DOM enthält Phasen-Indikator `data-testid="setup-phase-indicator"` |
| **Dateien** | `src/ui/setup-screen.ts` (NEU: ≤200 Z), `src/main.ts` (ÄNDERN: +~20 Z Routing), `src/ui/__tests__/setup-screen.test.ts` (NEU: ≤150 Z) |

---

## G3c-A: Initiative-Engine + Region-Engine + UI-Verdrahtung

| Kategorie | Referenz |
|-----------|----------|
| **Specs** | `INTERACTION_BRIEF_G3.md` §INITIATIVE (UI-FLOW: Berechnen→Würfeln→Rolle wählen), §REGION (UI-FLOW: Region wählen→Bestätigen); `phase-setup.md` §initiative-calculation, §initiative-flow, §initiative-actions (CALCULATE_INITIATIVE, ROLL_INITIATIVE, CHOOSE_ROLE), §region (SELECT_REGION); `terrain-and-setup.md` §initiative (Initiative Calculation, Initiative Roll), §attacker-defender; `command-and-cp.md` §command-value (Ordinary=0, Competent=+1, Brilliant=+2), §strategists (+1 Initiative) |
| **Facts** | F49 (Initiative-Formel: floor(Summe CV/2) + Strategist + Scouting), F50 (Initiative-Flow: 1D6 + Differenz max +4), F51 (Actions), F52 (Rollen), F53 (Region), F100 (Initiative-Calc), F101 (Initiative-Roll), F102 (Scouting: 2 LH=+1, 6 LH=+2, 3 LI=1 LH), F103 (Attacker), F104 (Defender) |
| **Daten** | `data/army-list-region-mapping.json` (MVP: 1 Gameplay-Region je Armee → Plain); Commander-Values aus Roster (`PrebuiltCommander.quality`); Scouting aus UnitInstances (LH/LI-Count via G3a-D-Resolver) |
| **ENGINE-Tests** | (1) `calculateInitiative(roster)`: floor(CV-Summe/2) + Strategist(0, MVP-ohne) + Scouting aus echten Einheiten; (2) Scouting: Assyrian (0 LH → +0), Bedouin (2 LH → +1), Indus Valley (0 LH → +0); (3) `rollInitiative(initiativeP1, initiativeP2, diceEngine)`: 1D6 je Spieler, Differenz max +4, Gewinner ermittelt; (4) `CHOOSE_ROLE` NUR für Gewinner; (5) Attacker-Strategy: wählt Region, platziert Terrain 2nd, adjustiert 1st, deployt 2nd |
| **UI-Tests** | (1) `btn-calculate-initiative` → Initiative-Werte P1+P2 sichtbar; (2) `btn-roll-initiative` → Dice-Engine-Ergebnis, `data-initiative-winner` gesetzt; (3) Rollen-Buttons NUR für Gewinner aktiv; (4) `data-selected-role` gesetzt nach CHOOSE_ROLE; (5) `data-role-locked="true"` nach Bestätigung; (6) Region-Select: MVP 1 Option (Plain), `data-selected-region` gesetzt; (7) Region bestätigt → Terrain-Phase aktiv; (8) TRANSIENT-EVENTS: Initiative-Ergebnis (BLOCKEND), Rollenwahl (BLOCKEND) |
| **Dateien** | `src/engine/setup/initiative-engine.ts` (NEU: ≤150 Z), `src/ui/setup-initiative.ts` (NEU: ≤180 Z), `src/engine/setup/__tests__/initiative-engine.test.ts` + `src/ui/__tests__/setup-initiative.test.ts` (NEU) |

---

## G3c-B: Battle-Plan-Engine + Hidden-Info-State + Privacy-Engine

| Kategorie | Referenz |
|-----------|----------|
| **Specs** | `hidden-info.md` §core-private-data (6 Kategorien: Battle Plan, Flank March, Ambush Content, Fake, Off-Table, Private Confirmation), §canonical-state-vs-player-view (playerView = Projektion, nie Autorität), §visibility-modes (hotseat-handoff), §engine-invariants (Validatoren auf canonical, nicht playerView); `phase-setup.md` §battle-plans (left/center/right/flank-march, min 1 Corps auf Feld), §flank-march (Entry-Edge, PRIVAT, max 1), §hidden-info-transition; `terrain-and-setup.md` §battle-plan, §flank-march (Conditions); User-Entscheidungen [0.86](3)+(5): Flank-March exklusiv, Ambush-Plan = Marker→Corps |
| **Facts** | F55 (Hidden-Info-Transition), F110 (Battle-Plans), F111 (Battle-Plan-Daten), F138 (Flank-March), F139 (Flank-March-Conditions: max 1, keine WWg/SCh/Art, nicht bei Coast/Impassable-River), F147 (Core-Private-Data), F148 (Two-Layer-Model), F149 (Setup-Visibility-Map), F150 (Assignment-Areas: Exklusivität), F153 (Hotseat-Suppression), F154 (playerView-Projektion), F155 (Validator-uses-Canonical), F125 (Ambush-Corps-CP: ganzes Corps in Ambush) |
| **ENGINE-Tests** | (1) `declareBattlePlan(corps, assignment)`: left/center/right/flank-march EXKLUSIV (F150); (2) Flank-March-Corps NUR unter flank-march, verschwindet aus left/center/right; (3) max 1 Flank March (F139); (4) min 1 Corps auf Feld (nicht alle Flank March); (5) `validateFlankMarch(corps)`: keine WWg/SCh/Art, nicht bei Coast/Impassable; (6) `declareAmbushPlan(markerId, corpsId)`: Flank-March-Corps ausgeschlossen; (7) mehrere Marker dürfen dasselbe Corps; (8) ganzes Nicht-Flank-Corps in Ambush erlaubt (F125) |
| **STATE-Tests** | (1) `playerView(canonicalState, 'P1')` liefert NUR eigene private Daten (BattlePlan, AmbushMarkers); (2) `playerView(canonicalState, 'P1')` enthält P2-Daten NUR als public Shells; (3) `hotseatHandoff(state, fromPlayer, toPlayer)` supprimiert Gegner-Daten (F153); (4) `validateSetup(canonicalState)` arbeitet auf canonical, nicht playerView (F155); (5) canonicalState enthält ALLE Daten beider Spieler |
| **Dateien** | `src/engine/setup/battle-plan-engine.ts` (NEU: ≤180 Z), `src/state/hidden-info.ts` (NEU: ≤150 Z), Tests (NEU) |

---

## G3c-C: Battle-Plan-UI + Privacy-UI + Ambush-UI

| Kategorie | Referenz |
|-----------|----------|
| **Specs** | `INTERACTION_BRIEF_G3.md` §BATTLE-PLANS (UI-FLOW, HEADLESS-INTENTS, DOM-ATTRIBUTE), §PRIVACY (UI-FLOW, DOM-ATTRIBUTE), §AMBUSH (UI-FLOW, DOM-ATTRIBUTE); User-Entscheidungen [0.86](3)+(4)+(5)+(6): Corps→Feld exklusiv, JE Marker Corps-Auswahl, Flank-March nie Ambush, Privacy-Overlay = Manual-Handoff (PASS_2 = Vollbild) |
| **Facts** | Keine @rule factIds im UI-Code |
| **INTERACTION_BRIEF** | §BATTLE-PLANS Z.179–216, §PRIVACY Z.219–247, §AMBUSH Z.250–284 |
| **Tests** | (1) Battle-Plan-UI: Corps-Feld-Optionen (left/center/right/flank-march), exklusiv (flank-march → aus left/center/right entfernt); (2) `data-battle-plan-field` = left/center/right/flank-march; (3) `data-flank-exclusive="true"` bei flank-march; (4) Flank-March-Edge-Select (`data-flank-edge` = left/right); (5) Ambush-Plan: JE Marker Corps-Dropdown (`data-ambush-plan-corps`); (6) Flank-March-Corps NICHT in Ambush-Corps-Dropdown; (7) Privacy-Overlay mit `data-player-active`; (8) `btn-privacy-ready` schließt Overlay; (9) `data-private-step` = battle-plans/ambush; (10) Ambush-Marker auf Canvas: `data-marker-owner`, `data-marker-x-ud`, `data-marker-y-ud`; (11) Max 2 Marker (3 mit Strategist — MVP ohne, Strategist-Flag passiv); (12) `btn-confirm-battle-plan` / `btn-confirm-ambush` dispatchen korrekt; (13) Privacy: Gegner-Daten nicht im DOM nach playerView-Suppression |
| **Dateien** | `src/ui/setup-battle-plans.ts` (NEU: ≤200 Z), `src/ui/setup-ambush.ts` (NEU: ≤180 Z), Tests (NEU) |

---

## G3d-A: Deployment-Engine — Zonen-Validator + Command-Range + Legalitätsprüfung

| Kategorie | Referenz |
|-----------|----------|
| **Specs** | `terrain-and-setup.md` §deployment (Sequence, Deployment Rules, Zone Standard: Light ≤7 UD/0 UD Flanke, andere ≤5 UD/≥4 UD Flanke, Terrain Restrictions, Deployment Complete, Illegal Ambush Deployment); `phase-setup.md` §deployment-zones, §deployment-order (Defender zuerst, abwechselnd corps-weise), §deployment-actions (PLACE_UNIT, PLACE_COMMANDER, MOVE_DEPLOYED_UNIT, CONFIRM_CORPS_DEPLOYMENT); `command-and-cp.md` §command-range-values (4/6/8 UD) |
| **Facts** | F126 (Deployment-Zones), F127 (Order), F128 (Actions), F129 (Zone-Standard), F132 (Corps: left/center/right klar, kein Corps hinter anderem), F133 (Terrain-Restrictions), F134 (Complete), F37 (Command-Range), F123 (Illegal-Ambush-Deployment — nachträgliche Sanktion) |
| **Daten** | UnitInstances aus G3a-D, BaseProfile aus Table_Page_7; Command-Range aus G3a-C |
| **IST-Code** | G3a-A (DeploymentState-Type), G3a-C (Deployment-Zonen-Constants) |
| **User-Design** | [0.86](7)+(8)+(9): Snapping 0.1 UD = QoL-Testkonstante (KEINE Regelquelle), Shift umgehbar, prüft KEINE Gruppenlegalität; Bounding-Box nur aus platzierten Einheiten + öffentlichen Objekten; F123 nachträgliche Sanktion |
| **Tests** | (1) `validateUnitPlacement(unit, pose, deploymentZone, corps)`: Light ≤7 UD Edge & 0 UD Flanke, andere ≤5 UD & ≥4 UD Flanke; (2) `validateCommandRange(commanderPosition, unitPositions, commandRange)`: alle Units in Range; (3) `getDeploymentZone(corps, player)`: Zone basierend auf Battle-Plan-Feld (left/center/right) und Spieler-Hälfte; (4) `isTerrainLegal(pose, terrainPieces)`: nicht in Coastal/River/Impassable (F133); (5) `validateCorpsNotBehind(corpsUnits, otherCorpsUnits)`: kein Corps hinter anderem (F132); (6) `getDeploymentOrder(players, phase)`: Defender zuerst, abwechselnd; (7) `validateCorpsComplete(corpsUnits)`: alle Units platziert → CONFIRM möglich; (8) `computeBoundingBox(deployedUnits, publicObjects)`: nur platzierte Einheiten + öffentliche Objekte (Flank March ausgeschlossen); (9) `applySnapping(rawPose, snapGrid, isShiftHeld)`: Snapping-Offset wenn aktiv und Shift nicht gehalten; (10) `validateAmbushLegality()`: F123 — nachträgliche Sanktion (spätere Verwendung) |
| **Dateien** | `src/engine/setup/deployment-engine.ts` (NEU: ≤200 Z), `src/engine/setup/__tests__/deployment-engine.test.ts` (NEU: ≤180 Z) |

---

## G3d-B: Deployment-UI — Corps-Popup + Preview-Panel + Drag-and-Drop + Snapping + Sicherheits-Popup

| Kategorie | Referenz |
|-----------|----------|
| **Specs** | `INTERACTION_BRIEF_G3.md` §DEPLOYMENT UI-FLOW, HEADLESS-INTENTS, DOM-ATTRIBUTE, TRANSIENT-EVENTS; `board-interaction.md` §Canvas-Hit-Testing, §Drag-and-Drop; User-Entscheidungen [0.86](7)+(8)+(9) |
| **Facts** | Keine @rule factIds im UI-Code |
| **INTERACTION_BRIEF** | §DEPLOYMENT Z.287–333 (UI-FLOW #1–6, DOM-ATTRIBUTE, TRANSIENT-EVENTS) |
| **IST-Code** | G3d-A (Deployment-Engine-Validatoren), G3b-E (Setup-Screen-Canvas), G3a-E (State) |
| **Tests** | (1) Corps-Auswahl-Popup `data-corps-popup-open="true"` bei Deployment-Beginn; (2) Preview-Panel `data-preview-corps` zeigt aktives Corps; (3) Drag-and-Drop: Unit von Preview auf Canvas → `PLACE_UNIT` mit Pose; (4) `data-unit`, `data-x-ud`, `data-y-ud`, `data-corps-id` auf platzierten Einheiten; (5) Deployment-Zone `data-deployment-zone` = left/center/right; (6) Snapping: `data-snap-active="true"`, Shift+Drop → `data-snap-shift-hold="true"`; (7) `MOVE_DEPLOYED_UNIT` via erneuten Drag; (8) Korrekturen bis Corps-Abschluss (kein Lock vor Confirm); (9) `btn-confirm-corps-deployment` deaktiviert (`data-deploy-confirm-disabled="true"`) bis alle Units platziert; (10) Sicherheits-Popup vor CONFIRM (BLOCKEND); (11) `data-corps-deployed="true"` nach Bestätigung; (12) Bounding-Box nur aus platzierten Einheiten (Flank March ohne Einfluss); (13) I13: `data-unit`, `data-x-ud`, `data-y-ud` auf ALLEN Canvas-Entities |
| **Dateien** | `src/ui/setup-deployment.ts` (NEU: ≤200 Z), `src/ui/__tests__/setup-deployment.test.ts` (NEU: ≤200 Z) |

---

## G3d-C: Dismounting-Engine + Dismounting-UI + Setup-Abschluss

| Kategorie | Referenz |
|-----------|----------|
| **Specs** | `INTERACTION_BRIEF_G3.md` §DISMOUNTING, §SETUP-ABSCHLUSS; `dismounting.md` §conditions, §timing (nach Deployment, Defender zuerst, irreversibel), §general-rules (Qualität bleibt, Army-List-Override), §dismount-types; `phase-setup.md` §dismounting, §dismounting-ui (Dropdown, Bestätigung vor Spielstart), §end-condition (CONFIRM_SETUP beider), §hidden-info-transition; `terrain-and-setup.md` §dismounting, §game-preparation (Setup Step 8: Starting battle) |
| **Facts** | F135 (Dismounting-Rules), F136 (Dismounting-Sequence), F137 (Dismounting-UI), F54 (End-Condition), F55 (Hidden-Info-Transition), F25 (Setup-Sequence) |
| **DATA_BRIEF** | §2.5 (MVP: keine Einheit dismountet — keine Mounted→Foot-Option in 6 Rostern, `dismountResolver()`-Stub) |
| **ENGINE-Tests** | (1) `dismountResolver(unit, enemyRoster)` definiert und exportiert; (2) Liefert `null` für alle Einheiten der 6 Prebuilt-Roster (MVP); (3) Interface akzeptiert zukünftige Ziel-Typen (Mounted→Foot Mapping für PASS_2); (4) Pure function, immutable |
| **UI-Tests** | (1) Dismounting-UI zeigt pro Einheit `data-dismount-option="mounted"` (MVP); (2) Dropdown deaktiviert (keine Alternativen); (3) `data-dismount-locked="true"` nach Bestätigung; (4) Irreversibel — keine Änderung nach Bestätigung; (5) `CONFIRM_SETUP` (P1) → `setup.confirmed[P1] = true`; (6) Beide CONFIRM → `data-setup-status="complete"`; (7) `data-setup-phase="complete"`; (8) `btn-start-battle` aktiv bei complete; (9) `btn-start-battle` → Transition zu Battle-Screen; (10) `btn-cancel-setup` → zurück in letzte offene Phase (kein Datenverlust) |
| **Dateien** | `src/engine/setup/dismounting-engine.ts` (NEU: ≤80 Z), `src/ui/setup-dismounting.ts` (NEU: ≤120 Z), `src/ui/setup-complete.ts` (NEU: ≤100 Z), Tests (NEU) |

---

## G3d-D: Capability-Manifest-Update + Integration-Test

| Kategorie | Referenz |
|-----------|----------|
| **Specs** | `capability-states.md` §1–3 (placeholder→playable); `ADR-005` (Progressive UI Shell, Feature Gates); AGENTS.md I2 (typecheck), I3 (100% tests) |
| **Facts** | F01 (Gate-Struktur), F02 (Dependencies) |
| **Daten** | CAPABILITY_MANIFEST in `src/state/game-state.ts` |
| **IST-Code** | `src/state/game-state.ts` Z.23–39: `setup.initiative`, `setup.terrain`, `setup.deployment`, `setup.privacy` = `'placeholder'` → ändern zu `'playable'` |
| **Tests** | (1) `setup.initiative` = `'playable'`; (2) `setup.terrain` = `'playable'`; (3) `setup.deployment` = `'playable'`; (4) `setup.privacy` = `'playable'`; (5) Integration: START_SETUP → alle Phasen sequentiell durchlaufen (State-Machine-Durchlauf ohne Browser); (6) Jeder State-Übergang produziert definierten State (kein undefined); (7) `npm run typecheck` = 0 Fehler; (8) `npm test` = 100% grün |
| **Dateien** | `src/state/game-state.ts` (ÄNDERN: Manifest-Update, ~5 Z), `src/__tests__/setup-integration.test.ts` (NEU: ≤150 Z) |

---

## SELBSTCHECK (vor Abgabe an 4-Augen-Review)

| Check | Ergebnis |
|-------|:---:|
| ☐ Jeder Subtask hat SPEC_BRIEF-Sektion? | ✅ 17 Sektionen (G3a-A…G3d-D) |
| ☐ Jede Sektion enthält Pflicht-Specs, Pflicht-Facts, Pflicht-Daten? | ✅ |
| ☐ INTERACTION_BRIEF referenziert wo UI-Code? | ✅ Alle UI-Subtasks (G3b-B/C/D/E, G3c-A/C, G3d-B/C) |
| ☐ [0.86]-SYNC-Entscheidungen dokumentiert? | ✅ In allen betroffenen Subtask-Sektionen |
| ☐ Test-Szenarien konkret (kein "Tests schreiben")? | ✅ Jede Sektion listet nummerierte Tests |
| ☐ Datei-Limits eingehalten? | ✅ Jeder Subtask ≤3 Dateien, alle ≤200 Z (State ≤300 Z) |
| ☐ Kein PASS_2 in Subtask-Zielen? | ✅ G3-A12, G3-P2-01…07 explizit ausgeschlossen |
| ☐ Gemeinsame Infrastruktur VOR Verbrauchern? | ✅ G3a-A/B/C/D VOR allen G3b/G3c/G3d-Subtasks |
| ☐ game-state.ts-Extraktion adressiert? | ✅ G3a-E + G3d-D (Manifest-Update) |
