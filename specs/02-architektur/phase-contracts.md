# Phase Contracts – Ein- und Ausgaben jeder Spielphase

> **Jede Phase ist ein eigenständiges Modul mit definierter Schnittstelle.**
> **Ein Phase Contract legt fest: Was geht rein, was kommt raus, wann ist die Phase fertig?**

## Das Phasen-Modell

Das Spiel durchläuft diese Phasen in fester Reihenfolge:

```
Pre-Game: Initiative → Attacker/Defender → Region → Terrain → Battle Plans
Setup: Deployment → Ambush Markers → Flank March → Dismounting
Battle (pro Spieler-Sequenz):
  Corps Activation (CP-Generierung, Movement, Charge, Rally pro Corps)
  → Shooting (beide Spieler, simultaneous)
  → Melee (alle Kontakte, simultaneous)
  → Rout + Pursuit
→ Nächste Spieler-Sequenz / Game Over
```

Jede Phase hat:
- **Inputs**: Welche Daten braucht die Phase aus dem globalen State?
- **Outputs**: Welche Daten produziert die Phase und schreibt sie zurück?
- **Actions**: Welche Aktionen kann der Spieler in dieser Phase ausführen?
- **End Condition**: Wann ist die Phase abgeschlossen?

## Phase-Transition-Protokoll

Der Übergang von Phase A zu Phase B folgt einem festen Protokoll:

1. **Validate**: Kann Phase A beendet werden? (End Condition prüfen)
2. **Finalize**: Letzte Berechnungen in Phase A durchführen (z.B. Kohesion speichern)
3. **Prepare**: Phase B vorbereiten (State initialisieren)
4. **Transition**: State aktualisieren → UI reagiert

```ts
// src/engine/phase-protocol/transition.ts (Konzept)
export function transitionPhase(state: GameState, fromPhase: PhaseId, toPhase: PhaseId): GameState {
  const contract = getPhaseContract(fromPhase);

  // 1. Validate
  if (!contract.isComplete(state)) {
    throw new PhaseTransitionError(
      `Phase ${fromPhase} ist noch nicht abgeschlossen: ${contract.getIncompleteReason(state)}`
    );
  }

  // 2. Finalize
  const finalizedState = contract.finalize(state);

  // 3. Prepare
  const nextContract = getPhaseContract(toPhase);
  const preparedState = nextContract.prepare(finalizedState);

  // 4. Transition
  return {
    ...preparedState,
    currentPhase: toPhase,
    phaseEnteredAt: Date.now(),
  };
}
```

## Phase: Setup

| Feld | Inhalt |
|------|--------|
| **Ziel** | Pre-Battle-Sequenz: Initiative, Attacker/Defender, Region, Terrain, Battle Plans, Deployment |
| **Dauer** | Bis beide Spieler deployt haben und alle Hidden-Info deklariert ist |

### Inputs

```ts
{
  formatId: 'standard-200',         // Spielformat
  players: [                         // Beide Spieler
    { id: 'p1', armyListId: 'late-roman', corpsCount: 3 },
    { id: 'p2', armyListId: 'sassanid', corpsCount: 3 },
  ],
  battlefieldProfileId: 'standard-120x80',  // Tischgröße
  udInCm: 4,                         // Maßstab
}
```

### Subphasen (in Reihenfolge)

