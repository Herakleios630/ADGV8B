# TASK CARD — G2-B: Engine Roster-Loader + State-Integration

@gate: G2
@subtask: G2-B
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT

---

## @PROFILE + TRACE-SCOPE-VALIDIERUNG

| Check | Wert | Status |
|-------|------|:------:|
| @profile in GATE_PLAN_G2.md | `UI_PRODUCT` | ✅ (in erlaubter Menge) |
| @profile in SPEC_BRIEF_G2.md | `UI_PRODUCT` | ✅ (konsistent) |
| Trace-Scope (GATE_PLAN) | GAME_VISION.md §2 ausschliesslich Schritt 1 | ✅ (UI_PRODUCT: §2-Trace nur für relevante Schritte) |
| Gameplay-Subtasks? | Nein — Engine-Loader + State-Integration, kein Gameplay | ✅ |
| Scope gegen Profilmatrix (AGENTS.md) | UI_PRODUCT: §2-Trace für Schritt 1, UI-Sicht aus INTERACTION_BRIEF | ✅ |

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | Status |
|-----------|------|-------|:------:|
| Kontext-Tokens (geschätzt) | ~18K | ~32K | ✅ |
| Output-Zeilen (Summe) | ~330 Z | ≤200 Z pro Datei | ✅ (siehe Einzel-Limits) |
| Features | 2 | ≤2 | ✅ |
| Engine-Source-Dateien | 1 (`roster-loader.ts`) | 1 | ✅ |
| State-Source-Dateien | 1 (`game-state.ts`, +50 Z) | 1 | ✅ |
| Reviewer-Domänen | 2 (@code-reviewer + @rules-reviewer) | — | ✅ |

### Einzel-Datei-Limits

| Datei | Typ | Zeilen (SOLL) | Limit | Status |
|-------|-----|:---:|:---:|:------:|
| `src/engine/army/roster-loader.ts` | Engine-Logik | ~180 | 200 | ✅ |
| `src/state/game-state.ts` | State (ÄNDERUNG) | 135→~185 (+50) | 300 | ✅ |
| `src/engine/army/__tests__/roster-loader.test.ts` | Test | ~100 | 200 | ✅ |

---

## ATOMAR-GRENZEN (Constraint #11)

- **1 Engine-Datei:** `src/engine/army/roster-loader.ts` — einzige Engine-Datei ✅
- **1 State-Datei:** `src/state/game-state.ts` — einzige State-Datei (Reducer-Case + Selector) ✅
- **Keine UI-Datei** in diesem Subtask ✅
- **Keine Mischung mit Config/Doku** ✅

**Begründung für Engine+State im selben Subtask:** Die `LOAD_ROSTERS`-Action muss zwingend den Loader-Output in den State integrieren — die Verdrahtung (`loadAllRosters()` → Reducer → `availableRosters` → Selector) ist eine untrennbare Kopplung. GATE_PLAN definiert dies explizit als eine Einheit. Kein Verstoss gegen Constraint #11 (1 Engine + 1 State = jeweils 1 pro Kategorie).

---

## QUELLEN (SPEC_BRIEF_G2.md §G2-B + GATE_PLAN_G2.md §G2-B)

