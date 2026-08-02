// === DETERMINISTIC RNG (ADR-010) ===
/**
 * Deterministischer RNG-Zustand.
 * - seed: Initialisierungs-Seed (String).
 * - sequence: Anzahl bereits verbrauchter Ziehungen.
 * Replay-Identität: gleicher seed + gleiche sequence ⇒ identischer nächster Wert (ADR-010).
 * @rule operational.testing-strategie.seeded-rng-algorithm
 */
export type SeededRng = {
  readonly seed: string;
  readonly sequence: number;
};

/**
 * Mulberry32-Inkrement: Jede Ziehung addiert diesen Wert zum 32-Bit-Zustand.
 * @rule operational.testing-strategie.seeded-rng-algorithm
 * @source facts/testing-strategie/operational.testing-strategie.seeded-rng-algorithm.json (currentSeed = currentSeed + 0x6D2B79F5 | 0)
 */
const RNG_INCREMENT = 0x6d2b79f5;

/**
 * 2^32 — Nenner für die [0,1)-Normalisierung des 32-Bit-Ausgangs.
 * @rule operational.testing-strategie.seeded-rng-algorithm
 * @source facts/testing-strategie/operational.testing-strategie.seeded-rng-algorithm.json (Ausgang ist uint32)
 */
const TWO_POW_32 = 4294967296;

/**
 * FNV-1a offset basis. Startwert des Seed-String-Hash.
 * DESIGN-ENTSCHEIDUNG (TIER 2): siehe hashSeed().
 * @source ADR-010 §Proposed Contract (RNG Session aus recorded seed initialisiert)
 */
const FNV_OFFSET_BASIS = 0x811c9dc5;

/**
 * FNV-1a prime. Multiplikator pro Zeichen.
 * DESIGN-ENTSCHEIDUNG (TIER 2): siehe hashSeed().
 * @source ADR-010 §Proposed Contract (RNG Session aus recorded seed initialisiert)
 */
const FNV_PRIME = 0x01000193;

/**
 * FNV-1a-32-Bit-Hash eines Seed-Strings → int32.
 * DESIGN-ENTSCHEIDUNG (TIER 2): Keine Quelle (ADR-010, Fact, Specs) definiert die
 * String→int32-Konversion des Seeds. ADR-010 §Proposed Contract verlangt nur eine
 * "recorded seed → immutable draw sequence"-Initialisierung ohne Entropie.
 * Seed ist laut SPEC_BRIEF_G0.md §G0-C3 ein String; FNV-1a liefert eine deterministische,
 * kollisionsarme 32-Bit-Konversion (kein Math.random, keine System-Entropie).
 * Dokumentation in GENERATED_SPECS.md erfolgt im [5]-CLEANUP-Schritt (ausserhalb der
 * G0-C3-ALLOWLIST — hier im Code verankert).
 * @source ADR-010 §Proposed Contract (seed → immutable draw sequence)
 */
function hashSeed(seed: string): number {
  let hash = FNV_OFFSET_BASIS;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, FNV_PRIME);
  }
  return hash;
}

/**
 * Erstellt einen initialen RNG-Zustand (sequence: 0) aus einem Seed-String.
 * Gleicher Seed ⇒ identische gesamte Sequenz. Pure function, kein Math.random().
 * @rule operational.testing-strategie.seeded-rng-algorithm
 * @source ADR-010 §Proposed Contract (RNG Session aus recorded seed initialisiert)
 */
export function createSeededRng(seed: string): SeededRng {
  return { seed, sequence: 0 };
}

/**
 * Berechnet den rohen uint32-Mulberry32-Ausgang einer Ziehung (immutable, ohne State-Mutation).
 * Fact-Algorithmus ist iterativ: `currentSeed = currentSeed + INCREMENT | 0` läuft VOR jedem
 * Mix — die k-te Ziehung (k ab 1) nutzt also `hashSeed + k*INCREMENT` (mod 2^32).
 * Das Sequence-Modell bildet das exakt ab: Ziehung bei `sequence` nutzt `sequence + 1`.
 * DESIGN-ENTSCHEIDUNG (TIER 2): immutables Sequence-Modell statt iterativer Mutation —
 * von SPEC_BRIEF_G0.md §G0-C3 erzwungen ("immutable (neues SeededRng-Objekt)") und
 * ADR-010-konform ("resolver receives only the ordered random inputs").
 * Dokumentation in GENERATED_SPECS.md via [5] CLEANUP.
 * @rule operational.testing-strategie.seeded-rng-algorithm
 * @source facts/testing-strategie/operational.testing-strategie.seeded-rng-algorithm.json (Algorithmus: Mulberry32, iterativer Advance vor dem Mix)
 */