| # | Subphase | Actions |
|---|----------|---------|
| 1 | **Initiative** | `ROLL_INITIATIVE` → Bestimmt Attacker/Defender |
| 2 | **Region** | `SELECT_REGION` – Attacker wählt Region aus legalen Optionen |
| 3 | **Terrain Selection** | `SELECT_COMPULSORY_TERRAIN`, `SELECT_OPTIONAL_TERRAIN` – gemäß Region |
| 4 | **Terrain Placement** | `PLACE_TERRAIN`, `MOVE_TERRAIN`, `ADJUST_TERRAIN` – in fester Reihenfolge |
| 5 | **Roads** | `PLACE_ROAD` – Zuletzt, muss Table Edge verbinden |
| 6 | **Camps & Fortifications** | `PLACE_CAMP`, `PLACE_FORTIFICATION`, `PLACE_OBSTACLE` |
| 7 | **Battle Plans** (privat) | `DECLARE_BATTLE_PLAN` – Left/Center/Right/Flank-March pro Corps |
| 8 | **Ambush Markers** | `PLACE_AMBUSH_MARKER`, `ASSIGN_UNIT_TO_AMBUSH`, `DECLARE_FAKE_MARKER` |
| 9 | **Flank March** | `DECLARE_FLANK_MARCH` – Corps + Arrival Flank |
| 10 | **Deployment** | `PLACE_UNIT`, `PLACE_COMMANDER`, `PLACE_CORPS` – in Deployment-Zonen |
| 11 | **Dismounting** | `DECLARE_DISMOUNT` – Vor Turn 1 |

### Outputs

```ts
{
  initiativeResult: { roller: 'p1', winner: 'p1', attackerId: 'p1' },
  regionId: 'mediterranean',
  terrain: [
    { id: 't1', type: 'hill', pose: {...}, size: 'large' },
    // ...
  ],
  battlePlans: {
    p1: { corpsA: 'left', corpsB: 'center', corpsC: 'right' },
    p2: { corpsA: 'center', corpsB: 'right', corpsC: 'flank-march' },
  },
  ambushMarkers: [
    { id: 'am1', isFake: false, units: ['u7'], pose: {...} },
  ],
  deployment: { /* Einheiten-Posen, Commanders, Corps-Zuordnungen */ },
  hiddenInfo: { /* Nur für canonical state, nicht in Player-View */ },
}
```

### End Condition

- Alle Pflicht-Terrainstücke platziert
- Alle Battle Plans deklariert
- Alle Einheiten deployt
- Dismounting-Entscheidungen getroffen
- Beide Spieler bestätigen `CONFIRM_SETUP`

### Hidden Info Regeln

- Battle Plans sind **privat** pro Spieler
- Ambush Marker-Inhalte sind **privat** für den Besitzer
- Fake Marker sind **privat** (Gegner sieht nur leere Marker)
- Flank March-Details sind **privat** (Gegner weiß nicht welches Corps/wo)
- **Player-View filtert diese Daten** bevor sie an die UI gehen

---

## Phase: Corps Activation

| Feld | Inhalt |
|------|--------|
| **Ziel** | CP-Generierung, Commander-Bewegung, Movement, Charge, Rally — alles innerhalb einer Corps-Aktivierung |
| **Dauer** | Einmal pro Corps, bis alle Einheiten bewegt/aktiviert wurden oder CP verbraucht sind |

### Subphase A: CP-Generierung & Commander

```ts
// Inputs
{
  activePlayerId: 'p1',
  activeCorpsId: 'corps-1',
  commander: {
    id: 'c1',
    quality: 'competent',       // Exceptional/Competent/Ordinary
    strategist: false,
    attachedUnitId: null,
  },
  commandRange: 4,              // UD (8 bei Strategist)
  corpsUnits: [...],            // Alle Einheiten im Corps
  enemyUnits: [...],            // Für Command-Range-Blockierung
}
```

Actions:
- `ACTIVATE_CORPS` – Corps für diesen Turn aktivieren
- `GENERATE_CP` – CP basierend auf Commander Quality würfeln
- `SPEND_CP` – CP für Order ausgeben
- `REFUND_CP` – CP zurückerstatten (z.B. bei Strategist)
- `TOGGLE_COMMANDER_ENGAGED` – Commander nimmt an Melee teil
- `MOVE_COMMANDER` – Solo-Commander-Bewegung (5 UD, vor Movement)
- `ATTACH_COMMANDER` – Commander an Einheit attachieren
- `DETACH_COMMANDER` – Commander von Einheit lösen
- `EVALUATE_IN_COMMAND` – Prüfen welche Einheiten in Command Range sind (automatisch)
- `MARK_OUT_OF_COMMAND` – Einheit außerhalb Command Range (CP-Kosten erhöht)
- `SKIP_CORPS` – Corps überspringen (z.B. wenn keine CP)

