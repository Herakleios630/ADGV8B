# Orchestration UseCases — Spec

> **Zweck:** UseCases die Engine-Module zu einem lauffaehigen Spiel verbinden.
> **Quelle:** 4 Build-Runs, ADG Online Architecture, Game-Flow Walkthrough
> **Status:** V5

---

## 1. Architecture

Jeder UseCase = Contract (Input, Output, Pre/Post-Conditions).
Engine-Module werden NUR ueber UseCases aufgerufen — nie direkt.

```
UseCase
  ├── Input:  GameState + Intent (vom UI oder AI-Agent)
  ├── Calls:  Engine-Module (pure functions, RNG injected)
  ├── Output: ResolutionResult (events + diagnostics)
  └── Side:   Keine. Reducer wendet Events an.
```

---

## 2. UseCases

### 2.1 Game-Loop (`orchestration/game-loop.ts`)

```
TURN_START
  → PLAYER_1_SEQUENCE:
      → Corps-Activation P1 (Movement, Charges, Rally)
      → Shooting (P1 schiesst, dann P2)
      → Melee (simultan, P1 bestimmt Reihenfolge)
      → Rout + Pursuit
      → End-of-Sequence
  → PLAYER_2_SEQUENCE: (gleicher Ablauf)
  → Victory-Check (nach BEIDEN Sequenzen)
TURN_END
  → Turn++ → naechster Turn ODER Victory-Screen
```

**Vertraege:**
```ts
// Alle RNG-Injection, alle DiagnosticsResult
rollInitiative(p1CV: number, p2CV: number, rng: RNG): { winner: PlayerId; attacker: PlayerId; defender: PlayerId }
checkVictory(state: GameState): 'ongoing' | 'victory_p1' | 'victory_p2' | 'draw'
advanceTurn(state: GameState): GameState
```

**Wichtig:** Der Non-Phasing Player aktiviert KEINE Corps. Er reagiert nur in Shooting (schiesst zurueck) und Melee (kaempft mit). Siehe sequence-of-play.md §corps-activation.

---

### 2.2 Setup-Orchestrator (`orchestration/setup.ts`)

```
S1: Format (Standard-200, auto)
S2: Army-Auswahl (P1 + P2, 4 Roster)
S3: Privacy-Screen P1
S4: Privacy-Screen P2
S5: Initiative (Commander-Values + D6 + Scouting)
S6: Attacker/Defender (Gewinner waehlt)
S7: Region + Compulsory Terrain
S8: Terrain-Auswahl (abwechselnd)
S9: Terrain-Adjustment (D6)
S10: Camps (Position, Typ)
S11: Battle Plans (PRIVAT, min 1 Corps on-table)
S12: Ambush Markers (max 4 Units/Marker)
S13: Flank March Declaration
S14: Deployment (abwechselnd, Defender zuerst)
S15: Dismounting (Defender zuerst, irreversibel)
S16: Confirm (beide Spieler) → Battle Start
```

**Vertraege:**
```ts
type SetupAction = SELECT_ARMY | ROLL_INITIATIVE | PLACE_TERRAIN | DECLARE_BATTLE_PLAN | PLACE_AMBUSH | DEPLOY_UNIT | DECLARE_DISMOUNT | CONFIRM_SETUP
advanceSetupState(state: GameState, action: SetupAction, rng: RNG): DiagnosticsResult
isSetupComplete(state: GameState): boolean
needsPrivacyHandoff(state: GameState): boolean
```

---

### 2.3 Corps-Activation (`orchestration/corps-activation.ts`)

```
CORPS_START
  → Spieler waehlt Corps
  → CP wuerfeln: ceil((1D6 + CV) / 2)
  → ORDER_LOOP:
      → Einheit waehlen
      → Order-Typ: Move | Charge | Rally | Stay
      → CP-Kosten pruefen
      → Command-Range prüfen (8 UD)
      → Order ausfuehren (Engine-Resolver)
      → State updaten (Reducer)
      → Naechste Einheit ODER Corps-Ende
  → CORPS_END → naechstes Corps ODER Phase-Ende
```

**Vertraege:**
```ts
rollCP(commanderValue: number, rng: RNG): { cp: number; rng: RNG }
checkCommandRange(unit: UnitInstance, commander: Commander): boolean
getLegalOrders(unit: UnitInstance, cpAvailable: number, state: GameState): OrderType[]
getOrderCPCost(orderType: OrderType, inCommand: boolean, isDifficult: boolean): number
```