| # | Quelle | Relevanz |
|---|--------|----------|
| 1 | `SPEC_BRIEF_G2.md` §G2-B (Ziel, Engine-Funktion, Reducer-Integration, I12, @rule-Refs) | Autoritative Kurz-Spec |
| 2 | `GATE_PLAN_G2.md` §G2-B (Dateien, Features, SPEC_BRIEF, Änderungen, Tests) | Subtask-Definition |
| 3 | `DATA_RULES_G2.md` §1 (Modellgrenze), §2 (Feld-zu-Quelle), §3 (Pool-Validierung), §4 (Punkte-Konsistenz) | Validierungsregeln |
| 4 | `DATA_TRACE_G2.md` §2 (Contract→Schema), §3 (Schema→Roster Wert-Trace) | Feld-Trace, validierte Werte |
| 5 | `schemas/prebuilt-roster.schema.json` v1.0 | Schema-Constraints (additionalProperties: false, required-Felder, schemaVersion: "1.0") |
| 6 | `contracts/contract-roster.json` | requiredFields, provenanceModel |
| 7 | `GENERATED_SPECS.md` §Prebuilt-Roster | rosterId-Konvention, Design-Entscheidungen |
| 8 | `VISION_DATA_REVIEW_G2.md` | Sechs gültige Roster, INVALID ausgeschlossen |
| 9 | `FACT_AUDIT_G2.md` §2.7 | Prebuilt-Roster-Facts F41–F46 |
| 10 | `specs/01-regelwerk/standard-200.md` §project-default | 200 Pkt, 3 Corps, Pflicht-Camp |
| 11 | `specs/01-regelwerk/army-composition.md` §structure, §corps-composition, §commander-in-chief, §budget | CiC-Regel, Corps-Struktur |

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Typ | Aktion | IST-Zeilen | SOLL-Zeilen | Δ |
|-------|-----|--------|:---:|:---:|:---:|
| `src/engine/army/roster-loader.ts` | Engine-Logik | NEU | — | ~180 | +180 |
| `src/state/game-state.ts` | State | ÄNDERN | 135 | ~185 | +50 |
| `src/engine/army/__tests__/roster-loader.test.ts` | Test | NEU | — | ~100 | +100 |
| `src/engine/army/domain-context.md` | Doku (PFLICHT — @worker-pro Output) | NEU | — | ~30 | +30 |

**HINWEIS:** Das Verzeichnis `src/engine/army/` existiert noch nicht und muss angelegt werden.
**⚠️ @worker-pro-PFLICHT:** `domain-context.md` ist zwingender Bestandteil der @worker-pro-Rollen-Spec (`.opencode/agents/worker-pro.md` §DOMAIN-CONTEXT). Der Manager prüft diese Datei in [3.2a] Workspace-Verifikation.

### ERWARTETE EXPORTE/SCHLÜSSEL

**`src/engine/army/roster-loader.ts` — NEUE Exporte:**

| Export | Typ | Beschreibung |
|--------|-----|-------------|
| `loadAllRosters()` | `() => readonly PrebuiltRoster[]` | Lädt alle 6 gültigen Roster aus `data/prebuilt-armies/`, validiert, gibt Readonly-Array zurück |
| `validateRoster(json: unknown): PrebuiltRoster \| null` | Pure function | Validiert ein einzelnes JSON-Objekt gegen die PrebuiltRoster-Regeln; gibt null bei Fehler (testbar ohne import.meta.glob) |

**`src/state/game-state.ts` — NEUE/GEÄNDERTE Exporte:**

| Export | Typ | Beschreibung |
|--------|-----|-------------|
| `selectAvailableRosters(state: AppState): readonly PrebuiltRoster[]` | Selector (NEU) | Gibt `state.availableRosters` zurück |
| `reduceAppState()` — neuer Case `'LOAD_ROSTERS'` | Reducer (GEÄNDERT) | Importiert `loadAllRosters`, setzt `availableRosters`, idempotent |

**BESTEHENDE Exporte, die UNVERÄNDERT bleiben müssen:**
- `CAPABILITY_MANIFEST` (const)
- `createInitialState()` (function)
- `reduceAppState()` — BESTEHENDE Cases (`VIEW_CAPABILITY_STATUS`, `ACTIVATE_CAPABILITY`, `NAVIGATE_TO`, `DISMISS_TRANSIENT`) unverändert
- `selectCurrentScreen()`, `selectCapabilityState()`, `selectIsReadOnly()`, `selectTransientMessage()`
- Alle Import-Signaturen (kein neuer Import-Zyklus)

### ERLAUBTE NEBENPRODUKTE

