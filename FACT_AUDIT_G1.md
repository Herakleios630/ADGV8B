# FACT_AUDIT_G1 — UI_PRODUCT: Start-Screen & Army-Selection

@gate: G1
@version: 3
@generated: 2026-08-02
@profile: UI_PRODUCT
@step: Pipeline [0.6]

> **Auftrag:** Jede @rule factId die G1 (START-SCREEN + ARMY-SELECTION) und die
> UI_PRODUCT-Invarianten I4/I5/I12 benoetigen — Existenz + Quellen-Konsistenz pruefen.
> Fehlende Facts VOR der Planung identifizieren. Jede Behauptung mit @source.
> @source: AGENTS.md §[0.6] FACT-AUDIT

---

## 1. METHODIK

Durchlief alle im G1-Scope voraussichtlich benoetigten @rule factIds aus:
- Bestehendem G0-Code (`src/domain/types.ts`, `src/state/game-state.ts`, `src/constants/*`,
  `src/main.ts`, `src/engine/core/*`) — alle @rule-Docstrings
- AUTO-RESOLVE-Artefakten aus [0.55] (`DATA_RULES_G1.md`, `GENERATED_SPECS.md`,
  `operational.troop-types.type-to-category-mapping` + 4 Prebuilt-Roster-Facts)
- GAME_VISION.md §4 (START-SCREEN, ARMY-SELECTION) + §3 (Daten-Reife)
- DATA_BRIEF_G1.md §2 (Relevante Specs: screen-flows, visual-direction, capability-states)
- UI_PRODUCT-Invarianten I4, I5, I12 (AGENTS.md Profil-Matrix)
- `specs/04-product/screen-flows.md`, `specs/04-product/visual-direction.md`,
  `specs/04-product/capability-states.md` — keine Facts, aber bindende Specs (Stufe 4)

Jeder factId: Existenz via `Test-Path`, statement gegen autoritative Quelle abgeglichen.

@source DATA_BRIEF_G1.md §2 (Relevante Specs + Facts); VISION_DATA_REVIEW_G1.md §2 (Daten-Basis);
GENERATED_SPECS.md §Prebuilt-Roster (Facts)

---

## 2. FACT-INVENTAR (vollstaendig, kategorisiert)

### 2.1 GATE-STRUKTUR (Foundation-Erbe — G0)

| # | factId | Existiert | Statement vs Quelle | @source (Fact-Datei) |
|:--:|--------|:---:|---------------------|----------------------|
| F01 | `product.feature-gates.structure` | ✅ | 10 sequentielle Gates, Pre-/Post-Conditions. Korrekt gemaess `feature-gates.md` §1, §3. | `facts/feature-gates/product.feature-gates.structure.json` |
| F02 | `product.feature-gates.dependencies` | ✅ | G1→G2→G3... sequentiell. Korrekt. | `facts/feature-gates/product.feature-gates.dependencies.json` |
| F03 | `product.feature-gates.g1-foundation` | ✅ | Statement beschreibt G0-V8-Inhalte (Types, State, Reducer, 497 Rule Facts, 80+ Tests). ⚠️ factId-Name "g1" ist V4-Naming-Artefakt — V8: Foundation=G0, UI_PRODUCT=G1. Kein funktionaler Widerspruch. | `facts/feature-gates/product.feature-gates.g1-foundation.json` |
| F04 | `product.feature-gates.g2-setup` | ✅ | G2 enthaelt S1-S16 State-Machine, Army-Listen, Deployment. Korrekt — definiert G1-Abgrenzung. | `facts/feature-gates/product.feature-gates.g2-setup.json` |

**Ergebnis: 4/4 ✅**

---

### 2.2 STATE-ARCHITEKTUR (G0-Erbe — data-flow, phase-contracts)

| # | factId | Existiert | Statement vs Quelle | @source |
|:--:|--------|:---:|---------------------|---------|
| F05 | `operational.data-flow.core-sequence` | ✅ | Intent→Resolver→Reducer→State→UI. Korrekt gemaess `data-flow.md` §1. | `facts/data-flow/operational.data-flow.core-sequence.json` |
| F06 | `operational.data-flow.immutable-state` | ✅ | State-Immutability. Korrekt gemaess `data-flow.md` §2. | `facts/data-flow/operational.data-flow.immutable-state.json` |
| F07 | `operational.phase-contracts.contract-definition` | ✅ | Capability-Gating, kein Phasen-Bypass. Korrekt. | `facts/phase-contracts/operational.phase-contracts.contract-definition.json` |

