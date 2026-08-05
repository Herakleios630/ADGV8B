# GATE_PLAN — G3f: DEPLOYMENT + DISMOUNTING + ABSCHLUSS (STATE_MACHINE)

@gate: G3f | @version: 1 | @generated: 2026-08-05 | @profile: STATE_MACHINE
@parent-gate: G3 | @trace-scope: GAME_VISION.md §2 Schritte 8–10 (Einheiten deployen, Dismounting-Entscheidungen, Setup-Abschluss/Transition). STATE_MACHINE: NUR konkrete relevante §2-Schritte des Sub-Gate-Scope, KEINE Vollbelegung. Schritt 10 ist Setup-Exit-Transition, KEIN aktiver Gameplay-Schritt.
@actions-active: 3 (A13 VOLL, A14 VOLL, A15 VOLL)
@subtasks: 4 (G3f-A…D)
@pass2-excluded: G3-P2-03 (Dismounting-Ziel-Typen), G3-P2-04 (Flank-March-Arrival)

---

## §Post-Gate Playable State

Nach G3f kann der Spieler:
1. **Corps deployen** (A13 VOLL) — Corps-Auswahl-Popup → Preview-Panel + Canvas-Drag-and-Drop. Defender zuerst, abwechselnd corps-weise. Deployment-Zonen aus Battle-Plan-Feld (left/center/right). Light ≤7 UD Edge, andere ≤5 UD/≥4 UD Flanke. Snapping-QoL 0.1 UD (User-Designentscheidung/Testkonstante, KEINE Regelquelle), Shift umgehbar. Sicherheits-Popup vor CONFIRM_CORPS_DEPLOYMENT. Korrekturen bis Corps-Abschluss. Bounding-Box nur aus platzierten Einheiten.
2. **Dismounting entscheiden** (A14 VOLL) — MVP: keine Dismounts. `dismountResolver()` als Engine-Stub. UI: nur `mounted` Option sichtbar. Irreversibel nach Bestätigung.
3. **Setup abschließen** (A15 VOLL) — CONFIRM_SETUP beider Spieler. `data-setup-status="complete"`. `btn-start-battle` aktiv → Transition zu Battle-Screen (G4+). Hidden-Info-Transition (F55).

Alle Setup-Phasen sind spielbar. `npm run typecheck` + `npm test` 100% grün. Capability-Manifest: `setup.*` = `'playable'`.

---

## Relevante Specs (G3f)

| Spec | §§ |
|------|-----|
| `terrain-and-setup.md` | §deployment, §ambushes (Illegal Ambush Deployment), §dismounting, §game-preparation |
| `phase-setup.md` | §deployment-zones, §deployment-order, §deployment-actions, §dismounting, §dismounting-ui, §end-condition, §hidden-info-transition |
| `dismounting.md` | §conditions, §timing, §general-rules, §dismount-types |
| `command-and-cp.md` | §command-range-values |
| `units-and-bases.md` | §base-profile |
| `board-interaction.md` | §Canvas-Hit-Testing, §Drag-and-Drop |
| `capability-states.md` | §1–3 |
| `INTERACTION_BRIEF_G3.md` | §DEPLOYMENT, §DISMOUNTING, §SETUP-ABSCHLUSS |
| `GOLDEN_ACTIONS_G3.md` | G3-A13, G3-A14, G3-A15; §[0.86]-SYNC (7)+(8)+(9) |

### Daten
`data/tables/Table_Page_7.json` (Base Sizes); `data/profile-protection-cohesion-mapping.json` (UnitInstance protection/cohesion)

### Facts
F19, F25, F37, F54, F55, F123, F126, F127, F128, F129, F131, F132, F133, F134, F135, F136, F137

---

## Subtasks

### G3f-A: Deployment-Engine — Zonen-Validator + Command-Range + Legalitätsprüfung
- **Dateien:** `src/engine/setup/deployment-engine.ts` (NEU: ≤200 Z), `src/engine/setup/__tests__/deployment-engine.test.ts` (NEU: ≤180 Z)
- **Worker:** @worker-pro (neue Engine-Domain: setup/deployment)
- **Designer:** NEIN
- **Rules-Reviewer:** JA (@rule: F126, F127, F128, F129, F132, F133, F134, F37, F123)
- **SPEC_BRIEF:** `terrain-and-setup.md` §deployment; `phase-setup.md` §deployment-zones, §deployment-order, §deployment-actions; `command-and-cp.md` §command-range-values; User-Entscheidungen [0.86](7)+(8)+(9)
- **Abhängigkeiten:** G3a-A (DeploymentState-Type), G3a-C (Deployment-Zonen-Constants), G3a-D (UnitInstances), G3e-A (Battle-Plan-Daten für Feld-Zuordnung)
- **Features:** 2 (Deployment-Zonen-Validator, Command-Range-Validator + Bounding-Box) — eine Engine-Datei
- **Tests:** (1) `validateUnitPlacement()` Light/andere; (2) `validateCommandRange()` 4/6/8 UD; (3) `getDeploymentZone()` basierend auf Battle-Plan; (4) Terrain-Restriktionen F133; (5) `validateCorpsNotBehind()`; (6) Deployment-Order; (7) `validateCorpsComplete()`; (8) `computeBoundingBox()`; (9) Snapping; (10) Ambush-Legality F123

