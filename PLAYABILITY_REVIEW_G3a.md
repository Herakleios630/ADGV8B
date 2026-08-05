# PLAYABILITY_REVIEW_G3a — STATE_MACHINE (CORE INFRASTRUCTURE)

@gate: G3a
@version: 1
@generated: 2026-08-05
@profile: STATE_MACHINE
@parent-gate: G3
@step: Pipeline [0.8] PLAYABILITY-CHECK — Sub-Gate G3a
@scope: Foundation-/Setup-Handoff-Scope. Ausschliesslich Foundation-Aktionen (Setup-State-Schema, Dice-Engine, Setup-Konstanten, Roster→UnitInstances, Setup-State initialisieren), alle MVP-Klasse **AUTO**. Keine direkten Initiative-/Terrain-/Deployment-Spielaktionen in G3a (ab G3b–G3f).
@source-scope: `GOLDEN_ACTIONS_G3a.md` (@version: 1), `SPEC_TRACE_G3a.md` (@version: 1), `INTERACTION_BRIEF_G3a.md` (@version: 1), `GATE_PLAN_G3a.md`, `DATA_BRIEF_G3a.md`, `FACT_AUDIT_G3a.md`, `VISION_DATA_REVIEW_G3a.md`, `AGENTS.md`, `feature-gates.md`, `capability-states.md`, `ADR-005`, `data-flow.md`, `phase-contracts.md`, `state-architecture.md`

---

## VERDICT

✅ **APPROVED auf Foundation-Ebene** — aber **G3a selbst ist NOCH NICHT SPIELBAR** (bewusstes Infrastruktur-Gate, keine Fehlfunktion).

