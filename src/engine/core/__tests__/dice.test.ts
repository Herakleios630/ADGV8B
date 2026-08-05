import { describe, expect, it } from 'vitest';

import { diceEngine } from '../dice';
import type { DiceEngine } from '../dice';
import { createSeededRng } from '../rng';
import type { SeededRng } from '../rng';

describe('roll1D6 (Test 1)', () => {
  it('alle Ergebnisse in [1, 6] über 100 Würfe, sequence +1', () => {
    let rng = createSeededRng('dice-1d6');
    for (let i = 0; i < 100; i++) {
      const { result, nextRng } = diceEngine.roll1D6(rng);
      expect(result).toBeGreaterThanOrEqual(1);
      expect(result).toBeLessThanOrEqual(6);
      expect(nextRng.sequence).toBe(rng.sequence + 1);
      rng = nextRng;
    }
  });
});

describe('roll2D6 (Tests 2 + 7)', () => {
  it('alle Ergebnisse in [2, 12] über 100 Würfe', () => {
    let rng = createSeededRng('dice-2d6');
    for (let i = 0; i < 100; i++) {
      const { result, nextRng } = diceEngine.roll2D6(rng);
      expect(result).toBeGreaterThanOrEqual(2);
      expect(result).toBeLessThanOrEqual(12);
      rng = nextRng;
    }
  });

  it('sequence springt um 2 (zwei rollD6-Aufrufe)', () => {
    const rng = createSeededRng('dice-2d6-seq');
    expect(rng.sequence).toBe(0);
    const { nextRng } = diceEngine.roll2D6(rng);
    expect(nextRng.sequence).toBe(2);
  });
});

describe('rollCustom (Tests 3 + 8)', () => {
  it('alle Ergebnisse in [1, 10] über 100 Würfe, sequence +1', () => {
    let rng = createSeededRng('dice-custom');
    for (let i = 0; i < 100; i++) {
      const { result, nextRng } = diceEngine.rollCustom(rng, 10);
      expect(result).toBeGreaterThanOrEqual(1);
      expect(result).toBeLessThanOrEqual(10);
      expect(nextRng.sequence).toBe(rng.sequence + 1);
      rng = nextRng;
    }
  });

  it('Edge: rollCustom(rng, 1) liefert immer 1', () => {
    let rng = createSeededRng('dice-custom-1');
    for (let i = 0; i < 50; i++) {
      const { result, nextRng } = diceEngine.rollCustom(rng, 1);
      expect(result).toBe(1);
      rng = nextRng;
    }
  });
});

describe('Determinismus + Immutability (Tests 4 + 5)', () => {
  it('gleicher Seed + gleiche Sequenz → identische Ergebnisse', () => {
    const run = (seed: string): number[] => {
      let rng = createSeededRng(seed);
      const results: number[] = [];
      for (let i = 0; i < 5; i++) {
        const { result, nextRng } = diceEngine.roll1D6(rng);
        results.push(result);
        rng = nextRng;
      }
      return results;
    };
    expect(run('determinism')).toEqual(run('determinism'));
  });

  it('Eingabe-RNG nach Aufruf unverändert', () => {
    const rng = createSeededRng('immutable');
    const copy = { ...rng };
    diceEngine.roll1D6(rng);
    expect(rng).toEqual(copy);
  });
});

describe('Dependency Injection (Test 6)', () => {
  it('DiceEngine als Parameter injizierbar + aufrufbar', () => {
    const rollTwice = (engine: DiceEngine, rng: SeededRng): number => {
      const first = engine.roll1D6(rng);
      const second = engine.roll1D6(first.nextRng);
      return first.result + second.result;
    };
    const result = rollTwice(diceEngine, createSeededRng('di-test'));
    expect(result).toBeGreaterThanOrEqual(2);
    expect(result).toBeLessThanOrEqual(12);
  });
});
