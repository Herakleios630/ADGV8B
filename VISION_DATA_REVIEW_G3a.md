# VISION_DATA_REVIEW_G3a — CORE INFRASTRUCTURE (STATE_MACHINE)

@gate: G3a
@version: 1
@generated: 2026-08-05
@profile: STATE_MACHINE
@parent-gate: G3
@step: Pipeline [0.55] VISION-DATA-ABGLEICH — Sub-Gate G3a (Ergebnis APPROVED)

> @game-director: Prueft GAME_VISION.md §2/§3-Anforderungen gegen die Daten-Eignung fuer
> G3a (Setup-Types, Dice-Engine, Setup-Constants, Roster-Resolver, State-Init) — fuer
> Sub-Gate G3a nach der zentralen SPEC_TRACE-Profilmatrix: STATE_MACHINE → nur konkrete
> relevante Schritte des Gate-Scope. G3a liefert KEINE Gameplay-Schritte, sondern die
> Infrastruktur dafuer. Jede Behauptung mit @source/@table/@spec/@fact.
> Geprueft gegen: GAME_VISION.md, GATE_PLAN_G3a.md, DATA_BRIEF_G3a.md, FACT_AUDIT_G3a.md,
> DATA_BRIEF_G3.md, FACT_AUDIT_G3.md, VISION_DATA_REVIEW_G3.md, die G3-Daten-Artefakte
> (Stufe 2), src/engine/core/rng.ts, src/constants/standard-200.ts.

---

## 1. VERDICT: ✅ APPROVED — G3a

**G3a liefert ausschliesslich Infrastruktur** (Types, Dice-Engine, Konstanten,
Roster-Resolver, State-Initialisierung) — keine spielerische Phase. Es gibt KEINEN
GAME_VISION-§2-Gameplay-Schritt, den G3a direkt abbildet; alle §2-Schritte (Initiative,
Region, Terrain, Camps, Battle Plans, Ambush, Deployment, Dismounting) werden erst durch
die Sub-Gates G3b–G3f auf dieser Infrastruktur spielbar.