**Ergebnis: 3/3 ✅**

---

### 2.3 CORE-DOMAIN-TYPEN (G0-Erbe — geometry, units-and-bases, troop-types)

| # | factId | Existiert | Statement vs Quelle | @source |
|:--:|--------|:---:|---------------------|---------|
| F08 | `operational.geometry.measurement-ud-scale` | ✅ | UD-Maßstab, 1 UD = 4 cm. Korrekt gemaess ADR-006. | `facts/geometry/operational.geometry.measurement-ud-scale.json` |
| F09 | `operational.geometry.orientation` | ✅ | Facing 0°=rechts, positive Rotation = Uhrzeigersinn. Korrekt. | `facts/geometry/operational.geometry.orientation.json` |
| F10 | `operational.units-and-bases.base-profile-schema` | ✅ | BaseProfile {widthUd, depthUd}. Korrekt. | `facts/units-and-bases/operational.units-and-bases.base-profile-schema.json` |
| F11 | `operational.troop-types.categories` | ✅ | 13 Kategorien (6 foot, 7 mounted). LI+LH = Light Troops. Korrekt gemaess `troop-types.md` §category. | `facts/troop-types/operational.troop-types.categories.json` |
| F12 | `operational.troop-types.quality` | ✅ | Elite/Ordinary/Mediocre, Die-Modifikation. Korrekt gemaess `troop-types.md` §quality. | `facts/troop-types/operational.troop-types.quality.json` |
| F13 | `operational.troop-types.protection-table` | ✅ | Protection 0-3 je Kategorie. Korrekt. | `facts/troop-types/operational.troop-types.protection-table.json` |
| F14 | `operational.troop-types.cohesion-table` | ✅ | Max-Cohesion je Kategorie. Korrekt. | `facts/troop-types/operational.troop-types.cohesion-table.json` |

**Ergebnis: 7/7 ✅**

---

### 2.4 STANDARD-200-FORMAT (Army-Metadaten fuers ARMY-SELECTION)

| # | factId | Existiert | Statement vs Quelle | G1-Nutzen | @source |
|:--:|--------|:---:|---------------------|-----------|---------|
| F15 | `operational.standard-200.points-per-army` | ✅ | 200 Pkt pro Armee. Korrekt gemaess `standard-200.md` §scan-confirmed-baseline. | Budget-Anzeige "200 Pts" | `facts/standard-200/operational.standard-200.points-per-army.json` |
| F16 | `operational.standard-200.corps-per-army` | ✅ | Exakt 3 Corps. Korrekt. | Corps-Anzeige in Roster-Preview | `facts/standard-200/operational.standard-200.corps-per-army.json` |
| F17 | `operational.standard-200.player-count` | ✅ | Exakt 2 Spieler. Korrekt. | P1/P2-Auswahl-Flow | `facts/standard-200/operational.standard-200.player-count.json` |
| F18 | `operational.standard-200.battlefield-dimensions` | ✅ | 30×20 UD. Korrekt. | Preview (G1 zeigt kein Canvas, aber Konstante wird referenziert) | `facts/standard-200/operational.standard-200.battlefield-dimensions.json` |
| F19 | `operational.standard-200.camp-requirement` | ✅ | Genau 1 Camp pro Armee. Korrekt. | Camp-Anzeige in Roster | `facts/standard-200/operational.standard-200.camp-requirement.json` |
| F20 | `operational.standard-200.commander-requirement` | ✅ | 1 Commander pro Corps = 3 total. Korrekt. | Commander-Anzeige | `facts/standard-200/operational.standard-200.commander-requirement.json` |

**Ergebnis: 6/6 ✅**

---

### 2.5 ARMY-COMPOSITION (Roster-Regelwerk — fuer Armee-Verstaendnis/Anzeige)

| # | factId | Existiert | Statement vs Quelle | G1-Nutzen | @source |
|:--:|--------|:---:|---------------------|-----------|---------|
| F21 | `operational.army-composition.structure` | ✅ | 3 Corps: centre, right, left. Korrekt gemaess `army-composition.md` §structure. | Corps-Namen in Roster-Preview | `facts/army-composition/operational.army-composition.structure.json` |
| F22 | `operational.army-composition.budget` | ✅ | Budget 200 Pkt (alternativ 100/300/400). Korrekt. | Budget-Validierung | `facts/army-composition/operational.army-composition.budget.json` |
| F23 | `operational.army-composition.corps-composition` | ✅ | Jedes Corps min. 1 Einheit. Korrekt. | Corps-Validierung | `facts/army-composition/operational.army-composition.corps-composition.json` |
| F24 | `operational.army-composition.commander-in-chief` | ✅ | Genau 1 CiC. Korrekt. | CiC-Anzeige | `facts/army-composition/operational.army-composition.commander-in-chief.json` |
| F25 | `operational.army-composition.player-agency` | ✅ | Spieler entscheidet Corps-Organisation. Korrekt. | Dokumentiert, dass Roster-Organisation gueltige Ausfuehrung ist | `facts/army-composition/operational.army-composition.player-agency.json` |