- `src/engine/army/domain-context.md` — zwingender @worker-pro-Domain-Context-Output (`.opencode/agents/worker-pro.md` §DOMAIN-CONTEXT). Kein optionales Nebenprodukt, sondern PFLICHT-Artefakt. Wird vom Manager in [3.2a] verifiziert.
- **NICHT erlaubt:** Weitere neue Dateien in `src/engine/army/` außer den genannten; Änderungen an `src/main.ts`, `src/domain/types.ts`, `src/domain/__tests__/` oder `src/ui/`.

### ERWARTETE ÄNDERUNGEN

#### A. `src/engine/army/roster-loader.ts` (NEU, ~180 Z)

**1. `loadAllRosters(): readonly PrebuiltRoster[]`**

Lade-Strategie: **`import.meta.glob` mit `eager: true`** (Vite Build-Time-Import, kompatibel mit vitest).

```ts
// Alle *.200pt.json Dateien eager importieren
const rosterModules = import.meta.glob<PrebuiltRoster>(
  '/data/prebuilt-armies/*.200pt.json',
  { eager: true, import: 'default' }
);
```

Der Glob `*.200pt.json` matcht NUR Dateien, die auf `.200pt.json` ENDEN.  
`32-phoenicians-of-cyprus.200pt.INVALID.json` endet auf `.INVALID.json` → wird vom Glob **NATÜRLICH AUSGESCHLOSSEN**.  
**DEFENSIV:** Zusätzlicher Filter `!path.includes('.INVALID.')` als Sicherheit.

**Validierung je Roster (via `validateRoster`):**
1. `schemaVersion === "1.0"` → sonst skip + `console.warn`
2. `rosterId` matcht Pattern `roster.{armyListId}.{points}` → sonst skip + warn
3. `points === 200` → sonst skip + warn
4. `format === "standard-200"` → sonst skip + warn
5. `corps.length === 3` → sonst skip + warn
6. Genau 1 Commander mit `isCic === true` über alle Corps → sonst skip + warn
7. `pointBreakdown.units + pointBreakdown.commanders + pointBreakdown.camp === pointBreakdown.total === 200` → sonst skip + warn
8. Grundlegende Struktur-Prüfung: `rosterId`, `armyListId`, `armyName`, `corps`, `camp`, `pointBreakdown` vorhanden → sonst skip + warn

**Fehlerbehandlung:** KEIN throw. Defekte Roster werden mit `console.warn` gemeldet und übersprungen. Die App bleibt lauffähig. Mindestens die 6 bekannten gültigen Roster werden geladen.

**Rückgabe:** `Object.freeze([...])` — Readonly-Array von `PrebuiltRoster`-Objekten.

**2. `validateRoster(json: unknown): PrebuiltRoster | null`** (Pure Function)

Extrahiert aus `loadAllRosters` für Testbarkeit. Führt die Checks 1–8 durch. Gibt das validierte `PrebuiltRoster`-Objekt zurück oder `null` bei Fehler. KEIN console.warn (das macht nur `loadAllRosters`).

#### B. `src/state/game-state.ts` (ÄNDERN, +50 Z)

**3. Import hinzufügen (am Dateikopf):**
```ts
import { loadAllRosters } from '../engine/army/roster-loader';
```

**4. Neuer Reducer-Case `'LOAD_ROSTERS'` (im `switch` vor `default`):**
```ts
case 'LOAD_ROSTERS': {
  // Idempotent: wenn bereits geladen, nichts tun
  if (state.availableRosters.length > 0) return state;
  return {
    ...state,
    availableRosters: loadAllRosters(),
  };
}
```

- Idempotent: `availableRosters.length > 0` → Identity (kein Re-Load bei Re-Render)
- Ruft `loadAllRosters()` auf (Engine-Funktion)
- Setzt `availableRosters` im State

**5. Neuer Selector (nach bestehenden Selectors):**
```ts
/** Verfügbare Prebuilt-Roster (nach LOAD_ROSTERS). @rule operational.data-flow.core-sequence */
export function selectAvailableRosters(state: AppState): readonly PrebuiltRoster[] {
  return state.availableRosters;
}
```

