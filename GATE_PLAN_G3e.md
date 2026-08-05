# GATE_PLAN — G3e: BATTLE PLANS + PRIVACY + AMBUSH (STATE_MACHINE)

@gate: G3e | @version: 1 | @generated: 2026-08-05 | @profile: STATE_MACHINE
@parent-gate: G3 | @trace-scope: GAME_VISION.md §2 Schritte 6–7 (Battle Plans deklarieren PRIVAT, Ambush-Marker platzieren PRIVAT). STATE_MACHINE: NUR konkrete relevante §2-Schritte des Sub-Gate-Scope, KEINE Vollbelegung.
@actions-active: 3 (A09 VOLL, A10 VOLL, A11 VOLL)
@subtasks: 2 (G3e-A…B)
@pass2-excluded: G3-P2-02 (Privacy-Vollbild-Overlay), G3-P2-05 (Ambush-Inhalt-Zuweisung)

---

## §Post-Gate Playable State

Nach G3e kann der Spieler:
1. **Battle Plan deklarieren** (A09 VOLL) — PRIVAT: Corps→left/center/right/flank-march EXKLUSIV (F150). Flank-March-Corps verschwindet aus left/center/right. Max 1 Flank March (F139), min 1 Corps auf Feld. Flank-March-Edge-Select (left/right). Ambush-Plan: JE Marker Corps-Auswahl (mehrere Marker dürfen dasselbe Corps). Flank-March-Corps nie Ambush.
2. **Spielerwechsel privat schützen** (A10 VOLL) — Hotseat-Manual-Handoff + playerView-Suppression. Privacy-Overlay mit `data-player-active`. `btn-privacy-ready` schließt Overlay. Gegner-Daten unterdrückt nach playerView-Projektion. Validatoren arbeiten auf canonicalState (F155).
3. **Ambush-Marker platzieren** (A11 VOLL) — PRIVAT: Defender zuerst. Max 2 Marker in legalem Terrain, max 5 UD eigener Edge. Public Shell + Corps-Auswahl je Marker. Canvas: `data-marker-owner`, `data-marker-x-ud`, `data-marker-y-ud`.

**Ambush-Inhalt (Units→Marker, max 4, Fake-Marker) ist PASS_2 (G3-P2-05).** Die Marker-Shell + Corps-Auswahl sind Pass 1.

---

## Relevante Specs (G3e)

| Spec | §§ |
|------|-----|
| `hidden-info.md` | §core-private-data, §canonical-state-vs-player-view, §visibility-modes, §setup-state-visibility, §engine-invariants |
| `phase-setup.md` | §battle-plans, §flank-march, §ambush-markers, §hidden-info-transition |
| `terrain-and-setup.md` | §battle-plan, §flank-march, §ambushes, §ambush-corps-cp |
| `INTERACTION_BRIEF_G3.md` | §BATTLE-PLANS, §PRIVACY, §AMBUSH |
| `GOLDEN_ACTIONS_G3.md` | G3-A09, G3-A10, G3-A11; §[0.86]-SYNC (3)+(4)+(5)+(6) |

### Daten
`data/terrain-region-model.json` `terrainTypes[].ambush`

### Facts
F55, F110, F111, F112, F116, F117, F125, F138, F139, F147, F148, F149, F150, F151, F152, F153, F154, F155

---

## Subtasks