Outputs:
```ts
{
  cpGenerated: 3,                // Gewürfelte CP
  cpAvailable: 3,                // Verfügbar nach Abzug
  cpSpent: 0,                    // Ausgegeben in dieser Phase
  freeCommanderCp: true,         // Commander hat freien CP verfügbar
  inCommandUnitIds: ['u1', 'u2', 'u4'],
  outOfCommandUnitIds: ['u3'],
  commanderPose: { ... },        // Neue Commander-Position
  corpsActivated: true,
}
```

### CP-Kosten-Tabelle (aus command-and-cp.md)

| Order | CP-Kosten | Bedingung |
|-------|-----------|-----------|
| Advance | 1 | In Command |
| Advance | 2 | Out of Command |
| Charge | 1 | In Command |
| Charge | 2 | Spontaneous / Out of Command |
| Reform | 1 | – |
| Difficult Manoeuvre | +1 | Zusätzlich zur Order |
| Commander Move | 0 | Kostenlos (5 UD) |
| Rally | 1 | Pro Versuch |

### Subphase B: Movement

(siehe unten — Movement ist Teil der Corps Activation, keine eigene Phase)

### End Condition

- Alle Einheiten des Corps haben eine Aktion ausgeführt (moved, stayed, charged, rallied)
- ODER Spieler hat Corps-Ende manuell ausgelöst
- ODER keine CP mehr für weitere Aktionen
- → Übergang zum nächsten Corps oder zu Shooting

---

## Subphase B Details: Movement (innerhalb Corps Activation)

| Feld | Inhalt |
|------|--------|
| **Ziel** | Bewegung von Einheiten des aktiven Corps |
| **Dauer** | Bis alle Einheiten des Corps bewegt wurden oder Spieler "Ende" wählt |

### Inputs
```js
{
  activePlayerId: 'p1',          // Welcher Spieler ist dran?
  activeCorpsId: 'corps-a',      // Welches Corps ist aktiv?
  units: [...],                   // Alle Einheiten des aktiven Corps
  enemyUnits: [...],              // Alle gegnerischen Einheiten (für ZOC)
  terrain: [...],                 // Gelände-Stücke
  commandContext: {               // Kommando-Kontext
    commander: { ... },
    cpAvailable: 3,
    cpSpent: 0,
    inCommandUnitIds: ['u1', 'u2'],
  },
}
```

### Actions
- `SELECT_UNIT` – Einheit für Bewegung auswählen
- `BEGIN_ADVANCE_PREVIEW` – Advance-Vorschau starten
- `BEGIN_WHEEL_PREVIEW` – Wheel-Vorschau starten
- `BEGIN_SLIDE_PREVIEW` – Slide-Vorschau starten (max. 1 pro Einheit)
- `BEGIN_CHARGE` – Charge-Kommando starten (leitet über in Charge-Subphase)
- `CONFIRM_MOVEMENT` – Aktuelle Bewegung bestätigen (CP abziehen)
- `CANCEL_PREVIEW` – Vorschau abbrechen
- `STAY` – Einheit bleibt stehen
- `RALLY` – Rally-Versuch (CP-Kosten gemäß Tabelle)
- `END_CORPS_ACTIVATION` – Aktivierung für dieses Corps abschließen

### Outputs
```js
{
  movedUnitIds: ['u1', 'u3'],    // Welche Einheiten wurden bewegt?
  stayedUnitIds: ['u2'],         // Welche Einheiten blieben stehen?
  chargedUnitIds: ['u4'],        // Welche Einheiten haben Charge begonnen?
  ralliedUnitIds: ['u5'],        // Welche Einheiten haben Rally versucht?
  spentCp: 2,                    // Ausgegebene CP
  unitPositions: { ... },        // Neue Positionen aller bewegten Einheiten
}
```

### End Condition
- Alle Einheiten des Corps haben eine Aktion ausgeführt (moved, stayed, charged, oder rallied)
- ODER Spieler hat `END_CORPS_ACTIVATION` manuell ausgelöst
- ODER keine CP mehr für weitere Aktionen

