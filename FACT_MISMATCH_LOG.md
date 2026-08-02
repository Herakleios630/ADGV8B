# FACT_MISMATCH_LOG

## G0-C2 | @rules-reviewer | 2026-08-02
- **factId `operational.geometry.orientation`**: Task Card (`temp/subtask-G0-C2-facing.md` Z. 75) und `SPEC_BRIEF_G0.md` (Z. 423–424) enthalten falsche `rightVector`-Beispiele: `0°→(0,-1), 90°→(1,0)`. Die korrekte ADR-006-Formel `(-sin θ, cos θ)` ergibt `0°→(0,1), 90°→(-1,0)`. Der Code `facing.ts` implementiert die Formel korrekt. **Entscheidung:** ADR-006 (Level 4) gewinnt. Code bleibt unverändert. Task Card und SPEC_BRIEF müssen korrigiert werden.
  → @source: ADR-006 §Decision (`right-lateral vector = (-sin θ, cos θ)`)
  → @source: `temp/subtask-G0-C2-facing.md` Z. 75 (falsche Beispiele)
  → @source: `SPEC_BRIEF_G0.md` Z. 423–424 (falsche Test-Erwartungen)

## G0-C3 | @rules-reviewer | 2026-08-02
- **factId `operational.testing-strategie.seeded-rng-algorithm`**: `rollD6`-Ableitung weicht vom Fact ab. Fact spezifiziert `return ((t ^ t >>> 14) >>> 0) % 6 + 1` (Modulo-basierte Bucket-Zuordnung), Code implementiert `Math.floor(value * 6) + 1` mit `value = ((t ^ (t >>> 14)) >>> 0) / TWO_POW_32` (Skalierungs-basierte Bucket-Zuordnung). Beide Mappings erzeugen gültige D6-Werte, aber die Permutation differiert — für denselben 32-Bit-State können unterschiedliche D6-Resultate entstehen. **Entscheidung:** Fact (Level 5) gewinnt — keine höhere Autorität (ADR-010, Specs) spezifiziert die exakte D6-Formel. Code muss auf `% 6 + 1` korrigiert werden.
  → @source: `facts/testing-strategie/operational.testing-strategie.seeded-rng-algorithm.json` Z. 6 (Fact-Algorithmus)
  → @source: `src/engine/core/rng.ts` Z. 24 (Code zitiert Fact-Formel `% 6 + 1` selbst)
  → @source: `src/engine/core/rng.ts` Z. 79, 91 (Code implementiert abweichende Formel)

- **factId `operational.testing-strategie.seeded-rng-algorithm`**: Sequence-Advancement-Offset. Fact implementiert iterativen RNG: erster Draw verwendet State `hashSeed + INCREMENT` (da `currentSeed = currentSeed + 0x6D2B79F5 | 0` VOR dem ersten Mix ausgeführt wird). Code verwendet sequence-basierten RNG: erster Draw (sequence 0) verwendet State `hashSeed` (ohne INCREMENT). Die PRNG-Sequenzen sind dadurch komplett verschieden. **Entscheidung:** Code muss sequence-Initialisierung oder Advancement an Fact angleichen (z.B. sequence 1 starten oder INCREMENT vor dem ersten Mix addieren).
  → @source: `facts/testing-strategie/operational.testing-strategie.seeded-rng-algorithm.json` Z. 6 (iterative `currentSeed + INCREMENT`)
  → @source: `src/engine/core/rng.ts` Z. 72 (sequence-basierte State-Berechnung)

- **Design-Entscheidung ohne Autorität**: FNV-1a-Seed-Hashing (`FNV_OFFSET_BASIS`, `FNV_PRIME`, `hashSeed`) und immutables Sequence-Modell (statt iterativer Mutation) sind nicht in `GENERATED_SPECS.md` dokumentiert. TIER 2-Verstoß.
  → @source: AGENTS.md TIER 2 (Keine Quelle gefunden → MUSS in GENERATED_SPECS.md dokumentiert sein)
  → @source: GENERATED_SPECS.md (existiert nicht)

## G0-C3 REWORK RE-REVIEW | @rules-reviewer | 2026-08-02
- **REVIEW #1 (rollD6): BEHOBEN** ✅ — `rollD6` (Z. 118) jetzt `(uint32 % 6) + 1`, identisch mit Fact-Formel `((t ^ t >>> 14) >>> 0) % 6 + 1`.
- **REVIEW #2 (Advance-Offset): BEHOBEN** ✅ — `nextUint32` (Z. 86) jetzt `hashSeed(rng.seed) + Math.imul(rng.sequence + 1, RNG_INCREMENT)`, d.h. sequence=0 → `hashSeed + 1*INCREMENT`, äquivalent zum iterativen Fact-Advance.
- **REVIEW #3 (GENERATED_SPECS.md): OFFEN** ⚠️ — GENERATED_SPECS.md existiert weiterhin nicht. TIER-2-Entscheidungen (FNV-1a-Seed-Hash, immutables Sequence-Modell) sind im Code via JSDoc (`DESIGN-ENTSCHEIDUNG (TIER 2)`) dokumentiert. Erstellung von GENERATED_SPECS.md ist für [5] CLEANUP vorgesehen und ausserhalb der G0-C3-ALLOWLIST. Kein BLOCKER auf Subtask-Ebene.

