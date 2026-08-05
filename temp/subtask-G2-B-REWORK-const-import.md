# REWORK TASK CARD — G2-B: Hardcodierte Konstanten in validateRoster() durch Imports ersetzen

@gate: G2
@subtask: G2-B-REWORK-const-import
@version: 1
@generated: 2026-08-03
@rework: true
@rework-source: code-reviewer — hardcoded 200/3-Werte statt POINTS_PER_ARMY/CORPS_PER_ARMY
@profile: UI_PRODUCT

---

## REWORK-GRUND

@code-reviewer-Finding: `validateRoster()` in `src/engine/army/roster-loader.ts` verwendet
hardcodierte numerische Literale `200` und `3`, obwohl die Konstanten `POINTS_PER_ARMY`
und `CORPS_PER_ARMY` seit G1 in `src/constants/standard-200.ts` definiert und via Barrel
`src/constants/index.ts` exportiert sind.

Die bestehenden sechs Roster-Daten sind valide (alle haben `points: 200` und `corps.length: 3`).
Der Code funktioniert aktuell korrekt — aber jede zukünftige Änderung am Standard-200-Format
(anderer Punktwert, andere Corps-Anzahl) würde übersehene hardcodierte Werte hinterlassen.
Dieses Rework eliminiert die Single-Source-of-Truth-Verletzung.

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | Status |
|-----------|------|-------|:------:|
| Kontext-Tokens (geschätzt) | ~8K | ~32K | ✅ |
| Output-Zeilen | ~10 (nur Änderungen in 1 Datei) | ≤200 | ✅ |
| Features | 1 (Konstanten-Import + Literal-Ersetzung) | ≤2 | ✅ |
| Engine-Source-Dateien | 1 | 1 | ✅ |
| Reviewer-Domänen | 1 (@code-reviewer, da reiner Refactor ohne @rule-Änderung) | — | ✅ |

---

## ATOMAR-GRENZEN (Constraint #11)

- **1 Engine-Datei:** `src/engine/army/roster-loader.ts` — einzige geänderte Datei ✅
- **Keine State-Datei, keine UI-Datei** ✅
- **Keine Mischung mit Config/Doku** ✅

---

## QUELLEN

| # | Quelle | Relevanz |
|---|--------|----------|
| 1 | `src/constants/standard-200.ts` Zeilen 29, 36 | `POINTS_PER_ARMY = 200`, `CORPS_PER_ARMY = 3` — autoritative Quelle |
| 2 | `src/constants/index.ts` Zeilen 7–8 | Barrel re-exportiert beide Konstanten |
| 3 | `src/engine/army/roster-loader.ts` Zeilen 36, 42, 63 | Hardcodierte 200 und 3 in `validateRoster()` |
| 4 | `temp/subtask-G2-B-roster-loader-state.md` (Original-Task-Card) | Ursprüngliche Spec — definiert `validateRoster()`-Validierungslogik |
| 5 | `src/engine/army/__tests__/roster-loader.test.ts` Zeilen 24, 26, 44 | Tests verwenden hardcodierte 200/3 (UNVERÄNDERT lassen — prüfen den IST-Zustand) |

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Typ | Aktion | IST-Zeilen | SOLL-Zeilen | Δ |
|-------|-----|--------|:---:|:---:|:---:|
| `src/engine/army/roster-loader.ts` | Engine-Logik | ÄNDERN | 124 | ~128 | ~+4 |

**⚠️ NUR DIESE EINE DATEI.** Keine weiteren Dateien werden erstellt, geändert oder gelöscht.

### ERWARTETE EXPORTE/SCHLÜSSEL

**`src/engine/army/roster-loader.ts` — BESTEHENDE Exporte, Signaturen UNVERÄNDERT:**

| Export | Signatur | Änderung? |
|--------|----------|:---:|
| `validateRoster` | `(json: unknown) => PrebuiltRoster \| null` | ❌ Signatur identisch. Intern werden Literale durch Konstanten ersetzt. Verhalten IDENTISCH (da `POINTS_PER_ARMY === 200`, `CORPS_PER_ARMY === 3`). |
| `loadAllRosters` | `() => readonly PrebuiltRoster[]` | ❌ Keine Änderung. Bleibt unberührt. |

**NEUER Import (hinzugefügt nach bestehendem `import type`):**
```ts
import { POINTS_PER_ARMY, CORPS_PER_ARMY } from '../../constants/standard-200';
```

### ERLAUBTE NEBENPRODUKTE

- **Keine.** Dieses Rework erzeugt keine neuen Dateien.

