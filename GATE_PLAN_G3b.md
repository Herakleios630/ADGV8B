# GATE_PLAN — G3b: INITIATIVE + REGION (STATE_MACHINE)

@gate: G3b | @version: 1 | @generated: 2026-08-05 | @profile: STATE_MACHINE
@parent-gate: G3 | @trace-scope: GAME_VISION.md §2 Schritte 2–3 (Initiative berechnen & würfeln, Region wählen). STATE_MACHINE: NUR konkrete relevante §2-Schritte des Sub-Gate-Scope, KEINE Vollbelegung.
@actions-active: 4 (A01 AUTO, A02 VOLL, A03 VOLL, A04 VOLL)
@subtasks: 2 (G3b-A…B)

---

## §Post-Gate Playable State

Nach G3b kann der Spieler:
1. **Initiative-Wert berechnen** (A01 AUTO) — Commander-Values + Scouting aus echten Roster-Daten, Button `btn-calculate-initiative`.
2. **Initiative würfeln** (A02 VOLL) — expliziter „Würfeln"-Button über gemeinsame Dice-Engine (G3a-B), 1D6 je Spieler, Differenz max +4.
3. **Rolle wählen** (A03 VOLL) — Gewinner klickt Attacker ODER Defender, `data-selected-role` gesetzt.
4. **Region wählen** (A04 VOLL) — MVP: Plain-Default via `army-list-region-mapping.json`, `btn-confirm-region` → Terrain-Phase (G3c).

---

## Relevante Specs (G3b)

| Spec | §§ |
|------|-----|
| `phase-setup.md` | §initiative-calculation, §initiative-flow, §initiative-actions, §region |
| `terrain-and-setup.md` | §initiative, §attacker-defender |
| `command-and-cp.md` | §command-value, §strategists |
| `data-flow.md` | §1–3 |
| `INTERACTION_BRIEF_G3.md` | §INITIATIVE, §REGION |
| `GOLDEN_ACTIONS_G3.md` | G3-A01, G3-A02, G3-A03, G3-A04; §[0.86]-SYNC (1) |

### Daten
`data/army-list-region-mapping.json`; Commander-Values aus Roster; Scouting aus UnitInstances (via G3a-D)

### Facts
F49, F50, F51, F52, F53, F100, F101, F102, F103, F104

---

## Subtasks

### G3b-A: Initiative-Engine + Region-Engine
- **Dateien:** `src/engine/setup/initiative-engine.ts` (NEU: ≤150 Z), `src/engine/setup/__tests__/initiative-engine.test.ts` (NEU: ≤120 Z)
- **Worker:** @worker-pro (neue Engine-Domain: setup/initiative)
- **Designer:** NEIN
- **Rules-Reviewer:** JA (@rule: F49, F50, F51, F52, F53, F100, F101, F102, F103, F104 — NUR engine-Datei)
- **SPEC_BRIEF:** `phase-setup.md` §initiative-calculation, §initiative-flow, §initiative-actions, §region; `terrain-and-setup.md` §initiative, §attacker-defender; `command-and-cp.md` §command-value, §strategists; `data/army-list-region-mapping.json`
- **Abhängigkeiten:** G3a-B (Dice-Engine), G3a-D (Roster-Resolver → UnitInstances für Scouting), G3a-E (State)
- **Features:** 2 (Initiative-Engine, Region-Engine) — beide sind Setup-nahe verwandte Berechnungen
- **Tests:** (1) `calculateInitiative()`: floor(Summe CV/2) + Strategist + Scouting; (2) Scouting: 2 LH=+1, 6 LH=+2; (3) `rollInitiative()` via Dice-Engine: Gewinner + Differenz max +4; (4) `CHOOSE_ROLE`: NUR Gewinner; (5) `SELECT_REGION`: Plain-Default; (6) `validateRegion()` gegen `army-list-region-mapping.json`

### G3b-B: Initiative-UI + Region-UI
- **Dateien:** `src/ui/setup-initiative.ts` (NEU: ≤180 Z), `src/ui/__tests__/setup-initiative.test.ts` (NEU: ≤120 Z)
- **Worker:** @worker
- **Designer:** JA (gegen `INTERACTION_BRIEF_G3.md` §INITIATIVE, §REGION)
- **Rules-Reviewer:** NEIN (UI-Code — Validierung delegiert an G3b-A)
- **SPEC_BRIEF:** `INTERACTION_BRIEF_G3.md` §INITIATIVE UI-FLOW, HEADLESS-INTENTS, DOM-ATTRIBUTE, TRANSIENT-EVENTS; §REGION UI-FLOW, DOM-ATTRIBUTE; User-Entscheidung [0.86](1) (Würfeln-Button, gemeinsame Dice-Engine)
- **Abhängigkeiten:** G3b-A (Engine), G3a-B (Dice-Engine), G3a-E (State)
- **Features:** 2 (Initiative-UI, Region-UI) — gemeinsamer Setup-Left-Panel-Flow
- **Tests:** (1) `btn-calculate-initiative` → Werte sichtbar; (2) `btn-roll-initiative` → Dice-Engine-Ergebnis, `data-initiative-winner`; (3) Rollen-Buttons NUR Gewinner aktiv; (4) `data-selected-role` nach CHOOSE_ROLE; (5) `data-role-locked="true"`; (6) Region-Select MVP 1 Option; (7) `data-selected-region`; (8) Region bestätigt → State wechselt

---

## Abhängigkeiten zu anderen Sub-Gates

- **G3a MUSS VORHER gebaut sein:** Types (G3a-A), Dice-Engine (G3a-B), Constants (G3a-C), Roster-Resolver (G3a-D), State-Init (G3a-E)
- **G3c, G3d:** Keine direkten Abhängigkeiten. G3c (Terrain-Auswahl) startet nach Region-Bestätigung (Phase-Transition im State).
- **G3e, G3f:** Keine Abhängigkeiten.

G3b kann PARALLEL zu G3c und G3e gebaut werden (nach G3a).

---

## SELBSTCHECK

| Check | Ergebnis |
|-------|:---:|
| ☐ ≤5 aktive Aktionen? | ✅ 4 |
| ☐ ≤5 Subtasks? | ✅ 2 |
| ☐ @profile gesetzt? | ✅ STATE_MACHINE |
| ☐ Trace-Scope konsistent? | ✅ §2 Schritte 2–3, STATE_MACHINE — nur relevante Schritte |
| ☐ Jeder Subtask ≤3 Dateien? | ✅ Max 2 je Subtask |
| ☐ Kein PASS_2? | ✅ |
| ☐ Dice-Engine vor Verbrauchern? | ✅ G3a-B (Dice) vor G3b-A (Initiative-Roll) |
