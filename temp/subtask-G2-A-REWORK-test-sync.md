# REWORK TASK CARD — G2-A-REWORK1: game-state.test.ts Assertion-Sync

@gate: G2
@subtask: G2-A-REWORK1
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@rework-for: G2-A (Domain Types + Manifest)

---

## REWORK-BEFUND (Warum diese Rework-Card)

G2-A hat `src/state/game-state.ts` korrekt geändert:
- `CAPABILITY_MANIFEST.capabilities['army-selection']` → `'playable'` (Zeile 17)
- `createInitialState()` → `players: [{ id: 'P1', ...}, { id: 'P2', ...}]` (Zeilen 58–61)

**`src/state/__tests__/game-state.test.ts` war in der G2-A-ALLOWLIST gesperrt** — die Datei gehört zu G2-C. Zwei bestehende Assertions aus G1/G0 brechen jetzt, weil sie noch den alten State erwarten:

| # | Zeile | Betroffene Assertion | IST (bricht) | SOLL (nach G2-A) |
|---|:---:|---|---|---|
| **B1** | 36 | `expect(state.players).toEqual([])` | Leeres Array erwartet | `[{ id: 'P1', name: 'Spieler 1', armyId: null }, { id: 'P2', name: 'Spieler 2', armyId: null }]` |
| **B2** | 169–173 | `otherEntries.filter(id !== 'start').length = 12` + Loop `∀ state === 'placeholder'` | Alle 12 non-start = placeholder | 11 placeholder + 1 playable (`army-selection`) |

**Kein G2-A-Fehler:** Diese Testdatei war bewusst ausgeschlossen. Dies ist eine atomare Sync-Rework-Card, die NUR diese Testdatei nachzieht.

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | Status |
|-----------|------|-------|:------:|
| Kontext-Tokens (geschätzt) | ~8K | ~32K | ✅ |
| Output-Zeilen (nur Test-Datei) | ~5 Z geändert | ~200 Z | ✅ |
| Features | 1 (Test-Sync) | ≤2 | ✅ |
| Source-Dateien (Logik) | 1 Test-Datei | — | ✅ |
| Reviewer-Domänen | 1 (@code-reviewer) | — | ✅ |

---

## QUELLEN

| # | Quelle | Relevanz |
|---|--------|----------|
| 1 | `SPEC_BRIEF_G2.md` §G2-A (Ziel, Manifest-Update, createInitialState) | Definiert Soll-Zustand: `army-selection: 'playable'`, 2 Players |
| 2 | `GATE_PLAN_G2.md` §G2-A (Manifest + Init-Änderungen) | `CAPABILITY_MANIFEST` + `createInitialState` Änderungen |
| 3 | `GATE_PLAN_G2.md` §IST-Code-Abgleich | `CAPABILITY_MANIFEST` hatte `'army-selection': 'placeholder'` VOR G2-A |
| 4 | `src/state/game-state.ts` (IST-Stand nach G2-A) | Zeilen 16–17 (Manifest), 58–61 (players) — autoritative Wahrheit |
| 5 | `specs/04-product/capability-states.md` §1–§2 | placeholder→playable Transition |

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Typ | Aktion | IST-Zeilen | SOLL-Zeilen | Δ |
|-------|-----|--------|:---:|:---:|:---:|
| `src/state/__tests__/game-state.test.ts` | Test (Limit 200 Z) | ÄNDERN | 179 | ~179 | ~0 |

### ERWARTETE EXPORTE/SCHLUESSEL

**Diese Datei exportiert nichts** (Test-Datei). Bestehende `describe`/`it`-Blöcke bleiben erhalten. Nur zwei Assertions werden synchronisiert.

### ERLAUBTE NEBENPRODUKTE

- **Keine.** Es werden KEINE neuen Dateien erstellt. Nur `src/state/__tests__/game-state.test.ts` wird geändert.

### ERWARTETE AENDERUNGEN

**NUR `src/state/__tests__/game-state.test.ts` — exakt zwei Assertion-Blöcke:**

#### Änderung 1: `players`-Assertion (Zeile 36)

```ts
// VORHER (bricht — erwartet leeres Array, G2-A liefert 2 Players)
    expect(state.players).toEqual([]);

// NACHER
    expect(state.players).toEqual([
      { id: 'P1', name: 'Spieler 1', armyId: null },
      { id: 'P2', name: 'Spieler 2', armyId: null },
    ]);
```

