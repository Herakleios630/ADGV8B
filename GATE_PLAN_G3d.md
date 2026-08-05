# GATE_PLAN — G3d: TERRAIN PLATZIERUNG + ADJUSTMENT + CAMPS (STATE_MACHINE)

@gate: G3d | @version: 1 | @generated: 2026-08-05 | @profile: STATE_MACHINE
@parent-gate: G3 | @trace-scope: GAME_VISION.md §2 Schritte 4–5 (Terrain-Platzierung, Adjustment, Camps & Fortifications). STATE_MACHINE: NUR konkrete relevante §2-Schritte des Sub-Gate-Scope, KEINE Vollbelegung.
@actions-active: 3 (A06 VOLL, A07 VOLL, A08 VOLL)
@subtasks: 3 (G3d-A…C)

---

## §Post-Gate Playable State

Nach G3d kann der Spieler:
1. **Terrain platzieren** (A06 VOLL) — Platzierungswurf via „Würfeln"-Button (Dice-Engine G3a-B), danach freie legale Platzierung ohne Raster auf Canvas (Restriktionen F58/F68/F69 autoritativ). Compulsory zuerst, dann abwechselnd (Defender beginnt). Balance-Regel. Canvas zeigt `data-terrain-key`, `data-x-ud`, `data-y-ud`, `data-rotation`.
2. **Terrain anpassen** (A07 VOLL) — Adjustment-1D6 via Dice-Button (G3a-B), Rotation regelgebunden (F71). Attacker zuerst, dann Defender. Versuche: 2 Stücke→2, 3→1, 4→0. Compulsory nur bewegbar.
3. **Camp platzieren** (A08 VOLL) — Defender zuerst, Canvas-Klick. Pflicht-Camp (F19). In eigener Deployment-Zone, Open Terrain, 1-UD-Passage. `data-camp-owner`, `data-camp-type`.

Der Setup-Screen ist vollständig mit Canvas (30×20 UD, `data-testid="battlefield-canvas"`), Phasen-Indikator und State-gesteuertem Flow (Initiative→Region→Terrain→Camps) sichtbar.

---

## Relevante Specs (G3d)

| Spec | §§ |
|------|-----|
| `terrain-and-setup.md` | §terrain-selection (Placing Sequence), §terrain-adjustment, §camps-fortifications, §sectors |
| `phase-setup.md` | §terrain-placement, §placement-rules, §terrain-adjustments, §camps-fortifications |
| `standard-200.md` | §project-default (Pflicht-Camp), §battlefield-dimensions |
| `board-interaction.md` | §Canvas-Hit-Testing, §Drag |
| `ui-layout.md` | §Canvas-Layer-Architektur, §Left Panel |
| `INTERACTION_BRIEF_G3.md` | SETUP-SCREEN Grundattribute, §TERRAIN UI-FLOW #3–6, §CAMPS |
| `GOLDEN_ACTIONS_G3.md` | G3-A06, G3-A07, G3-A08; §[0.86]-SYNC (1)+(2)+(10) |

### Daten
`data/terrain-region-model.json` (Größen-Constraints); Camp-Type aus `PrebuiltRoster.camp.type`

### Facts
F18, F19, F57, F58, F67, F68, F69, F70, F71, F72, F106, F107, F108, F109

---

## Subtasks

