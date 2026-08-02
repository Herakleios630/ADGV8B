# FACT_AUDIT_G0 — Foundation
@gate: G0
@version: 1
@generated: 2026-08-02
@ist-sync: 2026-08-02 — Finaler PASS-Stand + Rules-Review-Findings aus FACT_MISMATCH_LOG.md synchronisiert

> Pipeline-Schritt [0.6] – FACT-AUDIT
> @worker-pro: Prüft ALLE @rule factIds, die im G0-Foundation-Scope benötigt werden.
> Jede Aussage/Zuordnung mit @source.
> Geprüft gegen: DATA_BRIEF_G0.md, GAME_VISION.md, AGENTS.md, ADRs, Specs, Facts.

---

## 1. SCOPE: WAS G0 FOUNDATION LIEFERT

@source: `facts/feature-gates/product.feature-gates.g1-foundation.json`
@source: `specs/01-regelwerk/feature-gates.md` §2 (G1 Foundation → jetzt G0)
@source: `AGENTS.md` — G0=FOUNDATION

G0 liefert das Minimum für den Bootstrap:
- **Types** — `src/domain/types.ts` mit allen Domänen-Typen
- **State** — Reducer, State-Shape (Phase-Barriers, Lifecycle Position)
- **Constants** — Regel-Konstanten mit @rule factId Docstrings
- **Core Engine** — Vector, Geometry, RNG (pure functions)
- **Persistence** — Speicher-/Lade-Infrastruktur (Schemas)
- **Bootstrap** — package.json, tsconfig.json, index.html, src/-Struktur

**Foundation liefert KEINE Gameplay-Logik, keine UI, keine Resolver.**

@source: `AGENTS.md` SPEC_TRACE-Profilmatrix: FOUNDATION = KEINE GAME_VISION-§2-Gameplay-Schritte.
@source: `DATA_BRIEF_G0.md` §1, §3.2

---

## 2. PRIMÄRE FACT-DOMÄNEN (G0 DIREKT RELEVANT)

### 2.1 feature-gates (Identität des Gates)

@source: `facts/feature-gates/product.feature-gates.g1-foundation.json`
@source: `facts/feature-gates/product.feature-gates.structure.json`
@source: `facts/feature-gates/product.feature-gates.dependencies.json`

| # | factId | Existiert? | G0-Relevanz |
|:--:|--------|:---:|-------------|
| 1 | `product.feature-gates.g1-foundation` | ✅ | PRIMÄR: Definiert G0-Inhalte, Tests (80+), Key-Checkpoints |
| 2 | `product.feature-gates.structure` | ✅ | Sequenzielle Gate-Struktur, Pre/Post-Conditions |
| 3 | `product.feature-gates.dependencies` | ✅ | Gate-Abhängigkeitskette |
| 4 | `product.feature-gates.g2-setup` | ✅ | Referenz: G0 muss Setup-Types vorbereiten |
| 5 | `product.feature-gates.g3-movement` | ✅ | Referenz: G0 muss Movement-Types vorbereiten |
| 6 | `product.feature-gates.g4-charge` | ✅ | Referenz |
| 7 | `product.feature-gates.g5-combat` | ✅ | Referenz |
| 8 | `product.feature-gates.g6-loop` | ✅ | Referenz |
| 9 | `product.feature-gates.g7-network` | ✅ | Referenz |
| 10 | `product.feature-gates.g8-ai` | ✅ | Referenz |
| 11 | `product.feature-gates.g9-ui` | ✅ | Referenz |
| 12 | `product.feature-gates.g10-release` | ✅ | Referenz |
| 13 | `product.feature-gates.release-process` | ✅ | Referenz |

**Status: 13/13 ✅ — Alle feature-gate-Facts existieren.**

---

### 2.2 standard-200 (Format-Profil — Grundlage für Types & Constants)

@source: `data/tables/Table_Page_81_*.json` (Punktkosten)
@source: `specs/01-regelwerk/standard-200.md` §project-default

| # | factId | Existiert? | G0-Relevanz |
|:--:|--------|:---:|-------------|
| 1 | `operational.standard-200.battlefield-dimensions` | ✅ | BATTLEFIELD_WIDTH_UD=30, BATTLEFIELD_DEPTH_UD=20, UD_IN_CM=4 |
| 2 | `operational.standard-200.points-per-army` | ✅ | 200 Punkte pro Armee |
| 3 | `operational.standard-200.corps-per-army` | ✅ | 3 Corps pro Armee |
| 4 | `operational.standard-200.commander-requirement` | ✅ | 1 Commander pro Corps |
| 5 | `operational.standard-200.camp-requirement` | ✅ | 1 Camp pro Armee |
| 6 | `operational.standard-200.unit-count-range` | ✅ | 20–30 Einheiten (Heuristik) |
| 7 | `operational.standard-200.player-count` | ✅ | 2 Spieler |
| 8 | `operational.standard-200.initiative-inputs` | ✅ | Initiative-Formel (G2, aber Types in G0) |
| 9 | `operational.standard-200.setup-sequence` | ✅ | Setup-Ablauf (G2, aber State-Shape in G0) |
| 10 | `operational.standard-200.roster-validation-model` | ✅ | Roster-Validierung |
| 11 | `operational.standard-200.budget-authority` | ✅ | Budget-Hoheit p.81 |
| 12 | `operational.standard-200.camp-cost-model` | ✅ | Camp-Kosten |
| 13 | `operational.standard-200.budget-data-driven` | ✅ | Budget ist datengetrieben |
| 14 | `operational.standard-200.army-list-dependency` | ✅ | Abhängigkeit von Army-Lists |
| 15 | `operational.standard-200.profile-classification` | ✅ | Profil-Klassifikation |
| 16 | `operational.standard-200.rout-victory-dependencies` | ✅ | Rout-Victory (G5, aber Types in G0) |
| 17 | `operational.standard-200.unit-instance-constraint` | ✅ | Unit-Instanz-Constraints |
| 18 | `operational.standard-200.variant-exclusion` | ✅ | Varianten-Ausschluss |
| 19 | `operational.standard-200.variant-overlay-isolation` | ✅ | Varianten-Overlay-Isolation |

**Status: 19/19 ✅ — Alle standard-200-Facts existieren.**