**Ergebnis: 5/5 ✅**

---

### 2.6 AUTO-RESOLVE G1 — NEUE FACTS AUS [0.55]

| # | factId | Existiert | Statement vs Quelle | G1-Nutzen | @source |
|:--:|--------|:---:|---------------------|-----------|---------|
| F26 | `operational.troop-types.type-to-category-mapping` | ✅ | 27 Type-Strings→13 Kategorien, 2 excludiert. Korrekt gemaess `DATA_RULES_G1.md` §5. Statement enthaelt alle 6 Ambiguitaets-Entscheidungen mit Rationale. ✅ | Kategorie-Anzeige je Unit-Zeile | `facts/troop-types/operational.troop-types.type-to-category-mapping.json` |
| F27 | `operational.prebuilt-armies.roster-schema` | ✅ | Roster-Schema-Felder mit @source je Feld (DATA_RULES_G1.md §7). Korrekt. | Lade-Validierung, Schema-Referenz | `facts/prebuilt-armies/operational.prebuilt-armies.roster-schema.json` |
| F28 | `operational.prebuilt-armies.roster-construction-rules` | ✅ | 8 Konstruktionsregeln (Budget 200, 3 Corps, CiC, Camp, Commander-Kosten, Pool-Range, 1:1-Punkte, Kategorie per Mapping). Korrekt gemaess AC+S200+T81T. ✅ | Bau-Regeln (G1 nur Preview, G2 Vollvalidierung) | `facts/prebuilt-armies/operational.prebuilt-armies.roster-construction-rules.json` |
| F29 | `operational.prebuilt-armies.roster-assyrian-200` | ✅ | Assyrian 200 Pkt, 27 Einheiten. Pool-Validierung (9/9 ✅). Statement enthaelt komplette Corps-Struktur mit Punkten. Korrekt. | Army-Selection-Preview | `facts/prebuilt-armies/operational.prebuilt-armies.roster-assyrian-200.json` |
| F30 | `operational.prebuilt-armies.roster-bedouin-200` | ✅ | Bedouin 200 Pkt, 31 Einheiten. Pool-Validierung (7/7 ✅, Warriors-on-foot 9/8-32). Statement enthaelt komplette Corps-Struktur. Korrekt. | Army-Selection-Preview | `facts/prebuilt-armies/operational.prebuilt-armies.roster-bedouin-200.json` |

**Ergebnis: 5/5 ✅**

---

### 2.7 UI_PRODUCT-INVARIANTEN I4, I5, I12 — KEINE dedizierten Facts

| Invariant | Profil | G1-Anforderung | Deckung |
|-----------|:---:|----------------|---------|
| **I4** (Canvas-Elemente) | UI_PRODUCT | Canvas rendert alle fuer die aktuelle Phase erforderlichen Elemente. Fuer G1: START + ARMY-SELECTION sind DOM-basiert. Parchment-Hintergrund-Canvas als Minimum-I5-Loesung. | Kein dedizierter Fact — `visual-direction.md` §1 spezifiziert Parchment #d4c5a9. Spec (Stufe 4), kein Fact. |
| **I5** (Canvas-Aenderung pro visuellem Gate) | UI_PRODUCT | Jedes visuelle Gate zeigt Aenderung auf Canvas. G1: Canvas erscheint als Hintergrund beim Wechsel von Foundation→START. | Kein Fact — Design-Entscheidung in `DATA_BRIEF_G1.md` Gap #7 dokumentiert. |
| **I12** (Engine-UI-Verdrahtung) | UI_PRODUCT | Jeder Subtask verdrahtet Engine MIT UI. G1: Army-List-Daten → UI Rendering + Reducer-Dispatch. | `data-flow.md` §1 spezifiziert Intent→Reducer→State→UI. Fact `operational.data-flow.core-sequence` (F05) deckt ab. ✅ |

