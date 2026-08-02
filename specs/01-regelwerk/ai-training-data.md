# AI Training Data – Spec

> **Zweck:** Definiert das Trainingsdaten-Format, den Replay-to-Training-Konverter und die Self-Play-Infrastruktur.
> **Status:** Concept (2026-07-11). Implementierung in Phase 19-20.

---

## 1. Training Data Format

```json
{
  "formatVersion": 1,
  "gameId": "550e8400-e29b-41d4-a716-446655440000",
  "playedAt": "2026-07-11T14:30:00Z",
  "format": "standard-200",
  "players": [
    { "id": "p1", "armyListId": "late-roman", "rating": 1520 },
    { "id": "p2", "armyListId": "sassanid", "rating": 1480 }
  ],
  "result": {
    "winner": "p1",
    "type": "army_rout",
    "turns": 7,
    "finalCohesion": { "p1": 12, "p2": 24 }
  },
  "actions": [
    {
      "actionIndex": 0,
      "turn": 1,
      "phase": "movement",
      "playerId": "p1",
      "corpsId": "corps-a",
      "action": {
        "type": "ADVANCE",
        "unitId": "legio-i",
        "fromPose": { "x": 15, "y": 10, "r": 0 },
        "toPose": { "x": 17, "y": 10, "r": 0 },
        "distance": 2.0,
        "cpSpent": 1
      },
      "stateSnapshot": {
        "evaluation": 0.15,
        "ownCohesion": 24,
        "enemyCohesion": 24,
        "unitsInContact": 0,
        "cpAvailable": 3
      },
      "seedBefore": 1234567890
    }
  ]
}
```

### Pflichtfelder pro Action:
| Feld | Typ | Beschreibung |
|------|-----|-------------|
| `actionIndex` | int | Fortlaufende Nummer |
| `turn` | int | Spielrunde |
| `phase` | string | Aktuelle Phase |
| `playerId` | string | Handelnder Spieler |
| `action` | object | Die ausgeführte Aktion |
| `stateSnapshot` | object | Relevanter State-Ausschnitt NACH der Aktion |
| `seedBefore` | int | RNG-Seed vor der Aktion |

### State-Snapshot (für Training):
| Feld | Beschreibung |
|------|-------------|
| `evaluation` | Heuristische Bewertung aus Spieler-Perspektive (−1 bis +1) |
| `ownCohesion` | Eigene Army Cohesion (aktuell) |
| `enemyCohesion` | Gegnerische Army Cohesion |
| `unitsInContact` | Anzahl eigener Einheiten in Enemy Contact |
| `cpAvailable` | Verfügbare CP im aktiven Corps |

---

## 2. Replay-to-Training Converter

```typescript
// src/ai/training/replay-converter.ts (Konzept)

interface ReplayToTrainingConfig {
  computeEvaluation: boolean;   // Evaluation berechnen oder aus Replay nehmen?
  anonymize: boolean;            // Spieler-Namen entfernen?
  minTurns: number;              // Spiele mit < N Turns ignorieren
}

function convertReplayToTraining(
  replayData: ReplayFile,
  config: ReplayToTrainingConfig
): TrainingDataEntry {
  // 1. Replay-Metadaten → TrainingData-Header
  // 2. Actions iterieren: State-Snapshots extrahieren/berechnen
  // 3. Evaluation pro State berechnen (wenn computeEvaluation=true)
  // 4. Ergebnis annotieren (win/loss/draw)
  return entry;
}

function batchConvert(replayDir: string): TrainingDataset {
  // Alle .json Replays im Verzeichnis konvertieren
  // → Ein einziges Training-Dataset
}
```

---

## 3. Self-Play Infrastruktur

```typescript
// src/ai/training/self-play.ts (Konzept)

interface SelfPlayConfig {
  agentA: GameAgent;           // Meist: aktuelles bestes Modell
  agentB: GameAgent;           // Meist: Kandidat-Modell
  scenarios: GameScenario[];   // Start-Szenarien (verschiedene Matchups)
  gamesPerScenario: number;    // Spiele pro Szenario (gerade Zahl für Seitenwechsel)
  parallelism: number;         // Parallele Spiele (Worker-Threads)
  outputDir: string;           // Trainingsdaten-Ausgabe
}

async function runSelfPlay(config: SelfPlayConfig): Promise<TrainingDataset> {
  // 1. Pro Szenario: gamesPerScenario Spiele
  // 2. Hälfte: Agent A = P1, Hälfte: Agent A = P2
  // 3. Parallele Ausführung in Worker-Threads
  // 4. Ergebnisse als TrainingDataset speichern
}
```

---

## 4. Datenvolumen-Abschätzung

| Quelle | Spiele | Actions/Spiel | Total Actions |
|--------|--------|--------------|---------------|
| Menschliche Replays (1 Jahr) | ~5.000 | ~200 | 1.000.000 |
| Self-Play (1 Woche, 8 Threads) | ~50.000 | ~200 | 10.000.000 |
| **Gesamt für Tier 3 Training** | | | **~11 Mio** |

Speicher: ~500 Bytes/Action → ~5.5 GB Rohdaten → ~500 MB komprimiert.

---

> **Status dieser Datei:** Architektur-Konzept. Das Trainingsdaten-Format MUSS in Phase 2b (Replay) mitdefiniert werden, damit der Action-Log von Anfang an die richtigen Felder enthält.

(End of file - total 110 lines)
