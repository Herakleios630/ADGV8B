# AI — Army Analyzer – Spec

> **Zweck:** Definiert die automatisierte Armeelisten-Simulation, Meta-Analyse und Armeelisten-Optimierung.
> **Status:** Concept (2026-07-11). Implementierung in Phase 19-20.

---

## 1. Automatisierte Matchup-Simulation

### 1.1 Zweck

- Teste Armeeliste A gegen Armeeliste B (100-1000 Spiele)
- Ermittle statistisch signifikante Winrates
- Erkenne unbalanced Matchups
- Optimiere Armeelisten-Zusammenstellung

### 1.2 Konfiguration

```typescript
interface MatchupTestConfig {
  listA: ArmyList;
  listB: ArmyList;
  games: number;                // Anzahl Spiele (gerade Zahl)
  seed: number;                 // RNG-Seed
  agents: 'scripted' | 'mcts'; // Welche KI-Tiefe?
  thinkingTimeMs: number;      // Denkzeit pro Zug (für MCTS)
  parallelism: number;          // Worker-Threads
  scenarios: GameScenario[];   // Optional: spezifische Start-Szenarien
}
```

### 1.3 Durchführung

```typescript
async function simulateMatchup(config: MatchupTestConfig): Promise<MatchupReport> {
  const results: GameResult[] = [];

  // Hälfte: P1=listA, P2=listB; Hälfte: umgekehrt
  for (let i = 0; i < config.games / 2; i++) {
    results.push(await runHeadlessGame({ agentA: aiA, agentB: aiB, ... }));
    results.push(await runHeadlessGame({ agentA: aiB, agentB: aiA, ... }));
  }

  return {
    listA: config.listA.id,
    listB: config.listB.id,
    games: results.length,
    winsA: results.filter(r => r.winner === 'p1').length,
    winsB: results.filter(r => r.winner === 'p2').length,
    draws: results.filter(r => r.winner === 'draw').length,
    avgTurns: average(results.map(r => r.turns)),
    confidence: calculateConfidence(results),
  };
}
```

---

## 2. Meta-Analyse

### 2.1 Übersicht

```
Alle 82 Armeen
  → Simuliere Top-Matchups (≥100 Spiele)
    → Erkenne:
      - S-Tier (Winrate >60%)
      - A-Tier (55-60%)
      - B-Tier (45-55%)
      - C-Tier (40-45%)
      - D-Tier (<40%)
      - Rock-Paper-Scissors-Zyklen
```

### 2.2 Rock-Paper-Scissors-Erkennung

```
Beispiel:
  Armee A (60%) schlägt Armee B → B (55%) schlägt Armee C → C (58%) schlägt A
  → Zirkulärer Counter → Keine dominante Armee
```

---

## 3. Armeelisten-Optimierer

### 3.1 Genetischer Algorithmus

```typescript
interface ArmyOptimizerConfig {
  baseList: ArmyList;           // Ausgangs-Armee
  budget: number;               // 200 CP
  generations: number;          // Anzahl Generationen
  populationSize: number;       // Armeen pro Generation
  opponents: ArmyList[];        // Gegen welche Armeen testen?
  gamesPerMatchup: number;      // Spiele pro Paarung
}

async function optimizeArmy(config: ArmyOptimizerConfig): Promise<ArmyList> {
  let population = generateInitialPopulation(config);

  for (let gen = 0; gen < config.generations; gen++) {
    // 1. Fitness: Simuliere jede Armee gegen alle Gegner
    const fitness = await evaluatePopulation(population, config);

    // 2. Selektion: Beste 50% behalten
    const survivors = selectTop(population, fitness, 0.5);

    // 3. Crossover + Mutation
    population = breed(survivors, config.populationSize);
  }

  return getBestArmy(population);
}
```

### 3.2 Armee-Gene

```typescript
interface ArmyGene {
  commanders: {
    quality: 'ordinary' | 'competent' | 'brilliant' | 'strategist';
    included: boolean;
    allied: boolean;
  }[];
  units: {
    type: string;           // "heavy-cavalry-impact"
    quality: 'mediocre' | 'ordinary' | 'elite';
    count: number;
    options: string[];      // ["armour", "impact"]
  }[];
  camp: 'standard' | 'fortified' | 'sacred';
}
```

---

## 4. Visualisierung (zukünftiges UI)

- **Tier-Liste**: Alle 82 Armeen als interaktives Grid
- **Matchup-Heatmap**: 82×82 Matrix mit Farbcodierung (grün=gut, rot=schlecht)
- **Armee-Vergleich**: Side-by-Side zweier Armeen mit simulierten Winrates
- **Trend-Analyse**: Wie ändert sich die Meta über Zeit?

---

> **Status dieser Datei:** Architektur-Konzept. Armeelisten-Simulation und Meta-Analyse sind Teil von Phase 19-20. Hängt von Headless-Mode (Phase 2c) und KI-Tiers (Phase 18-20) ab.

(End of file - total 121 lines)