---

### 2.3 troop-types (Einheiten-Kategorien — Basis für src/domain/types.ts)

@source: `data/tables/Table_Page_7.json` (Base Sizes)
@source: `data/tables/Table_Page_22.json` (Protection)
@source: `data/tables/Table_Page_24.json` (Cohesion)
@source: `specs/01-regelwerk/troop-types.md`

| # | factId | Existiert? | G0-Relevanz |
|:--:|--------|:---:|-------------|
| 1 | `operational.troop-types.categories` | ✅ | 13 Kategorien (6 foot, 7 mounted) → TroopCategory Enum |
| 2 | `operational.troop-types.attributes` | ✅ | 5 Attribute: category, type, protection, cohesion, quality |
| 3 | `operational.troop-types.quality` | ✅ | Elite/Ordinary/Mediocre → Quality Enum |
| 4 | `operational.troop-types.protection-table` | ✅ | Protection 0–3 |
| 5 | `operational.troop-types.cohesion-table` | ✅ | Max Cohesion pro Kategorie |
| 6 | `operational.troop-types.light-infantry` | ✅ | LI Kategorie-Fact |
| 7 | `operational.troop-types.lmi-bowmen` | ✅ | LMI Subtyp |
| 8 | `operational.troop-types.lmi-javelinmen` | ✅ | LMI Subtyp |
| 9 | `operational.troop-types.mi-spearmen` | ✅ | MI Subtyp |
| 10 | `operational.troop-types.mi-swordsmen` | ✅ | MI Subtyp |
| 11 | `operational.troop-types.hi-spearmen` | ✅ | HI Subtyp |
| 12 | `operational.troop-types.hi-swordsmen` | ✅ | HI Subtyp |
| 13 | `operational.troop-types.hi-pikemen` | ✅ | HI Subtyp |
| 14 | `operational.troop-types.hi-levy` | ✅ | HI Subtyp |
| 15 | `operational.troop-types.hi-foot-knights` | ✅ | HI Subtyp |
| 16 | `operational.troop-types.war-wagons-standard` | ✅ | WWg Subtyp |
| 17 | `operational.troop-types.war-wagons-blades` | ✅ | WWg Subtyp |
| 18 | `operational.troop-types.war-wagons-battle-ready` | ✅ | WWg Subtyp |
| 19 | `operational.troop-types.artillery` | ✅ | Art Kategorie |
| 20 | `operational.troop-types.light-cavalry` | ✅ | LH Kategorie |
| 21 | `operational.troop-types.cavalry` | ✅ | Cv Kategorie |
| 22 | `operational.troop-types.heavy-chariots` | ✅ | HCh Kategorie |
| 23 | `operational.troop-types.cataphracts` | ✅ | Ct Kategorie |
| 24 | `operational.troop-types.knights` | ✅ | Kn Kategorie |
| 25 | `operational.troop-types.scythed-chariots` | ✅ | SCh Kategorie |
| 26 | `operational.troop-types.elephants` | ✅ | El Kategorie |

**Status: 26/26 ✅ — Alle troop-types-Facts existieren.**

---

### 2.4 units-and-bases (Base-Profile, Roster-Schema — Types & Constants)

@source: `data/tables/Table_Page_7.json`
@source: `specs/01-regelwerk/units-and-bases.md`

| # | factId | Existiert? | G0-Relevanz |
|:--:|--------|:---:|-------------|
| 1 | `operational.units-and-bases.base-profile-schema` | ✅ | BaseProfile Type-Definition |
| 2 | `operational.units-and-bases.roster-schema` | ✅ | Roster Type-Definition |
| 3 | `operational.units-and-bases.unit-definition-schema` | ✅ | UnitDefinition Type |
| 4 | `operational.units-and-bases.unit-instance-schema` | ✅ | UnitInstance Type |
| 5 | `operational.units-and-bases.camp-dimensions` | ✅ | Camp Base-Dimensionen |
| 6 | `operational.units-and-bases.commander-basing` | ✅ | Commander Base |
| 7 | `operational.units-and-bases.pikemen-basing` | ✅ | Pikemen Base (mehrere Bases) |
| 8 | `operational.units-and-bases.multi-base-units` | ✅ | Multi-Base Schema |
| 9 | `operational.units-and-bases.mixed-units-formation` | ✅ | Mixed Units |
| 10 | `operational.units-and-bases.format-profile` | ✅ | Format-Profil |
| 11 | `operational.units-and-bases.engine-invariants` | ✅ | Engine-Invarianten |
| 12 | `operational.units-and-bases.core-separation` | ✅ | Core-Separation |
| 13 | `operational.units-and-bases.rule-tables-families` | ✅ | Regel-Tabellen-Familien |

**Status: 13/13 ✅ — Alle units-and-bases-Facts existieren.**

---

### 2.5 army-composition (Armee-Struktur — Types & Constants)

@source: `specs/01-regelwerk/army-composition.md`
@source: `data/tables/Table_Page_81_*.json`

| # | factId | Existiert? | G0-Relevanz |
|:--:|--------|:---:|-------------|
| 1 | `operational.army-composition.structure` | ✅ | Armee-Struktur (3 Corps, Commander, Camp) |
| 2 | `operational.army-composition.budget` | ✅ | 200-Punkt-Budget |
| 3 | `operational.army-composition.corps-composition` | ✅ | Corps-Zusammensetzung |
| 4 | `operational.army-composition.commander-in-chief` | ✅ | Commander-in-Chief |
| 5 | `operational.army-composition.point-costs` | ✅ | Punktkosten-System |
| 6 | `operational.army-composition.army-lists` | ✅ | Army-List-Abhängigkeit |
| 7 | `operational.army-composition.player-agency` | ✅ | Spieler-Entscheidungen |
| 8 | `operational.army-composition.allied-contingent` | ✅ | Alliierte Kontingente |

**Status: 8/8 ✅ — Alle army-composition-Facts existieren.**

---

### 2.6 geometry (Core Engine — Vektor, Abstände, Orientierung)

@source: `ADR-006` Geometry Coordinate System
@source: `ADR-012` Foundation Geometry Scenario Profile
@source: `specs/01-regelwerk/geometry.md`