| Ebene | Urteil | Begruendung | @source |
|---|---|---|---|
| Foundation-/Infrastruktur-Review (Daten, Facts, Architektur, Scope) | ✅ **APPROVED** | 26/26 factIds vorhanden, 2/2 Daten-Artefakte, 0 Blocker; VISION-DATA-ABGLEICH APPROVED; Scope konsistent mit SPEC_TRACE-Profilmatrix (keine §2-Gameplay-Schritte, I15). | @source `FACT_AUDIT_G3a.md` §6 VERDICT („G3a kann STARTEN"); `VISION_DATA_REVIEW_G3a.md` §1 („✅ APPROVED — G3a"); `SPEC_TRACE_G3a.md` §Keine GAME_VISION-§2-Tracezeilen |
| Playability (Minimum-First: Spieler-Handlung mit sichtbarem Effekt) | ❌ **NOCH NICHT SPIELBAR** | 0 Spieler-Aktionen; alle 5 GOLDEN_ACTIONS sind AUTO; kein Canvas, kein Setup-Screen; kein sichtbarer Effekt fuer den Spieler. | @source `GATE_PLAN_G3a.md` §Post-Gate Playable State („Nach G3a ist KEIN spielerischer State sichtbar — die Infrastruktur ist engine-ready"); `AGENTS.md` §Minimum-First-Prinzip |

Das ist die ERWARTETE Eigenschaft eines Foundation-/Infrastruktur-Gates: Die Playability im Minimum-First-Sinne beginnt mit G3b–G3f, die die GAME_VISION-§2-Schritte 2–9 auf dieser Infrastruktur spielbar machen. @source: `GATE_PLAN_G3a.md` §Abhaengigkeiten zu anderen Sub-Gates; `VISION_DATA_REVIEW_G3a.md` §2 (Abgrenzungstabelle)

---

## DATA-CHECK — Foundation-Ebene (keine Spieler-Daten, sondern Infrastruktur-Daten)

| Anforderung (G3a-Subtask) | Quelle | Geeignet fuer G3a | Bewertung |
|---|---|---|---|
| Setup-Types / GameSetupState (G3a-A) | `GATE_PLAN_G3a.md §Subtask G3a-A`; `DATA_BRIEF_G3a.md §2.8/§3.1`; `FACT_AUDIT_G3a.md §2.1` | Ja | ✅ 14/14 factIds (F48–F55, F110–F112, F126–F128, F135, F25); „Keine JSON-Daten noetig — pure Type-Definitionen basierend auf Specs und Facts" — @source: `DATA_BRIEF_G3a.md §3.1` |
| Dice-Engine (G3a-B) | `DATA_BRIEF_G3a.md §2.6`; `FACT_AUDIT_G3a.md §2.2`; `AGENTS.md Constraint 9` | Ja | ✅ `rng.ts` exportiert `SeededRng`/`rollD6`/`nextRandom` — „✅ PERFEKT WRAPPBAR"; keine externen Daten, keine @rule factIds noetig — @source: `DATA_BRIEF_G3a.md §2.6`, `FACT_AUDIT_G3a.md §2.2` |
| Setup-Constants (G3a-C) | `DATA_BRIEF_G3a.md §2.7/§3.3`; `FACT_AUDIT_G3a.md §2.3` | Ja | ✅ 8/8 factIds (F18, F63, F126, F129, F37, F64, F65, F66); Werte ausschliesslich aus Spezifikationen/Facts; `SNAP_GRID_UD 0.1` = User-Designentscheidung/Testkonstante, KEINE Regelquelle — @source: `DATA_BRIEF_G3a.md §3.3` |
| Roster-Resolver (G3a-D) | `DATA_BRIEF_G3a.md §2.1–§2.3/§3.4`; `FACT_AUDIT_G3a.md §2.4` | Ja | ✅ 3 Datenquellen vorhanden und geeignet: 6 Prebuilt-Roster (Assyrian-Referenz 27 UnitInstances), `profile-protection-cohesion-mapping.json` (25 entries, source-locked, deckt alle 11 Assyrian-Strings), `Table_Page_7.json` (12 Base Sizes, user-transcribed); 2/2 Facts (F41, F47); einziges Mapping-Gap (Kategorie→Table_Page_7) ist deterministisch im Resolver loesbar — @source: `DATA_BRIEF_G3a.md §2.3/§4 GAP-NB-1`, `VISION_DATA_REVIEW_G3a.md §4` |
| State-Init (G3a-E) | `DATA_BRIEF_G3a.md §3.5`; `FACT_AUDIT_G3a.md §2.5`; `GATE_PLAN_G3a.md §Subtask G3a-E` | Ja | ✅ 6/6 factIds (F05, F06, F48, F54, F55, F25); `START_SETUP`-Case existiert (Z.220–236) und wird erweitert; Reducer-Extraktion nach `state-architecture.md`-Disziplin — @source: `DATA_BRIEF_G3a.md §3.5`, `specs/05-lessons/state-architecture.md §constraint` |

**Ergebnis: Kein Daten- oder Fact-Gap blockiert G3a.** Alle 26 benoetigten factIds existieren source-locked, alle Daten-Artefakte (Stufe 2) sind vorhanden und geeignet. Offene Code-Artefakte (Types, Resolver, Reducer) sind GATE_PLAN-Subtasks G3a-A…E — keine Daten-Luecken. @source: `FACT_AUDIT_G3a.md §6 VERDICT` („Neue Facts: 0 ... Fehlende: 0 ... Blocker: 0"); `VISION_DATA_REVIEW_G3a.md §5` („Keine neuen Daten fehlen")

---

## Per-Action-Review (5 AUTO-Kandidaten — Foundation-Korrektheit, KEINE Playability)

| ID | Aktion (VERB + OBJEKT) | MVP-Klasse | Foundation-Urteil | @source |
|---|---|---|---|---|
| G3a-A01 | SETUP-STATE-SCHEMA DEFINIEREN | AUTO | ✅ APPROVED (Infrastruktur): `SetupPhase`-Enum (11 Werte), `GameSetupState` + Sub-States, `TerrainPiece`, `DeploymentState`, `BattlePlan` (PRIVAT), `AmbushMarker` (PRIVAT), `SetupAction`; `AppState.game: null → GameSetupState \| null`. Vollstaendig aus Specs/Facts ableitbar, 14/14 factIds. Keine Spieler-Handlung — reine Typ-Bereitstellung. | `GATE_PLAN_G3a.md` §Subtask G3a-A; `DATA_BRIEF_G3a.md §2.8/§3.1`; `FACT_AUDIT_G3a.md §2.1`; `SPEC_TRACE_G3a.md` (Foundation-Trace) |
| G3a-A02 | DICE-ENGINE BEREITSTELLEN | AUTO | ✅ APPROVED (Infrastruktur): `DiceEngine`-Interface + `roll1D6`/`roll2D6`/`rollCustom`, seeded & injiziert (AGENTS.md Constraint 9), immutable Wrapper um `rng.ts`. Keine externen Daten, keine @rule factIds. Noch KEIN Spieler-Wuerfel-Button (kommt G3b/G3c). | `GATE_PLAN_G3a.md` §Subtask G3a-B; `DATA_BRIEF_G3a.md §2.6/§3.2`; `FACT_AUDIT_G3a.md §2.2`; `AGENTS.md Constraint 9` |
| G3a-A03 | SETUP-KONSTANTEN DEFINIEREN | AUTO | ✅ APPROVED (Infrastruktur): `BATTLEFIELD` {30,20}, `SECTORS` 6×10×10, `DEPLOYMENT_ZONE_STANDARD`, `COMMAND_RANGES` {4,6,8}, `SETUP_PHASE_ORDER` — alle spezifikations-/fact-basiert (8/8 factIds); `SNAP_GRID_UD 0.1` als Testkonstante gekennzeichnet (KEINE Regelquelle). | `GATE_PLAN_G3a.md` §Subtask G3a-C; `DATA_BRIEF_G3a.md §3.3`; `FACT_AUDIT_G3a.md §2.3` |
| G3a-A04 | ROSTER→UNITINSTANCES AUFLOESEN | AUTO | ✅ APPROVED (Infrastruktur): `resolveRosterToUnits()` mit stabilen IDs `{corpsId}-{entryName}-{n}`, Protection/Cohesion (maxCohesion===cohesion) aus 25-Eintrag-Mapping, BaseProfile aus Table_Page_7; Konsistenz-Check `mappingEntry.category === unit.category`; Pose-Default `{0,0,0}`; setzt KEINE Positionen (Modellgrenze). Liefert echte Daten fuer G3d-Deployment, aber G3a selbst bietet dem Spieler keine Deployment-Interaktion. | `GATE_PLAN_G3a.md` §Subtask G3a-D; `DATA_BRIEF_G3a.md §2.1–§2.3/§3.4/§5`; `FACT_AUDIT_G3a.md §2.4`; `SPEC_BRIEF_G3.md §G3a-D` |
| G3a-A05 | SETUP-STATE INITIALISIEREN | AUTO | ✅ APPROVED (Infrastruktur): `START_SETUP`-Erweiterung + `createInitialSetupState()` → `game: GameSetupState` mit `phase: 'initiative'`; `reduceSetupState()`-Extraktion (immutable Spread, Delegation); `game-state.ts` 299 Z → ≤200 Z. Der **Foundation-Handoff** (Army-Selection → Setup-State) ist eine STATE-HANDOFF-Transition — **KEINE UI-Interaktion** (INTERACTION_BRIEF_G3a.md). | `GATE_PLAN_G3a.md` §Subtask G3a-E; `DATA_BRIEF_G3a.md §3.5`; `FACT_AUDIT_G3a.md §2.5`; `data-flow.md §1–3`; `phase-contracts.md §Phase: Setup`; `state-architecture.md §constraint`; `INTERACTION_BRIEF_G3a.md` |

**5/5 AUTO-Aktionen Foundation-korrekt.** Alle sind reine Infrastruktur-Bereitstellung ohne Spieler-Input — konsistent mit der MVP-Klasse AUTO (automatische Bereitstellung, kein sichtbarer Canvas-Effekt in G3a). @source: `AGENTS.md` §Minimum-First-Prinzip; `GOLDEN_ACTIONS_G3a.md`

---

## Minimum-First-Prüfung (AGENTS.md)

| Minimum-First-Kriterium | G3a | @source |
|---|---|---|
| Spielerische HANDLUNG ausfuehrbar? | ❌ NEIN — 0 Spieler-Aktionen (alle 5 GOLDEN_ACTIONS sind AUTO) | `GOLDEN_ACTIONS_G3a.md` @actions-active (5, alle AUTO) |
| Sichtbarer EFFEKT auf Canvas/UI? | ❌ NEIN — kein Setup-Screen, kein Canvas in G3a (UI kommt mit G3b-E Setup-Screen) | `GATE_PLAN_G3a.md` §Post-Gate Playable State; `SPEC_BRIEF_G3.md` §G3b-E |
| Echte DATEN (nicht hartcodierte Platzhalter)? | ✅ JA — aber nur fuer Infrastruktur/Engine-Tests, nicht fuer ein Spieler-Erlebnis | `VISION_DATA_REVIEW_G3a.md` §5; `FACT_AUDIT_G3a.md` §6 |
| Foundation-Gate trotzdem valide? | ✅ JA — G3a ist bewusst ein nicht-spielbares Infrastruktur-Gate (STATE_MACHINE-Foundation); Playability ab G3b–G3f | `GATE_PLAN_G3a.md` §Post-Gate Playable State, §Abhaengigkeiten; `VISION_DATA_REVIEW_G3a.md` §2 |

---

## Ausdrueckliche Abgrenzungen

- **G3a = Infrastruktur, kein Gameplay:** Keine der 5 Aktionen ist eine GAME_VISION-§2-Spieleraktion. Die §2-Schritte 2–9 (Initiative, Region, Terrain, Camps, Battle Plans, Ambush, Deployment, Dismounting) werden erst durch G3b–G3f auf der G3a-Infrastruktur spielbar. @source: `VISION_DATA_REVIEW_G3a.md` §1–§2; `SPEC_TRACE_G3a.md`
- **Foundation-Handoff ist KEINE UI-Interaktion:** Der Handoff von Army-Selection in den Setup-State (`START_SETUP` → `game: GameSetupState`, G3a-A05) ist eine State-Machine-Transition. `INTERACTION_BRIEF_G3a.md` (@version 1) dokumentiert: G3a hat keine UI-Flow-/DOM-/Transient-Eintraege. Der Foundation-Handoff wird NICHT faelschlich als UI-Interaktion gefuehrt. @source: `INTERACTION_BRIEF_G3a.md`; `GOLDEN_ACTIONS_G3a.md` @source-scope
- **Capability-Status bleibt 'placeholder':** `setup.initiative`, `setup.terrain`, `setup.deployment`, `setup.privacy` bleiben im CAPABILITY_MANIFEST `'placeholder'` (ADR-005-Gate: kein Phasen-Bypass); erst G3f-D setzt sie auf `'playable'`. @source: `GATE_PLAN_G3a.md` §Capability-Manifest; `capability-states.md` §3; `ADR-005`
- **Dice-Engine ist Werte-Engine, kein Spieler-Wuerfel:** `roll1D6`/`roll2D6`/`rollCustom` (G3a-A02) stellen die gemeinsame pure Engine bereit; der explizite „Wuerfeln"-Button als Spieleraktion kommt erst mit der Initiative-/Terrain-UI in G3b/G3c. @source: `SPEC_BRIEF_G3.md` §G3a-B; `GOLDEN_ACTIONS_G3.md` ([0.86](1)-Vorgabe aus G3)
- **Roster-Resolver liefert Daten, keine Deployment-Interaktion:** 27 UnitInstances (Assyrian) mit echten protection/cohesion/baseProfile-Werten sind bereit fuer G3d-Deployment; das Platzieren selbst ist G3d-A/B. @source: `DATA_BRIEF_G3a.md` §3 Modellgrenze; `SPEC_BRIEF_G3.md` §G3a-D/§G3d-A
- **GAP-02 (Region-Mapping) blockiert G3a NICHT:** `region: string \| null`-Feld im State (G3a-A01), initialisiert `null` (G3a-A05); das Mapping kommt in G3c-A. @source: `FACT_AUDIT_G3a.md` §4.2, §7; `VISION_DATA_REVIEW_G3a.md` §4
- **GAP-01 (Strategist-CV) wird im Type-Design vorgezogen:** `Commander` traegt `isStrategist`-Flag (MVP false); CV vs. Strategist-Bonus bleiben getrennt. @source: `FACT_AUDIT_G3a.md` §4.1; `DATA_BRIEF_G3a.md` §8 Fallstrick 11

---

## Playability-Urteil (final)

✅ **APPROVED (Foundation) — ❌ NOCH NICHT SPIELBAR (Gameplay).**

G3a ist ein bewusst nicht-spielbares Infrastruktur-Gate der Setup-State-Machine (STATE_MACHINE-Profile, Foundation-/Setup-Handoff-Scope). Alle 5 AUTO-Aktionen (Setup-State-Schema, Dice-Engine, Setup-Konstanten, Roster→UnitInstances, Setup-State initialisieren) sind auf Foundation-Ebene korrekt quellen-rueckgefuehrt (I16: jede Aktion mit konkreter @source), daten- und fact-seitig abgesichert (26/26 Facts, 2/2 Daten-Artefakte, 0 Blocker) und architektur-konform (data-flow, phase-contracts, state-architecture, ADR-005, capability-states). Keine GAME_VISION-§2-Aktion wurde erfunden (SPEC_TRACE_G3a.md @scope, I15); der Foundation-Handoff wird nicht faelschlich als UI-Interaktion behandelt (INTERACTION_BRIEF_G3a.md). Spielerische Playability im Minimum-First-Sinne entsteht erst durch die Spielaktionen der Sub-Gates G3b–G3f auf dieser Infrastruktur.

@source: `GOLDEN_ACTIONS_G3a.md`; `SPEC_TRACE_G3a.md`; `INTERACTION_BRIEF_G3a.md`; `GATE_PLAN_G3a.md` §Post-Gate Playable State + §Abhaengigkeiten; `DATA_BRIEF_G3a.md` §8 FAZIT; `FACT_AUDIT_G3a.md` §6 VERDICT; `VISION_DATA_REVIEW_G3a.md` §1/§6; `AGENTS.md` §Minimum-First-Prinzip, §SPEC_TRACE-Profilmatrix, I15/I16