## G0-C-K | @rules-reviewer | 2026-08-02
- **Keine Tier-1-Mismatches**: Alle 10 @rule-Exporte, 13 Kategorien, Protection/Cohesion-Werte, 30×20 UD, 200 Punkte, 3 Corps und Facing-Konvention stimmen feldweise mit autoritativen Tables (`Table_Page_22.json`), Specs (`standard-200.md`, `troop-types.md`) und ADR-006 überein.
- **SPEC_BRIEF/GATE_PLAN-Fehler `@source Table_Page_24.json` für Cohesion**: `SPEC_BRIEF_G0.md` Z. 497 und `GATE_PLAN_G0.md` Z. 272 referenzieren `data/tables/Table_Page_24.json` als Cohesion-Quelle. Table_Page_24 enthält Commander-Quality-Werte, nicht Troop-Cohesion. **Der Code ist korrekt** — verwendet `@source data/tables/Table_Page_22.json`. Task Card Z. 31–36 erkannte den Fehler korrekt. SPEC_BRIEF und GATE_PLAN sollten in [5] CLEANUP korrigiert werden.
  → @source: `data/tables/Table_Page_24.json` (Commander Quality, nicht Cohesion)
  → @source: `data/tables/Table_Page_22.json` (korrekte Cohesion-Quelle)
  → @source: `SPEC_BRIEF_G0.md` Z. 497 (falsche Quellenangabe)
  → @source: `GATE_PLAN_G0.md` Z. 272 (falsche Quellenangabe)
- **TIER-2 `GENERATED_SPECS.md` fehlt**: `FACING_CONVENTION = 'clockwise-0-right-90-down'` ist ein G0-synthetisierter String ohne explizite Table/Spec-Definition. JSDoc `@source ADR-006` dokumentiert. GENERATED_SPECS.md-Erstellung in [5] CLEANUP (analog G0-C3-Präzedenz). Kein Blocker.
  → @source: AGENTS.md TIER 2
- **Design-Entscheidungen (TIER 2, dokumentiert)**: LMI-Protection=1 (Javelinmen kanonisch), Cv-Protection=0 (Medium Cv kanonisch), Kn-Protection=1 (Medium Kn kanonisch), HI-Cohesion=4 (Standard-HI, nicht Levies=3). Alle in Task Card + Code-JSDoc dokumentiert → APPROVED.

## G0-E | @code-reviewer | 2026-08-02
- **I11-Infrastruktur-Blend: `npm run test:visual` FAILT** — `npx playwright test` crasht mit `Vitest failed to access its internal state`. Ursache liegt NICHT im G0-E-Code (Playwright-Test `tests/visual/capability-status.spec.ts` ist syntaktisch + strukturell korrekt, enthält click()+expect()-Interaktionen gemäß I10). Ursache ist ein G0-A-Infrastrukturmangel: 
  - (a) `vitest.config.ts` setzt `globals: true`, was vitest v2-globale `expect`/`describe`/`it` injected, die mit Playwrights eigenem `expect` kollidieren.
  - (b) Keine `playwright.config.ts` existiert — Playwright findet keine Tests (`--list` zeigt `Total: 0 tests in 0 files`).
  - Fix: `vitest.config.ts` → `globals: false` (alle 7 Test-Dateien importieren bereits explizit `from 'vitest'`). Zusätzlich `playwright.config.ts` mit `testDir: './tests/visual'` + `webServer`-Block erstellen.
  - Beides muss in G0-A (Bootstrap) erfolgen — G0-E-Allowlist erlaubt KEINE Änderungen an `vitest.config.ts` und KEINEN `playwright.config.ts`.
  → @source: `vitest.config.ts` Z. 7 (`globals: true`)
  → @source: `tests/visual/capability-status.spec.ts` (Playwright-Test syntaktisch korrekt)
  → @source: `temp/subtask-G0-E-ui.md` Z. 218–223 (Allowlist: KEIN playwright.config.ts)

## G1-A | @rules-reviewer | 2026-08-02
- **Keine Fact-Mismatches gefunden.** Alle 19 Feld-Prüfungen (CAPABILITY_MANIFEST, createInitialState, NAVIGATE_TO-Reducer, @rule-Docstrings, main.test.ts-Brückenfix) stimmen mit autoritativen Quellen überein (ADR-005, capability-states.md §2–§3, DATA_BRIEF_G1.md §4–§5, SPEC_BRIEF_G1.md §G1-A, Facts F01/F05/F06/F07). 9 Cross-Field-Constraints (Manifest-Größe, Identity-Cases, readOnly-Konsistenz, Dateigrößen) alle im Soll. Status: PASS, 0 Blocker.
  → @source: `src/state/game-state.ts` (124 Z.)
  → @source: `src/state/__tests__/game-state.test.ts` (179 Z.)
  → @source: `src/__tests__/main.test.ts` (166 Z.)
  → @source: `architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md` §Required Capability Manifest
   → @source: `specs/04-product/capability-states.md` §2–§3

## G1-C | @code-reviewer | 2026-08-02
- **Keine technischen Mismatches gefunden.** typecheck clean, 133/133 Tests, 5/5 visual,
  0 Zirkel-Imports, kein innerHTML, alle @source-Docstrings vorhanden, keine fehlenden
  @rule-factIds in G1-C-Code, alle Dateigrößen innerhalb Limits, ALLOWLIST eingehalten
  (game-state.ts + game-state.test.ts sind G1-A-Änderungen, uncommitted, nicht von G1-C).
  Status: PASS.
  → @source: `src/main.ts` (338 Z.)
  → @source: `src/__tests__/main.test.ts` (181 Z.)
  → @source: `tests/visual/capability-status.spec.ts` (71 Z.)
  → @source: `temp/subtask-G1-C-app-wiring.md` (Baseline)