---

### 2.4 Movement (`orchestration/movement.ts`)

```
MOVE_START
  → Spieler waehlt Einheit + Move-Typ (Advance | Wheel | Slide)
  → Movement-Budget pruefen (Allowance - bereits bewegt)
  → ZOC-Check:
      → In ZOC? → Nur Advance, Wheel, Charge auf MTE erlaubt
      → Nicht in ZOC? → Alle Move-Typen
  → Ghost-Preview: Engine berechnet Zielposition
  → Spieler bestaetigt → dispatch(COMMIT_MOVE)
  → CP abziehen, Budget aktualisieren
```

**Vertraege:**
```ts
computeAdvance(unit: UnitInstance, distanceUd: number, state: GameState): DiagnosticsResult
computeWheel(unit: UnitInstance, angleDeg: number, state: GameState): DiagnosticsResult
computeSlide(unit: UnitInstance, distanceUd: number, state: GameState): DiagnosticsResult
isInZoc(unit: UnitInstance, enemies: UnitInstance[]): { inZoc: boolean; mte: UnitInstance | null }
hasRemainingBudget(unit: UnitInstance, costUd: number): boolean
```

---

### 2.5 Charge + Evade (`orchestration/charge.ts`)

```
CHARGE_START
  → Target Selection: Spieler waehlt Ziel
  → Range Check: Closest-Point ≤ Movement Allowance
  → Direction Lock: Wheel/Slide/Turn → Richtung einfrieren
  → REACTION (VOR Bewegung):
      → Ziel checkt Evade-Eligibility
      → Evade? → Evade-Prozedur (Reorientierung → D6 → Path → Catch)
      → Kein Evade? → Charge-Movement
  → Contact: Corner-to-Corner oder Front-Edge
  → Conformation (Engine, automatisch)
  → Impetuous? → MUSS volle Distanz
```

**Vertraege:**
```ts
isWithinChargeRange(unit: UnitInstance, target: UnitInstance): boolean
declareCharge(unit: UnitInstance, target: UnitInstance, state: GameState): DiagnosticsResult
isEligibleToEvade(unit: UnitInstance): boolean
resolveEvade(unit: UnitInstance, charger: UnitInstance, rng: RNG): { path: Position[]; adjustedDistance: number; caught: boolean }
computeConformation(unit: UnitInstance, target: UnitInstance, contactType: ContactType): DiagnosticsResult
```

---

### 2.6 Shooting (`orchestration/shooting.ts`)

```
SHOOTING_START
  → Phasing Player:
      → Alle eligible Einheiten identifizieren
      → Target-Priority (naeher = hoehere Prio)
      → Pro Shooter:
          → Range + LOS pruefen
          → Modifiers berechnen (Cover, Disorder, Support)
          → Dice: 1D6 + Modifier vs Target 1D6 + Protection
          → Damage berechnen (max 1 Cohesion/Phase)
  → Non-Phasing Player: Gleicher Ablauf
  → Damage-Buffer: ALLE Ergebnisse sammeln
  → SIMULTAN anwenden: applypendingPhaseEffects (RuleEvent[])()
```

**Vertraege:**
```ts
getEligibleShooters(state: GameState, playerId: PlayerId): UnitInstance[]
selectTargets(shooter: UnitInstance, enemies: UnitInstance[]): UnitInstance[]
isInRange(shooter: UnitInstance, target: UnitInstance): boolean
hasLineOfSight(shooter: UnitInstance, target: UnitInstance, terrain: TerrainPiece[]): boolean
computeShootingModifiers(shooter: UnitInstance, target: UnitInstance, state: GameState): number
resolveShot(shooter: UnitInstance, target: UnitInstance, rng: RNG): RuleEvent[]
applypendingPhaseEffects (RuleEvent[])(state: GameState, buffer: pendingPhaseEffects (RuleEvent[])): GameState
```

---

### 2.7 Melee (`orchestration/melee.ts`)