#### C. `src/engine/army/__tests__/roster-loader.test.ts` (NEU, ~100 Z)

**6. Test-Suite mit 11 Testfällen:**

```ts
import { describe, expect, it } from 'vitest';
import { loadAllRosters, validateRoster } from '../roster-loader';
import type { PrebuiltRoster } from '../../../domain/types';
```

| # | Testfall | Erwartung |
|:--:|----------|-----------|
| 1 | `loadAllRosters()` gibt exakt 6 Roster zurück | `length === 6` |
| 2 | INVALID-Roster ist NICHT in der Liste | Kein Eintrag mit `rosterId` = `"roster.32-phoenicians-of-cyprus.200"` ohne Suffix |
| 3 | Jeder Roster hat `points: 200` | Alle 6 haben `.points === 200` |
| 4 | Jeder Roster hat `format: "standard-200"` | Alle 6 haben `.format === "standard-200"` |
| 5 | Jeder Roster hat `corps.length: 3` | Alle 6 haben 3 Corps |
| 6 | Genau 1 CiC pro Roster | `corps.filter(c => c.commander.isCic).length === 1` für alle 6 |
| 7 | `pointBreakdown`-Konsistenz | `units + commanders + camp === total === 200` für alle 6 |
| 8 | `effectiveDate.year` ist negative Integer, `month`/`day` nullable | `typeof year === 'number' && year < 0`; `month === null \|\| typeof month === 'number'` |
| 9 | `rosterOptions[]`-Struktur | Jeder Eintrag hat `mode`, `appliedCount`, `allowedMax` |
| 10 | `validateRoster` rejected fehlendes `schemaVersion` | `validateRoster({...ohne schemaVersion}) === null` |
| 11 | Loader-Output ist Readonly | `(() => { (loadAllRosters() as PrebuiltRoster[]).push(null!); })` wirft TypeError ODER `Object.isFrozen(loadAllRosters()) === true` |

**HINWEIS zu Testfall 10:** `validateRoster` testet einen synthetischen Payload (ohne `import.meta.glob`). So kann die Validierungslogik isoliert getestet werden. Der Payload muss die Minimaleigenschaften eines gültigen Rosters haben, minus `schemaVersion`.

#### D. `src/engine/army/domain-context.md` (NEU, ~30 Z — @worker-pro PFLICHT)

**7. Domain-Context-Dokumentation nach `.opencode/agents/worker-pro.md` §DOMAIN-CONTEXT:**

```markdown
# Domain: engine/army
> @gate: G2
> @worker-pro-task: G2-B
> @spec: specs/SPEC_BRIEF_G2.md

## Types defined in this domain
- Keine eigenen Types; verwendet `PrebuiltRoster` et al. aus `src/domain/types.ts`

## Constants defined
- Keine Konstanten in dieser Domain; relevante Konstante: `POINTS_PER_ARMY = 200` → `src/constants/standard-200.ts`

## Patterns
- Resolver: `loadAllRosters(): readonly PrebuiltRoster[]` — Pure Function, `import.meta.glob`, `Object.freeze`
- Validator: `validateRoster(json: unknown): PrebuiltRoster | null` — Pure Function, 8 Checks, kein I/O
- Reducer-Integration: `LOAD_ROSTERS` → idempotenter Reducer-Case → `state.availableRosters`
- Selector: `selectAvailableRosters(state): readonly PrebuiltRoster[]`
- Tests: Co-located `__tests__/roster-loader.test.ts`

## Diagnostics
- `console.warn('[roster-loader] ...')` bei defekten/INVALID-Rostern (kein throw)
- Roster-Validierung: 8 Checks → null bei Fehler (stilles Fehlschlagen)

## Cross-Domain Dependencies
- domain/types: `PrebuiltRoster` et al. (Task G2-A)
- state: `reduceAppState`, `selectAvailableRosters`, `AppState` (Task G2-B)
- constants: `POINTS_PER_ARMY`, `CORPS_PER_ARMY` (Task G1)
- data/prebuilt-armies: liest 6 *.200pt.json Dateien (Read-only Datenbasis)
```

