# GATE_PLAN — G3c: TERRAIN AUSWAHL (STATE_MACHINE)

@gate: G3c | @version: 1 | @generated: 2026-08-05 | @profile: STATE_MACHINE
@parent-gate: G3 | @trace-scope: GAME_VISION.md §2 Schritt 4 Teil 1 (Terrain-Auswahl: Mengen, Quota, Compulsory). STATE_MACHINE: NUR konkrete relevante §2-Schritte des Sub-Gate-Scope, KEINE Vollbelegung.
@actions-active: 1 (A05 VOLL). Nur 1 Aktion, aber signifikante Engine-Arbeit (Terrain-Engine = Fundament für G3d).
@subtasks: 2 (G3c-A…B)

---

## §Post-Gate Playable State

Nach G3c kann der Spieler:
1. **Terrain-Stücke auswählen** (A05 VOLL) — Mengen-Tabelle mit +/- für alle nicht-PASS_2-Typen der gewählten Region (Plain → Field, Hill, Brush, Wood, Marsh, Gully, Sand Dune, Plantation). Defender-Compulsory (Field) automatisch gesetzt. 2–4 optionale Stücke wählbar, max 2 identisch, min 2 auf Feld. Quota aus `terrain-region-model.json` `availability`-Matrix. Auswahlreihenfolge frei. Bestätigung → State wechselt zu `terrain-placement` (G3d).

---

## Relevante Specs (G3c)

| Spec | §§ |
|------|-----|
| `terrain-and-setup.md` | §terrain-selection (Selection Rules: 2–4, max 2 identisch, min 2 auf Feld, Region/Compulsory/Verfügbarkeit), §terrain-size-and-shape |
| `phase-setup.md` | §terrain-selection |
| `INTERACTION_BRIEF_G3.md` | §TERRAIN UI-FLOW #1–2, DOM-ATTRIBUTE Z.126–135 |
| `GOLDEN_ACTIONS_G3.md` | G3-A05; §[0.86]-SYNC (10) (Mengen-Tabelle +/-, PASS_2-Typen nicht wählbar) |

### Daten
`data/terrain-region-model.json` (Typen-Liste, Verfügbarkeit → Quota, Compulsory-Mapping); `data/tables/Table_Page_72/73/74.json`

### Facts
F56, F57, F66, F64, F65 (NUR engine-Datei)

---

## Subtasks

### G3c-A: Terrain-Engine — Auswahl-Validator + Platzierungs-Validator + Adjustment-Engine
- **Dateien:** `src/engine/setup/terrain-engine.ts` (NEU: ≤200 Z), `src/engine/setup/__tests__/terrain-engine.test.ts` (NEU: ≤200 Z)
- **Worker:** @worker-pro (neue Engine-Domain: setup/terrain)
- **Designer:** NEIN
- **Rules-Reviewer:** JA (@rule: F56, F57, F58, F66, F67, F68, F69, F70, F71, F72; `data/terrain-region-model.json`)
- **SPEC_BRIEF:** `terrain-and-setup.md` §terrain-selection, §terrain-size-and-shape, §terrain-adjustment, §sectors; User-Entscheidung [0.86](2)+(10) (PASS_2-Typen rejected, freie Platzierung ohne Raster, Mengen-Tabelle)
- **Abhängigkeiten:** G3a-A (TerrainPiece-Type), G3a-C (Sektoren, Battlefield), G3a-B (Dice-Engine)
- **Features:** 2 (Terrain-Selection-Validator, Terrain-Placement-Validator + Adjustment-Engine) — eine Engine-Datei, alle Terrain-Validatoren. G3d konsumiert Placement-Validator + Adjustment-Engine.
- **Tests:** (1) `validateTerrainSelection()` 2–4 + Compulsory; (2) max 2 identisch; (3) Quota; (4) PASS_2-Typen rejected; (5) `validatePlacement()`: Überlappung, Edge, Size; (6) Balance-Regel; (7) `resolveAdjustment()` Versuche 2→2, 3→1, 4→0; (8) Adjustment-Tabelle F71; (9) Non-adjustable; (10) Dice-Engine injiziert

### G3c-B: Terrain-UI — Auswahl (Mengen-Tabelle) + Bestätigung
- **Dateien:** `src/ui/setup-terrain-select.ts` (NEU: ≤200 Z), `src/ui/__tests__/setup-terrain-select.test.ts` (NEU: ≤150 Z)
- **Worker:** @worker
- **Designer:** JA (gegen `INTERACTION_BRIEF_G3.md` §TERRAIN)
- **Rules-Reviewer:** NEIN (UI-Code — Validierung delegiert an G3c-A)
- **SPEC_BRIEF:** `INTERACTION_BRIEF_G3.md` §TERRAIN UI-FLOW #1–2, DOM-ATTRIBUTE; User-Entscheidung [0.86](10) (Mengen-Tabelle +/-, PASS_2-Typen nicht wählbar)
- **Abhängigkeiten:** G3c-A (Engine), G3a-E (State)
- **Features:** 1 (Terrain-Selection-UI)
- **Tests:** (1) Mengen-Tabelle für nicht-PASS_2-Typen; (2) +/- Buttons innerhalb Quota; (3) Compulsory auto; (4) Bestätigung deaktiviert bei invalider Auswahl; (5) Intents dispatchen; (6) PASS_2-Typen nicht in Liste

---

## Übergabe an G3d

Nach G3c-B (`btn-confirm-terrain-selection`):
- `game.setup.phase` wechselt von `'terrain-selection'` zu `'terrain-placement'`
- Ausgewählte Terrain-Stücke (`terrainPieces[]`) im State — G3d platziert sie
- Terrain-Engine (G3c-A) wird von G3d importiert für Platzierungs- und Adjustment-Validierung

---

## Abhängigkeiten zu anderen Sub-Gates

- **G3a MUSS VORHER gebaut sein:** Types (G3a-A), Dice-Engine (G3a-B), Constants (G3a-C), State-Init (G3a-E)
- **G3b:** Keine harte Abhängigkeit, aber State-Phase `region` → `terrain-selection` — State-Transition erfordert G3b-A (SELECT_REGION) im Reducer
- **G3d BENÖTIGT G3c:** Terrain-Engine (G3c-A) wird von G3d importiert

G3c kann PARALLEL zu G3b und G3e gebaut werden (nach G3a).

---

## SELBSTCHECK

| Check | Ergebnis |
|-------|:---:|
| ☐ ≤5 aktive Aktionen? | ✅ 1 (Engine-Arbeit aber substanziell) |
| ☐ ≤5 Subtasks? | ✅ 2 |
| ☐ @profile gesetzt? | ✅ STATE_MACHINE |
| ☐ Trace-Scope konsistent? | ✅ §2 Schritt 4 Teil 1, STATE_MACHINE |
| ☐ Jeder Subtask ≤3 Dateien? | ✅ Max 2 je Subtask |
| ☐ Kein PASS_2? | ✅ PASS_2-Typen (River/Road/Village/Coastal) werden rejected, nicht implementiert |
| ☐ Terrain-Auswahl nicht mit Platzierung überladen? | ✅ G3c = NUR Auswahl. Platzierung in G3d. |