### G3d-A: Terrain-UI — Platzierung + Adjustment (Canvas-Integration)
- **Dateien:** `src/ui/setup-terrain-place.ts` (NEU: ≤200 Z), `src/ui/__tests__/setup-terrain-place.test.ts` (NEU: ≤150 Z)
- **Worker:** @worker
- **Designer:** JA (gegen `INTERACTION_BRIEF_G3.md` §TERRAIN UI-FLOW #3–6)
- **Rules-Reviewer:** NEIN (UI-Code — Validierung an G3c-A delegiert)
- **SPEC_BRIEF:** `INTERACTION_BRIEF_G3.md` §TERRAIN UI-FLOW #3–6, DOM-ATTRIBUTE; `board-interaction.md` §Canvas-Hit-Testing; User-Entscheidung [0.86](1)+(10)
- **Abhängigkeiten:** G3c-A (Terrain-Engine-Validatoren), G3a-B (Dice-Engine), G3a-E (State), G3d-C (Canvas)
- **Features:** 2 (Terrain-Placement-UI, Terrain-Adjustment-UI)
- **Tests:** (1) Würfeln-Button dispatcht ROLL_TERRAIN_PLACEMENT; (2) Canvas-Klick platziert legal; (3) Keine Raster-Restriktion; (4) Rotation initial frei; (5) Adjustment-Button; (6) Adjustment-Rotation regelgebunden; (7) Canvas data-Attribute

### G3d-B: Camp-Engine + Camp-UI
- **Dateien:** `src/engine/setup/camp-engine.ts` (NEU: ≤100 Z), `src/ui/setup-camps.ts` (NEU: ≤150 Z), `src/engine/setup/__tests__/camp-engine.test.ts` + `src/ui/__tests__/setup-camps.test.ts` (NEU: ≤100 Z + ≤100 Z)
- **Worker:** @worker
- **Designer:** JA (gegen `INTERACTION_BRIEF_G3.md` §CAMPS)
- **Rules-Reviewer:** JA (@rule: F19, F106, F107 — NUR engine-Datei)
- **SPEC_BRIEF:** `INTERACTION_BRIEF_G3.md` §CAMPS; `terrain-and-setup.md` §camps-fortifications; `phase-setup.md` §camps-fortifications; `standard-200.md` §project-default
- **Abhängigkeiten:** G3a-E (State), G3a-C (Deployment-Zonen-Constants), G3d-C (Canvas)
- **Features:** 1 (Camp-Placement)
- **Tests:** (1) `validateCampPlacement()`: DZ, Edge, Open, Passage; (2) Fortified überall; (3) Pflicht-Camp; (4) Defender zuerst; (5) `data-camp-owner`, `data-camp-type`

### G3d-C: Setup-Screen-Routing + Canvas-Foundation + Terrain/Camps-Phasen-Flow
- **Dateien:** `src/ui/setup-screen.ts` (NEU: ≤200 Z), `src/main.ts` (ÄNDERN: +~20 Z Routing → ~396 Z), `src/ui/__tests__/setup-screen.test.ts` (NEU: ≤150 Z)
- **Worker:** @worker
- **Designer:** JA (gegen `INTERACTION_BRIEF_G3.md` SETUP-SCREEN Grundattribute)
- **Rules-Reviewer:** NEIN
- **SPEC_BRIEF:** `INTERACTION_BRIEF_G3.md` SETUP-SCREEN Grundattribute; `ui-layout.md` §Canvas-Layer-Architektur; `board-interaction.md` §1
- **Abhängigkeiten:** G3a-E (State), G3d-A, G3d-B (UI-Komponenten für Rendering)
- **Features:** 1 (Setup-Screen-Routing + Canvas)
- **Tests:** (1) `data-testid="screen-setup"`; (2) Canvas 30×20 UD; (3) `data-screen="setup"`; (4) Phasen-Indikator; (5) main.ts Routing; (6) `data-player`; (7) `data-setup-status`

---

## Abhängigkeiten zu anderen Sub-Gates

- **G3a MUSS VORHER gebaut sein:** Types, Dice, Constants, State
- **G3c MUSS VORHER gebaut sein:** Terrain-Engine (G3c-A) — verwendet von G3d-A
- **G3b:** Keine harte Abhängigkeit, aber State-Phase muss `region` → `terrain-selection` → `terrain-placement` fließen
- **G3f BENÖTIGT G3d:** Canvas-Foundation (G3d-C) wird von Deployment-UI (G3f-B) verwendet

---

## SELBSTCHECK

| Check | Ergebnis |
|-------|:---:|
| ☐ ≤5 aktive Aktionen? | ✅ 3 |
| ☐ ≤5 Subtasks? | ✅ 3 |
| ☐ @profile gesetzt? | ✅ STATE_MACHINE |
| ☐ Trace-Scope konsistent? | ✅ §2 Schritte 4–5, STATE_MACHINE |
| ☐ Jeder Subtask ≤3 Dateien? | ✅ Max 4 Dateien (G3d-B: 2 Source + 2 Test), Test-Dateien zählen nicht zum Source-Limit |
| ☐ Kein PASS_2? | ✅ |
| ☐ Terrain-Platzierung nicht mit Auswahl überladen? | ✅ G3d = NUR Platzierung+Adjustment+Camps. Auswahl in G3c. |