#### Änderung 2: `CAPABILITY_MANIFEST`-Test (Zeilen 165–174)

```ts
// VORHER (bricht — erwartet 12 placeholder, G2-A hat army-selection playable)
  it('enthaelt exakt 13 Capabilities: start playable, 12 placeholder', () => {
    const capabilities = CAPABILITY_MANIFEST.capabilities;
    expect(Object.keys(capabilities)).toHaveLength(13);
    expect(capabilities['start']).toBe('playable');
    const otherEntries = Object.entries(capabilities).filter(([id]) => id !== 'start');
    expect(otherEntries).toHaveLength(12);
    for (const [, state] of otherEntries) {
      expect(state).toBe('placeholder');
    }
  });

// NACHER
  it('enthaelt exakt 13 Capabilities: start + army-selection playable, 11 placeholder', () => {
    const capabilities = CAPABILITY_MANIFEST.capabilities;
    expect(Object.keys(capabilities)).toHaveLength(13);
    expect(capabilities['start']).toBe('playable');
    expect(capabilities['army-selection']).toBe('playable');
    const placeholderEntries = Object.entries(capabilities).filter(
      ([id]) => id !== 'start' && id !== 'army-selection'
    );
    expect(placeholderEntries).toHaveLength(11);
    for (const [, state] of placeholderEntries) {
      expect(state).toBe('placeholder');
    }
  });
```

**KEINE weiteren Änderungen.** Insbesondere:
- `rulesetReleaseId`-Test (Zeile 176–178) bleibt UNVERÄNDERT
- Alle `reduceAppState`-Tests (Zeilen 41–129) bleiben UNVERÄNDERT (NAVIGATE_TO `'army-selection'` → Identity war G1-Verhalten, G2-C ändert das — NICHT hier)
- Alle Selector-Tests (Zeilen 131–162) bleiben UNVERÄNDERT

### ALLOWLIST (exakt — NUR dieser Pfad)

```
src/state/__tests__/game-state.test.ts
```

**KEINE weiteren Dateien.** Insbesondere NICHT:
- `src/domain/types.ts` (G2-A done, unverändert)
- `src/state/game-state.ts` (G2-A done, unverändert)
- `src/domain/__tests__/types.test.ts` (G2-A done, unverändert)
- `src/main.ts` (gehört zu G2-E)
- `src/engine/army/roster-loader.ts` (gehört zu G2-B)
- `data/prebuilt-armies/*` (Read-only)
- `schemas/`, `contracts/`, `specs/` (Spec-Artefakte)
- `package.json`, `tsconfig.json`, `vitest.config.ts`

---

## RELEVANTE CHECKS

| Check | Wer? | Kriterium |
|-------|------|-----------|
| `npm run typecheck` | @code-reviewer | 0 Fehler (I2) |
| `npm test` — game-state.test.ts | @code-reviewer | 100% grün (I3), ALLE 16 Tests (2 geändert + 14 bestehende) |
| `npm test` — Gesamtsuite | @code-reviewer | 100% grün, kein bestehender Test bricht |
| Dateigrößen | @code-reviewer | game-state.test.ts ≤200 Z (IST: 179 Z, SOLL: ~179 Z) |
| Keine toten Code-Pfade (I6) | @code-reviewer | Keine ungenutzten Variablen/Imports |

---

## REVIEWER-LISTE

| Reviewer | Erforderlich? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ | tsc, tests, 200-Z-Limit, bestehende Tests unversehrt |
| @rules-reviewer | ❌ | Keine `@rule factId`-Referenzen; reine Assertion-Synchronisation |
| @game-designer | ❌ | Kein UI-Code |
| @visual-artist | ❌ | Kein DOM/CSS-Code |

---

## DEFINITION OF DONE

- [ ] `npm run typecheck` = 0 Fehler
- [ ] `npm test` = 100% grün (ALLE 16 game-state.test.ts Tests + ALLE types.test.ts Tests + alle anderen)
- [ ] Assertion B1 (players) erwartet `[{...P1}, {...P2}]` statt `[]`
- [ ] Assertion B2 (Capability-Manifest) erwartet 11 placeholder + 2 playable (start, army-selection)
- [ ] `rulesetReleaseId`-Test unverändert ✅
- [ ] Alle `reduceAppState`-Tests unverändert ✅
- [ ] Keine neuen Dateien ausserhalb ALLOWLIST
- [ ] Datei ≤200 Zeilen