### Subphase B.x: Charge (innerhalb Corps Activation)

Wenn `BEGIN_CHARGE` ausgelöst wird, startet eine Charge-Subphase innerhalb der Corps Activation mit **expliziter Handover-Kette**:

```
Charge Declaration → Target Selection → Start Manoeuvre → Reaction Gate → Evade (oder No-Evade) → Contact → Conformation → Back to Movement
```

| Schritt | Action | Beschreibung |
|---------|--------|-------------|
| 1 | `BEGIN_CHARGE` | Spieler startet Charge-Mode |
| 2 | `SELECT_CHARGE_TARGET` | Ziel-Einheit wählen (Engine validiert Reichweite, ZOC, Legalität) |
| 3 | `SELECT_CHARGE_START_MANOEUVRE` | Wheel/Slide zur Ausrichtung vor Charge-Bewegung |
| 4 | `CONFIRM_CHARGE_DIRECTION` | Richtung bestätigen → **Reaction Gate** |
| 5a | `NO_REACTION` / `NO_EVADE` | Verteidiger reagiert nicht |
| 5b | `BEGIN_EVADE` | Verteidiger weicht aus → Evade-Subphase (separater Contract) |
| 6 | `RESOLVE_CHARGE_CONTACT` | Engine berechnet Kontakt (Front/Flank/Rear, Contact-Events) |
| 7 | `RESOLVE_CHARGE_FOLLOW_THROUGH` | Ggf. Continuing Charge, Burst-Through |
| 8 | `BEGIN_CONFORMATION` | Konformation einleiten (separater Contract) |
| 9 | `RETURN_TO_CORPS_ACTIVATION` | Zurück zur Corps Activation (nächste Einheit) |

**Reaction Gate Details:**

```
Charge-Richtung bestätigt
  → Defender-Einheit prüft Evade-Eligibility
    → Eligible + Wahl: Evade → Evade-Subphase starten
    → Eligible + Wahl: No-Evade → Charge-Kontakt berechnen
    → Not Eligible: Charge-Kontakt berechnen (keine Wahl)
```

**Charge Contact Output:**
```ts
{
  chargeContactState: {
    status: 'contact' | 'no-contact' | 'needs-conformation',
    contactEvents: [
      { type: 'front', chargerId: 'u5', targetId: 'e3', conformationRequired: true },
    ],
    followThroughEvents: [],
  },
}
```

## Phase: Shooting

| Feld | Inhalt |
|------|--------|
| **Ziel** | Fernkampf mit allen berechtigten Einheiten beider Spieler |
| **Dauer** | Bis alle Schützen geschossen haben oder Spieler "Ende" wählt |

### Inputs
```js
{
  activePlayerId: 'p1',          // Aktiver Spieler schießt zuerst
  units: [...],                   // Alle Einheiten (beide Spieler)
  shootingUnits: [...],           // Einheiten mit Fernkampf-Fähigkeit
  targetsInRange: { ... },        // Pro Schütze: welche Ziele sind in Reichweite?
}
```

### Actions
- `SELECT_SHOOTER` – Schützen auswählen
- `SELECT_TARGET` – Ziel für ausgewählten Schützen wählen
- `DECLARE_SUPPORT` – Unterstützungseinheit deklarieren
- `ROLL_SHOOTING` – Würfeln (automatisch, kein manueller Würfelwurf)
- `CONFIRM_SHOOTING` – Schuss bestätigen, Kohesion-Effekte anwenden
- `SKIP_SHOOTER` – Diesen Schützen überspringen
- `END_SHOOTING` – Schießen für diesen Spieler beenden

### Outputs
```js
{
  shotsResolved: [...],          // Liste aller ausgeführten Schüsse
  cohesionLosses: { ... },       // Kohesion-Verluste pro Einheit
  routedUnitIds: ['e5'],         // Durch Schießen zerstörte Einheiten
}
```

### End Condition
- Aktiver Spieler hat alle gewünschten Schüsse ausgeführt und `END_SHOOTING` gewählt
- Dann: Passiver Spieler schießt
- Dann: Phase endet → Melee

## Phase: Melee