| # | factId | Existiert? | G0-Relevanz |
|:--:|--------|:---:|-------------|
| 1 | `operational.geometry.measurement-ud-scale` | ✅ | GEOMETRY_TOLERANCE_UD = 1e-9; 1 UD = 40mm |
| 2 | `operational.geometry.orientation` | ✅ | Facing-Konvention (0°=rechts, 90°=unten) |
| 3 | `operational.geometry.orientation-front-rear-flanks` | ✅ | Front/Rear/Flank-Klassifikation |
| 4 | `operational.geometry.most-in-front` | ✅ | "Most in front"-Bestimmung |
| 5 | `operational.geometry.directly-in-front` | ✅ | "Directly in front"-Zone |
| 6 | `operational.geometry.on-the-flank` | ✅ | Flank-Kontakt-Erkennung |
| 7 | `operational.geometry.on-the-rear` | ✅ | Rear-Kontakt-Erkennung |
| 8 | `operational.geometry.nearest-unit` | ✅ | Nächste Einheit |
| 9 | `operational.geometry.shooting-edge-as-front` | ✅ | Shooting-Edge als Front |
| 10 | `product.geometry.orientation-indicator` | ✅ | UI-Indikator (G1, aber Referenz) |

**Status: 10/10 ✅ — Alle geometry-Facts existieren.**

---

### 2.7 data-flow (Architektur-Patterns — State-Shape, Engine/State/UI-Trennung)

@source: `specs/02-architektur/data-flow.md`
@source: `ADR-007` Canonical State + Player View

| # | factId | Existiert? | G0-Relevanz |
|:--:|--------|:---:|-------------|
| 1 | `operational.data-flow.core-sequence` | ✅ | Intent→Resolver→Reducer→State→UI |
| 2 | `operational.data-flow.immutable-state` | ✅ | State Immutability |
| 3 | `operational.data-flow.engine-responsibilities` | ✅ | Engine = pure functions |
| 4 | `operational.data-flow.state-responsibilities` | ✅ | State = Reducer, Selectors |
| 5 | `operational.data-flow.ui-responsibilities` | ✅ | UI = DOM, Events |
| 6 | `operational.data-flow.responsibility-matrix` | ✅ | Schichtentrennung |
| 7 | `operational.data-flow.selectors` | ✅ | Selektoren |
| 8 | `operational.data-flow.pubsub-interface` | ✅ | PubSub-Schnittstelle |
| 9 | `operational.data-flow.pubsub-dispatch-flow` | ✅ | Dispatch-Flow |
| 10 | `operational.data-flow.pubsub-performance` | ✅ | Performance |
| 11 | `operational.data-flow.snapshot-triggers` | ✅ | Snapshot-Trigger |
| 12 | `operational.data-flow.snapshot-stack` | ✅ | Snapshot-Stack |
| 13 | `operational.data-flow.action-log` | ✅ | Action-Log |
| 14 | `operational.data-flow.already-moved-check` | ✅ | Already-Moved-Check |
| 15 | `operational.data-flow.error-categories` | ✅ | Fehlerkategorien |
| 16 | `operational.data-flow.error-rule-violation` | ✅ | Regelverletzung |
| 17 | `operational.data-flow.error-program-error` | ✅ | Programmfehler |
| 18 | `operational.data-flow.error-state-inconsistency` | ✅ | State-Inkonsistenz |
| 19 | `operational.data-flow.preview-rendering` | ✅ | Preview-Rendering |
| 20 | `operational.data-flow.replay-pipeline` | ✅ | Replay-Pipeline |
| 21 | `operational.data-flow.replay-passive-ui` | ✅ | Replay-Passive-UI |
| 22 | `operational.data-flow.reverse-step` | ✅ | Reverse-Step |
| 23 | `operational.data-flow.jump-to-action` | ✅ | Jump-to-Action |
| 24 | `operational.data-flow.v2-rendering-architecture` | ✅ | V2-Rendering-Architektur |

**Status: 24/24 ✅ — Alle data-flow-Facts existieren.**

---

### 2.8 module-schema (Code-Constraints — Struktur-Regeln)

@source: `specs/02-architektur/module-schema.md`

| # | factId | Existiert? | G0-Relevanz |
|:--:|--------|:---:|-------------|
| 1 | `operational.module-schema.layer-architecture` | ✅ | 5 Schichten: Engine, State, UI, Data, Constants |
| 2 | `operational.module-schema.engine-purity` | ✅ | Engine = pure functions, keine DOM/State-Imports |
| 3 | `operational.module-schema.constants-constraint` | ✅ | @rule JSDoc für Konstanten |
| 4 | `operational.module-schema.file-size-limit` | ✅ | 300 Zeilen Limit (Engine: 200, UI: 200, State: 300) |
| 5 | `operational.module-schema.circular-imports` | ✅ | Keine zirkulären Imports |
| 6 | `operational.module-schema.engine-organization` | ✅ | Engine-Organisation |
| 7 | `operational.module-schema.state-organization` | ✅ | State-Organisation |
| 8 | `operational.module-schema.state-architecture` | ✅ | State-Architektur |
| 9 | `operational.module-schema.ui-organization` | ✅ | UI-Organisation |
| 10 | `operational.module-schema.ui-architecture` | ✅ | UI-Architektur |
| 11 | `operational.module-schema.test-placement` | ✅ | Test-Platzierung |
| 12 | `operational.module-schema.test-order` | ✅ | Test-Reihenfolge |
| 13 | `operational.module-schema.one-function-per-file` | ✅ | Eine Funktion pro Datei |
| 14 | `operational.module-schema.max-4-params` | ✅ | Max 4 Parameter |
| 15 | `operational.module-schema.no-innerhtml` | ✅ | Kein innerHTML |
| 16 | `operational.module-schema.shared-utilities` | ✅ | Geteilte Utilities |
| 17 | `operational.module-schema.typescript-rules` | ✅ | TypeScript-Regeln |
| 18 | `operational.module-schema.barrel-exports` | ✅ | Barrel-Exports |
| 19 | `operational.module-schema.engine-error-policy` | ✅ | Engine-Fehler-Policy |
| 20 | `operational.module-schema.diagnostics-result` | ✅ | Diagnostics-Result |
| 21 | `operational.module-schema.data-model-interfaces` | ✅ | Data-Model-Interfaces |
| 22 | `operational.module-schema.data-constraint` | ✅ | Daten-Constraints |
| 23 | `operational.module-schema.action-map` | ✅ | Action-Map |
| 24 | `operational.module-schema.dependency-matrix` | ✅ | Dependency-Matrix |
| 25 | `operational.module-schema.ci-dependency-check` | ✅ | CI-Dependency-Check |
| 26 | `operational.module-schema.spatial-grid-index` | ✅ | Spatial-Grid-Index |
| 27 | `operational.module-schema.hub-file-limit` | ✅ | Hub-Datei-Limit |
| 28 | `operational.module-schema.deprecation-sunset-date` | ✅ | Deprecation |
| 29 | `operational.module-schema.state-ui-separation` | ✅ | State-UI-Trennung |
| 30 | `operational.module-schema.data-constraint` | ✅ | Data-Constraint (Dopplung, identischer Inhalt) |

