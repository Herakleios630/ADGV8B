import { describe, expect, it } from 'vitest';

import { createSeededRng, failResult, nextRandom, okResult, rollD6 } from '../rng';
import type { Diagnostic } from '../rng';

describe('createSeededRng', () => {
  it('erstellt RNG aus Seed-String mit sequence 0', () => {
    expect(createSeededRng('test')).toEqual({ seed: 'test', sequence: 0 });
  });

  it('ist deterministisch: gleicher Seed ⇒ identisches initiales Objekt', () => {
    expect(createSeededRng('abc')).toEqual(createSeededRng('abc'));
  });

  it('akzeptiert leeren Seed-String', () => {
    expect(createSeededRng('').sequence).toBe(0);
  });

  it('unterscheidet verschiedene Seeds im initialen Zustand', () => {
    expect(createSeededRng('abc').seed).not.toBe(createSeededRng('abd').seed);
  });
});

describe('nextRandom', () => {
  it('liefert Werte in [0, 1) über 100 Ziehungen', () => {
    let rng = createSeededRng('range-test');
    for (let i = 0; i < 100; i++) {
      const { value, nextRng } = nextRandom(rng);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
      rng = nextRng;
    }
  });

  it('gleicher Seed ⇒ identische 5er-Sequenz', () => {
    const run = (seed: string): number[] => {
      let rng = createSeededRng(seed);
      const values: number[] = [];
      for (let i = 0; i < 5; i++) {
        const { value, nextRng } = nextRandom(rng);
        values.push(value);
        rng = nextRng;
      }
      return values;
    };
    expect(run('abc')).toEqual(run('abc'));
  });

  it('ist immutable: mutiert das Eingabe-RNG nicht', () => {
    const rng = createSeededRng('immutable');
    const before = { ...rng };
    nextRandom(rng);
    expect(rng).toEqual(before);
  });

  it('inkrementiert sequence um 1 und behält den Seed', () => {
    const rng = createSeededRng('seq');
    const { nextRng } = nextRandom(rng);
    expect(nextRng.sequence).toBe(rng.sequence + 1);
    expect(nextRng.seed).toBe(rng.seed);
  });

  it('liefert ab sequence 0 dieselbe erste Ziehung (Replay-Identität, ADR-010)', () => {
    expect(nextRandom(createSeededRng('replay')).value).toBe(
      nextRandom(createSeededRng('replay')).value
    );
  });

  it('entspricht exakt der Fact-Referenzsequenz für Seed "abc" (erste 5 Werte)', () => {
    // Referenzwerte aus literaler Umsetzung des autoritativen Facts
    // operational.testing-strategie.seeded-rng-algorithm (Mulberry32, Advance vor Mix).
    let rng = createSeededRng('abc');
    const values: number[] = [];
    for (let i = 0; i < 5; i++) {
      const { value, nextRng } = nextRandom(rng);
      values.push(value);
      rng = nextRng;
    }
    expect(values).toEqual([
      0.5166419988963753, 0.6596221292857081, 0.0018796597141772509, 0.8993499737698585,
      0.7205349628347903,
    ]);
  });
});

describe('rollD6', () => {
  it('alle Ergebnisse in [1, 6] über 100 Würfe', () => {
    let rng = createSeededRng('d6-test');
    for (let i = 0; i < 100; i++) {
      const { result, nextRng } = rollD6(rng);
      expect(result).toBeGreaterThanOrEqual(1);
      expect(result).toBeLessThanOrEqual(6);
      rng = nextRng;
    }
  });

  it('gleicher Seed ⇒ identische D6-Sequenz', () => {
    const run = (seed: string): number[] => {
      let rng = createSeededRng(seed);
      const results: number[] = [];
      for (let i = 0; i < 20; i++) {
        const { result, nextRng } = rollD6(rng);
        results.push(result);
        rng = nextRng;
      }
      return results;
    };
    expect(run('d6-test')).toEqual(run('d6-test'));
  });

  it('ist immutable und inkrementiert sequence', () => {
    const rng = createSeededRng('d6-seq');
    const { result, nextRng } = rollD6(rng);
    expect(result).toBeGreaterThanOrEqual(1);
    expect(nextRng.sequence).toBe(rng.sequence + 1);
    expect(rng.sequence).toBe(0);
  });

  it('entspricht exakt der Fact-Referenzsequenz für Seed "d6-test" (erste 5 Würfe)', () => {
    // Referenzwerte aus literaler Umsetzung des autoritativen Facts:
    // return ((t ^ t >>> 14) >>> 0) % 6 + 1 (Modulo-Bucket, nicht Skalierung).
    let rng = createSeededRng('d6-test');
    const results: number[] = [];
    for (let i = 0; i < 5; i++) {
      const { result, nextRng } = rollD6(rng);
      results.push(result);
      rng = nextRng;
    }
    expect(results).toEqual([6, 4, 3, 5, 6]);
  });
});

describe('Diagnostics', () => {
  it('okResult().ok ist true mit leerer Diagnostics-Liste', () => {
    const result = okResult();
    expect(result.ok).toBe(true);
    expect(result.diagnostics).toEqual([]);
  });

  it('failResult([...]).ok ist false', () => {
    const diagnostic: Diagnostic = {
      severity: 'error',
      code: 'zoc-blocked',
      message: 'Zielposition ist in feindlicher ZOC',
    };
    expect(failResult([diagnostic]).ok).toBe(false);
  });

  it('failResult mit mehreren Diagnostics: Länge entspricht Input, alle Felder erhalten', () => {
    const diagnostics: Diagnostic[] = [
      { severity: 'error', code: 'a', message: 'Fehler A' },
      { severity: 'warning', code: 'b', message: 'Warnung B', rule: 'rule-b' },
      { severity: 'info', code: 'c', message: 'Info C' },
    ];
    const result = failResult(diagnostics);
    expect(result.ok).toBe(false);
    expect(result.diagnostics).toHaveLength(3);
    expect(result.diagnostics[0]).toEqual({ severity: 'error', code: 'a', message: 'Fehler A' });
    expect(result.diagnostics[1]).toEqual({
      severity: 'warning',
      code: 'b',
      message: 'Warnung B',
      rule: 'rule-b',
    });
    expect(result.diagnostics[2]).toEqual({ severity: 'info', code: 'c', message: 'Info C' });
  });
});
