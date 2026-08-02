# Orchestration UseCases — Spec

> **Zweck:** Definiert die 5 UseCases, die Engine-Module zu einem lauffaehigen Spiel verbinden.
> **Quelle:** Game-Flow Walkthrough 2026-07-20
> **Status:** V4 Draft
> **Achtung:** Diese UseCases sind das Bindeglied zwischen isolierten Engine-Modulen. Ohne sie funktioniert kein End-to-End-Spiel.

---

## 1. Architecture

Jeder UseCase = **Contract** (Input-Typ, Output-Typ, Pre/Post-Conditions).

Engine-Module werden via Contract aufgerufen, nicht direkt importiert.

```
UseCase
  ├── Input:  GameState
  ├── Calls:  Engine-Module (pure functions) + State-Reducer
  └── Output: GameState (oder ActionResult)
```

---

## 2. UseCases

### 2.1 Game-Loop (`orchestration/game-loop.ts`)

```
TURN_START
  → Initiative bestimmen (Phasing/Non-Phasing)
  → PHASING_CORPS_ACTIVATION     (eine Corps nach der anderen)
  → NON_PHASING_CORPS_ACTIVATION
  → PHASING_SHOOTING              (simultan, Phasing zuerst)
  → NON_PHASING_SHOOTING
  → MELEE                         (simultan, Phasing Reihenfolge)
  → ROUT_AND_PURSUIT              (guided sequence)
  → END_OF_SEQUENCE               (Status-Reset, Army Cohesion)
TURN_END
  → Turn++, Victory-Check, naechster Turn oder Victory-Screen
```

**Vertraege:**
- `initiative(gameState) → { phasing: PlayerId; nonPhasing: PlayerId }`
- `victoryCheck(gameState) → 'ongoing' | 'victory_p1' | 'victory_p2' | 'draw'`

### 2.2 Setup-Orchestrator (`orchestration/setup.ts`)

State-Machine S1-S16. Jeder State = Contract.

```
S1: Format waehlen       → S2
S2: Spieler-Namen        → S3
S3: Army-Liste laden     → S4
S4: Privacy-Screen       → S5
S5: Corps-Struktur       → S6
S6: Commanders           → S7
S7: Initiative           → S8
S8: Terrain-Platzierung  → S9
S9: Terrain-Auswahl      → S10
S10: Deployment Zone     → S11
S11: Deployment P1       → S12
S12: Deployment P2       → S13
S13: Scouts P1           → S14
S14: Scouts P2           → S15
S15: Flank March         → S16
S16: Spiel starten       → BATTLE
```

**Vertrag pro State:** `(SetupState, SetupAction) → SetupState`

### 2.3 Corps-Activation (`orchestration/corps-activation.ts`)

```
CORPS_ACTIVATION_START (Commander selected)
  → CP wuerfeln: ceil((1D6 + CV) / 2)
  → ORDER_SELECTION (Spieler waehlt Einheit)
    → Einheit bekommt Order (Move, Charge, Rally)
    → Command-Range-Check (8 UD) nach jeder Order
    → Naechste Einheit oder Corps-Ende
  → CORPS_END → naechste Corps oder Phase-Ende
```

**Vertraege:**
- `rollCP(commander) → number`
- `checkCommandRange(unit, commander) → boolean`
- `selectOrder(unit, orderType) → ActionResult`

### 2.4 Combat-Phase (`orchestration/combat.ts`)

```
COMBAT_START
  → SHOOTING:
    → Phasing Player: Alle eligible Einheiten schiessen
    → Non-Phasing: Gleiches
    → Ergebnisse SIMULTAN anwenden (Damage-Buffer)
  → MELEE:
    → Alle Melees identifizieren
    → Phasing waehlt Reihenfolge
    → Pro Melee: Faktor-Berechnung → Dice → Damage → Result
    → Ergebnisse SIMULTAN anwenden
COMBAT_END
```

**Vertraege:**
- `resolveShooting(gameState) → DamageBuffer`
- `resolveMelee(gameState) → DamageBuffer`
- `applyDamageBuffer(gameState, buffer) → GameState`

### 2.5 AI-Headless (`orchestration/ai-headless.ts`)

```
AI_LOOP (kein UI, reine State-Machine):
  → Phase erkennen
  → Evaluator: Score pro moeglicher Aktion
  → Beste Aktion auswaehlen
  → Reducer: Action → State
  → Snapshot vor naechstem Decision-Point
```

**Vertraege:**
- `getAction(state, legalActions) → Promise<Action>`
- `simulateAction(state, action) → GameState`
- `evaluateState(state, playerId) → number`

**Output:** Replay-tauglich (Action-Log). Kein UI-Rendering.

---

## 6. Product Facts (abzuleiten)

| # | factId | Inhalt |
|---|--------|--------|
| 1 | `product.orchestration.game-loop` | Turn-Loop mit 6 Phasen, Victory-Check |
| 2 | `product.orchestration.setup` | S1-S16 State-Machine, Contract pro State |
| 3 | `product.orchestration.corps-activation` | CP-Roll, Order-Selection, Command-Range-Check |
| 4 | `product.orchestration.combat` | Simultane Schadensanwendung, Damage-Buffer |
| 5 | `product.orchestration.ai-headless` | Headless-Mode, Replay-tauglich, kein UI |
| 6 | `product.orchestration.contracts` | Jeder UseCase = Contract (Input/Output/Pre/Post) |