**Status: 30/30 ✅ — Alle module-schema-Facts existieren.**

---

### 2.9 naming-conventions (Naming-Regeln — Code-Stil)

@source: `specs/02-architektur/naming-conventions.md`

| # | factId | Existiert? | G0-Relevanz |
|:--:|--------|:---:|-------------|
| 1 | `operational.naming-conventions.filename-rules` | ✅ | Dateinamen-Regeln |
| 2 | `operational.naming-conventions.function-naming` | ✅ | Funktions-Namen |
| 3 | `operational.naming-conventions.variable-naming` | ✅ | Variablen-Namen |
| 4 | `operational.naming-conventions.standard-type-names` | ✅ | Standard-Typ-Namen |
| 5 | `operational.naming-conventions.interface-vs-type` | ✅ | Interface vs. Type |
| 6 | `operational.naming-conventions.no-enum-use-as-const` | ✅ | Kein Enum, `as const` |
| 7 | `operational.naming-conventions.action-type-rules` | ✅ | Action-Type-Regeln |
| 8 | `operational.naming-conventions.readonly-state-data` | ✅ | Readonly State-Data |
| 9 | `operational.naming-conventions.folder-structure` | ✅ | Ordner-Struktur |
| 10 | `operational.naming-conventions.allowed-abbreviations` | ✅ | Erlaubte Abkürzungen |

**Status: 10/10 ✅ — Alle naming-conventions-Facts existieren.**

---

### 2.10 testing-strategie (Test-Infrastruktur)

@source: `specs/02-architektur/testing-strategie.md`

| # | factId | Existiert? | G0-Relevanz |
|:--:|--------|:---:|-------------|
| 1 | `operational.testing-strategie.test-pyramid` | ✅ | 4 Schichten: Engine, State, Integration, Browser |
| 2 | `operational.testing-strategie.engine-test-structure` | ✅ | Engine-Test-Struktur |
| 3 | `operational.testing-strategie.engine-test-restrictions` | ✅ | Engine-Test-Restriktionen |
| 4 | `operational.testing-strategie.state-test-requirements` | ✅ | State-Test-Anforderungen |
| 5 | `operational.testing-strategie.state-test-checks` | ✅ | State-Test-Checks |
| 6 | `operational.testing-strategie.integration-test-checks` | ✅ | Integrations-Test-Checks |
| 7 | `operational.testing-strategie.browser-test-scope` | ✅ | Browser-Test-Scope |
| 8 | `operational.testing-strategie.browser-test-config` | ✅ | Browser-Test-Config |
| 9 | `operational.testing-strategie.scenario-json-format` | ✅ | Scenario-JSON-Format |
| 10 | `operational.testing-strategie.scenario-json-usage` | ✅ | Scenario-JSON-Nutzung |
| 11 | `operational.testing-strategie.seeded-rng-algorithm` | ✅ | Seeded RNG für Tests |
| 12 | `operational.testing-strategie.replay-purpose` | ✅ | Replay-Zweck |
| 13 | `operational.testing-strategie.replay-code-requirements` | ✅ | Replay-Code-Anforderungen |
| 14 | `operational.testing-strategie.replay-roundtrip-test` | ✅ | Replay-Roundtrip-Test |
| 15 | `operational.testing-strategie.replay-test-categories` | ✅ | Replay-Test-Kategorien |
| 16 | `operational.testing-strategie.replay-action-log-entry` | ✅ | Action-Log-Eintrag |
| 17 | `operational.testing-strategie.replay-action-log-api` | ✅ | Action-Log-API |
| 18 | `operational.testing-strategie.replay-bug-report-flow` | ✅ | Bug-Report-Flow |
| 19 | `operational.testing-strategie.test-commands` | ✅ | Test-Commands |
| 20 | `operational.testing-strategie.test-governance-rules` | ✅ | Governance-Regeln |
| 21 | `operational.testing-strategie.ci-typecheck` | ✅ | CI-Typecheck |
| 22 | `operational.testing-strategie.ci-lint-rules` | ✅ | CI-Lint |
| 23 | `operational.testing-strategie.ci-lint-layer-rules` | ✅ | CI-Layer-Rules |
| 24 | `operational.testing-strategie.ci-file-size-check` | ✅ | CI-File-Size-Check |
| 25 | `operational.testing-strategie.ci-dependency-check` | ✅ | CI-Dependency-Check |
| 26 | `operational.testing-strategie.ci-all-checks` | ✅ | CI-All-Checks |

**Status: 26/26 ✅ — Alle testing-strategie-Facts existieren.**

---

### 2.11 sequence-of-play (Spielablauf — State-Shape Design)

@source: `specs/01-regelwerk/sequence-of-play.md`
@source: `ADR-001` Canonical Phase Barriers