### ERWARTETE ÄNDERUNGEN (nur `src/engine/army/roster-loader.ts`)

#### Änderung 1: Import hinzufügen (Zeile 3 → nach bestehendem Import)

**IST (Zeile 3):**
```ts
import type { PrebuiltRoster } from '../../domain/types';
```

**SOLL (Zeile 3–4):**
```ts
import type { PrebuiltRoster } from '../../domain/types';
import { POINTS_PER_ARMY, CORPS_PER_ARMY } from '../../constants/standard-200';
```

#### Änderung 2: JSDoc-Kommentar — Check 3 (Zeile 14)

**IST:**
```
 * 3. `points === 200`
```

**SOLL:**
```
 * 3. `points === POINTS_PER_ARMY` (200)
```

#### Änderung 3: JSDoc-Kommentar — Check 5 (Zeile 16)

**IST:**
```
 * 5. `corps.length === 3`
```

**SOLL:**
```
 * 5. `corps.length === CORPS_PER_ARMY` (3)
```

#### Änderung 4: JSDoc-Kommentar — Check 7 (Zeile 17) — optionale Klarstellung

**IST:**
```
 * 7. `pointBreakdown.units + commanders + camp === total === 200`
```

**SOLL:**
```
 * 7. `pointBreakdown.units + commanders + camp === total` (total validiert gegen `POINTS_PER_ARMY`)
```

#### Änderung 5: validateRoster() — Check 3 Literal (Zeile 36)

**IST:**
```ts
  if (r.points !== 200) return null;
```

**SOLL:**
```ts
  if (r.points !== POINTS_PER_ARMY) return null;
```

#### Änderung 6: validateRoster() — Check 5 Literal (Zeile 42)

**IST:**
```ts
  if (!Array.isArray(r.corps) || r.corps.length !== 3) return null;
```

**SOLL:**
```ts
  if (!Array.isArray(r.corps) || r.corps.length !== CORPS_PER_ARMY) return null;
```

#### Änderung 7: validateRoster() — Check 7 Literal (Zeile 63)

**IST:**
```ts
  if (typeof units !== 'number' || typeof commanders !== 'number'
      || typeof camp !== 'number' || total !== 200) {
```

**SOLL:**
```ts
  if (typeof units !== 'number' || typeof commanders !== 'number'
      || typeof camp !== 'number' || total !== POINTS_PER_ARMY) {
```

#### ⚠️ AUSDRÜCKLICH NICHT ÄNDERN:

| Zeile | Code | Grund |
|:---:|------|-------|
| 39 | `if (r.format !== 'standard-200') return null;` | String-Literal `'standard-200'` ist ein Format-Identifier, keine numerische Konstante. KEIN Ersatz durch `POINTS_PER_ARMY`. |
| 66 | `if (units + commanders + camp !== total) return null;` | Prüft Summe gegen bereits validiertes `total`. `total` wurde in Zeile 63 bereits gegen `POINTS_PER_ARMY` geprüft. Kein zweiter Literal-Check nötig. |
| 101 | `'/data/prebuilt-armies/*.200pt.json'` | Glob-Pattern für Dateinamen, gehört zu `loadAllRosters()` (nicht `validateRoster()`). Nicht Teil dieses Reworks. |
| 17a | `@rule operational.standard-200.points-per-army` | Bestehender @rule-Docstring — korrekt, bleibt. |

### ALLOWLIST (exakt — NUR dieser Pfad)

```
src/engine/army/roster-loader.ts
```

**KEINE weiteren Dateien.** Insbesondere NICHT:
- `src/constants/standard-200.ts` (Konstanten-Definition — UNVERÄNDERT)
- `src/constants/index.ts` (Barrel — UNVERÄNDERT)
- `src/engine/army/__tests__/roster-loader.test.ts` (Tests — UNVERÄNDERT, prüfen weiterhin gegen IST-Werte)
- `src/state/game-state.ts` (Reducer — UNVERÄNDERT, importiert nur `loadAllRosters`)
- `src/domain/types.ts` (Types — UNVERÄNDERT)
- `data/prebuilt-armies/*.json` (Read-only Datenbasis — NICHT antasten)
- `package.json`, `tsconfig.json`, `vitest.config.ts` (Config — NICHT antasten)
- Irgendwelche `specs/`, `contracts/`, `schemas/`, `facts/`, `temp/` Dateien (Spec-Artefakte — NICHT antasten)

---

## RELEVANTE CHECKS

