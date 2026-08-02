# AI Architecture – Spec

> **Zweck:** Definiert die KI-Architektur für ADG Online V2: Agent-Interface, Headless-Mode, State-Evaluation, Training-Pipeline.
> **Status:** Concept (2026-07-11). Implementierung in Phase 18-20.

---

## 1. Überblick

Die KI-Architektur baut auf drei bestehenden Pfeilern auf:
- **Action-Log / Replay** (Phase 2b) → Trainingsdaten
- **Deterministische Engine** (seed-RNG) → reproduzierbare Simulation
- **Hidden-Info-System** (`ai-side-view`) → faire Sichtbarkeit

KI wird in **drei Tiers** entwickelt:
1. **Tier 1 (Phase 18):** Scripted CPU — regelbasierte Heuristik
2. **Tier 2 (Phase 20):** MCTS — Monte Carlo Tree Search
3. **Tier 3 (Phase 20+):** Learned AI — Neural Network + Self-Play

---

## 2. Agent Interface

```typescript
// src/ai/agent-interface.ts (Konzept)

interface GameAgent {
  readonly id: string;
  readonly type: 'human' | 'cpu-scripted' | 'cpu-mcts' | 'cpu-neural' | 'network';

  /** Liefert die nächste Aktion für den aktuellen State */
  getAction(
    state: PlayerVisibleState,
    legalActions: Action[]
  ): Promise<Action>;

  /** Wird bei State-Änderungen aufgerufen (für reaktive AIs) */
  onStateChanged?(state: PlayerVisibleState): void;
}
```

Der Action-Dispatch (`src/state/dispatch.ts`) ist agent-agnostisch: egal ob `getAction()` von UI-Klick, CPU-Heuristik oder Netzwerk kommt — der Reducer verarbeitet alle Actions gleich.

---

## 3. Headless Game Mode

```typescript
// src/engine/simulation/headless-game.ts (Konzept)

interface HeadlessGameConfig {
  agentA: GameAgent;
  agentB: GameAgent;
  scenario: GameScenario;
  seed: number;
  maxTurns?: number;
  logActions?: boolean;        // → Training Data
}

interface GameResult {
  winner: PlayerId | 'draw';
  turns: number;
  actions: ActionLogEntry[];
  finalState: GameState;
  cohesionDelta: { p1: number; p2: number };
}
```

- Kein Canvas, kein DOM, keine Animation
- Pure Game-Loop: Agent A → Action → State → Agent B → Action → State → ...
- Ziel: 1000+ simulierte Spielzüge pro Sekunde

---

## 4. Legal Action Enumeration

```typescript
// src/ai/legal-actions.ts (Konzept)

function getLegalActions(state: GameState, agentId: string): Action[] {
  // 1. Alle Einheiten des Agenten iterieren
  // 2. Pro Einheit: Movement-Optionen (Advance, Wheel, Slide, Charge)
  // 3. Pro Einheit: Rally-Optionen (wenn CP + Bedingungen)
  // 4. Filter: ZOC-Constraints, Command-Range, CP-Budget, Terrain
  // 5. Auch: "No Action" (CP sparen)
  return actions;
}
```

**Performance-Kritikalität:** Diese Funktion wird bei MCTS tausendfach pro Zug aufgerufen. Muss O(n) sein und cachen, was sich nicht ändert.

---

## 5. State Evaluation Function

```typescript
// src/ai/evaluation.ts (Konzept)

function evaluateState(state: GameState, perspective: PlayerId): number {
  // Terminale Zustände:
  //   +1000 = eigener Sieg (Army Rout Gegner)
  //   −1000 = eigene Niederlage
  //   ±0    = Draw

  // Heuristik (Zwischenzustände):
  let score = 0;

  // Army Cohesion Delta (gewichtet)
  score += (enemyLosses - ownLosses) * 50;

  // Unit-Positions-Vorteile
  for (const unit of ownUnits) {
    if (isOnFlank(unit, nearestEnemy)) score += 20;
    if (isInPenalizingTerrain(unit)) score -= 15;
    if (hasHeightAdvantage(unit)) score += 10;
  }

  // CP-Reserven
  score += availableCP * 5;

  // Taktische Situation (näher am Gegner = tendenziell besser)
  score += proximityBonus(ownUnits, enemyUnits);

  return score;
}
```