@source: `GATE_PLAN_G3a.md` §Post-Gate Playable State („Nach G3a ist KEIN spielerischer
State sichtbar — die Infrastruktur ist engine-ready"); `DATA_BRIEF_G3a.md` §1 („G3a ist
das Infrastruktur-Fundament ... stellt KEINE spielerischen Phasen bereit");
`GATE_PLAN_G3a.md` @trace-scope („Keine direkten GAME_VISION-§2-Schritte — Foundation fuer
die gesamte Setup-State-Machine", Profilmatrix STATE_MACHINE)

**Alle fuer G3a benoetigten Daten sind geeignet** (Detail in §3): 6 Prebuilt-Roster,
`profile-protection-cohesion-mapping.json` (25 Eintraege), `Table_Page_7.json` (12 Zeilen),
`rng.ts`-Infrastruktur, existierende Konstanten und Types. **Es fehlen KEINE neuen Daten**
(§5). Drei nicht-blockierende Gaps sind dokumentiert (§4) — keiner davon ist ein Blocker
fuer G3a.

@source: `DATA_BRIEF_G3a.md` §8 FAZIT; `FACT_AUDIT_G3a.md` §6 VERDICT (26/26 Facts,
2/2 Daten-Artefakte, 0 Blocker)

---

## 2. G3a = INFRASTRUKTUR — Abgrenzung gegen GAME_VISION §2

G3a bereitet die Daten-/Code-Basis vor, auf der die GAME_VISION-§2-Setup-Schritte
(2–9) in G3b–G3f gebaut werden. Kein Schritt ist in G3a spielbar — die Infrastruktur
muss aber GENAU die Daten liefern, die die spaeteren Schritte konsumieren:

| GAME_VISION §2-Schritt | G3a-Beitrag (Infrastruktur) | Spielbar ab |
|------------------------|-----------------------------|:-----------:|
| Schritt 2 (Initiative) | `DiceEngine.roll1D6`/`roll2D6`/`rollCustom` (G3a-B); `GameSetupState`-Sub-State `initiative` (G3a-A); Start-Phase `'initiative'` (G3a-E) | G3b–G3c |
| Schritt 3 (Region) | `region: string \| null`-Feld im State (G3a-A); G3a-E initialisiert `region: null` | G3c-A |
| Schritt 4 (Terrain) | `TerrainPiece`-Type (G3a-A); geometrische Konstanten inkl. Sektoren (G3a-C); Terrain-Daten existieren in `terrain-region-model.json` (Konsum G3b) | G3b |
| Schritt 5 (Camps) | `camps`-Feld im State (G3a-A); `Camp`-Type aus G0 passt | G3c |
| Schritt 6 (Battle Plans, PRIVAT) | `BattlePlan`-Type + PRIVAT-Flag (G3a-A); initial leer (G3a-E) | G3d |
| Schritt 7 (Ambush, PRIVAT) | `AmbushMarker`-Type + PRIVAT-Flag (G3a-A); initial leer (G3a-E) | G3d |
| Schritt 8 (Deployment) | `DeploymentState`-Type (G3a-A); `DEPLOYMENT_ZONE_STANDARD`-Konstante (G3a-C); `resolveRosterToUnits()` liefert 27 UnitInstances mit `baseProfile`/`protection`/`cohesion` (G3a-D) | G3d |
| Schritt 9 (Dismounting) | `dismounting`-Feld im State (G3a-A) | G3e |

@source: `GAME_VISION.md` §2 Schritte 2–9; `GATE_PLAN_G3a.md` §Subtask-Liste;
`DATA_BRIEF_G3a.md` §1 Tabelle (Liefergegenstand je Subtask)

---

## 3. DATEN-EIGNUNG JE SUBTASK (G3a-A…E)

### 3.1 G3a-A (Domain-Types) — keine Daten noetig, Spezifikationen ausreichend

Der Type-Bedarf (SetupPhase-Enum, GameSetupState + Sub-States, TerrainPiece,
DeploymentState, BattlePlan, AmbushMarker, SetupAction) ist vollstaendig durch Spezifikationen
und Facts gedeckt. 14/14 factIds vorhanden (F48–F55, F110–F112, F126–F128, F135, F25).

@source: `DATA_BRIEF_G3a.md` §3.1 („Keine JSON-Daten noetig — pure Type-Definitionen
basierend auf Specs und Facts"); @fact `facts/setup/operational.setup.sequence-order.json`
(F48); @fact `facts/setup/operational.setup.attacker-defender-roles.json` (F52);
@fact `facts/setup/operational.setup.end-condition.json` (F54);
@fact `facts/setup/operational.setup.hidden-info-transition.json` (F55);
@fact `facts/setup/operational.setup.battle-plans.json` (F110);
@fact `facts/setup/operational.setup.ambush-marker-placement.json` (F112);
@fact `facts/setup/operational.setup.deployment-zones.json` (F126);
@fact `facts/standard-200/operational.standard-200.setup-sequence.json` (F25);
@source `FACT_AUDIT_G3a.md` §2.1 („14/14 ✅")

### 3.2 G3a-B (Dice-Engine) — existierende RNG-Infrastruktur perfekt wrappbar

`rng.ts` exportiert `SeededRng`, `createSeededRng`, `rollD6` (1–6) und `nextRandom` ([0,1)).
Die Dice-Engine wrappt diese immutabel (`(rng) → { result, nextRng }`). Deterministisches,
seeded, injiziertes RNG = AGENTS.md Constraint 9. Keine externen Daten noetig.

@source: `DATA_BRIEF_G3a.md` §2.6 („✅ PERFEKT WRAPPBAR"); @spec `src/engine/core/rng.ts`
(`rollD6` Z.116–119, `nextRandom` Z.104–107); @source `AGENTS.md` Constraint 9
(deterministisches RNG, seeded, injiziert); @source `FACT_AUDIT_G3a.md` §2.2
(„✅ Keine @rule factIds benoetigt")

### 3.3 G3a-C (Setup-Constants) — Spezifikations-Konstanten, keine JSON-Daten

Battlefield 30×20 (bestehende Konstanten `BATTLEFIELD_WIDTH_UD`/`BATTLEFIELD_DEPTH_UD`
aus `standard-200.ts` referenzierbar, nicht duplizieren), 6 Sektoren à 10×10 UD,
Deployment-Zonen, Command-Ranges, SETUP_PHASE_ORDER — alle aus Spezifikationen/Facts
abgeleitet. `terrain-region-model.json` wird von G3a-C NICHT konsumiert (erst G3b).

@source: `DATA_BRIEF_G3a.md` §3.3; @table `data/tables/Table_Page_7.json` (nur als
Eignungs-Bezug der Base-Groessen, nicht G3a-C-Datenquelle);
@fact `facts/standard-200/operational.standard-200.battlefield-dimensions.json` (F18);
@fact `facts/terrain-and-setup/operational.terrain-and-setup.sectors.json` (F63);
@fact `facts/terrain-and-setup/operational.terrain-and-setup.deployment-zone-standard.json`
(F129); @fact `facts/command-and-cp/operational.command-and-cp.command-range-values.json`
(F37); @source `src/constants/standard-200.ts` (Z.7, Z.14); @source `FACT_AUDIT_G3a.md`
§2.3 („8/8 ✅")

### 3.4 G3a-D (Roster-Resolver) — drei Quellen, alle vorhanden und geeignet

| Quelle | Inhalt | Eignung | @source |
|--------|--------|:-------:|---------|
| 6 Prebuilt-Roster `data/prebuilt-armies/*.200pt.json` | identisches Schema (`corps[].units[]` mit `entryName`, `profileType`, `category`, `quality`, `count`); Assyrian-Referenz: 3 Corps, 11 profileType-Strings, 27 UnitInstances nach Expansion | ✅ VOLL GEEIGNET | @source `DATA_BRIEF_G3a.md` §2.1; @data `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` |
| `data/profile-protection-cohesion-mapping.json` | 25 Eintraege `typeString → {category, protection, cohesion}`; `status: source-locked`; Fußnoten bereits geparst | ✅ VOLL GEEIGNET (alle 11 Assyrian-Strings abgedeckt) | @source `DATA_BRIEF_G3a.md` §2.2; @data `data/profile-protection-cohesion-mapping.json` (`mappingId`, `status`, `parseRule` Z.12) |
| `data/tables/Table_Page_7.json` | 12 Zeilen Kategorie → `baseWidthUd` (alle 1.0 UD), `baseDepthUd` (0.5/0.75/1.0/2.0); `status: user-transcribed` | ✅ GEEIGNET — Mapping `TroopCategory`→Table-Zeile noetig (GAP-NB-1, §4) | @source `DATA_BRIEF_G3a.md` §2.3; @table `data/tables/Table_Page_7.json` (Z.7–18) |

Konsistenz-Check im Resolver (Pflicht): `protCohMap[].category === unit.category`, sonst
Diagnostic. `maxCohesion === cohesion`; stabile IDs `{corpsId}-{entryName}-{n}`; Pose-Default
(0,0,0); Resolver setzt KEINE Positionen (Modellgrenze).

@source: `DATA_BRIEF_G3a.md` §3.4, §5 Fallstricke 2/3; `DATA_BRIEF_G3a.md` §3
Modellgrenze („Der Resolver SETZT KEINE Positionen"); @fact
`facts/prebuilt-armies/operational.prebuilt-armies.roster-schema.json` (F41); @fact
`facts/troop-types/operational.troop-types.type-to-category-mapping.json` (F47);
@source `FACT_AUDIT_G3a.md` §2.4 („2/2 Facts + 2/2 Daten-Artefakte ✅")

### 3.5 G3a-E (State-Init) — existierende Strukturen, keine neuen Daten

`START_SETUP`-Case in `game-state.ts` wird erweitert (ruft `createInitialSetupState()` auf,
setzt `game: GameSetupState` mit `phase: 'initiative'`, `region: null`); `setup-reducer.ts`
wird extrahiert (`game-state.ts` 299 Z → ≤200 Z). `army-list-region-mapping.json` ist fuer
G3a NICHT unmittelbar relevant (Region wird erst in G3c-A gesetzt). 6/6 factIds vorhanden.

@source: `DATA_BRIEF_G3a.md` §3.5, §2.5 („🟡 INDIREKT ... werden in G3c-A konsumiert");
@data `data/army-list-region-mapping.json` (`entries[]`, 4 Army-List-IDs → je 1 Gameplay-Region
„Plain"); @fact `facts/data-flow/operational.data-flow.immutable-state.json` (F06);
@fact `facts/setup/operational.setup.sequence-order.json` (F48);
@source `FACT_AUDIT_G3a.md` §2.5 („6/6 ✅")

---

## 4. DIE DREI NICHT-BLOCKIERENDEN GAPS

Keiner der drei dokumentierten Gaps blockiert G3a. Alle sind entweder im Resolver
deterministisch loesbar, im Type-Design vorgezogen oder an ein Folge-Gate delegiert.

### GAP-NB-1: Kategorie → Table_Page_7-Mapping (kein separates Artefakt)

| Aspekt | Detail | @source |
|--------|--------|---------|
| Problem | `Table_Page_7` verwendet ausgeschriebene Kategorienamen („Light Infantry", „Cavalry and Knights"); `TroopCategory`-Type verwendet Abkuerzungen (`LI`, `Cv`, `Kn`). Kein separates Mapping-Artefakt existiert. | @source `DATA_BRIEF_G3a.md` §2.3 („🟡 MAPPING NÖTIG"), §4 🟡5 („Mapping existiert nur implizit"); @table `data/tables/Table_Page_7.json` (`data[].category`) |
| Loesung | 13-Zeilen-`Record<TroopCategory, string>` im Resolver (G3a-D) hartcodiert; deterministisch, aendert sich nie; alle 13 Zuordnungen 1:1 gegen die Table-Zeilen belegbar (z.B. `HI`→„Heavy Infantry" 0.75 UD, `WWg`→„War Wagons" 2.0 UD) | @source `DATA_BRIEF_G3a.md` §2.3 Mapping-Tabelle, §4 🟡5; @table `data/tables/Table_Page_7.json` (Z.9, Z.17) |
| Warum nicht-blockierend | Kein Daten-Gap — die Table ist vollstaendig und user-transcribed; nur die Abbildung der Abkuerzungen fehlt, die der Resolver selbst traegt | @source `DATA_BRIEF_G3a.md` §2.3, §8 FAZIT („12 Base Sizes, Mapping zu TroopCategory muss intern im Resolver erfolgen"); @table `data/tables/Table_Page_7.json` (`status: user-transcribed`) |

### GAP-NB-2: Strategist-Erweiterbarkeit (Commander-Type)

| Aspekt | Detail | @source |
|--------|--------|---------|
| Problem | `Commander`-Type hat kein `isStrategist`-Flag; `quality` ist `'ordinary'\|'competent'\|'brilliant'`. Strategist ist KEIN eigener Qualitaets-Wert, sondern ein boolsches Flag ZUSAETZLICH zur Qualitaet. Notation: Strategist-CV = +2 (identisch mit Brilliant), der +1 erscheint als SEPARATER Strategist-Bonus in der Initiative-Formel. | @source `FACT_AUDIT_G3a.md` §4.1 GAP-01, §8 Fallstrick 11; @fact `facts/setup/operational.setup.initiative-calculation.json` (F49); @fact `facts/command-and-cp/operational.command-and-cp.command-range-values.json` (F37, „Strategist=8 UD"); @source `DATA_BRIEF_G3a.md` §2.8 („Fehlen: isCic, isAllied, isUnreliable, isStrategist") |
| Loesung | Type-Design trennt CV vs. Strategist-Bonus: `Commander` bekommt `isStrategist`-Flag; `COMMAND_RANGES`-Konstante traegt Strategist=8 UD. MVP: KEIN Prebuilt-Roster hat Strategist → `isStrategist: false` fuer alle. | @source `DATA_BRIEF_G3a.md` §8 Fallstrick 11 („MVP: kein Roster hat Strategist"); @source `FACT_AUDIT_G3a.md` §4.1 („Type-Design muss CV vs. Strategist-Bonus trennen") |
| Warum nicht-blockierend | G3a-E initialisiert den Setup-State OHNE Commander-Logik; die Erweiterung ist fuer G3c (Initiative/Region-Engine) vorgesehen und im Type-Grundgeruest von G3a-A anlegbar | @source `DATA_BRIEF_G3a.md` §2.8 („fuer G3a nicht blockierend (Setup initialisiert ohne Commander-Logik), aber G3c braucht sie"), §4 🟡8 |

### GAP-NB-3: Terrain-spezifische Defaults fuer Folge-Gate (G3b)

| Aspekt | Detail | @source |
|--------|--------|---------|
| Problem | `terrain-region-model.json` enthaelt generische Size-Bounds (`sizeConstraint`: 6-UD-Kreis, 2×3-UD-Rechteck) aber KEINE konkreten Default-Masse je Terrain-Typ (z.B. Wood = 4×5 UD). Die konkreten Defaults stecken in `Table_Page_72`. | @source `FACT_AUDIT_G3a.md` §4.3 GAP-03; @data `data/terrain-region-model.json` `sizeConstraint`; @table `data/tables/Table_Page_72.json` (Terrain-Groessen) |
| Loesung | Generische Bounds als Konstante nutzbar; konkrete Default-Masse werden als Implementierungs-Detail in `src/constants` fuer G3b (Terrain-Placement) gesetzt — KEINE erfundenen Werte, Quelle bleibt Table_Page_72 | @source `FACT_AUDIT_G3a.md` §4.3 („🟡 IMPLEMENTIERUNG. Kein Fact-Gap."); @source `VISION_DATA_REVIEW_G3.md` §6 GAP-03 („konkrete Default-Masse werden in src/constants gesetzt, KEINE erfundenen Werte") |
| Warum nicht-blockierend | G3a-C braucht `terrain-region-model.json` NICHT (definiert nur geometrische Konstanten + Phasen-Order); PASS_2-Typen (river, road, village, coastal-zone) bleiben im Modell und werden erst von G3b gefiltert | @source `DATA_BRIEF_G3a.md` §2.4 („G3a-C muss diese nicht importieren — G3b-A (Terrain-Engine) wird das tun"), §4 🟢9 |

**Zusatz (bereits auf Parent-Ebene geloest, nicht G3a-relevant):** GAP-02
(Army-List-Region → Gameplay-Region) ist durch `data/army-list-region-mapping.json`
(4 Army-List-IDs → je „Plain", TIER-2-MVP) geschlossen; G3a-E initialisiert `region: null`
und delegiert das Mapping an G3c-A.

@source: `FACT_AUDIT_G3a.md` §4.2 GAP-02, §7 („Das Mapping selbst ... kommt in G3c-A");
@data `data/army-list-region-mapping.json` (`decisionLevel: tier2-mvp-default`, `entries[]`)

---

## 5. KEINE NEUEN DATEN FEHLEN

| Pruefung | Ergebnis | @source |
|----------|----------|---------|
| Neue Daten-Artefakte fuer G3a noetig? | **0** — alle Daten existieren: 6 Prebuilt-Roster, `profile-protection-cohesion-mapping.json` (25 Eintraege), `Table_Page_7.json` (12 Zeilen); Dice-Engine wrappt existierendes `rng.ts` | @source `DATA_BRIEF_G3a.md` §8 FAZIT („Keine neuen Daten-Artefakte nötig für G3a"), §2.6 |
| Neue Facts noetig? | **0** — alle 26 benoetigten factIds existieren `source-locked` (Erbe aus FACT_AUDIT_G3.md) | @source `FACT_AUDIT_G3a.md` §6 VERDICT („Neue Facts: 0 ... Fehlende: 0") |
| Daten-Artefakte (Stufe 2) vorhanden? | 2/2 (`profile-protection-cohesion-mapping.json`, `Table_Page_7.json`) | @source `FACT_AUDIT_G3a.md` §2.4, §6 VERDICT |
| Bestehende Konstanten/Infrastruktur ausreichend? | `BATTLEFIELD_WIDTH_UD`/`BATTLEFIELD_DEPTH_UD` (standard-200.ts), `SeededRng`/`rollD6`/`nextRandom` (rng.ts), `UnitInstance`/`PrebuiltRoster`-Types — alle vorhanden | @source `DATA_BRIEF_G3a.md` §2.7, §2.8; @spec `src/engine/core/rng.ts`; @spec `src/constants/standard-200.ts` |
| Code-Artefakte (Types, Resolver, Reducer) fehlen? | Ja — aber das sind **Code-Gaps** (Subtask-Material des GATE_PLAN), KEINE Daten-Gaps: G3a-A…E adressieren alle | @source `GATE_PLAN_G3a.md` §Subtask-Liste; @source `VISION_DATA_REVIEW_G3.md` §6 Abgrenzungs-Prinzip („Roster→UnitInstance, Setup-State-Types, Reducer ... sind GATE_PLAN-Subtasks") |

---

## 6. QUELLEN-VERZEICHNIS (in diesem Review zitiert)

| Quelle | Pfad | Stufe |
|--------|------|:---:|
| Game Vision | `GAME_VISION.md` §2 (Schritte 2–9), §3 | 4 |
| Gate Plan G3a | `GATE_PLAN_G3a.md` (Header, §Post-Gate, §Subtasks, @trace-scope) | Gate-Artefakt |
| Data Brief G3a | `DATA_BRIEF_G3a.md` (§1–§8, FAZIT) | Gate-Artefakt |
| Fact Audit G3a | `FACT_AUDIT_G3a.md` (§2, §4 GAP-01–04, §6 VERDICT) | Gate-Artefakt |
| Data Brief G3 (Parent) | `DATA_BRIEF_G3.md` (§2.1, §2.2, §3, §8) | Gate-Artefakt (Parent) |
| Fact Audit G3 (Parent) | `FACT_AUDIT_G3.md` (§4, §6, §7) | Gate-Artefakt (Parent) |
| Vision-Data-Review G3 | `VISION_DATA_REVIEW_G3.md` (§4, §6) | Gate-Artefakt (Parent) |
| Prebuilt-Roster | `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` (Referenz, 27 UnitInstances) + 5 weitere | 2 |
| Protection/Cohesion-Mapping | `data/profile-protection-cohesion-mapping.json` (25 entries, source-locked) | 2 |
| Base-Sizes-Tabelle | `data/tables/Table_Page_7.json` (12 Zeilen, user-transcribed) | 2 |
| Terrain-Region-Modell | `data/terrain-region-model.json` (`sizeConstraint`, 4 Kategorien, 14 Typen) | 2 |
| Army-List-Region-Mapping | `data/army-list-region-mapping.json` (4 Eintraege, tier2-mvp-default) | abgeleitet 2 |
| Terrain-Groessen-Tabelle | `data/tables/Table_Page_72.json` (Default-Masse, G3b-Quelle) | 2 |
| Facts | `facts/setup/`, `facts/terrain-and-setup/`, `facts/standard-200/`, `facts/command-and-cp/`, `facts/data-flow/`, `facts/prebuilt-armies/`, `facts/troop-types/` (26 G3a-relevante) | 5 |
| RNG-Infrastruktur | `src/engine/core/rng.ts` (`SeededRng`, `rollD6`, `nextRandom`) | 7 |
| Bestehende Konstanten | `src/constants/standard-200.ts` (`BATTLEFIELD_WIDTH_UD`, `BATTLEFIELD_DEPTH_UD`) | 7 |
| AGENTS.md | Constraint 9 (deterministisches RNG, seeded, injiziert); SPEC_TRACE-Profilmatrix STATE_MACHINE | Architektur |

---

## 7. GESAMTURTEIL

**✅ APPROVED — G3a (STATE_MACHINE, Core Infrastructure) kann auf geeigneten,
quellen-rueckgefuehrten Daten gebaut werden.** G3a liefert reine Infrastruktur (keine
GAME_VISION-§2-Gameplay-Schritte), alle Daten sind vorhanden und geeignet — insbesondere
die drei Datenquellen des Roster-Resolvers (6 Prebuilt-Roster, Protection/Cohesion-Mapping
25/25, Table_Page_7 12/12). Die drei nicht-blockierenden Gaps sind dokumentiert und im
Scope loesbar bzw. an Folge-Gates delegiert: (1) Kategorie→Table_Page_7-Mapping wird
deterministisch im Resolver hartcodiert, (2) Strategist-Erweiterbarkeit wird im Type-Design
vorgezogen (`isStrategist`-Flag, MVP false), (3) terrain-spezifische Default-Masse kommen
als Konstanten in G3b aus Table_Page_72. **Keine neuen Daten fehlen** — offene
Code-Artefakte (Types, Resolver, Reducer) sind GATE_PLAN-Subtasks G3a-A…E, keine Daten-Gaps.

@source: `GAME_VISION.md` §2–3; `GATE_PLAN_G3a.md`; `DATA_BRIEF_G3a.md` §8 FAZIT;
`FACT_AUDIT_G3a.md` §6 VERDICT; `DATA_BRIEF_G3a.md` §2.3/§2.6/§4; `FACT_AUDIT_G3a.md`
§4.1–§4.3; `data/profile-protection-cohesion-mapping.json`; `data/tables/Table_Page_7.json`

`VISION-DATA-ABGLEICH G3a: APPROVED`
`G3a DATA-/VISION-RESOLVE: abgeschlossen; G3a-Subtask-Pipeline (G3a-A…E) kann starten.`