### ALLOWLIST (exakt — NUR diese Pfade darf der Worker ändern)

```
src/engine/army/roster-loader.ts
src/state/game-state.ts
src/engine/army/__tests__/roster-loader.test.ts
src/engine/army/domain-context.md           (PFLICHT — @worker-pro Output)
src/engine/army/                              (neues Verzeichnis)
```

**KEINE weiteren Dateien.** Insbesondere NICHT:
- `src/domain/types.ts` (G2-A — bereits fertig, UNVERÄNDERT lassen)
- `src/domain/__tests__/types.test.ts` (G2-A — bereits fertig)
- `src/main.ts` (gehört zu G2-E)
- `src/ui/` (gehört zu G2-D)
- `src/state/__tests__/game-state.test.ts` (existiert noch nicht; erst G2-C legt Tests für game-state an)
- `data/prebuilt-armies/*.json` (Read-only Datenbasis — NUR LESEN, nicht schreiben)
- `package.json`, `tsconfig.json`, `vitest.config.ts` (Config — nicht antasten)
- `schemas/`, `contracts/`, `specs/` (Spec-Artefakte — nicht antasten)

### G2-A-GRENZE (Vorgänger-Card — NICHT Teil der G2-B-Allowlist)

Die folgenden zwei Änderungen stammen **vollständig aus G2-A** (`temp/subtask-G2-A-domain-types-manifest.md`) und sind **NICHT Teil des G2-B-Scopes**:

| G2-A-Änderung | Datei | G2-B-Nutzung |
|---------------|-------|-------------|
| `Action`-Union: `{ readonly type: 'LOAD_ROSTERS' }` | `src/domain/types.ts` | G2-B **dispatcht** diese Action im Reducer, aber der Type wurde in G2-A deklariert |
| `AppState.availableRosters: readonly PrebuiltRoster[]` | `src/domain/types.ts` | G2-B **befüllt** dieses Feld via Reducer, aber die State-Shape wurde in G2-A definiert |

**Regel:** `src/domain/types.ts` bleibt in der G2-B-Allowlist **AUSGESCHLOSSEN**. G2-B importiert die in G2-A bereitgestellten Types, ändert sie aber NICHT. Jede Änderung an `types.ts` wäre ein Allowlist-Verstoß und muss vom Manager in [3.2a] rejected werden.

---

## STATISCHE JSON-LOADER-STRATEGIE (verbindlich)

1. **Primär-Mechanismus:** `import.meta.glob('/data/prebuilt-armies/*.200pt.json', { eager: true, import: 'default' })`  
   → Vite löst das zur Build-Zeit auf; vitest unterstützt dies via Vite-Transform-Pipeline.

2. **INVALID-Ausschluss:** Zweistufig — (a) Glob `*.200pt.json` matcht Dateien, die AUF `.200pt.json` ENDEN — `32-phoenicians-of-cyprus.200pt.INVALID.json` endet auf `.INVALID.json` und wird vom Glob bereits NICHT erfasst. (b) DEFENSIV: zusätzlicher Filter `!path.includes('.INVALID.')` als Fallback.

3. **Testbarkeit:** `validateRoster(json: unknown): PrebuiltRoster | null` als pure function extrahieren — testbar ohne `import.meta.glob`-Mocking.

4. **Kein `fs.readFileSync`:** Kein Node.js-only-Code. Die Loader-Strategie muss im Browser (Vite Dev/Build) UND in vitest (Node + Vite-Transform) funktionieren.

5. **TypeScript-Typen für `import.meta.glob`:** Vite stellt die Typen via `vite/client` bereit. Vitest inkludiert diese implizit. Falls nötig: `/// <reference types="vite/client" />` am Dateikopf.

---

## 6-ROSTER / INVALID-AUSSCHLUSS (Datenbasis)