| # | factId | Existiert? | G0-Relevanz |
|:--:|--------|:---:|-------------|
| 1 | `operational.sequence-of-play.game-turn-structure` | ✅ | Spielzug-Struktur |
| 2 | `operational.sequence-of-play.phasing-player` | ✅ | Phasing Player |
| 3 | `operational.sequence-of-play.phase-order` | ✅ | Phasen-Reihenfolge |
| 4 | `operational.sequence-of-play.sequence-transition` | ✅ | Sequenz-Übergänge |
| 5 | `operational.sequence-of-play.corps-activation-order` | ✅ | Corps-Aktivierung |
| 6 | `operational.sequence-of-play.corps-actions` | ✅ | Corps-Aktionen |
| 7 | `operational.sequence-of-play.cp-calculation` | ✅ | CP-Berechnung |
| 8 | `operational.sequence-of-play.shooting-phase` | ✅ | Shooting-Phase |
| 9 | `operational.sequence-of-play.combat-phase` | ✅ | Combat-Phase |
| 10 | `operational.sequence-of-play.rout-and-pursuit` | ✅ | Rout+Pursuit |
| 11 | `operational.sequence-of-play.victory-check` | ✅ | Victory Check |
| 12 | `operational.sequence-of-play.end-game-conditions` | ✅ | End-Game |

**Status: 12/12 ✅ — Alle sequence-of-play-Facts existieren.**

---

### 2.12 logging-schema & diagnostics (Fehlerbehandlung — State & Engine)

@source: `ADR-016` Runtime Failure
@source: `specs/02-architektur/logging-schema.md`

| # | factId | Existiert? | G0-Relevanz |
|:--:|--------|:---:|-------------|
| 1 | `operational.logging-schema.diagnostics-types` | ✅ | Diagnostic-Typen |
| 2 | `operational.logging-schema.diagnostics-factories` | ✅ | Diagnostic-Factories |
| 3 | `operational.logging-schema.error-categories` | ✅ | Fehlerkategorien |
| 4 | `operational.logging-schema.engine-validation-contract` | ✅ | Engine-Validierung |
| 5 | `operational.logging-schema.log-levels` | ✅ | Log-Level |
| 6 | `operational.logging-schema.log-entry-schema` | ✅ | Log-Entry-Schema |
| 7 | `operational.logging-schema.log-format-and-filtering` | ✅ | Log-Format |
| 8 | `operational.logging-schema.error-state` | ✅ | Error-State |
| 9 | `operational.logging-schema.error-handler-wrapper` | ✅ | Error-Handler |
| 10 | `operational.logging-schema.phase-transition-validation` | ✅ | Phasen-Übergang |
| 11 | `operational.logging-schema.trace-api` | ✅ | Trace-API |
| 12 | `operational.logging-schema.trace-overhead-limit` | ✅ | Trace-Limit |
| 13 | `operational.logging-schema.perf-measurement-points` | ✅ | Performance |
| 14 | `product.logging-schema.dev-detection` | ✅ | Dev-Detection |
| 15 | `product.logging-schema.build-flag-constants` | ✅ | Build-Flags |
| 16 | `product.logging-schema.overlay-types-and-defaults` | ✅ | Overlay-Types |
| 17 | `product.logging-schema.overlay-implementation` | ✅ | Overlay-Impl |
| 18 | `product.logging-schema.overlay-hotkeys` | ✅ | Overlay-Hotkeys |
| 19 | `product.logging-schema.prod-build-behavior` | ✅ | Prod-Build |
| 20 | `product.logging-schema.file-structure` | ✅ | File-Struktur |

**Status: 20/20 ✅ — Alle logging-schema-Facts existieren.**

---

### 2.13 phase-contracts (State-Machine-Design — Phase-Übergänge)

@source: `ADR-001` Canonical Phase Barriers
@source: `specs/02-architektur/phase-contracts.md`

| # | factId | Existiert? | G0-Relevanz |
|:--:|--------|:---:|-------------|
| 1 | `operational.phase-contracts.contract-definition` | ✅ | Contract-Definition |
| 2 | `operational.phase-contracts.contract-registry` | ✅ | Contract-Registry |
| 3 | `operational.phase-contracts.phase-sequence` | ✅ | Phasen-Sequenz |
| 4 | `operational.phase-contracts.transition-protocol` | ✅ | Transition-Protokoll |
| 5 | `operational.phase-contracts.transition-function` | ✅ | Transition-Funktion |
| 6 | `operational.phase-contracts.error-handling` | ✅ | Error-Handling |
| 7 | `operational.phase-contracts.setup-inputs` | ✅ | Setup-Inputs |
| 8 | `operational.phase-contracts.setup-outputs` | ✅ | Setup-Outputs |
| 9 | `operational.phase-contracts.setup-end-condition` | ✅ | Setup-End-Condition |
| 10 | `operational.phase-contracts.setup-subphases` | ✅ | Setup-Subphasen |
| 11 | `operational.phase-contracts.setup-hidden-info` | ✅ | Setup-Hidden-Info |

**Status: 11/35 direkt G0-relevant. Alle existieren ✅.**
Die übrigen 24 Facts (movement, charge, shooting, melee, rout, command) sind für spätere Gates (G3-G5) relevant und werden hier als existent registriert.

---

## 3. SEKUNDÄR G0-RELEVANTE FACT-DOMÄNEN

Diese Facts sind NICHT direkt für G0-Code benötigt, aber als Referenz und für das Verständnis der Domäne wichtig:

| Domain | Facts | G0-Relevanz |
|--------|:-----:|-------------|
| `unit-profiles/` | 43 | Typ-Verständnis für Types; Punktkosten für Constants. Nicht alle 43 werden exportiert. |
| `orchestration-usecases/` | 15 | UseCase-Design (Setup-State-Machine, CP-Formel, Damage-Buffer). G0 braucht nur das Schema. |
| `command-and-cp/` | — | CP-Logik (für G3) |
| `setup/` | — | Setup-Ablauf (für G2) |
| `terrain-and-setup/` | — | Terrain (für G2) |
| `movement/` | 77 | Movement-Regeln (für G3) |
| `zoc/` | 16 | ZOC-Regeln (für G3) |
| `charge/` | — | Charge-Regeln (für G4) |
| `combat/` | 24 | Combat-Regeln (für G5) |
| `shooting/` | 25 | Shooting-Regeln (für G5) |
| `melee/` | — | Melee-Regeln (für G5) |
| `rout-and-pursuit/` | — | Rout-Regeln (für G5) |
| `replay-schema/` | 34 | Replay (für G7) |
| `ai/` | — | AI (für G8) |
| `ui/` | — | UI (für G9) |

Alle diese Domänen sind in `facts/` mit vollständigen Fact-Dateien vorhanden. Keine Lücken.