```
MELEE_START
  → Alle Contacts identifizieren
  → Phasing Player waehlt Reihenfolge der Aufloesung
  → Pro Melee:
      → Main Unit bestimmen (groesste Front-Kontakt-Flaeche)
      → Support-Einheiten identifizieren
      → Combat-Factor berechnen:
          Base + Support + Commander + Flank + Terrain + Abilities
      → Dice: 1D6 + Factor vs 1D6 + Enemy-Factor
      → Result: Tie (0), 1-2 (-1), 3-4 (-2), 5-6 (-3), 7+ Auto-Rout
      → Cohesion-Verlust anwenden
  → Damage-Buffer: ALLE Ergebnisse sammeln
  → SIMULTAN anwenden
```

**Vertraege:**
```ts
identifyMeleeContacts(state: GameState): MeleeGroup[]
determineMainUnit(contact: MeleeGroup): UnitInstance
getSupportUnits(mainUnit: UnitInstance, state: GameState): UnitInstance[]
computeMeleeFactor(unit: UnitInstance, contact: MeleeGroup, state: GameState): number
resolveMelee(attacker: UnitInstance, defender: UnitInstance, rng: RNG): RuleEvent[]
```

---

### 2.8 Rout + Pursuit (`orchestration/rout.ts`)

```
ROUT_START (nach Melee)
  → Rout-Erkennung: Alle Einheiten mit cohesion ≤ 0
  → Pro routende Einheit:
      → Entfernen (vom Spielfeld)
      → Cohesion-Cascade: Friendly < 1 UD dahinter → -1 Cohesion
      → Neue Routs durch Cascade → wiederholen
  → Pursuit:
      → Impetuous: Pflicht-Pursuit
      → Non-Impetuous: Spieler waehlt [Pursue] / [Stay]
      → Pursuit-Bewegung
  → Army-Cohesion-Update:
      → Verlust-Punkte sammeln (Routed=2, Disordered=1, Commander=1+CV, Camp=4/6)
      → Rout-Schwelle pruefen (Commander zaehlen NICHT, +1 fuer Fortified/Sacred Camp)
```

**Vertraege:**
```ts
identifyRoutingUnits(state: GameState): UnitInstance[]
resolveRoutRemoval(unit: UnitInstance, state: GameState): { newState: GameState; cascadeTargets: UnitInstance[] }
checkCohesionCascade(unit: UnitInstance, friendlyUnits: UnitInstance[]): UnitInstance[]
mustPursuit(unit: UnitInstance): boolean
computePursuitMove(unit: UnitInstance, state: GameState): DiagnosticsResult
computeArmyCohesion(state: GameState): { p1Losses: number; p2Losses: number; p1Threshold: number; p2Threshold: number }
```

---

### 2.9 End-of-Sequence (`orchestration/end-of-sequence.ts`)

```
END_OF_SEQUENCE
  → Status-Reset:
      → moveCountThisPhase = 0 (alle Einheiten)
      → usedSlideThisPhase = false
      → isMoved = false
  → Disorder entfernen (wenn gerallied ODER nicht in Melee)
  → Corps-Activation-Flags zuruecksetzen
  → Phasing wechseln (wenn beide Spieler dran waren → Turn-Ende)
```

**Vertraege:**
```ts
resetUnitStatus(state: GameState): GameState
removeDisorder(state: GameState): GameState
switchPhasingPlayer(state: GameState): GameState
```

---

### 2.10 Victory-Check (`orchestration/victory.ts`)

```
VICTORY_CHECK (nach jeder End-of-Sequence)
  → Army-Cohesion berechnen (Verlust-Punkte)
  → Rout-Schwelle = Anzahl aktiver Einheiten (ohne Commander) + Camp-Bonus
  → Verlust-Punkte ≥ Schwelle? → Armee routet
  → Eine Armee geroutet? → Gegner gewinnt
  → Beide geroutet? → Draw
  → Keine geroutet? → naechster Turn
```

**Vertraege:**
```ts
computeLossPoints(state: GameState, playerId: PlayerId): number
computeRoutThreshold(state: GameState, playerId: PlayerId): number
checkVictory(state: GameState): { result: 'ongoing' | 'victory_p1' | 'victory_p2' | 'draw'; lossTable: LossTable }
```

---

### 2.11 Save/Load (`orchestration/persistence.ts`)

```
SAVE: GameState + RNG-Seed → JSON → localStorage / Datei
LOAD: JSON → GameState validieren → State wiederherstellen
```

**Vertraege:**
```ts
serializeState(state: GameState, rngSeed: number): string
deserializeState(json: string): { state: GameState; rngSeed: number } | DiagnosticsResult
```

---

