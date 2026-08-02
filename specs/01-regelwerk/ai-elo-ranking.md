# AI — ELO Ranking & Analysis – Spec

> **Zweck:** Definiert ELO-Ranking, Leaderboard, Replay-Analyzer und Meta-Analyse-Tools.
> **Status:** Concept (2026-07-11). Implementierung in Phase 19.

---

## 1. ELO-Ranking-System

### 1.1 Datenbank-Schema

```sql
CREATE TABLE players (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  rating REAL DEFAULT 1500,
  games_played INTEGER DEFAULT 0,
  wins INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  draws INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_game_at TIMESTAMP
);

CREATE TABLE games (
  id TEXT PRIMARY KEY,
  player_a_id TEXT REFERENCES players(id),
  player_b_id TEXT REFERENCES players(id),
  army_list_a TEXT NOT NULL,
  army_list_b TEXT NOT NULL,
  format TEXT DEFAULT 'standard-200',
  winner_id TEXT REFERENCES players(id),
  rating_delta_a REAL,
  rating_delta_b REAL,
  played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  replay_ref TEXT              -- Pfad/ID zum Replay
);

CREATE TABLE army_list_stats (
  army_list_id TEXT PRIMARY KEY,
  games_played INTEGER DEFAULT 0,
  wins INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  draws INTEGER DEFAULT 0,
  avg_opponent_rating REAL,
  updated_at TIMESTAMP
);

-- Matchup-Matrix: Armee A vs Armee B
CREATE TABLE matchup_stats (
  list_a TEXT,
  list_b TEXT,
  games INTEGER DEFAULT 0,
  wins_a INTEGER DEFAULT 0,
  wins_b INTEGER DEFAULT 0,
  draws INTEGER DEFAULT 0,
  PRIMARY KEY (list_a, list_b)
);
```

### 1.2 ELO-Berechnung

```typescript
// src/ai/analysis/elo.ts (Konzept)

const K_FACTOR = 32;  // Standard ELO K-Faktor

function calculateElo(
  ratingA: number,
  ratingB: number,
  result: 'win_a' | 'win_b' | 'draw'
): { newRatingA: number; newRatingB: number } {
  const expectedA = 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
  const expectedB = 1 - expectedA;

  const scoreA = result === 'win_a' ? 1 : result === 'draw' ? 0.5 : 0;
  const scoreB = 1 - scoreA;

  return {
    newRatingA: ratingA + K_FACTOR * (scoreA - expectedA),
    newRatingB: ratingB + K_FACTOR * (scoreB - expectedB),
  };
}
```

---

## 2. Replay-Analyzer

### 2.1 Analyse-Dimensionen

| Analyse | Beschreibung |
|---------|-------------|
| **Fehler-Erkennung** | "In Turn 3 hättest du mit Charge +2 Cohesion mehr Schaden gemacht" |
| **Taktische Muster** | "73% wenn Spieler in Runde 1 nicht bewegt → Niederlage" |
| **Armee-Performance** | "Mit Armee X gewinnst du 60% gegen Mounted-lastige Gegner" |
| **Phase-Analyse** | "Deine Movement-Phase kostet ∅ 2.3 CP mehr als Durchschnitt" |

### 2.2 Ausgabe-Format

```json
{
  "gameId": "...",
  "analysis": {
    "criticalMoments": [
      {
        "actionIndex": 42,
        "description": "Verpasste Flank-Charge auf geschwächte HI",
        "missedDamage": 2,
        "alternative": "CHARGE unit-7 → unit-12"
      }
    ],
    "statistics": {
      "avgCpPerTurn": 4.2,
      "chargesAttempted": 8,
      "chargesSuccessful": 6,
      "evadesForced": 3
    }
  }
}
```

---

## 3. Army-List-Analyzer

### 3.1 Matchup-Heatmap

82 Armeelisten → 82×82 Matrix = 6724 Matchups.

```typescript
// src/ai/analysis/army-analyzer.ts (Konzept)

interface MatchupResult {
  listA: string;
  listB: string;
  games: number;
  winRateA: number;       // 0.0 - 1.0
  confidence: number;     // Statistisches Konfidenzintervall
}

function getMetaAnalysis(): MetaReport {
  return {
    topArmies: [...],       // Höchste Winrate (min 100 Spiele)
    mostPlayed: [...],      // Meistgespielte Armeen
    rockPaperScissors: [...], // Zirkuläre Stärken/Schwächen
    underrated: [...],      // Hohe Winrate, wenig gespielt
    overrated: [...],       // Niedrige Winrate, viel gespielt
  };
}
```

### 3.2 Automatisierte Armeelisten-Tests

```typescript
async function testArmyMatchup(
  listA: string,
  listB: string,
  games: number = 100
): Promise<MatchupResult> {
  // CPU vs CPU mit beiden Armeelisten
  // Seed-basiert für Reproduzierbarkeit
  // Parallele Worker-Threads
}
```

---

## 4. Leaderboard / Ranking-API

```
GET /api/ranking?format=standard-200&limit=100
→ [
    { "rank": 1, "name": "PlayerX", "rating": 1850, "games": 142 },
    ...
  ]

GET /api/army-stats?list=late-roman
→ {
    "games": 1250,
    "winRate": 0.52,
    "bestMatchup": { "vs": "gallic", "winRate": 0.71 },
    "worstMatchup": { "vs": "sassanid", "winRate": 0.38 }
  }
```

---

> **Status dieser Datei:** Architektur-Konzept. ELO-Datenbank und Analyse-Tools sind Teil von Phase 19. Das Ranking benötigt Multiplayer-Daten (Phase 17) als Input.

(End of file - total 143 lines)