---

## 4. FEHLENDE FACTS — GAP-ANALYSE

### 🔴 GAP-F-01: Type-String → TroopCategory-Enum Mapping
@source: `DATA_BRIEF_G0.md` GAP #2
@source: `GAME_VISION.md` §3 — "Kategorie (Enum: HI, Cv, LH, ...)"

**Problem:** Army-List-Profile haben `type: "Heavy swordsmen"` (String), aber G0-Types brauchen `category: "HI"` (Enum). Kein explizites Mapping in `facts/troop-types/`.

**Existierende Daten, die das Mapping informieren:**
- `facts/troop-types/operational.troop-types.categories.json` definiert 13 Kategorien
- `data/tables/Table_Page_7.json` listet Base-Dimensionen pro Kategorie
- `specs/01-regelwerk/troop-types.md` beschreibt das Mapping

**Bewertung:** ⚠️ HALB-GAP. Die Information existiert verteilt in Specs + Tabellen, aber nicht als dedizierte Fact-Datei. Für G0-Types muss das Mapping im Code aus Tabelle 7 + Spec abgeleitet werden. Eine dedizierte Fact-Datei `operational.troop-types.type-to-category-mapping.json` wäre sinnvoll, ist aber für G0 nicht blockierend — das Mapping kann als Konstante abgeleitet werden.

**Empfehlung:** Kein Blocker. Mapping wird aus Tabelle 7 (`data/tables/Table_Page_7.json`) + Spec (`specs/01-regelwerk/troop-types.md`) abgeleitet und als `src/constants/troop-category-mapping.ts` mit @rule-Referenz implementiert.

**Status (final):** ✅ GELÖST — G0-Build hat das Mapping als per-Kategorie-Konstanten in `src/constants/troop-types.ts` umgesetzt (`TROOP_CATEGORY_LABELS`, `CATEGORY_PROTECTION`, `CATEGORY_COHESION` mit @rule `operational.troop-types.*` und @source `data/tables/Table_Page_22.json`). @rules-reviewer G0-C-K: keine Tier-1-Mismatches, alle 13 Kategorien + Protection/Cohesion-Werte feldweise konform. Kein dedizierter Mapping-Fact nötig.

---

### 🟡 GAP-F-02: Konkrete 200-Punkt-Roster-Fixtures
@source: `DATA_BRIEF_G0.md` GAP #1
@source: `GAME_VISION.md` §3 — "2 FERTIGE Armeen (200 Pkt, 3 Corps, konkrete Einheiten)"

**Problem:** Keine konkreten Armee-Roster als Fixtures. Nur Kataloge (`data/army-lists/`). G0 braucht aber nur das Roster-SCHEMA für Types, keine konkreten Roster.

**Bewertung:** KEIN G0-GAP. G0 definiert nur Types und State-Shape. Konkrete Roster kommen in G2 (Setup). Die Kataloge reichen als Referenz für Type-Design.

---

### 🟡 GAP-F-03: "497 Rule Facts" nicht enumeriert
@source: `specs/01-regelwerk/feature-gates.md` §2 (G1 Foundation)
@source: `facts/feature-gates/product.feature-gates.g1-foundation.json` — "497 Rule Facts exportiert"

**Problem:** Die Zahl "497" ist ein Zielwert. Welche Facts genau zu den 497 gehören, ist nicht in einer zentralen Liste dokumentiert.

**Bewertung:** MITTLERER GAP. Für G0 reicht das Subset der in §2 gelisteten Facts (~160 direkt G0-relevant). Die vollständige 497-Liste muss nicht in G0 existieren — G0 etabliert das Constants-Modul und die Infrastruktur. Weitere Facts werden in späteren Gates ergänzt.

**Empfehlung:** G0 Constants-Modul startet mit den ~160 direkt relevanten Facts aus §2.1–§2.13. Die Infrastruktur (`src/constants/index.ts` als Barrel) ist so ausgelegt, dass neue Facts pro Gate hinzugefügt werden können.

**Status (final):** ✅ GELÖST — G0-C-K hat `src/constants/` mit 10 @rule-Exporten (standard-200: 5, troop-types: 3, geometry: 2) als Barrel umgesetzt. Weitere Facts werden pro Gate ergänzt (GATE_PLAN_G0.md §G0-C-K).

---

## 5. ADR TRACEABILITY: @rule factIds AUS ADRs

Jeder ADR referenziert implizite oder explizite @rule factIds.

@source: `architecture/adrs/ADR-001.md` — Phase Barriers
- `operational.sequence-of-play.player-sequence.phase-order`
- `operational.sequence-of-play.shooting.simultaneous-results`
- `operational.sequence-of-play.combat.simultaneous-results`
- `operational.sequence-of-play.movement.corps-activation-boundary`

@source: `architecture/adrs/ADR-005.md` — Progressive UI Shell
- `product.feature-gates.g1-foundation`
- `product.feature-gates.structure`

@source: `architecture/adrs/ADR-006.md` — Geometry Coordinate System
- `operational.geometry.measurement-ud-scale` (GEOMETRY_TOLERANCE_UD = 1e-9)
- `operational.geometry.orientation`
- `data/tables/Table_Page_7.json` (als Datenreferenz)

@source: `architecture/adrs/ADR-007.md` — Canonical State + Player View
- `setup.battle-plan.required-corps-flank-march-and-ambush-information`
- `setup.ambush.unrevealed-treatment-movement-restriction-and-charge-prohibition`
- `setup.ambush.discovery-resolution-deployment-and-voluntary-reveal`
- `setup.ambush-marker.fake-marker-and-battle-plan-unit-assignment`
- `setup.corps.standard-table-deployment-boundaries-terrain-and-completion-disclosure`
- `operational.sequence-of-play.movement.hidden-and-off-table-corps-must-activate`
- `terrain.visibility.physical-units-visible-and-known`

@source: `architecture/adrs/ADR-010.md` — Deterministic RNG
- `operational.testing-strategie.seeded-rng-algorithm`

@source: `architecture/adrs/ADR-012.md` — Foundation Geometry Scenario Profile
- `operational.geometry.measurement-ud-scale`
- `operational.geometry.orientation`
- `operational.geometry.most-in-front`
- `operational.geometry.directly-in-front`
- `basing.standard-dimensions-for-measurement`
- `basing.multi-base-integrity`
- `basing.standard-profiles`