**Tier 1 (Scripted):** Diese Heuristik direkt verwenden.
**Tier 2 (MCTS):** Diese Heuristik am Ende von Simulationen.
**Tier 3 (Learned):** Diese Heuristik durch Neural-Network-Output ersetzen.

---

## 6. Simulation Engine (Fast-Forward)

```typescript
// src/engine/simulation/simulator.ts (Konzept)

function simulateAction(state: GameState, action: Action): {
  newState: GameState;
  outcome: 'ongoing' | 'army_rout' | 'draw';
  cohesionDelta: { playerA: number; playerB: number };
}
```

- Pure State-Transition — keine History, kein Logging, keine Events
- Rendert NUR den neuen State (keine Zwischenschritte)
- Ziel: >10.000 simulierte Actions/Sekunde

---

## 7. Training Pipeline

```
Menschliche Spiele (Phase 17: Multiplayer)
  → Action-Log + Replay-Daten
    → Replay-to-Training Converter
      → Training-Dataset (JSON)
        → Model Training (Phase 20)
          → evaluation-model.onnx

Zusätzlich (Phase 20):
  Self-Play: CPU vs CPU mit aktuellem Modell
    → Neue Trainingsdaten
      → Re-Training
        → Besseres Modell
```

---

## 8. Verzeichnis-Struktur

```
src/ai/
  agent-interface.ts        # Agent-Abstraktion
  legal-actions.ts           # Action-Enumeration
  evaluation.ts              # State-Bewertung (Heuristik)
  cpu/
    scripted-agent.ts        # Tier 1: Regelbasiert
    personalities.ts         # CPU-Persönlichkeiten
  search/
    mcts.ts                  # Tier 2: MCTS
    node.ts                  # MCTS-Node
  training/
    replay-converter.ts      # Replay → Training-Daten
    self-play.ts             # Self-Play-Infrastruktur
  analysis/
    elo.ts                   # ELO-Berechnung
    army-analyzer.ts         # Armeelisten-Analyse
    replay-analyzer.ts       # Replay-Muster-Analyse

src/engine/simulation/
  headless-game.ts           # Headless Game Runner
  simulator.ts               # Fast-Forward Simulator
```

---

> **Status dieser Datei:** Architektur-Konzept. Die definierten Schnittstellen und Datenflüsse sind bindend für Phase 2 (Agent Interface) und Phase 18-20 (KI-Implementierung).

---

## V4-Ergaenzungen (Game-Flow Walkthrough 2026-07-20)

### PvAI Mode-Select Button

```
START → [New Game] → Mode-Select
  ┌─────────────────────────────┐
  │  [Hotseat]                   │
  │  [PvP]                       │
  │  [PvAI]  ← ausgegraut        │
  │  [Spectate]                  │
  └─────────────────────────────┘
```

- **PvAI-Button grau** (nicht interaktiv)
- **Tooltip bei Hover:** "PvAI verfuegbar wenn AI-Engine alle 412 Tests besteht"
- **Feature-Gate AI:** Wird aktiv wenn alle AI-Tests gruen
- Vor Aktivierung: Button sichtbar aber `disabled`, mit erklaerendem Tooltip

### AI Action Display (Player-Facing)

Waehrend PvAI-Spiel zeigt die Engine AI-Aktionen an:

```
┌──────────────────────────────────────────┐
│  AI entscheidet:                         │
│                                          │
│  Corps 1 (Assyrian) aktiviert            │
│  Commander: Ashurbanipal                 │
│  CP gewuerfelt: 1D6=4 + CV=3 → 4 CP     │
│                                          │
│  Aktion 1: Heavy Infantry → Move 3 UD    │
│  Aktion 2: Chariots → Charge auf LH      │
│  Aktion 3: Commander → Rally             │
│                                          │
│                        [OK]              │
└──────────────────────────────────────────┘
```

- **KEINE AI-Gedanken sichtbar** — nur Ergebnisse
- Evaluations-Scores, MCTS-Baeume, Strategie-Wahl → NICHT angezeigt
- Spieler klickt [OK] pro Aktion oder [Alle ausfuehren]
- Gleicher Flow wie Rout Guided Sequence: Engine-gesteuert, Spieler bestaetigt

(End of file - total 152 lines)
