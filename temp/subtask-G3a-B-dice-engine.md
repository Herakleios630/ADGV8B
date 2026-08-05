# TASK CARD — G3a-B: Dice-Engine

@gate: G3a
@subtask: G3a-B
@version: 1
@generated: 2026-08-05
@profile: STATE_MACHINE
@worker: @worker-pro (neue Engine-Domain)

---

## §SPEC_BRIEF (siehe SPEC_BRIEF_G3.md §G3a-B)

| Kategorie | Referenz |
|-----------|----------|
| **Specs** | `AGENTS.md` Constraint 9 (deterministisches RNG, seeded, injiziert); `data-flow.md` §1 (Pure Functions im Engine-Layer) |
| **Facts** | Keine @rule factIds — reine Infrastruktur-Komponente, nutzt bestehendes `SeededRng`/`rollD6` aus `rng.ts` |
| **Daten** | Keine |
| **IST-Code** | `src/engine/core/rng.ts` (157 Z): `SeededRng`, `rollD6()`, `nextRandom()`, `DiagnosticsResult` — NICHT ÄNDERN. Dice-Engine WRAPT diese, fügt `roll2D6()`, `rollCustom()` und injizierbares Interface hinzu |
| **[0.86]-Sync** | (1) Gemeinsame Dice-Engine (seeded & injiziert), 3D-Würfel = PASS_2, Schnittstellen für G4+ (CP/Shooting/Melee) |

---

## §Feature — Gemeinsame Würfel-Infrastruktur (1 Feature)

Baut eine injizierbare, immutable `DiceEngine` oberhalb des bestehenden `rng.ts`.
**WRAPT** die existierenden `rollD6`/`createSeededRng`/`SeededRng`-Typen — KEINE Änderung an `rng.ts`.
Die Engine wird als Dependency in Setup-, CP-, Shooting- und Melee-Resolver injiziert.

---

## §BASELINE

### ERWARTETE DATEIEN

| Datei | Status | Limit |
|-------|:---:|:---:|
| `src/engine/core/dice.ts` | NEU | ≤100 Zeilen |
| `src/engine/core/__tests__/dice.test.ts` | NEU | ≤100 Zeilen |

### ERWARTETE EXPORTE/SCHLÜSSEL (dice.ts)

| Export | Typ | Beschreibung |
|--------|-----|-------------|
| `DiceEngine` | `type` / `interface` | Injizierbarer Funktionstyp für DI. Enthält `roll1D6`, `roll2D6`, `rollCustom`. |
| `diceEngine` | `const DiceEngine` (oder `createDiceEngine(): DiceEngine`) | Konkrete Default-Implementierung. Wrappt `rollD6` aus `rng.ts`. |
| `roll1D6` | (Member von DiceEngine) | `(rng: SeededRng) => { result: 1..6; nextRng: SeededRng }` |
| `roll2D6` | (Member von DiceEngine) | `(rng: SeededRng) => { result: 2..12; nextRng: SeededRng }` |
| `rollCustom` | (Member von DiceEngine) | `(rng: SeededRng, sides: number) => { result: 1..sides; nextRng: SeededRng }` |

**Export-Validierung:** `Select-String` auf `export type DiceEngine`, `export const diceEngine` (oder äquivalent), `roll1D6`, `roll2D6`, `rollCustom`.

### ERLAUBTE NEBENPRODUKTE

- `src/engine/core/__tests__/dice.test.ts` (Test-Datei — PFLICHT)

### ERWARTETE ÄNDERUNGEN

- **NEU `src/engine/core/dice.ts`:** `DiceEngine`-Interface + Default-Implementierung. Importiert `SeededRng`, `rollD6`, `createSeededRng` aus `../rng`. KEIN Re-Export von rng.ts-Symbolen (kein Barrel).
- **NEU `src/engine/core/__tests__/dice.test.ts`:** Vitest-Tests für alle drei Würfel-Methoden + DI + Determinismus + Immutability.

### ALLOWLIST (exakte Pfade)

```
src/engine/core/dice.ts                   (NEU — NUR diese Engine-Datei)
src/engine/core/__tests__/dice.test.ts    (NEU — NUR dieser Test)
```

**KEINE Änderung an:**
- `src/engine/core/rng.ts` (BESTEHEND — NICHT ANFASSEN)
- `src/domain/types.ts` (G3a-A-Domäne)
- `src/constants/` (nicht relevant)
- `package.json`, `tsconfig.json`, `vitest.config.ts` (kein Config-Touch nötig)

### CHECKS (Worker führt VOR "done" aus)

| # | Check | Befehl |
|---|-------|--------|
| C1 | TypeScript kompiliert | `npx tsc --noEmit` (oder `npm run typecheck`) |
| C2 | Tests 100% grün | `npx vitest run src/engine/core/__tests__/dice.test.ts` |
| C3 | Dateigröße dice.ts ≤100 Z | `Get-Content` + Zeilenzahl |
| C4 | Dateigröße test ≤100 Z | `Get-Content` + Zeilenzahl |
| C5 | rng.ts unverändert | `git diff -- src/engine/core/rng.ts` (KEIN Output) |
| C6 | Keine Fremddateien modifiziert | `git status` zeigt NUR dice.ts + dice.test.ts |
| C7 | Keine zirkulären Imports | Manuelle Prüfung: dice.ts importiert nur aus `../rng` |

### REVIEWER-LISTE (nach Workspace-Verifikation)

| Reviewer | Benötigt? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ JA | IMMER (tsc, tests, File-Limits, Immutability, Imports) |
| **@rules-reviewer** | ❌ NEIN | Keine @rule factIds im Code |
| **@game-designer** | ❌ NEIN | Kein UI-Code |
| **@visual-artist** | ❌ NEIN | Kein DOM/CSS-Code |