### G3e-A: Battle-Plan-Engine + Hidden-Info-State + Privacy-Engine
- **Dateien:** `src/engine/setup/battle-plan-engine.ts` (NEU: ≤180 Z), `src/state/hidden-info.ts` (NEU: ≤150 Z), `src/engine/setup/__tests__/battle-plan-engine.test.ts` + `src/state/__tests__/hidden-info.test.ts` (NEU: ≤120 Z + ≤100 Z)
- **Worker:** @worker-pro (neue Engine + State-Domain)
- **Designer:** NEIN
- **Rules-Reviewer:** JA (@rule: F55, F110, F111, F125, F138, F139, F147, F148, F149, F150, F153, F154, F155 — engine + state)
- **SPEC_BRIEF:** `hidden-info.md` §core-private-data, §canonical-state-vs-player-view, §visibility-modes, §engine-invariants; `phase-setup.md` §battle-plans, §flank-march, §hidden-info-transition; User-Entscheidungen [0.86](3)+(5) (Flank-March exklusiv, Ambush-Plan = Marker→Corps)
- **Abhängigkeiten:** G3a-A (BattlePlan-Type), G3a-E (State)
- **Features:** 2 (Battle-Plan-Engine, Hidden-Info-State/Privacy-Engine) — beide sind PRIVATE-Daten-Domänen
- **Tests:** (1) `declareBattlePlan()` Exklusivität; (2) Flank-March exklusiv; (3) max 1 Flank March; (4) min 1 Corps auf Feld; (5) `playerView(pid)` eigene private Daten; (6) Validatoren auf canonical; (7) `hotseatHandoff()` Suppression; (8) `declareAmbushPlan()` Flank-March ausgeschlossen; (9) mehrere Marker = dasselbe Corps; (10) ganzes Corps in Ambush (F125)

### G3e-B: Battle-Plan-UI + Privacy-UI + Ambush-UI
- **Dateien:** `src/ui/setup-battle-plans.ts` (NEU: ≤200 Z), `src/ui/setup-ambush.ts` (NEU: ≤180 Z), `src/ui/__tests__/setup-battle-plans.test.ts` + `src/ui/__tests__/setup-ambush.test.ts` (NEU: ≤150 Z + ≤120 Z)
- **Worker:** @worker
- **Designer:** JA (gegen `INTERACTION_BRIEF_G3.md` §BATTLE-PLANS, §PRIVACY, §AMBUSH)
- **Rules-Reviewer:** NEIN (UI-Code — Validierung delegiert an G3e-A)
- **SPEC_BRIEF:** `INTERACTION_BRIEF_G3.md` §BATTLE-PLANS, §PRIVACY, §AMBUSH; User-Entscheidungen [0.86](3)+(4)+(5)+(6)
- **Abhängigkeiten:** G3e-A (Engine + Hidden-Info-State), G3d-C (Setup-Screen-Canvas für Marker), G3a-E (State)
- **Features:** 2 (Battle-Plan-UI+Privacy-UI, Ambush-UI) — Privacy-Flow ist integraler Teil beider UIs
- **Tests:** (1) Corps-Feld-Zuordnung exklusiv; (2) Flank-March-Edge-Select; (3) Ambush-Plan Corps-Auswahl; (4) Flank-March-Corps nicht in Ambush; (5) Privacy-Overlay `data-player-active`; (6) `btn-privacy-ready`; (7) playerView-Suppression; (8) Ambush-Marker Canvas-Attribute; (9) Max 2 Marker; (10) CONFIRM dispatchen

---

## Abhängigkeiten zu anderen Sub-Gates

- **G3a MUSS VORHER gebaut sein:** Types (G3a-A), State (G3a-E)
- **G3d:** Setup-Screen-Canvas (G3d-C) wird für Ambush-Marker-Platzierung benötigt
- **G3b, G3c:** Keine direkten Abhängigkeiten
- **G3f:** Battle-Plan/Ambush-State-Daten werden von Deployment-Engine (G3f-A) konsumiert (Deployment-Zonen aus Battle-Plan-Feld)

G3e kann PARALLEL zu G3b und G3c gebaut werden (nach G3a). G3d muss für Canvas vorher gebaut sein.

---

## SELBSTCHECK

| Check | Ergebnis |
|-------|:---:|
| ☐ ≤5 aktive Aktionen? | ✅ 3 |
| ☐ ≤5 Subtasks? | ✅ 2 |
| ☐ @profile gesetzt? | ✅ STATE_MACHINE |
| ☐ Trace-Scope konsistent? | ✅ §2 Schritte 6–7, STATE_MACHINE |
| ☐ Jeder Subtask ≤3 Dateien? | ✅ G3e-A: 2 Source + 2 Test; G3e-B: 2 Source + 2 Test |
| ☐ Kein PASS_2? | ✅ Ambush-Inhalt = PASS_2 (G3-P2-05). Privacy-Vollbild = PASS_2 (G3-P2-02) |
| ☐ Battle-Plan + Ambush als private Struktur zusammen? | ✅ Beide in G3e, Hidden-Info-State wird gemeinsam genutzt |