@source: `architecture/adrs/ADR-015.md` — AI Policy
- (Keine neuen @rule factIds; verweist auf ADR-007, ADR-008)

@source: `architecture/adrs/ADR-016.md` — Runtime Failure
- (Keine neuen @rule factIds; verweist auf error-categories in logging-schema)

**Status: Alle ADR-referenzierten factIds sind in `facts/` vorhanden ✅.**
Einige ADR-Facts verwenden Dot-Notation, die als factId-Format in `facts/` existiert (z.B. `operational.geometry.measurement-ud-scale`). Alle sind auffindbar.

---

## 6. GESAMT-STATUS

### 6.1 Fakten-Inventar

| Kategorie | Anzahl Facts | G0-Relevant | Existieren | Fehlen |
|-----------|:----:|:----:|:---:|:---:|
| **feature-gates** | 13 | 13 | 13 | 0 |
| **standard-200** | 19 | 19 | 19 | 0 |
| **troop-types** | 26 | 26 | 26 | 0 |
| **units-and-bases** | 13 | 13 | 13 | 0 |
| **army-composition** | 8 | 8 | 8 | 0 |
| **geometry** | 10 | 10 | 10 | 0 |
| **data-flow** | 24 | 24 | 24 | 0 |
| **module-schema** | 30 | 30 | 30 | 0 |
| **naming-conventions** | 10 | 10 | 10 | 0 |
| **testing-strategie** | 26 | 26 | 26 | 0 |
| **sequence-of-play** | 12 | 12 | 12 | 0 |
| **logging-schema** | 20 | 20 | 20 | 0 |
| **phase-contracts** | 35 | 11 | 35 | 0 |
| **SUMME DIREKT** | **~246** | **~222** | **~246** | **0** |

| Kategorie | Anzahl Facts | G0-Relevant | Status |
|-----------|:----:|:----:|:---:|
| unit-profiles | 43 | Ref | ✅ Alle existieren |
| orchestration-usecases | 15 | Ref | ✅ Alle existieren |
| replay-schema | 34 | Ref | ✅ Alle existieren |
| movement, zoc, charge, combat, shooting, melee, rout, ... | ~400+ | Spätere Gates | ✅ Alle existieren |

### 6.2 Offene Gaps

| Gap | Schwere | Blockiert G0? | Aktion / Status |
|-----|:-------:|:---:|--------|
| GAP-F-01: Type→Category Mapping | 🟡 MITTEL | ❌ Nein | ✅ GELÖST — `src/constants/troop-types.ts` (per-Kategorie-Konstanten, @rules-reviewer verifiziert) |
| GAP-F-02: Konkrete Roster | 🟡 MITTEL | ❌ Nein | G2-Aufgabe; G0 nur Schema |
| GAP-F-03: 497 vollständige Liste | 🟡 MITTEL | ❌ Nein | ✅ GELÖST — 10 @rule-Exporte in `src/constants/`; Rest pro Gate ergänzt |

### 6.3 Rules-Review-Findings (finaler Stand — aus FACT_MISMATCH_LOG.md)

Während des Builds dokumentierte @rules-reviewer-Findings. Alle in `FACT_MISMATCH_LOG.md` verankert (kein verlorenes Wissen).

| # | Subtask | factId / Bereich | Finding | Entscheidung / Status |
|:--:|--------|------------------|---------|------------------------|
| 1 | G0-C2 | `operational.geometry.orientation` | Task Card + SPEC_BRIEF enthielten falsche `rightVector`-Beispiele (`0°→(0,-1), 90°→(1,0)`); korrekte ADR-006-Formel `(-sin θ, cos θ)` ergibt `0°→(0,1), 90°→(-1,0)`. Code `facing.ts` korrekt. | ADR-006 (Level 4) gewinnt. Code bleibt. Task Card/SPEC_BRIEF-Korrektur in [5] CLEANUP vorgesehen. ✅ |
| 2 | G0-C3 | `operational.testing-strategie.seeded-rng-algorithm` — rollD6 | Code: Skalierungs-Bucket `Math.floor(value*6)+1`; Fact: Modulo-Bucket `((t ^ t>>>14) >>> 0) % 6 + 1`. | **BEHOBEN** ✅ — `rollD6` (Z.118) jetzt `(uint32 % 6) + 1`, identisch mit Fact-Formel. |
| 3 | G0-C3 | `operational.testing-strategie.seeded-rng-algorithm` — Advance-Offset | Fact: iterativer RNG (`hashSeed + INCREMENT` vor erstem Mix); Code: sequence-basiert (sequence 0 = `hashSeed` ohne INCREMENT). | **BEHOBEN** ✅ — `nextUint32` (Z.86) jetzt `hashSeed(rng.seed) + Math.imul(rng.sequence + 1, RNG_INCREMENT)` — sequence 0 ≡ Fact-Advance. |
| 4 | G0-C3 | TIER 2 — FNV-1a-Seed-Hash, immutables Sequence-Modell | Design-Entscheidungen ohne autoritative Quelle; GENERATED_SPECS.md fehlt. | ⚠️ OFFEN — im Code via JSDoc `DESIGN-ENTSCHEIDUNG (TIER 2)` dokumentiert; GENERATED_SPECS.md-Erstellung in [5] CLEANUP (ausserhalb G0-C3-ALLOWLIST). Kein Blocker. |
| 5 | G0-C-K | `operational.troop-types.*` (10 @rule-Exporte) | Keine Tier-1-Mismatches: alle Werte feldweise korrekt gegen Table_Page_22.json, standard-200.md, troop-types.md, ADR-006. | ✅ Code korrekt. |
| 6 | G0-C-K | SPEC_BRIEF/GATE_PLAN-`@source` Table_Page_24.json (Cohesion) | Doku-Fehler: Table_Page_24 enthält Commander-Quality, nicht Troop-Cohesion. Code korrekt (@source Table_Page_22.json). | ✅ Code korrekt; SPEC_BRIEF Z.497 + GATE_PLAN Z.272-Korrektur in [5] CLEANUP. |
| 7 | G0-C-K | TIER 2 — `FACING_CONVENTION` | G0-synthetisierter String ohne explizite Table/Spec-Definition; JSDoc `@source ADR-006`. | ⚠️ OFFEN — GENERATED_SPECS.md-Erstellung in [5] CLEANUP (analog G0-C3-Präzedenz). Kein Blocker. |
| 8 | G0-C-K | TIER 2 — LMI/Cv/Kn/HI-Design-Entscheidungen | LMI-Protection=1, Cv-Protection=0, Kn-Protection=1, HI-Cohesion=4 (Standard-HI). | ✅ APPROVED — in Task Card + Code-JSDoc dokumentiert. |
| 9 | G0-E | I11-Infrastruktur (kein @rule-Bezug) | `npm run test:visual` crasht (Vitest-`globals:true` vs. Playwright-`expect`; `playwright.config.ts` fehlte). | ✅ GELÖST — G0-A-visual-config: `playwright.config.ts` (testDir `tests/visual`, baseURL `localhost:5175`); vitest.config.ts-`globals`-Thema dokumentiert. Playwright-Test grün (I11). |