| Feld | Inhalt |
|------|--------|
| **Ziel** | Alle Nahkämpfe in beliebiger Reihenfolge auflösen |
| **Dauer** | Bis alle Kämpfe aufgelöst sind |

### Inputs
```js
{
  units: [...],                   // Alle Einheiten (beide Spieler)
  contacts: [...],                // Alle Kontakt-Paare (aus Charge + Conformation)
  meleeGroups: [...],             // Gruppierte Kämpfe (z.B. 2v1, Support)
}
```

### Actions
- `SELECT_FIGHT` – Kampf auf dem Battlefield auswählen
- `OPEN_FIGHT_DIALOG` – Kampf-Detailansicht öffnen (beide Seiten, Modifier)
- `TOGGLE_COMMANDER_PARTICIPATION` – Commander nimmt teil (ja/nein, falls erlaubt)
- `ROLL_MELEE` – Würfeln für beide Seiten (automatisch)
- `CONFIRM_FIGHT` – Kampfergebnis bestätigen (Kohesion-Effekte anwenden)
- `NEXT_FIGHT` – Nächsten Kampf auswählen
- `END_MELEE` – Alle Kämpfe abgeschlossen

### Outputs
```js
{
  fightsResolved: [...],         // Liste aller ausgeführten Kämpfe
  cohesionLosses: { ... },       // Kohesion-Verluste pro Einheit
  routedUnitIds: [...],          // Zerstörte Einheiten
  pursuitMoves: [...],           // Verfolgungs-Bewegungen (falls anwendbar)
}
```

### End Condition
- Alle Kontakt-Paare wurden aufgelöst (kein `pending` mehr)
- Phase endet → Rout

## Phase: Rout

| Feld | Inhalt |
|------|--------|
| **Ziel** | Flucht-Effekte anwenden, Armee-Kohäsion prüfen |
| **Dauer** | Automatisch (keine Spieler-Aktionen) |

### Inputs
```js
{
  units: [...],                   // Alle Einheiten
  cohesionLosses: { ... },        // Kumulative Verluste aus Shooting + Melee
  routedUnitIds: [...],           // Einheiten, die zerstört wurden
}
```

### Actions (automatisch, keine Spieler-Interaktion)
- `EVALUATE_ROUT` – Für jede Einheit prüfen, ob sie flieht
- `APPLY_ROUT_MOVES` – Fluchtbewegungen durchführen
- `EVALUATE_ARMY_COHESION` – Armee-Kohäsion prüfen
- `CHECK_VICTORY` – Siegbedingungen prüfen

### Outputs
```js
{
  routedUnitIds: [...],           // Geflohene Einheiten
  armyCohesion: {
    p1: { lost: 3, broken: false },
    p2: { lost: 1, broken: false },
  },
  gameOver: false,                // true wenn Armee gebrochen
  winner: null,                   // 'p1', 'p2', oder null
}
```

### End Condition
- Automatisch → entweder nächster Corps oder nächster Spieler oder Spielende

## Contract Registry

Alle Phase Contracts sind zentral registriert:

```ts
// src/engine/phase-protocol/contracts.ts
import type { PhaseContract } from './types.ts';

export const PHASE_CONTRACTS: Record<PhaseId, PhaseContract> = {
  setup: SetupPhaseContract,
  corpsActivation: CorpsActivationPhaseContract,
  shooting: ShootingPhaseContract,
  melee: MeleePhaseContract,
  rout: RoutPhaseContract,
};

export function getPhaseContract(phaseId: PhaseId): PhaseContract {
  const contract = PHASE_CONTRACTS[phaseId];
  if (!contract) {
    throw new Error(`Unbekannte Phase: ${phaseId}`);
  }
  return contract;
}
```

## Fehlerbehandlung

Wenn eine Phase-Transition fehlschlägt:
- **Kein Crash** → Stattdessen eine `PhaseTransitionError`-Diagnostic
- **UI zeigt Grund** → "Movement-Phase nicht abgeschlossen: Corps B hat noch unbewegte Einheiten"
- **Transition wird blockiert** → State bleibt in aktueller Phase