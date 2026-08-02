# Feature Gates — Spec

> **Zweck:** Definiert die 10 Release-Gates mit Checkpoints, Test-Minima und UseCase-Zuordnung.
> **Quelle:** Game-Flow Walkthrough 2026-07-20
> **Status:** V4 Draft

---

## 1. Gate-Struktur

Jedes Gate:
- Hat Pre-Conditions (vorheriges Gate MUSS gruen sein)
- Hat Post-Conditions (Tests gruen, tsc clean, UseCase lauffaehig)
- Inkludiert alle vorherigen Gates (nicht isoliert)
- Wird nur freigegeben wenn ALLE Tests gruen

---

## 2. Gates

### G1 — Foundation

| Item | Beschreibung |
|------|-------------|
| Inhalt | Types, State, Reducer, Constants (497 Rule Facts), Core Engine (vector, geometry, RNG), Persistence |
| Tests | 80+ unit |
| UseCase | — (kein UseCase, nur Module) |
| Key | `tsc --noEmit` clean, 497 Rule Facts exportiert, `src/domain/types.ts` komplett |

### G2 — Setup

| Item | Beschreibung |
|------|-------------|
| Inhalt | S1-S16 State-Machine, Army-Listen (4 Starter), Privacy-Screens, Terrain, Deployment, Flank March |
| Tests | 40+ scenario |
| UseCase | Setup-Orchestrator |
| Key | Alle 16 States durchlaufen, Armee laden/sparen, Privacy-Screen zwischen Aktionen |

### G3 — Movement+ZOC

| Item | Beschreibung |
|------|-------------|
| Inhalt | Move, Wheel, Slide, Budget, ZOC-Detection, MTE, ZOC-Exit, ZOC-Constraints, Command-Range (8 UD), CP (ceil(1D6+CV)/2) |
| Tests | 60+ unit/scenario |
| UseCase | Corps-Activation (Move-Teil) |
| Key | Ghost-Drag Vorschau, ZOC-Blockade-Erkennung, CP-Formel korrekt |

### G4 — Charge+Evade

| Item | Beschreibung |
|------|-------------|
| Inhalt | Charge-Range, Declaration, Charge-Move, Conformation, Evade (eligibility, reorientation, adjusted distance, catch), Support-Conformation |
| Tests | 50+ unit/scenario |
| UseCase | Corps-Activation (Charge-Teil) |
| Key | Evade-Reorientierung (Front=180°, Flank=90°, Rear=0°), Catch-Check, Ghost-Evade-Pfad |

### G5 — Combat

| Item | Beschreibung |
|------|-------------|
| Inhalt | Shooting (simultan, modifiers, damage), Melee (factors, dice, results), Rout+Pursuit (guided sequence), Army-Cohesion (Routed=2, Disordered=1) |
| Tests | 70+ unit/scenario |
| UseCase | Combat-Phase |
| Key | Simultane Schadensanwendung (Damage-Buffer), Rout guided sequence, Victory-Check |

### G6 — Full Loop

| Item | Beschreibung |
|------|-------------|
| Inhalt | Multi-Turn, Victory (Army Demoralisation), End-of-Sequence: Status-Reset, Rally im Kontext |
| Tests | 30+ scenario |
| UseCase | Game-Loop |
| Key | 5+ Turns ohne Crash, Victory-Screen erscheint, Save/Load ueber Turn-Grenze |

### G7 — Network+Replay

| Item | Beschreibung |
|------|-------------|
| Inhalt | WebSocket Multiplayer, Action-Log, Snapshot-Stack, Desync-Detection, Replay-Player (Step/Play/Pause) |
| Tests | 40+ integration |
| UseCase | AI-Headless (ohne UI) |
| Key | Room-Codes (ADG-7XK2), Lobby, Disconnect 30s, Replay deterministisch |

### G8 — AI

| Item | Beschreibung |
|------|-------------|
| Inhalt | Evaluator, Strategy-Picker, CPU-Opponent (Easy/Medium/Hard), Headless-Simulation |
| Tests | 40+ scenario |
| UseCase | AI-Headless |
| Key | PvAI-Button aktiv, AI zeigt Aktionen an (keine Gedanken), AI-Headless Output = Replay-tauglich |

### G9 — UI

| Item | Beschreibung |
|------|-------------|
| Inhalt | Tooltips (Rechtsklick), Ghost-Anzeige, In-Game Menu (Save/Load/Options), Army-Builder UI, Battle-HUD |
| Tests | 20+ UI |
| UseCase | — (UI-Ebene, alle UseCases visuell) |
| Key | Tooltips zeigen @rule-Quellen, Ghost gruen/rot, In-Game Menu komplett |

### G10 — Release

| Item | Beschreibung |
|------|-------------|
| Inhalt | Alles integriert, kein tsc-Fehler, alle Tests gruen, Build erfolgreich |
| Tests | 400+ total |
| UseCase | Alle |
| Key | `npm run typecheck` clean, `npm test` gruen, `npm run build` erfolgreich |

---

## 3. Gate-Abhaengigkeiten

```
G1 → G2 → G3 → G4 → G5 → G6 → G7 → G8 → G9 → G10
```

Kein Gate wird parallel entwickelt. Streng sequentiell.

---

## 4. Gate-Release-Prozess

1. Alle Tests des Gates gruen
2. `tsc --noEmit` clean
3. Code-Reviewer: Prueft @rule, Magic Numbers, Imports, Immutability
4. Rules-Reviewer: Prueft gegen Facts + Scenarios + 300DPI
5. Game-Designer: UX/UI/Flow-Review
6. Game-Tester: Smoke-Test
7. **Gate freigegeben** → naechstes Gate startet

---

## 5. Product Facts (abzuleiten)

| # | factId | Inhalt |
|---|--------|--------|
| 1 | `product.feature-gates.structure` | 10 Gates, streng sequentiell, jedes inkludiert Vorgaenger |
| 2 | `product.feature-gates.g1-foundation` | Types, State, Reducer, Constants, Core Engine |
| 3 | `product.feature-gates.g2-setup` | S1-S16, Army-Listen, Privacy-Screens |
| 4 | `product.feature-gates.g3-movement` | Move, ZOC, Command-Range, CP |
| 5 | `product.feature-gates.g4-charge` | Charge, Evade, Conformation |
| 6 | `product.feature-gates.g5-combat` | Shooting, Melee, Rout+Pursuit, Army-Cohesion |
| 7 | `product.feature-gates.g6-loop` | Multi-Turn, Victory, Save/Load |
| 8 | `product.feature-gates.g7-network` | Multiplayer, Replay, Desync-Detection |
| 9 | `product.feature-gates.g8-ai` | CPU-Opponent, PvAI, Headless |
| 10 | `product.feature-gates.g9-ui` | Tooltips, Ghost, Menu, HUD |
| 11 | `product.feature-gates.g10-release` | Alles integriert, Build erfolgreich |
| 12 | `product.feature-gates.process` | 7-Schritt Release-Prozess pro Gate |