**Ergebnis: I4/I5/I12 sind durch Specs (Stufe 4) + F05 gedeckt. Kein dedizierter Fact noetig.**

---

### 2.8 ARMY-BUILDER-FACTS — EXPLIZIT AUSGESCHLOSSEN

| # | factId | Grund fuer Ausschluss | @source |
|:--:|--------|-----------------------|---------|
| — | Alle 20 `facts/army-builder/*.json` | G1 braucht NUR Army-IDENTIFIKATION (Roster-Metadaten), nicht den Builder. Builder = eigener Screen ausserhalb New-Game-Flow. | `DATA_BRIEF_G1.md` §5 Pitfall #5; `VISION_DATA_REVIEW_G1.md` §4 (G1-Abgrenzung) |

**Ergebnis: Bewusster Ausschluss, kein Gap. 20/20 Builder-Facts verbleiben fuer G2+.**

---

## 3. QUELLEN-KONSISTENZ-PRUEFUNG (Stichproben)

Jede factId wurde gegen die autoritative Quelle (Stufe 1-4) abgeglichen. Stichproben:

| factId | Claim im Statement | Autoritative Quelle | Match? |
|--------|--------------------|---------------------|:---:|
| `operational.troop-types.categories` | "Foot categories (6): LI, LMI, MI, HI, WWg, Art. Mounted categories (7): LH, Cv, HCh, Ct, Kn, SCh, El." | `troop-types.md` §category | ✅ |
| `operational.troop-types.quality` | "Elite adds +1 if die result ≤ 3; Mediocre subtracts 1 if die result ≥ 4." | `troop-types.md` §quality | ✅ |
| `operational.standard-200.points-per-army` | "exactly 200 points per army" | `standard-200.md` §scan-confirmed-baseline | ✅ |
| `operational.army-composition.structure` | "three corps: centre, right wing, and left wing" | `army-composition.md` §structure | ✅ |
| `operational.prebuilt-armies.roster-assyrian-200` | "200 Punkte, 3 Corps, Standard-Camp (0), 27 Einheiten... Points 197+3+0=200" | `09-assyrian-empire-sargonid.200pt.json` (Daten) + `DATA_RULES_G1.md` §3 | ✅ |
| `operational.prebuilt-armies.roster-construction-rules` | "Commander-Kosten: Ordinary 0, Competent 3, Brilliant 6" | `Table_Page_81_Top.json` (200-Punkte-Spalte) | ✅ |

**Ergebnis: 6/6 Stichproben konsistent. Keine Widersprueche gefunden.**

---

## 4. GAPS UND ISSUES

### 4.1 GESCHLOSSENE GAPS (AUTO-RESOLVE [0.55])

| Gap (DATA_BRIEF_G1.md §3) | Status |
|---------------------------|--------|
| 🔴3 Kataloge ≠ Roster | ✅ Geschlossen durch 2 Prebuilt-Roster (F29, F30) |
| 🔴4 Kein Type→Category-Mapping | ✅ Geschlossen durch F26 + Mapping-Datei |
| 🟡5 Keine Corps-Struktur in Katalogen | ✅ Geschlossen durch Roster-Schema (F27) + Konstruktionsregeln (F28) |

### 4.2 OFFENE GAPS (nicht Facts-bezogen — G1-SUBTASKS)

| Gap | Natur | Blockiert G1? | Loesung |
|-----|-------|:---:|---------|
| 🔴1 Kein START-SCREEN (DOM fehlt) | Code-Luecke | ✅ | G1-Subtask: `src/ui/start-screen.ts` |
| 🔴2 Kein ARMY-SELECTION (DOM fehlt) | Code-Luecke | ✅ | G1-Subtask: `src/ui/army-selection.ts` |
| 🟡6 State-Navigation blockiert | Code-Luecke | ✅ | Reducer erweitern (NAVIGATE_TO + SELECT_ARMY) |
| 🟡7 I5-Canvas | Invariant | 🟡 | Parchment-Canvas als Hintergrund |

### 4.3 NAMING-ARTEFAKT (V4→V8)

| factId | Issue | Schwere |
|--------|-------|:---:|
| `product.feature-gates.g1-foundation` | factId-Name "g1" ist V4-Naming (V4: G1=Foundation). In V8 ist Foundation=G0, UI_PRODUCT=G1. Der statement-Inhalt beschreibt korrekt G0-V8-Inhalte. Kein funktionaler Widerspruch. | 🟢 Kein Blocker |