| # | Datei | rosterId | Wird geladen? |
|:--:|-------|----------|:---:|
| 1 | `09-assyrian-empire-sargonid.200pt.json` | `roster.09-assyrian-empire-sargonid.200` | ✅ |
| 2 | `17-ancient-bedouin.200pt.json` | `roster.17-ancient-bedouin.200` | ✅ |
| 3 | `32-phoenicians-of-cyprus-early.200pt.json` | `roster.32-phoenicians-of-cyprus-early.200` | ✅ |
| 4 | `32-phoenicians-of-cyprus-late.200pt.json` | `roster.32-phoenicians-of-cyprus-late.200` | ✅ |
| 5 | `32-phoenicians-of-cyprus-middle.200pt.json` | `roster.32-phoenicians-of-cyprus-middle.200` | ✅ |
| 6 | `34-indus-valley.200pt.json` | `roster.34-indus-valley.200` | ✅ |
| ❌ | `32-phoenicians-of-cyprus.200pt.INVALID.json` | `roster.32-phoenicians-of-cyprus.200` | ❌ (historisch, wird NICHT geladen) |

@source: `VISION_DATA_REVIEW_G2.md`; `DATA_TRACE_G2.md` §3; `SPEC_BRIEF_G2.md` §Datenbasis

---

## RELEVANTE CHECKS

| Check | Wer? | Kriterium |
|-------|------|-----------|
| `npm run typecheck` | @code-reviewer | 0 Fehler (I2) |
| `npm test` — `roster-loader.test.ts` | @code-reviewer | 100% grün (I3), alle 11 Testfälle |
| Dateigrößen | @code-reviewer | Engine ≤200 Z, State ≤300 Z (IST ~185), Test ≤200 Z |
| Immutability | @code-reviewer | `loadAllRosters` gibt `readonly` zurück; `validateRoster` ist pure; Reducer mutiert State nicht |
| Keine toten Code-Pfade (I6) | @code-reviewer | `selectAvailableRosters` wird exportiert (später von UI verwendet) |
| Keine zirkulären Imports (I8) | @code-reviewer | `roster-loader.ts` importiert NICHTS aus `state/`; `game-state.ts` importiert aus `engine/army/` (erlaubte Richtung) |
| @rule-Fact-Referenzen | @rules-reviewer | Alle `@rule`-Docstrings im Code gegen Facts in `facts/` geprüft |
| `data-testid` (I13) | — | N/A (kein UI-Code) |
| I12-Verdrahtung | @code-reviewer | `loadAllRosters()` → `LOAD_ROSTERS` Reducer → `state.availableRosters` → `selectAvailableRosters` (UI-Lesezugriff) |
| Bestehender Reducer intakt | @code-reviewer | Alle bestehenden Cases + Selectors unverändert, `default`-Arm intakt |
| Loader ist reine Funktion | @code-reviewer | Kein DOM-Zugriff, kein `fs`, keine State-Mutation außerhalb Reducer |

---

## REVIEWER-LISTE

| Reviewer | Erforderlich? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ | tsc, tests, 200-Z-Limit Engine, Immutability, I6, I8, I12, bestehender Reducer intakt |
| **@rules-reviewer** | ✅ | `@rule`-Fact-Referenzen im Code: `operational.prebuilt-armies.roster-schema`, `*.roster-assyrian-200`, `*.roster-bedouin-200`, `*.roster-phoenician-200`, `*.roster-indus-valley-200`, `operational.standard-200.points-per-army` |
| @game-designer | ❌ | Kein UI-Code |
| @visual-artist | ❌ | Kein DOM/CSS-Code |

---

## TEST-SZENARIEN (11 — in `roster-loader.test.ts`)

