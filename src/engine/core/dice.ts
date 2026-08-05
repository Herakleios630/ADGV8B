import type { SeededRng } from './rng';
import { nextRandom, rollD6 } from './rng';

/**
 * Ergebnis eines einzelnen Würfelwurfs.
 * - result: Augenzahl (1..sides, bei 2D6 die Summe 2..12)
 * - nextRng: NEUES SeededRng mit inkrementierter sequence — Eingabe wird nicht mutiert.
 * @source AGENTS.md Constraint 9 (deterministisches RNG, seeded, injiziert)
 * @source SPEC_BRIEF_G3.md §G3a-B
 */
export type DiceResult = {
  readonly result: number;
  readonly nextRng: SeededRng;
};

/**
 * Gemeinsame Würfel-Infrastruktur (ADR-010-konform).
 * Wrappt die SeededRng/rollD6-Primitive aus rng.ts.
 * Injizierbar via Dependency Injection für Setup-/CP-/Shooting-/Melee-Resolver.
 * @source AGENTS.md Constraint 9 (deterministisch, seeded, injiziert)
 * @source SPEC_BRIEF_G3.md §G3a-B
 */
export type DiceEngine = {
  /** 1D6 (1–6). Wrappt existierendes rollD6 aus rng.ts. */
  readonly roll1D6: (rng: SeededRng) => DiceResult;
  /** 2D6 (2–12). Zwei unabhängige rollD6-Aufrufe, Ergebnisse summiert. */
  readonly roll2D6: (rng: SeededRng) => DiceResult;
  /** Custom D<N> (1–sides). Generischer Würfel via nextRandom → Skalierung auf 1..sides. */
  readonly rollCustom: (rng: SeededRng, sides: number) => DiceResult;
};

/**
 * Default-Implementierung der DiceEngine — pure, immutable.
 * Jede Methode liefert ein NEUES SeededRng, das Eingabe-RNG bleibt unverändert.
 * @source AGENTS.md Constraint 9 (deterministisch, seeded, injiziert)
 * @source SPEC_BRIEF_G3.md §G3a-B
 */
export const diceEngine: DiceEngine = {
  roll1D6: (rng) => rollD6(rng),
  roll2D6: (rng) => {
    const first = rollD6(rng);
    const second = rollD6(first.nextRng);
    return { result: first.result + second.result, nextRng: second.nextRng };
  },
  rollCustom: (rng, sides) => {
    const { value, nextRng } = nextRandom(rng);
    return { result: Math.floor(value * sides) + 1, nextRng };
  },
};