### 2.12 AI-Headless (`orchestration/ai-headless.ts`)

```
AI_LOOP (kein UI, reine State-Machine):
  → Phase erkennen
  → Legal-Intent-Enumeration
  → State-Evaluation (Score pro moeglicher Aktion)
  → Beste Aktion auswaehlen (Policy: Easy/Medium/Hard)
  → dispatch(action) → Reducer → State
  → Snapshot vor naechstem Decision-Point
```

**Vertraege:**
```ts
getLegalActions(state: GameState, playerId: PlayerId): Intent[]
evaluateState(state: GameState, playerId: PlayerId): number
pickBestAction(actions: Intent[], evaluation: number[], policy: AIPolicy): Intent
```

**Output:** Replay-tauglich (Action-Log). Kein UI-Rendering.

---

## 3. UseCase-Abhaengigkeiten

```
Game-Loop
  ├── Setup-Orchestrator
  ├── Corps-Activation
  │     ├── Movement
  │     ├── Charge + Evade
  │     └── Rally (im Command-Modul)
  ├── Shooting
  ├── Melee
  ├── Rout + Pursuit
  ├── End-of-Sequence
  └── Victory-Check

Save/Load: Querschnitt (jederzeit)
AI-Headless: Ersetzt Game-Loop (headless)
```

---

### 2.13 Replay-Player (`orchestration/replay.ts`)

```
REPLAY_PLAYER
  → Action-Log laden (aus Save oder aufgezeichnet)
  → Timeline-Navigation: Step vor, Step zurueck, Jump to Turn N
  → State-Rekonstruktion aus Action-Log + initial State
  → Snapshot-Stack fuer Rueckwaerts-Navigation
  → Speed-Control (1x, 2x, 5x)
```

**Vertraege:**
```ts
loadReplayLog(log: ReplayLog): { initialState: GameState; actions: Action[] }
replayStep(state: GameState, action: Action): GameState
createSnapshot(state: GameState): ReplaySnapshot
restoreSnapshot(snapshot: ReplaySnapshot): GameState
```

### 2.14 Army-Builder (`orchestration/army-builder.ts`)

```
ARMY_BUILDER
  → Army-Liste auswaehlen (4 Starter-Kataloge)
  → Einheiten aus Katalog waehlen (Entry + Profile + Quantity)
  → Shared-Pool-Constraints pruefen (min/max)
  → Budget validieren (≤ 200 Punkte)
  → Corps-Zuordnung (3 Corps, Commander pro Corps)
  → Roster speichern/laden
```

**Vertraege:**
```ts
getCatalogEntries(armyListId: string): TroopEntry[]
selectUnit(entry: TroopEntry, profileIndex: number, quantity: number): DiagnosticsResult
validateBudget(selectedUnits: SelectedUnit[], pointsLimit: number): DiagnosticsResult
validateCorpsStructure(selectedUnits: SelectedUnit[]): DiagnosticsResult
saveRoster(roster: Roster): void
loadRoster(rosterId: string): Roster | null
```

---

## 4. Product Facts (abzuleiten)

| # | factId | Inhalt |
|---|--------|--------|
| 1 | `product.orchestration.game-loop` | Turn-Loop mit 7 Phasen, Victory-Check |
| 2 | `product.orchestration.setup` | S1-S16 State-Machine, Privacy, 16 Actions |
| 3 | `product.orchestration.corps-activation` | CP-Roll, Order-Select, Command-Range |
| 4 | `product.orchestration.movement` | Advance, Wheel, Slide, ZOC, Ghost, Budget |
| 5 | `product.orchestration.charge` | Target, Range, Evade, Contact, Conformation |
| 6 | `product.orchestration.shooting` | Eligibility, Range, LOS, Modifiers, Damage-Buffer |
| 7 | `product.orchestration.melee` | MainUnit, Support, Flank, Factor, Dice, Result |
| 8 | `product.orchestration.rout` | Removal, Cascade, Pursuit, Army-Cohesion |
| 9 | `product.orchestration.end-of-sequence` | Status-Reset, Disorder, Phasing-Wechsel |
| 10 | `product.orchestration.victory` | Loss-Points, Rout-Threshold, Victory-Check |
| 11 | `product.orchestration.persistence` | Save/Load GameState + RNG-Seed |
| 12 | `product.orchestration.ai-headless` | Legal-Intents, Evaluation, Policy-Picker |