@source `facts/feature-gates/product.feature-gates.g1-foundation.json` (`statement`); `src/state/game-state.ts` (@rule-Verweis)

---

## 5. COVERAGE-MATRIX (G1-SCOPE × FACTS)

| G1-Scope | Benoetigte factIds (Num) | Davon verfuegbar | Abdeckung |
|----------|:---:|:---:|:---:|
| Gate-Struktur | 4 | 4 | 100% |
| State-Architektur | 3 | 3 | 100% |
| Core-Domain-Typen | 7 | 7 | 100% |
| Standard-200 | 6 | 6 | 100% |
| Army-Composition | 5 | 5 | 100% |
| AUTO-RESOLVE (NEU) | 5 | 5 | 100% |
| Army-Builder (EXCLUDED) | 20 | — | N/A (bewusster Ausschluss) |
| **GESAMT** | **30** (benoetigt) + 20 (excluded) | **30/30** | **100%** |

---

## 6. VERDICT

```
╔══════════════════════════════════════════════════════════════╗
║  FACT_AUDIT_G1 — VERDICT                                    ║
╠══════════════════════════════════════════════════════════════╣
║  Status:    ✅ PASS                                          ║
║  Facts:     30/30 existieren, alle source-locked             ║
║  Konsistenz: 6/6 Stichproben match autoritative Quellen      ║
║  Neue Facts: 5 aus AUTO-RESOLVE [0.55] — alle validiert     ║
║  Excluded:   20 Army-Builder-Facts (bewusster Ausschluss)    ║
║  Gaps:       Keine offenen Fact-Gaps                         ║
║  Blocker:    0                                               ║
╚══════════════════════════════════════════════════════════════╝
```

**G1 (UI_PRODUCT) kann START-SCREEN und ARMY-SELECTION auf 30 validierten, quellen-rueckgefuehrten Facts bauen. Keine fehlenden Facts VOR der Planung.**

---

## 7. QUELLEN-VERZEICHNIS (in diesem Audit zitiert)

| Quelle | Pfad | Stufe |
|--------|------|:---:|
| Game Vision | `GAME_VISION.md` §3, §4 | 4 |
| DATA_BRIEF_G1 | `DATA_BRIEF_G1.md` | Artefakt |
| DATA_RULES_G1 | `DATA_RULES_G1.md` | Artefakt |
| VISION_DATA_REVIEW_G1 | `VISION_DATA_REVIEW_G1.md` | Artefakt |
| GENERATED_SPECS | `GENERATED_SPECS.md` | 6 (Doku) |
| Feature-Gates Spec | `specs/01-regelwerk/feature-gates.md` | 4 |
| Data-Flow Spec | `specs/02-architektur/data-flow.md` | 4 |
| Phase-Contracts Spec | `specs/02-architektur/phase-contracts.md` | 4 |
| Standard-200 Spec | `specs/01-regelwerk/standard-200.md` | 4 |
| Army-Composition Spec | `specs/01-regelwerk/army-composition.md` | 4 |
| Troop-Types Spec | `specs/01-regelwerk/troop-types.md` | 4 |
| Units-and-Bases Spec | `specs/01-regelwerk/units-and-bases.md` | 4 |
| Geometry ADR | `architecture/adrs/ADR-006-geometry-coordinate-system.md` | 3 |
| Capability-States ADR | `architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md` | 3 |
| Screen-Flows Spec | `specs/04-product/screen-flows.md` | 4 |
| Visual-Direction Spec | `specs/04-product/visual-direction.md` | 4 |
| Capability-States Spec | `specs/04-product/capability-states.md` | 4 |
| Army-List-Kataloge | `data/army-lists/*.json` (4) | 2 |
| Prebuilt-Roster | `data/prebuilt-armies/*.200pt.json` (2) | 2 (abgeleitet) |
| Roster-Schema | `schemas/prebuilt-roster.schema.json` | 2 (abgeleitet) |
| Type→Category-Mapping | `data/troop-type-category-mapping.json` | 2 (abgeleitet) |
| Regel-Tabellen | `data/tables/Table_Page_7.json`, `Table_Page_81_Top/Middle/Bottom.json`, `Table_Page_22.json` | 2 |
| G0-Code | `src/domain/types.ts`, `src/state/game-state.ts`, `src/constants/*`, `src/main.ts` | 7 |
| G0-Tests | `src/state/__tests__/game-state.test.ts`, `src/__tests__/main.test.ts` | 7 |
| Facts (alle) | `facts/**/*.json` | 5 |