**NUR @code-reviewer** wird nach erfolgreicher Workspace-Verifikation delegiert.

---

## §Abhängigkeiten

| Abhängigkeit | Status |
|-------------|--------|
| G3a-A (Domain-Types) | VORAUSSETZUNG — `SeededRng` existiert bereits in `rng.ts`. Ein optionaler `DiceResult`-Type kann inline in dice.ts definiert werden, falls G3a-A ihn nicht bereitstellt. |
| `src/engine/core/rng.ts` | LIEST (importiert `SeededRng`, `rollD6`, `createSeededRng`) — NICHT ÄNDERN |

---

## §Implementierungs-Vorgaben

### DiceEngine Interface

```typescript
import type { SeededRng } from '../rng';
import { rollD6 } from '../rng';

/**
 * Gemeinsame Würfel-Infrastruktur (ADR-010-konform).
 * Wrappt die SeededRng/rollD6-Primitive aus rng.ts.
 * Injizierbar via Dependency Injection für Setup-/CP-/Shooting-/Melee-Resolver.
 * @source AGENTS.md Constraint 9 (deterministisch, seeded, injiziert)
 * @source SPEC_BRIEF_G3.md §G3a-B
 */
export type DiceEngine = {
  /** 1D6 (1–6). Wrappt existierendes rollD6 aus rng.ts. */
  readonly roll1D6: (rng: SeededRng) => { result: number; nextRng: SeededRng };
  /** 2D6 (2–12). Zwei unabhängige rollD6-Aufrufe, Ergebnisse summiert. */
  readonly roll2D6: (rng: SeededRng) => { result: number; nextRng: SeededRng };
  /** Custom D<N> (1–sides). Generischer Würfel auf Basis nextRandom → Skalierung. */
  readonly rollCustom: (rng: SeededRng, sides: number) => { result: number; nextRng: SeededRng };
};
```

### Default-Implementierung

```typescript
export const diceEngine: DiceEngine = {
  roll1D6: (rng) => rollD6(rng),
  roll2D6: (rng) => {
    const first = rollD6(rng);
    const second = rollD6(first.nextRng);
    return { result: first.result + second.result, nextRng: second.nextRng };
  },
  rollCustom: (rng, sides) => {
    // Nutzt nextRandom für [0,1) → skaliert auf 1..sides
    // ...
  },
};
```

**Wichtig:**
- `rollCustom` MUSS den gleichen deterministischen Pfad nutzen (via `nextRandom` aus `rng.ts` oder `rollD6`-Äquivalent).
- ALLE Methoden sind **immutable**: Eingabe-`rng` wird nicht mutiert, neues `SeededRng` wird returned.
- `DiceEngine` ist ein **Interface-Typ** (reiner Vertrag), `diceEngine` ist die **Default-Instanz**.

---

## §Test-Szenarien (dice.test.ts)

| # | Test | Erwartung |
|---|------|-----------|
| 1 | `diceEngine.roll1D6(rng)` über 100 Würfe | Jedes Ergebnis in [1, 6]; `nextRng.sequence = rng.sequence + 1` |
| 2 | `diceEngine.roll2D6(rng)` über 100 Würfe | Jedes Ergebnis in [2, 12]; `nextRng.sequence = rng.sequence + 2` |
| 3 | `diceEngine.rollCustom(rng, 10)` über 100 Würfe | Jedes Ergebnis in [1, 10]; sequence inkrementiert um 1 |
| 4 | Deterministisch: gleicher Seed + gleiche Aufrufsequenz → identische Ergebnisse | Zwei identische Sequenzen (Seed + 5× roll1D6) geben gleiche Arrays |
| 5 | Immutable: Eingabe-RNG nach Aufruf unverändert | `const copy = {...rng}; diceEngine.roll1D6(rng); expect(rng).toEqual(copy)` |
| 6 | DI: `DiceEngine` als Parameter einer Testfunktion übergeben + aufrufen | `function rollTwice(engine: DiceEngine, rng: SeededRng)` kompiliert + funktioniert |
| 7 | `roll2D6` ruft `rollD6` zweimal auf (sequence springt um 2) | `rng.sequence = 0` → `roll2D6(rng)` → `nextRng.sequence = 2` |
| 8 | Edge: `rollCustom(rng, 1)` | Ergebnis immer 1 |

**Test-Framework:** Vitest (`import { describe, expect, it } from 'vitest'`).
**Import-Pfad:** `import { diceEngine } from '../dice'` + `import { createSeededRng } from '../rng'`.

---

## §SELBSTCHECK (vor Abgabe)

| Check | Ergebnis |
|-------|:---:|
| ☐ `DiceEngine`-Type exportiert? | ⬜ |
| ☐ `diceEngine`-Instanz (oder Factory) exportiert? | ⬜ |
| ☐ `roll1D6`, `roll2D6`, `rollCustom` implementiert? | ⬜ |
| ☐ Wrappt `rng.ts` OHNE es zu ändern? | ⬜ |
| ☐ Immutable (Eingabe-rng nicht mutiert)? | ⬜ |
| ☐ `DiceEngine` als Funktionstyp für DI verwendbar? | ⬜ |
| ☐ Keine @rule factIds? | ⬜ |
| ☐ dice.ts ≤100 Zeilen? | ⬜ |
| ☐ test ≤100 Zeilen? | ⬜ |
| ☐ 8 Tests definiert (1–8)? | ⬜ |
| ☐ Vitest, nicht node:test? | ⬜ |
| ☐ Keine DOM-Imports, keine UI-Imports? | ⬜ |