1. `loadAllRosters()` gibt exakt 6 Roster zurück
2. INVALID-Roster ist NICHT geladen (kein `rosterId === "roster.32-phoenicians-of-cyprus.200"`)
3. Jeder Roster hat `points: 200`, `format: "standard-200"`, `corps.length: 3`
4. Genau 1 Commander mit `isCic: true` pro Roster
5. `pointBreakdown`-Konsistenz: `units + commanders + camp === total === 200`
6. `effectiveDate.year` ist negative Integer (BC), `month`/`day` nullable
7. `rosterOptions[]` Einträge haben `mode`, `appliedCount`, `allowedMax`; `appliedCount: 0` = geprüft/nicht gewählt
8. `validateRoster` rejected Roster mit fehlendem `schemaVersion` → `null`
9. `LOAD_ROSTERS` dispatch → `selectAvailableRosters(state).length === 6`
10. Loader-Output ist immutable/frozen (Readonly-Array)
11. `validateRoster` mit gültigem Assyrian-Roster → gibt `PrebuiltRoster` zurück (nicht null)

---

## @RULE-FACT-REFERENZEN (für @rules-reviewer)

Diese factIds MÜSSEN als `@rule`-Docstrings im Code referenziert werden:

| factId | Wo? | Kontext |
|--------|-----|---------|
| `operational.prebuilt-armies.roster-schema` | `roster-loader.ts` — `validateRoster` | Schema-Referenz für Validierungs-Checks |
| `operational.prebuilt-armies.roster-assyrian-200` | `roster-loader.ts` — Daten-Kommentar | Assyrian Roster-Daten |
| `operational.prebuilt-armies.roster-bedouin-200` | `roster-loader.ts` — Daten-Kommentar | Bedouin Roster-Daten |
| `operational.prebuilt-armies.roster-phoenician-200` | `roster-loader.ts` — Daten-Kommentar | Phoenician Roster-Daten (3 Varianten) |
| `operational.prebuilt-armies.roster-indus-valley-200` | `roster-loader.ts` — Daten-Kommentar | Indus Valley Roster-Daten |
| `operational.standard-200.points-per-army` | `roster-loader.ts` — `validateRoster` | 200-Punkte-Validierung |

**KEINE weiteren `@rule`-Referenzen ohne Deckung in `facts/`.**

---

## ABHÄNGIGKEITEN

- **VON:** G2-A (benötigt `PrebuiltRoster`-Types + `Action`-Union in `types.ts`; `createInitialState` mit `availableRosters: []` in `game-state.ts`)
- **BENÖTIGT VON:** G2-C-A (State: SELECT_ARMY + CONFIRM_ARMY lesen `availableRosters`), G2-C-B (State: START_SETUP validiert gegen `availableRosters`), G2-D (UI: Roster-Cards lesen via `selectAvailableRosters`), G2-E (Main.ts: initiales `LOAD_ROSTERS`-dispatch)

---

## DEFINITION OF DONE

- [ ] `src/engine/army/roster-loader.ts` existiert, exportiert `loadAllRosters` + `validateRoster`
- [ ] `loadAllRosters()` gibt exakt 6 `PrebuiltRoster`-Objekte zurück
- [ ] INVALID-Roster wird NICHT geladen
- [ ] Alle 6 Roster bestehen die 8 Validierungs-Checks
- [ ] Defekte Roster → `console.warn` + skip (kein Crash)
- [ ] `src/state/game-state.ts`: `LOAD_ROSTERS` Reducer-Case + `selectAvailableRosters` Selector
- [ ] `LOAD_ROSTERS` ist idempotent
- [ ] `npm run typecheck` = 0 Fehler
- [ ] `npm test` = 100% grün (alle 11 Testfälle in `roster-loader.test.ts`)
- [ ] BESTEHENDE Tests weiterhin grün (keine Regression)
- [ ] BESTEHENDE Reducer-Cases + Selectors unverändert
- [ ] Keine neuen Dateien außerhalb ALLOWLIST
- [ ] `src/engine/army/domain-context.md` existiert mit vollständigem Domain-Context (Patterns, Diagnostics, Cross-Domain Dependencies)
- [ ] Keine zirkulären Imports
- [ ] `@rule`-Docstrings für alle 6 factIds vorhanden
- [ ] Loader-Output ist immutable
- [ ] `validateRoster` ist pure function (deterministisch, kein I/O)