| Check | Wer? | Kriterium |
|-------|------|-----------|
| `npm run typecheck` | @code-reviewer | 0 Fehler (I2). Der Import muss auflösbar sein, Typen müssen passen. |
| `npm test` — `roster-loader.test.ts` | @code-reviewer | 100% grün (I3). Alle 11 bestehenden Testfälle müssen BESTEHEN. Die Tests prüfen gegen `200` und `3` — das MUSS weiterhin funktionieren, da `POINTS_PER_ARMY === 200` und `CORPS_PER_ARMY === 3`. |
| `npm test` — ALLE Tests | @code-reviewer | 100% grün. Keine Regression in anderen Test-Suiten. |
| Dateigröße | @code-reviewer | Engine ≤200 Z. IST 124 Z, SOLL ~128 Z — weit unter Limit. |
| Immutability | @code-reviewer | `validateRoster` bleibt pure function. Kein neuer State-Zugriff. |
| Keine toten Code-Pfade (I6) | @code-reviewer | `POINTS_PER_ARMY` und `CORPS_PER_ARMY` werden in `validateRoster()` verwendet. Kein ungenutzter Import. |
| Keine zirkulären Imports (I8) | @code-reviewer | `constants/standard-200` importiert nichts aus `engine/`. Gerichteter Import `engine → constants` ist erlaubt. |
| Allowlist-Compliance | @code-reviewer (Manager 3.2a) | KEINE Änderungen außerhalb `src/engine/army/roster-loader.ts`. `git diff --name-only` = genau 1 Datei. |
| `@rule`-Docstrings intakt | @code-reviewer | Zeile 22 `@rule operational.standard-200.points-per-army` bleibt unverändert. |

---

## REVIEWER-LISTE

| Reviewer | Erforderlich? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ | tsc, tests, 200-Z-Limit, Immutability, I6, I8, Allowlist, keine Regression |
| @rules-reviewer | ❌ | Keine neuen `@rule`-Referenzen. Bestehende `@rule`-Docstrings werden nicht verändert. |
| @game-designer | ❌ | Kein UI-Code |
| @visual-artist | ❌ | Kein DOM/CSS-Code |

---

## TEST-SZENARIEN (BESTEHEND — werden NICHT geändert)

Alle 11 bestehenden Testfälle in `src/engine/army/__tests__/roster-loader.test.ts` müssen
WEITERHIN grün sein. Die Tests verwenden hardcodierte `200` und `3` als Erwartungswerte.
Da `POINTS_PER_ARMY === 200` und `CORPS_PER_ARMY === 3`, ist das Verhalten IDENTISCH.

| # | Testfall | Erwartung nach Rework |
|:--:|----------|:---:|
| 1 | `loadAllRosters()` → 6 Roster | ✅ unverändert |
| 2 | INVALID-Roster ausgeschlossen | ✅ unverändert |
| 3 | Alle Roster: points=200, format="standard-200", corps=3 | ✅ unverändert (Konstanten-Werte sind identisch) |
| 4 | Genau 1 CiC pro Roster | ✅ unverändert |
| 5 | pointBreakdown-Konsistenz | ✅ unverändert |
| 6 | effectiveDate-Typen | ✅ unverändert |
| 7 | rosterOptions-Struktur | ✅ unverändert |
| 8 | validateRoster rejected ohne schemaVersion → null | ✅ unverändert |
| 9 | LOAD_ROSTERS Reducer → 6 Roster | ✅ unverändert |
| 10 | Loader-Output immutable/frozen | ✅ unverändert |
| 11 | validateRoster akzeptiert gültigen Roster | ✅ unverändert |

---

## DEFINITION OF DONE

- [ ] `POINTS_PER_ARMY` und `CORPS_PER_ARMY` aus `../../constants/standard-200` importiert
- [ ] Hardcoded `200` (Zeile 36: `r.points`, Zeile 63: `total`) ersetzt durch `POINTS_PER_ARMY`
- [ ] Hardcoded `3` (Zeile 42: `r.corps.length`) ersetzt durch `CORPS_PER_ARMY`
- [ ] JSDoc-Kommentare (Zeilen 14, 16, 17) aktualisiert
- [ ] `'standard-200'` String-Literal (Zeile 39) NICHT verändert
- [ ] `loadAllRosters()` komplett UNVERÄNDERT
- [ ] `npm run typecheck` = 0 Fehler
- [ ] `npm test` = 100% grün (alle 11 bestehenden Tests + alle anderen Suiten)
- [ ] Keine Änderungen außerhalb `src/engine/army/roster-loader.ts`
- [ ] `git diff --name-only` = genau `src/engine/army/roster-loader.ts`
- [ ] Keine neuen Dateien
- [ ] Keine gelöschten Dateien