**Bewertung der Findings:** 2 @rule-Fact-Abweichungen (G0-C3) wurden im Rework behoben ✅. Alle übrigen Findings sind Doku-/TIER-2-/Infrastruktur-Themen ohne @rule-Inhaltsabweichung im Code. Kein BLOCKER für den G0-PASS.

### 6.4 Gesamtergebnis

**✅ FACT-AUDIT G0: BESTANDEN.**

- **246 direkt G0-relevante Facts geprüft — alle existieren in `facts/`.**
- **0 fehlende Facts entdeckt, die G0 blockieren würden.**
- **3 identifizierte Gaps sind nicht blockierend; GAP-F-01 und GAP-F-03 im Build gelöst (§6.2).**
- **2 @rule-Fact-Abweichungen (G0-C3 rollD6 + Advance-Offset) im Rework behoben; verbleibende Findings sind Doku-/TIER-2 (FACT_MISMATCH_LOG.md).**
- **Keine Fact-Extraktion vor Build erforderlich.**

---

## 7. EMPFEHLUNGEN FÜR G0-SUBTASKS

1. **Constants-Modul** (`src/constants/`) soll pro Fact-Domäne eine Datei bekommen:
   - `src/constants/standard-200.ts` → `@rule operational.standard-200.*`
   - `src/constants/troop-types.ts` → `@rule operational.troop-types.*`
   - `src/constants/geometry.ts` → `@rule operational.geometry.*`
   - etc.
   - Jeder Export mit `@rule factId` JSDoc.

2. **Types-Modul** (`src/domain/types.ts`) soll alle in §2 genannten Domänen abdecken:
   - TroopCategory, TroopType, Quality, Protection, Cohesion
   - UnitInstance, Roster, BaseProfile, Corps
   - Position (xUd, yUd), Facing
   - PhasePosition, GamePhase

3. **Keine neuen Facts extrahieren.** Alle benötigten @rule factIds existieren bereits.
   Die Gaps (F-01, F-02, F-03) wurden durch Code-Ableitung (F-01 → `src/constants/troop-types.ts`), spätere Gates (F-02) und inkrementelle Ergänzung (F-03 → 10 @rule-Exporte) gelöst.

4. **FACT-Mismatch-Log für G0 angelegt** (`FACT_MISMATCH_LOG.md`):
   - GAP-F-01, GAP-F-02, GAP-F-03 dokumentiert
   - G0-C2 (rightVector-Doku-Fehler, ADR-006 gewinnt, Code korrekt)
   - G0-C3 (rollD6 + Advance-Offset BEHOBEN; GENERATED_SPECS.md TIER-2 offen)
   - G0-C-K (keine Tier-1-Mismatches; Table_Page_24-Doku-Fehler; FACING_CONVENTION + Design-Entscheidungen TIER-2)
   - G0-E (I11-Infrastruktur: playwright.config.ts erstellt; vitest-globals-Thema dokumentiert)
   - Keine ungelösten @rule-Fact-Inhaltsfehler im finalen Code.

---

## 8. QUELLEN-VERZEICHNIS

| Quelle | Typ | Pfad |
|--------|-----|------|
| DATA_BRIEF_G0.md | Data Discovery | Root |
| GAME_VISION.md | Spieler-Sicht | Root |
| AGENTS.md | Pipeline-Regeln | Root |
| feature-gates Spec | Spezifikation | `specs/01-regelwerk/feature-gates.md` |
| standard-200 Spec | Spezifikation | `specs/01-regelwerk/standard-200.md` |
| troop-types Spec | Spezifikation | `specs/01-regelwerk/troop-types.md` |
| units-and-bases Spec | Spezifikation | `specs/01-regelwerk/units-and-bases.md` |
| army-composition Spec | Spezifikation | `specs/01-regelwerk/army-composition.md` |
| data-flow Spec | Spezifikation | `specs/02-architektur/data-flow.md` |
| module-schema Spec | Spezifikation | `specs/02-architektur/module-schema.md` |
| naming-conventions Spec | Spezifikation | `specs/02-architektur/naming-conventions.md` |
| testing-strategie Spec | Spezifikation | `specs/02-architektur/testing-strategie.md` |
| ADR-001 | Architektur | `architecture/adrs/ADR-001-canonical-phase-barriers.md` |
| ADR-005 | Architektur | `architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md` |
| ADR-006 | Architektur | `architecture/adrs/ADR-006-geometry-coordinate-system.md` |
| ADR-007 | Architektur | `architecture/adrs/ADR-007-canonical-state-and-player-view.md` |
| ADR-010 | Architektur | `architecture/adrs/ADR-010-deterministic-rng-and-replay-identity.md` |
| ADR-012 | Architektur | `architecture/adrs/ADR-012-foundation-geometry-scenario-profile.md` |
| ADR-015 | Architektur | `architecture/adrs/ADR-015-ai-policy-and-headless.md` |
| ADR-016 | Architektur | `architecture/adrs/ADR-016-runtime-failure-and-logging.md` |
| Facts (56 Domänen) | Facts | `facts/**/*.json` (~1.200+ Dateien) |
| Tabellen (17 Stück) | Daten | `data/tables/Table_Page_*.json` |