function nextUint32(rng: SeededRng): { uint32: number; nextRng: SeededRng } {
  // 32-Bit-Zustand der (sequence+1)-ten Ziehung: (hashSeed + (sequence+1) * INCREMENT) mod 2^32.
  const state = (hashSeed(rng.seed) + Math.imul(rng.sequence + 1, RNG_INCREMENT)) | 0;

  // Mulberry32-Mischung — Fact-Algorithmus Zeile für Zeile.
  let t = state;
  t = Math.imul(t ^ (t >>> 15), 1 | t);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;

  const uint32 = (t ^ (t >>> 14)) >>> 0;
  return { uint32, nextRng: { seed: rng.seed, sequence: rng.sequence + 1 } };
}

/**
 * Nächster deterministischer Wert in [0, 1) — Mulberry32 (ADR-010).
 * uint32-Ausgang normalisiert durch 2^32. Immutable: gibt ein NEUES SeededRng-Objekt
 * mit sequence + 1 zurück, mutiert die Eingabe nicht.
 * @rule operational.testing-strategie.seeded-rng-algorithm
 * @source facts/testing-strategie/operational.testing-strategie.seeded-rng-algorithm.json (uint32-Ausgang / 2^32)
 */
export function nextRandom(rng: SeededRng): { value: number; nextRng: SeededRng } {
  const { uint32, nextRng } = nextUint32(rng);
  return { value: uint32 / TWO_POW_32, nextRng };
}

/**
 * W6-Ergebnis (1–6) EXAKT nach Fact-Formel: `((t ^ t >>> 14) >>> 0) % 6 + 1` —
 * Modulo-Bucket-Zuordnung auf dem rohen 32-Bit-Ausgang (NICHT Skalierung über [0,1)).
 * Immutable: gibt ein NEUES SeededRng-Objekt zurück, mutiert die Eingabe nicht.
 * @rule operational.testing-strategie.seeded-rng-algorithm
 * @source facts/testing-strategie/operational.testing-strategie.seeded-rng-algorithm.json (return ((t ^ t >>> 14) >>> 0) % 6 + 1)
 */
export function rollD6(rng: SeededRng): { result: number; nextRng: SeededRng } {
  const { uint32, nextRng } = nextUint32(rng);
  return { result: (uint32 % 6) + 1, nextRng };
}

// === DIAGNOSTICS ===
/**
 * Ergebnis einer Engine-Validierung. Engine-Funktionen liefern NIE boolean/undefined
 * für erwartete Fehler — immer DiagnosticsResult (module-schema §Diagnostics).
 * @source specs/02-architektur/module-schema.md §Diagnostics
 */
export type DiagnosticsResult = {
  readonly ok: boolean;
  readonly diagnostics: readonly Diagnostic[];
};

/**
 * Einzelne Regel-Diagnose.
 * @source specs/02-architektur/module-schema.md §Diagnostics
 */
export type Diagnostic = {
  readonly severity: 'error' | 'warning' | 'info';
  readonly code: string;
  readonly message: string;
  readonly rule?: string;
};

/**
 * Erfolgs-Factory: ok=true, leere Diagnostics-Liste.
 * @source specs/02-architektur/module-schema.md §Diagnostics (okResult())
 */
export function okResult(): DiagnosticsResult {
  return { ok: true, diagnostics: [] };
}

/**
 * Fehler-Factory: ok=false mit den übergebenen Diagnostics (unverändert übernommen, keine Mutation).
 * @source specs/02-architektur/module-schema.md §Diagnostics (failResult())
 */
export function failResult(diagnostics: Diagnostic[]): DiagnosticsResult {
  return { ok: false, diagnostics };
}