### G3f-B: Deployment-UI — Corps-Popup + Preview-Panel + Drag-and-Drop + Snapping + Sicherheits-Popup
- **Dateien:** `src/ui/setup-deployment.ts` (NEU: ≤200 Z), `src/ui/__tests__/setup-deployment.test.ts` (NEU: ≤200 Z)
- **Worker:** @worker
- **Designer:** JA (gegen `INTERACTION_BRIEF_G3.md` §DEPLOYMENT)
- **Rules-Reviewer:** NEIN (UI-Code — Validierung delegiert an G3f-A)
- **SPEC_BRIEF:** `INTERACTION_BRIEF_G3.md` §DEPLOYMENT; `board-interaction.md` §Canvas-Hit-Testing, §Drag-and-Drop; User-Entscheidungen [0.86](7)+(8)+(9)
- **Abhängigkeiten:** G3f-A (Engine), G3d-C (Setup-Screen-Canvas), G3a-E (State)
- **Features:** 2 (Corps-Popup+Preview-Panel, Drag-and-Drop+Snapping+Sicherheits-Popup)
- **Tests:** (1) Corps-Auswahl-Popup; (2) Preview-Panel; (3) Drag-and-Drop; (4) data-Attribute; (5) Deployment-Zone; (6) Snapping; (7) MOVE_DEPLOYED_UNIT; (8) Korrekturen; (9) Confirm deaktiviert; (10) Sicherheits-Popup; (11) `data-corps-deployed`; (12) Bounding-Box; (13) I13 data-Attribute

### G3f-C: Dismounting-Engine + Dismounting-UI + Setup-Abschluss
- **Dateien:** `src/engine/setup/dismounting-engine.ts` (NEU: ≤80 Z — Stub), `src/ui/setup-dismounting.ts` (NEU: ≤120 Z), `src/ui/setup-complete.ts` (NEU: ≤100 Z), `src/engine/setup/__tests__/dismounting-engine.test.ts` + `src/ui/__tests__/setup-dismounting.test.ts` + `src/ui/__tests__/setup-complete.test.ts` (NEU)
- **Worker:** @worker
- **Designer:** JA (gegen `INTERACTION_BRIEF_G3.md` §DISMOUNTING, §SETUP-ABSCHLUSS)
- **Rules-Reviewer:** JA (@rule: F135, F136, F137, F54, F55, F25 — NUR engine-Dateien)
- **SPEC_BRIEF:** `INTERACTION_BRIEF_G3.md` §DISMOUNTING, §SETUP-ABSCHLUSS; `dismounting.md` §conditions, §timing, §general-rules; `phase-setup.md` §dismounting, §dismounting-ui, §end-condition, §hidden-info-transition
- **Abhängigkeiten:** G3f-A (UnitInstances via State), G3a-E (State)
- **Features:** 2 (Dismounting, Setup-Abschluss) — Dismounting ist MVP-Stub (≤80 Z), Setup-Complete ist einfache UI
- **Tests:** (1) `dismountResolver()` → null; (2) Dismounting-UI `mounted` Option; (3) `data-dismount-locked`; (4) CONFIRM_SETUP P1; (5) beide CONFIRM → complete; (6) `btn-start-battle` aktiv; (7) Transition; (8) Hidden-Info-Transition

### G3f-D: Capability-Manifest-Update + Integration-Test
- **Dateien:** `src/state/game-state.ts` (ÄNDERN: Manifest-Update, ~5 Z), `src/__tests__/setup-integration.test.ts` (NEU: ≤150 Z)
- **Worker:** @worker
- **Designer:** NEIN
- **Rules-Reviewer:** NEIN
- **SPEC_BRIEF:** `capability-states.md` §1–3; `ADR-005`; AGENTS.md I2, I3
- **Abhängigkeiten:** ALLE vorherigen Subtasks (G3a–G3f-C)
- **Features:** 1 (Capability-Update + Integration-Test)
- **Tests:** (1) `setup.initiative` = `'playable'`; (2) `setup.terrain` = `'playable'`; (3) `setup.deployment` = `'playable'`; (4) `setup.privacy` = `'playable'`; (5) State-Machine-Durchlauf; (6) `npm run typecheck` + `npm test` 100%

---

## Abhängigkeiten zu anderen Sub-Gates

- **G3a MUSS VORHER gebaut sein:** Types, Constants, Roster-Resolver, State
- **G3d MUSS VORHER gebaut sein:** Canvas-Foundation (G3d-C)
- **G3e MUSS VORHER gebaut sein:** Battle-Plan/Ambush-State-Daten (G3e-A) für Deployment-Zonen + Hidden-Info-Transition
- **G3b, G3c:** State-Phasen müssen durchlaufen sein (State-Transition-Kette)

G3f ist das FINALE Sub-Gate. Es schließt G3 ab.

---

## SELBSTCHECK

| Check | Ergebnis |
|-------|:---:|
| ☐ ≤5 aktive Aktionen? | ✅ 3 |
| ☐ ≤5 Subtasks? | ✅ 4 |
| ☐ @profile gesetzt? | ✅ STATE_MACHINE |
| ☐ Trace-Scope konsistent? | ✅ §2 Schritte 8–10, STATE_MACHINE — Schritt 10 als Transition |
| ☐ Jeder Subtask ≤3 Dateien? | ✅ G3f-C: 3 Source + 3 Test (Dismounting-Engine Stub ≤80 Z, Dismounting-UI ≤120 Z, Setup-Complete ≤100 Z) |
| ☐ Kein PASS_2? | ✅ Dismounting-Ziel-Typen = PASS_2 (G3-P2-03). Flank-March-Arrival = PASS_2 (G3-P2-04) |
| ☐ Deployment-Corps-Auswahl/Deployment getrennt genug? | ✅ Corps-Auswahl-Popup + Sicherheits-Popup sind klare UI-Trennpunkte im Deployment-Flow |
