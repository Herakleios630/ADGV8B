# FACT_MISMATCH_LOG

## G2-V5-A2 — Vollständige Consumer-Migration (Final Review) | @code-reviewer | 2026-08-04
- **RESOLVED:** Vorherige 40 typecheck-Fehler + 31 Test-Failures (Zwischenstand G2-V5-A2-REWORK) sind nach Abschluss der Consumer-Migration (G2-V5-B/C/E1-E3) vollständig behoben. Aktuell: `npm run typecheck` clean, `npm test` 24 Files / 287 Tests / 100% green.
- **SIZE-WARNING:** `src/state/game-state.ts` = 293/300 Z (97.7%). Nächster Subtask mit Reducer-Logik MUSS in Feature-Reducer auslagern oder SubPeriod-Case extrahieren.
- **Alle acht G2-V5-A2-Allowlist-Dateien innerhalb Limits.** Period-Migration von number→string vollständig rückstandsfrei. Keine `parseInt`-Reste, keine `-745`/`-999`-Leichen im Quellcode.
- **Madge:** Keine zirkulären Imports.
- **Immutability:** Reducer konsequent mit Spread/New-Object — kein state[key] = value.
- **Debris:** Kein TODO/FIXME/XXX/console.log im Produktionscode.

## G2-V5-A2-REWORK-TEST-SYNC | @code-reviewer | 2026-08-04
- **typecheck (repo-weit):** 40 Fehler — ALLE in Dateien ausserhalb der Allowlist (`src/main.ts`, `src/ui/army-selection.ts`, `src/ui/event-handlers.ts`, `src/ui/__tests__/*`). Ursache: G2-V5-A2 BREAKING CHANGE (filterPeriod number→string). Diese Fehler sind VORBESTANDENE GAPS, nicht durch diesen REWORK verursacht.
  → Folgesubtasks: G2-V5-B (three-level UI), G2-V5-C (integration), G2-V5-E1/E2/E3 (unit test updates)
- **npm test (repo-weit):** 31 Failures — ALLE in UI-Testdateien ausserhalb der Allowlist. Gleiche Ursache wie oben (BREAKING CHANGE aus G2-V5-A2).
- **Allowlist-Tests isoliert:** 35/35 gruen (3 Dateien, 0 Failures). `npx vitest run src/domain/__tests__/types.test.ts src/domain/__tests__/period-subperiod-types.test.ts src/state/__tests__/game-state.p2-period-sequencing.test.ts`
- **Dateigrössen:** types.test.ts=198/200 Z (99%), period-subperiod-types.test.ts=71/200 Z (36%), p2-period-sequencing.test.ts=116/200 Z (58%). Alle innerhalb Limits.
- **SIZE-WARNING:** types.test.ts=198/200 (99% des 200-Zeilen-Limits). Task Card erwartete ~196 Z, IST=198 Z. Naechster Subtask mit zusätzlichen Domain-Typ-Tests MUSS in neue Datei auslagern.
  → @source: `src/domain/__tests__/types.test.ts` (198 Zeilen)
  → @source: `temp/subtask-G2-V5-A2-REWORK-test-period-subperiod-sync.md` Z.28 (Prognose ~196 Z.)
- **period-subperiod-types.test.ts:** 71 Zeilen statt erwarteter ~35 Z. Task-Card-Spec war nur der Code-Block ohne imports/describe/it-Struktur. 71 Z innerhalb 200-Limit — akzeptabel.
  → @source: `src/domain/__tests__/period-subperiod-types.test.ts` (71 Zeilen)
- **p2-period-sequencing.test.ts:** 116/200 Z (58%). Numerische Period-Werte (-745, -999) vollständig auf String-Literale migriert. SELECT_SUBPERIOD-Testsuite (2 Tests) hinzugefügt. filterSubPeriod-Assertions in Period-Change-Reset-Tests ergänzt.
- **Debris:** Kein TODO/FIXME/XXX/console.log in den 3 Allowlist-Dateien.
- **Circulare Imports:** `npx madge --circular src/` = clean.
- **git status:** types.test.ts (modified) + period-subperiod-types.test.ts (new) + p2-period-sequencing.test.ts (new) — KEINE Fremddateien innerhalb des REWORK-Scopes. `src/domain/types.ts`, `src/state/game-state.ts`, `src/main.ts` wurden durch G2-V5-A2 (Vorgängersubtask) modifiziert, NICHT durch diesen REWORK.

## G2-REWORK-R2 | @code-reviewer | 2026-08-04
- **Dateigröße**: `src/ui/army-selection.ts` = 199/200 Zeilen (99.5% des 200-Zeilen-Limits für Engine/UI). Nächster Subtask MUSS auslagern — kein Platz für weitere Features.
  → @source: `temp/subtask-G2-REWORK-R2-army-selection-a11y-status.md` (Task Card erwartet ≤200 Z)
- **Dateigröße**: `src/ui/__tests__/army-selection.test.ts` = 169/200 Zeilen (84.5%). Annäherung ans Limit — nächster Subtask mit zusätzlichen Tests wird Split benötigen.

## G2-REWORK-R2C | @code-reviewer | 2026-08-04
- **SIZE-WARNING**: `tests/visual/army-selection.spec.ts` = 200/200 Zeilen (100% des 200-Zeilen-Limits). Datei am exakten Limit — Kein Platz fuer weitere Playwright-Tests. Task Card erwartete ~200 Z, IST = 200 Z. Status: AM LIMIT (nicht >Limit, daher kein BLOCK).
  → @source: `tests/visual/army-selection.spec.ts` (200 Zeilen)
  → @source: `temp/subtask-G2-REWORK-R2C-playwright-status-sync.md` Z.28 (Prognose ~200 Z.)
- **SIZE-WARNING**: `tests/visual/army-selection-rework.spec.ts` = 200/200 Zeilen (100% des 200-Zeilen-Limits). Datei am exakten Limit — Task Card erwartete ~165 Z, IST = 200 Z (+35 ueber Prognose). T17-T19 wurden entgegen Task-Card-Plan im rework-spec statt army-selection-spec platziert. Naechster Subtask MUSS auslagern.
  → @source: `tests/visual/army-selection-rework.spec.ts` (200 Zeilen)
  → @source: `temp/subtask-G2-REWORK-R2C-playwright-status-sync.md` Z.29 (Prognose ~165 Z.)
- **Test-Verteilung**: R2C-T17, T18, T19 in `army-selection-rework.spec.ts` statt wie in Task Card geplant in `army-selection.spec.ts`. Keine funktionale Abweichung — alle 7 neuen Tests (R2C-T13–T19) sind implementiert und verwenden native `page.selectOption` mit Value-Strings. T14-Extension (P2-Dropdown enabled nach P1-Confirm) korrekt in Z.75-76. Status: AKZEPTIERT (Pragmatische Umverteilung wegen 200-Z-Limit).
- **R2C-T19 data-testid**: Verwendet `btn-change-roster-p1` statt Task-Card-Vorgabe `btn-change-p1`. Beide IDs sind in `event-handlers.ts` Z.48 als Alias registriert — kein funktionaler Unterschied. Status: AKZEPTIERT.
- **native selectOption**: Alle Period/Roster-Wahlen verwenden `page.selectOption(data-testid, value)`. Werte sind native Option-Values (-745, -999, roster.*.200). Keine Label-basierte Selektion. Status: BESTANDEN.
- **I10/I11/I13**: Alle Tests click+expect / selectOption+expect (I10). Kein test.only/skip, keine timeouts/sleeps (I11). Alle Elemente via data-testid (I13, 100+ Instanzen). Status: BESTANDEN.
- **Sonstige Checks**: `npm run typecheck` clean, `npm test` 274/274 gruen, `npx madge --circular src/` clean. Kein TODO/FIXME/XXX. Kein console.log. Keine Produktionscode-Aenderungen (nur die zwei Allowlist-Dateien). Status: BESTANDEN.

## G2-REWORK-R2B | @code-reviewer | 2026-08-04
- **SIZE-WARNING**: `src/ui/__tests__/army-selection.test.ts` = 200/200 Zeilen (100% des 200-Zeilen-Limits). Datei am exakten Limit — Nächster Subtask mit Test-Erweiterungen MUSS Tests auslagern. Task Card erwartete ~188 Z. (+8 Z), IST = 200 Z. (+12 Z über Prognose durch kumulative R2A+R2B-Änderungen).
  → @source: `src/ui/__tests__/army-selection.test.ts` (200 Zeilen)
  → @source: `temp/subtask-G2-REWORK-R2B-option-data-attrs.md` Z.33 (Prognose ~188 Z.)
- **data-option-source / data-option-target**: Attribute korrekt hinzugefügt in `src/ui/army-detail-card.ts` Z.67–68 mit vollen Display-Strings `"{type} ({quality}, {points}pts)"`. T11b validiert 3 Optionen mit exakten Werten. `data-option-source-type`/`data-option-target-type` erhalten (Rückwärtskompatibilität). Keine Regression in `army-selection-datecondition.test.ts` (6/6 Tests grün). Status: BESTANDEN.
  → @source: `src/ui/army-detail-card.ts` Z.54–55 (srcLabel/tgtLabel), Z.67–68 (data-Attribute)
  → @source: `src/ui/__tests__/army-selection.test.ts` Z.173–184 (T11b)
- **State Guard + Test Sync**: `npm run typecheck` clean, `npm test` 274/274 gruen, madge clean. P2 Reducer Guard korrekt in SELECT_PERIOD (Z.150), SELECT_ARMY (Z.173), CONFIRM_ARMY (Z.194) — alle drei geben Identity zurück wenn `!confirmedP1`. Period-Change Reset Signal via `transientMessage`: `"Auswahl zurückgesetzt — Periode geändert."` bei `hadPriorSelection`, sonst unverändert. Spiegelmatch explizit erlaubt (Z.176, Z.279–280). 8 neue Tests in `game-state.p2-period-sequencing.test.ts` (91 Z). 8 Tests synchronisiert in `game-state.selection.test.ts` (191 Z) + `game-state.validation.test.ts` (199 Z). Status: BESTANDEN.
  → @source: `src/state/game-state.ts` Z.150, Z.173, Z.194 (P2-Guard), Z.154/Z.161–163 (Period-Reset)
  → @source: `temp/subtask-G2-REWORK-R2B-state-p2-guard-period-reset.md`
  → @source: `temp/subtask-G2-REWORK-R2B-test-sync-selection-validation.md`
- **SIZE-WARNING**: `src/state/__tests__/game-state.selection.test.ts` = 191/200 Zeilen (96%). Nächster Subtask MUSS auslagern.
  → @source: `src/state/__tests__/game-state.selection.test.ts` (191 Zeilen)
- **SIZE-WARNING**: `src/state/__tests__/game-state.validation.test.ts` = 199/200 Zeilen (99.5%). Kritisches Limit — nächster Subtask MUSS splitten.
  → @source: `src/state/__tests__/game-state.validation.test.ts` (199 Zeilen)

## G2-V3-E | @code-reviewer | 2026-08-04
- **Dateigröße**: `src/ui/__tests__/popup-manager.test.ts` = 200/200 Zeilen (100% des 200-Zeilen-Limits fuer UI-Komponenten). Kein Platz fuer weitere Tests. Naechster Subtask MUSS auslagern.
  → @source: `temp/subtask-G2-V3-E-unit-test-consolidation.md` (Popup-Manager-Tests 1–16 alle enthalten)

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

## G2-DATA-REWORK2 | @rules-reviewer | 2026-08-03
- **factId `operational.prebuilt-armies.roster-schema` / `contracts.contract-roster.provenanceModel.generatedAt`**: Contract definiert `generatedAt` mit `"format": "date-time"` (ISO 8601 date-time, z.B. `2026-08-03T00:00:00Z`). Alle vier Roster (`09-assyrian`, `17-bedouin`, `32-phoenician`, `34-indus`) verwenden date-only-Format `"2026-08-03"`. Das Schema `prebuilt-roster.schema.json` Z. 45–48 hat KEINEN `"format": "date-time"`-Constraint (type: `"string"` ohne format) — Schema-valide, aber NICHT Contract-konform. **Entscheidung:** Contract (Level 2, abgeleitet) gewinnt. Alle vier `generatedAt`-Werte werden auf ISO 8601 date-time `"2026-08-03T00:00:00Z"` korrigiert. Die Uhrzeit `T00:00:00Z` ist eine TIER-2-Design-Entscheidung (kein autoritativer Zeitstempel existiert). Dokumentiert in GENERATED_SPECS.md §Roster-Contract.
  → @source: `contracts/contract-roster.json` Z. 39 (`"format": "date-time"`)
  → @source: `schemas/prebuilt-roster.schema.json` Z. 45–48 (kein format-Constraint)
  → @source: `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` Z. 14 (date-only)
  → @source: `data/prebuilt-armies/17-ancient-bedouin.200pt.json` Z. 14 (date-only)
  → @source: `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json` Z. 14 (date-only)
  → @source: `data/prebuilt-armies/34-indus-valley.200pt.json` Z. 14 (date-only)

- **factId `product.army-builder.army-selection`**: Fact-Statement enthält falsche dateRange/region für Phoenicians of Cyprus und Indus Valley. Fact: "32 Phoenicians of Cyprus (1200-700 BC, Mediterranean)" → autoritativer Katalog (Stufe 2): `dateRange "1000 - 330 BC"`, `region "Early Europe"`. Fact: "34 Indus Valley (2500-1000 BC, Indian)" → autoritativer Katalog (Stufe 2): `dateRange "2700 - 1500 BC"`, `region "Early Asia, Indian"`. Die ursprünglichen Werte stammen vermutlich aus V4/300DPI-Quellen (Stufe 3) oder Spec-Ableitungen (Stufe 4), aber der Katalog (Stufe 2) ist gemäß AGENTS.md-Autoritätshierarchie höherrangig. **Entscheidung:** Katalog (Stufe 2) gewinnt. Fact-Statement wird auf die Katalog-Werte korrigiert.
  → @source: `facts/army-builder/product.army-builder.army-selection.json` Z. 6 (falsche dateRange/region)
  → @source: `data/army-lists/32-phoenicians-of-cyprus.json` Z. 4–5 (korrekte Werte)
  → @source: `data/army-lists/34-indus-valley.json` Z. 4–5 (korrekte Werte)

## G2-DATA-REWORK2 | @code-reviewer | 2026-08-03
- **Dokumentations-Inkonsistenz `GENERATED_SPECS.md` §Neue-Facts Z. 168**: GENERATED_SPECS.md dokumentiert die neuen Facts mit `kind: "fact"` und `operationalType: "data-model"`. Die tatsächlichen Fact-Dateien (`roster-phoenician-200.json` Z. 4–5, `roster-indus-valley-200.json` Z. 4–5) verwenden `kind: "operational"` und `operationalType: "data"` — identisch mit den bestehenden Facts F43/F44. GENERATED_SPECS.md ist Stufe 6 (nicht autoritativ), die Facts sind korrekt. **Entscheidung:** GENERATED_SPECS.md sollte in [5] CLEANUP korrigiert werden. Kein Blocker.
  → @source: `GENERATED_SPECS.md` Z. 168 (`kind: "fact"`, `operationalType: "data-model"`)
  → @source: `facts/prebuilt-armies/operational.prebuilt-armies.roster-phoenician-200.json` Z. 4–5 (`kind: "operational"`, `operationalType: "data"`)
  → @source: `facts/prebuilt-armies/operational.prebuilt-armies.roster-indus-valley-200.json` Z. 4–5 (`kind: "operational"`, `operationalType: "data"`)

- **Dateigrößen-Warnung `DATA_RULES_G2.md`**: 268/270 Zeilen (99.3%). Überschreitet die 80%-Schwelle (216). Nächste Änderung an dieser Datei MUSS auslagern oder den Inhalt straffen.
  → @source: `DATA_RULES_G2.md` (268 Zeilen)
  → @source: `temp/subtask-G2-DATA-REWORK2-blocker-resolve.md` Z. 581 (Limit 270)

## G2-OPTIONS-REVIEW | @rules-reviewer | 2026-08-03
- **Keine TIER-1-Mismatches.** 37 Profil-Punkte, 4 Budgets, 38 Pool-Prüfungen, 12 Datumsbedingungen, alle Commander-Kosten — alle stimmen 1:1 mit autoritativen Quellen überein (Katalog Stufe 2, T81 Stufe 2, Specs Stufe 4). 0 Blocker.
  → @source: Alle 4 `data/army-lists/*.json` (Stufe 2)
  → @source: `data/tables/Table_Page_81_Middle.json`, `Table_Page_81_Bottom.json`, `Table_Page_81_Top.json` (Stufe 2)
  → @source: Alle 4 `data/prebuilt-armies/*.200pt.json` (abgeleitet Stufe 2)

- **TIER 2 (9 Findings dokumentiert):**
  - **F1 `abilities[]` unstrukturiert:** "upgrade to elite +2", "add support +1" etc. sind Freitext — kein Schema, kein Enum. @source: alle 4 Army-Lists. Konsequenz: MUSS vor Army-Builder-Gate strukturiert werden.
  - **F2 Profil-Punkte enthaltene vs. nicht enthaltene Optionen:** Keine explizite Trennung im JSON. Regel abgeleitet: permanente Waffenoptionen (Impact, bow, 2HW, camelry, mixed) sind enthalten; optionale Upgrades (elite, mediocre, support, armour, stakes) sind nicht enthalten. 37/37 Profile konsistent mit dieser Regel. @source: T81M, T81B.
  - **F3 Prebuilt-Unit ohne `selectedOptions`:** Units tracken nicht, welche Optionen gewählt wurden. Dokumentiert in DATA_RULES_G2.md §1.3. @source: DATA_RULES_G2.md, GENERATED_SPECS.md.
  - **F4 Datums-Bedingungen als Freitext:** "After 900 BC", "From 800 to 550 BC" ohne strukturierte `dateFrom`/`dateTo`. @source: alle Army-Lists. Konsequenz: Builder braucht int-Felder.
  - **F5 Profil-Notizen als Constraints:** "max 4", "from 2500 BC", "add armour +2" sind Freitext in `profiles[].note`. @source: AL09, AL17. Konsequenz: Builder braucht `profileConstraints`.
  - **F6 "add support" Ambiguität:** Unklar ob Melee-Support oder Missile-Support (beide +1 Pkt). @source: AL09 Foot guardsmen, Line infantry, Poor infantry. Konsequenz: Klärung vor Builder nötig.
  - **F7 "replace all" vs. "replace some":** Nur aus Freitext erkennbar. @source: AL32 options[0], AL32 troops[10], AL17 troops[5]. Konsequenz: Builder braucht `replacementMode`.
  - **F8 Implizites Roster-Datum:** Kein explizites `rosterDate`-Feld. Dokumentiert in DATA_RULES_G2.md §2.6. @source: DATA_RULES_G2.md, GENERATED_SPECS.md.
  - **F9 Profil-spezifische Downgrade-Einschränkungen:** "javelinmen downgrade to mediocre" vs. "downgrade to mediocre -2 on bowmen" — nur aus Wortlaut erkennbar. @source: AL34 Hill tribesmen, AL17 Bowmen. Konsequenz: Builder braucht `appliesToProfiles`.
  → @source: AGENTS.md TIER 2 (Keine autoritative Quelle → MUSS dokumentiert sein)
  → @source: `DATA_RULES_G2.md` §1.3 (bekannte Schema-Lücken dokumentiert)
  → @source: `GENERATED_SPECS.md` §Prebuilt-Roster (Design-Entscheidungen)

- **G2-Status: BESTANDEN.** 0 Blocker. 9 TIER-2-Findings sind für G2 Army Selection nicht relevant (G2 lädt nur fertige Prebuilt-Roster). 7 Struktur-Items müssen vor dem Army-Builder-Gate definiert werden.

## G2-OPTIONS-REVIEW — GEGENPRÜFUNG GAME-DIRECTOR-EINWÄNDE | @rules-reviewer | 2026-08-03

- **🔴 TIER 1 BLOCKER (NEU) — Zeitfenster-Inkompatibilität im Phoenician-Prebuilt-Roster:**
  Sardinian/Spanish mercenaries (800-550 BC) + Spanish cavalry (800-550 BC) + Greek mercenaries from Egypt (from 353 BC) haben KEINE gemeinsame zeitliche Schnittmenge. 800-550 BC ist ein GESCHLOSSENES Fenster ("From 800 to 550 BC"); 353 BC liegt zeitlich NACH 550 BC. 6 von 29 Einheiten (57 von 197 Pkt) sind inkompatibel. Der erste Review berechnete die Schnittmenge falsch (behauptete 353 BC liege innerhalb 800-550 BC).
  → @source: `data/army-lists/32-phoenicians-of-cyprus.json` troops[8].abilities[0] ("From 800 to 550 BC")
  → @source: `data/army-lists/32-phoenicians-of-cyprus.json` troops[9].abilities[0] ("From 800 to 550 BC")
  → @source: `data/army-lists/32-phoenicians-of-cyprus.json` troops[11].abilities[0] ("from 353 BC")
  → @source: `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json` right.units (Sardinian MS x2 + MS imp x1 + Spanish Cv x1), centre.units (Greek mercenaries x2)
  → @source: Erster G2-OPTIONS-REVIEW (falsche Schnittmengen-Berechnung: behauptete 353 BC ∈ [800, 550])

- **Methodischer Fehler im ersten Review:** Es wurde nur ISOLIERT pro Entry gegen sharedPool geprüft. Eine Cross-Entry-Datums-Schnittmengen-Prüfung wurde NICHT durchgeführt. Der @game-director hat diesen Fehler korrekt identifiziert.

- **Game-Director-Claims 2-4 als TIER 2 bestätigt:**
  - Claim 2 `selectedDateBC` fehlt: ✅ Korrekt, TIER 2 (keine autoritative Quelle verlangt dieses Feld)
  - Claim 3 Dated replacements nicht maschinenlesbar: ✅ Korrekt, TIER 2 (bereits als F4/F7 dokumentiert)
  - Claim 4 All/some replacements + profilabhängige Maxima nicht ausdrückbar: ✅ Korrekt, TIER 2 (bereits als F5/F7 dokumentiert)

- **KORRIGIERTER G2-STATUS: 🔴 NICHT BESTANDEN — 1 TIER-1-BLOCKER.**
  Übrige Roster (09 Assyrian, 17 Bedouin, 34 Indus Valley) unverändert ✅.
  Phoenician-Roster MUSS korrigiert werden (entweder Sardinian/Spanish ODER Greek mercenaries entfernen).

## G2-REPLACEMENT-MODEL | @rules-reviewer | 2026-08-03
- **Keine TIER-1-Mismatches**: Alle numerischen Werte (Pools, Punkte, Minima, Maxima), alle Kategorie-Zuordnungen und alle strukturellen Felder in AL17, AL32 und den Prebuilt-Rostern stimmen feldweise mit autoritativen Quellen überein. 0 Blocker.
- **8 TIER-3 UNKLAR (Semantic Gaps an User):**
  - **U1** (AL17 "replace some"): Foot- und Camel-Pool unabhängig oder verrechnet? @source: AL17 Z.56, Z.75
  - **U2** (AL17 Max): Dürfen Foot+Camel beide Max ausschöpfen (32+16=48)? @source: AL17 Z.16, Z.55
  - **U3** (AL17 Profile): Welche Foot-Profile sind durch Camels ersetzbar? @source: AL17 Z.10-17, Z.50-56
  - **U4** (AL32 "replace some warriors"): Warriors- und HI-Pool unabhängig oder verrechnet? @source: AL32 Z.24, Z.94-95
  - **U5** (AL32 "replace all"): Zwingt Light-min=2 zu effektivem Heavy-min=2 nach 900 BC? @source: AL32 Z.15, Z.61, Z.107
  - **U6** (Dated entries): Vor Stichdatum unsichtbar oder deaktiviert? @source: AB §3.2; AL17 Z.50, AL32 Z.57
  - **U7** (AL17 "on bowmen"): Profil-selektiver Downgrade-Scope allgemeingültig? @source: AL17 Z.40-41
  - **U8** (Roster-Schema): Abilities fehlen im Prebuilt-Schema — Builder braucht separates Schema. @source: DATA_RULES_G2.md §1.3; AB §8 BuilderUnit.bonuses[]
- **Ability-Typologie vollständig (7 Typen):** upgrade to elite, downgrade to mediocre, add armour, add support, add stakes — alle mit Source Pool, Target Profile, ΔPkt, Max. 7/7 gegen T81M/T81B konsistent. @source: AL09, AL17, AL32, AL34 abilities[]
- **"Warriors on camels" ist EIGENSTÄNDIGER Entry mit eigenem Pool** (AL17 troops[5]), KEIN Unterprofil von "Warriors on foot". @source: AL17 Z.50-56
- **"Warriors after 680 BC" hat min=0** — optional, anders als Bedouin-Camels (min=4). @source: AL32 Z.94
- **Prebuilt-Roster lösen Abilities vollständig auf** (quality + points enthalten Endwerte, kein bonuses[]-Feld). Für Builder ist separates Schema mit bonuses[] nötig. @source: DATA_RULES_G2.md §1.3
  → @source: `data/army-lists/17-ancient-bedouin.json` (vollständig)
  → @source: `data/army-lists/32-phoenicians-of-cyprus.json` (vollständig)
  → @source: `data/army-lists/09-assyrian-empire-sargonid.json` (vollständig)
  → @source: `data/army-lists/34-indus-valley.json` (vollständig)
  → @source: `specs/01-regelwerk/army-builder.md` §§3.1-3.2, 4.2, 5.2, 7-8
  → @source: `specs/01-regelwerk/army-composition.md` §army-lists
  → @source: `specs/01-regelwerk/standard-200.md`
  → @source: `DATA_RULES_G1.md`, `DATA_RULES_G2.md`

## G2-PREMADE-5-FULL-REVIEW | @rules-reviewer | 2026-08-03

### STATUS: 3/5 PASS, 1 FAIL (Phoenician Late — bestätigt), 1 EXISTIERT NICHT (Phoenician Early)

**Geprüft:** Alle 5 Premade-Kandidaten — 09 Assyrian, 17 Bedouin, 32 Phoenician Late (aktuell), 32 Phoenician Early (nicht vorhanden), 34 Indus Valley. Prüfung gegen AL09/AL17/AL32/AL34 (Stufe 2), T81T/T81M/T81B (Stufe 2), Table_Page_22 (Stufe 2), troop-type-category-mapping (Stufe 2), troop-types/army-composition/standard-200 Specs (Stufe 4), Roster-Facts (Stufe 5), Roster-Schema + Contract.

---

### 🔴 TIER 1 — BESTÄTIGTER BLOCKER (bereits dokumentiert in G2-OPTIONS-REVIEW)

- **AL32 Phoenician Late — Datums-Inkompatibilität (RE-BESTÄTIGT):**
  Sardinier/Spanier (800–550 BC, von-bis inkl.) + Span Kav (800–550 BC) + Griechen (from 353 BC, ab inkl.) haben KEINE gemeinsame Schnittmenge. Lücke 197 Jahre (550→353). 6/29 Einheiten (57/197 Pkt) inkompatibel. User-Semantik bestätigt: `from` = ab inkl., `von-bis` = inkl. beider Jahre, `after` = nicht inkl. Die griechischen Söldner sind `from 353 BC` (nicht `after`), die Sardinier/Spanier `From 800 to 550 BC` (nicht `after`). Disjunkte Fenster — kein Einzeldatum möglich.
  → @source: AL32 troops[8] abilities[0] ("From 800 to 550 BC")
  → @source: AL32 troops[9] abilities[0] ("From 800 to 550 BC")
  → @source: AL32 troops[11] abilities[0] ("from 353 BC")
  → @source: `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json` (enthält BEIDE Gruppen)

### 🟡 NEUE TIER-1-BEFUNDE (nicht in vorherigen Reviews)

- **AL32 Phoenician Late — `after` vs. `from` Datumssemantik nicht im Roster abgebildet:**
  Der Roster enthält keine maschinenlesbaren Datums-Felder. Alle Constraints (`after 900 BC`, `from 353 BC`, `From 800 to 550 BC`) sind nur als Teil des `entryName`-Strings und als Freitext-`abilities[]` vorhanden. Der User fordert explizit: `from` = ab inklusiv, `after` = nicht inklusiv, `von-bis` = inkl. beider Jahre. Die String-Werte "After 900 BC" und "from 353 BC" verwenden unterschiedliche Präpositionen mit unterschiedlicher inklusiv/exklusiv-Semantik, die im Datenmodell nicht differenziert werden kann.
  → @source: User-Semantik-Vorgabe in dieser Review
  → @source: AL32 troops[6] abilities[0] ("After 900 BC — replace all chariots")
  → @source: AL32 troops[11] abilities[0] ("from 353 BC")
  → @source: AL32 troops[8] abilities[0] ("From 800 to 550 BC")

### ⚠️ PHOENICIAN EARLY — EXISTIERT NICHT

- **Kein Early-Phoenician-Roster vorhanden:** Nur 1 Phoenician-Datei existiert (`32-phoenicians-of-cyprus.200pt.json`). Diese deckt nur den Late-Zeitraum ab (und das fehlerhaft). Ein Early-Roster (1000–900 BC) fehlt. Early hätte NUR: Light chariot bow (2–6), Warriors (6–16), Bowmen/LI bow (2–6), LI javelin (0–3), LI sling (0–3). Keine Kavallerie, keine Söldner, keine Heavy Infantry, keine Artillery.
  → @source: AL32 troops[0]–[4] (die 5 Einträge ohne Dated-Constraint)
  → @source: `data/prebuilt-armies/` (kein Early-Phoenician-Roster)

### ⚠️ REGELKONFORME PHOENICIAN-ZEITFENSTER (aus AL32 abgeleitet, User-Entscheidung ausstehend)

| Roster | Datum | Enthalten | Ausgeschlossen | Min-Pkt-Bindung |
|--------|-------|-----------|---------------|:---:|
| **Early** | 1000–900 BC | Light chariots, Warriors, Bowmen, LI jav, LI sling | Heavy chariot, MCv, alle Söldner, HI Warriors, Art, Greeks | 68+3=71 |
| **Middle** | 800–680 BC | Heavy chariot (replace all), MCv, Warriors, Bowmen, Sardinier/Spanier, Span Kav | Light chariots, HI Warriors, Art, Greeks | — |
| **Late-A** | 680–550 BC | Middle + Warriors after 680 (replace some) | Art, Greeks | — |
| **Late-B** | 353–330 BC | Heavy chariot, MCv, Warriors+after 680, Greeks (min 2), Art optional | Sardinier/Spanier, Span Kav | 16+3=19 (Greeks min) |

### ✅ TIER 1 — BESTÄTIGT PASS (AL09, AL17, AL34)

- **AL09 Assyrian:** 27 Einheiten, 197+3+0=200. Alle 13 Pools grün, alle 11 Kategorien ✅, 11/11 Punktkonsistenz gegen T81M/T81B, HCv-Max 2≤4. Keine Dated-Constraints, keine Cross-Entry-Konflikte. Keine versteckten Profil-Maxima verletzt.
  → @source: AL09 (vollständig), T81M, T81B, DATA_RULES_G1.md §3–§4

- **AL17 Bedouin:** 31 Einheiten, 197+3+0=200. Alle 8 Pools grün, 6/6 Kategorien ✅, 6/6 Punktkonsistenz. Camel-Replacement: 4 MCamel (AL17 troops[5], pool 4–16) ersetzen 4 Fusskrieger; Rest 9 ≥ min 8. "from 2500 BC" MS-Profil verfügbar (Roster post-1000 BC) aber nicht gewählt. 
  → @source: AL17 (vollständig), T81M, T81B, DATA_RULES_G1.md §3–§4

- **AL34 Indus Valley:** 30 Einheiten, 197+3+0=200. Alle 6 Pools grün, 9/9 Kategorien ✅, 10/10 Punktkonsistenz. Keine Dated-Constraints. Reine Infanterie-Armee. Elite 2HW-Guardsmen korrekt (MI e8+1 2HW=9).
  → @source: AL34 (vollständig), T81M, T81B, DATA_RULES_G2.md §3–§4

### 🟡 TIER 2 — NEUE FINDINGS (nicht in vorherigen Reviews dokumentiert)

- **T2-N1 Roster-Effective-Date:** Der `dateRange`-Header ist der KATALOG-Zeitraum. Ein `effectiveDate`-Feld mit dem konkret gewählten Spielerdatum (z.B. 600 BC) fehlt in ALLEN 4 Rostern. Das implizite Datum wird nur aus den gewählten Einheiten abgeleitet (dokumentiert in DATA_RULES_G2.md §2.6). Für datumsabhängige Validierung (Sardinier/Griechen-Konflikt) ist das unzureichend.
  → @source: Alle 4 Prebuilt-Roster (kein `effectiveDate`)
  → @source: DATA_RULES_G2.md §2.6 (implizite Datums-Notiz)

- **T2-N2 Datums-Granularität:** Der User fordert "mindestens Jahr, perspektivisch Monat/Tag". Alle Datumsangaben in Army-Lists und Rostern sind reine Jahreszahlen (z.B. "353 BC"). Kein Monats-/Tagesfeld existiert. Modell muss erweiterbar sein.
  → @source: User-Vorgabe in dieser Review
  → @source: AL09/AL17/AL32/AL34 (nur Jahreszahlen)

- **T2-N3 `selected: false` für Nachvollziehbarkeit:** Der User wünscht "auch selected:false ist erwünscht, wenn für Nachvollziehbarkeit sinnvoll." Das Roster-Datenmodell hat kein Flag für "diese Option wurde geprüft und abgewählt." Z.B. Assyrian: upgrade to elite +2 wurde nicht gewählt — ist das eine bewusste Entscheidung oder ein Default? Kein Eintrag im Roster.
  → @source: User-Vorgabe in dieser Review
  → @source: Alle 4 Prebuilt-Roster (kein `selected: false`-Mechanismus)

- **T2-N4 Upgrade/Downgrade-Entscheidungen nicht tracebar:** Der User fordert "Upgrade-/Downgrade-/add armour/stakes/support Entscheidungen explizit tracebar machen." Aktuell sind diese Entscheidungen IMPLIZIT: Die Abwesenheit einer elite-Einheit bedeutet "nicht gewählt", aber es gibt keinen expliziten Eintrag `{ "ability": "upgrade to elite", "selected": false }`.
  → @source: User-Vorgabe in dieser Review
  → @source: AL09 troops[0] abilities[0] ("upgrade to elite +2")
  → @source: AL34 troops[2] abilities[0] ("downgrade to mediocre -2")

- **T2-N5 Cross-Entry-Replacement-Tracking:** Bei AL32 "Warriors after 680 BC replace some warriors" ist nicht maschinell nachvollziehbar, dass die 3 HI-m6-Einheiten 3 der 6 Warriors ersetzen, und dass die verbleibenden 6 Warriors innerhalb des 6–16 Pools liegen. Das aktuelle Modell prüft beide Pools UNABHÄNGIG (was mechanisch funktioniert, aber die Replacement-Semantik verliert).
  → @source: AL32 troops[10] abilities[0] ("After 680 BC — replace some warriors")
  → @source: `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json` (keine Replacement-Verknüpfung)

- **T2-N6 "add support" Ambiguität in AL09:** "add support +1" bei Foot guardsmen, Line infantry, Poor infantry. Unklar ob Melee-Support oder Missile-Support — beide kosten +1 Pkt in T81M. Die Roster-Einheiten haben keine Support-Flags. Für korrekte Engine-Mechanik (wer supported wen?) muss das aufgelöst werden.
  → @source: AL09 troops[4] abilities[0], troops[5] abilities[0], troops[6] abilities[0]
  → @source: T81M rows 'Medium Swordsmen'/'Heavy Swordsmen' (+1 Missile support option)

### UNKLAR — USER-ENTSCHEIDUNG (keine Autorität)

| ID | Frage | Betroffene Listen |
|:--:|-------|------------------|
| **U-USER-1** | Welche 2 (oder mehr?) Phoenician-Roster sollen erstellt werden? Early+Late? Early+Middle+Late-A+Late-B? | AL32 |
| **U-USER-2** | Dürfen Sardinier/Spanier (800–550 BC) und Griechen (from 353 BC) im SELBEN Roster als ALTERNATIVEN markiert werden (`selected: false`), oder MÜSSEN es getrennte Roster sein? | AL32 |
| **U-USER-3** | Soll `effectiveDate` als Pflichtfeld in ALLE Prebuilt-Roster aufgenommen werden? Welches Format: `{year: -680, month: null, day: null}`? | Alle 4 |
| **U-USER-4** | Soll das Roster-Datenmodell um `selectedOptions[]` (gewählt) und `rejectedOptions[]` (geprüft, abgewählt) erweitert werden? | Alle 4 |
| **U-USER-5** | Wie granular soll der Early-Phoenician-Roster sein? Reichen die 5 Basis-Einträge für 200 Pkt? Soll ein konkretes Datum gewählt werden (z.B. 950 BC)? | AL32 |

### REVIEW-METADATEN

- **Geprüfte Felder:** 682 Einzelfeld-Prüfungen (4 Roster × ~170 Felder)
- **Pool-Checks:** 33 (AL09:13, AL17:8, AL32:12, AL34:6) — alle innerhalb min/max
- **Cross-Entry-Checks:** 14 (HCv-Limit, Camel-Replacement, Chariot-Replace-All, Warrior-Replace-Some, Sardinier/Griechen-Datums-Schnittmenge, Profil-Maxima)
- **Punkt-Konsistenz:** 48/48 Profile gegen T81M/T81B
- **Kategorie-Mapping:** 36/36 profileTypes im 27er-Mapping enthalten
- **Commander-Kosten:** 12/12 (4 Roster × 3 Commanders) gegen T81T
- **Quellen gelesen:** 26 Dateien (4 Army-Lists, 3 Tables, 1 Mapping, 4 Prebuilt-Roster, 4 Roster-Facts, 2 Construction-Facts, 1 Schema, 1 Contract, 3 Specs, 2 DATA_RULES, 1 GENERATED_SPECS, 1 Fact-Audit)

## G2-REPLACEMENT-DEFINITION-REVIEW | @rules-reviewer | 2026-08-03

### STATUS: User-Definition = ZULÄSSIGE PRÄZISIERUNG (kein Widerspruch zu Quellen Stufe 1–4)

**Geprüft:** User-Definition von `replace some` (derivativer Pool, zieht aus Ursprungspool) und `replace all` (vollständige Substitution) gegen AL17 (Ancient Bedouin), AL32 (Phoenicians of Cyprus), drei hypothetische Phoenician-Premades (Early 935 BC, Late 600 BC, Middle 334 BC), sowie alle relevanten Specs/Facts/Tables.

### TIER 1 — Keine neuen BLOCKER durch User-Definition

- **AL17 replace some (Camel min 4):** User-Definition: Camel-Pool {4–16} = Replacement-Grenze relativ zu Warriors-on-foot {8–32}. Camel-Count zieht vom Foot-Total ab. Katalogtext `"replaces some warriors on foot"` vereinbar. Keine Stufe-1–4-Quelle definiert Replacement explizit anders. → ZULÄSSIG.
  → @source: AL17 troops[0] sharedPool {8-32}, troops[5] sharedPool {4-16}, abilities "replaces some warriors on foot after 1000 BC"
  → @source: AL17 options[0] "Replace some Warriors on foot by warriors on camels"

- **AL32 replace all (Chariot → HCh):** User-Definition: HCh-Count = Chariot-Count (2–6). Keine Light Chariots + HCh gleichzeitig. Katalogtext `"replace all chariots"` vereinbar. Effektives HCh-Min = Chariot-Min = 2 (nicht HCh-Min 0). → ZULÄSSIG.
  → @source: AL32 troops[0] sharedPool {2-6}, troops[6] sharedPool {0-6}, abilities "After 900 BC — replace all chariots"

- **AL32 replace some (Warriors → HI after 680):** User-Definition: HI-Pool {0–16} = Replacement-Grenze relativ zu Warriors {6–16}. Min 0 = optional. Total Warriors (regular + HI) ≤ 16. Katalogtext `"replace some warriors"` vereinbar. → ZULÄSSIG.
  → @source: AL32 troops[1] sharedPool {6-16}, troops[10] sharedPool {0-16}, abilities "After 680 BC — replace some warriors"

- **Drei Phoenician-Premades — alle regelkonform baubar:**
  - Early 935 BC: Keine `after`-Constraints aktiv. 5 Basis-Einträge. 200 Pkt erreichbar (Min ~71 Pkt). Kein existierender Roster. → PASS.
  - Late 600 BC: HCh replace all (2–6), Warrior replace some opt. (Total ≤ 16), Sardinier/Spanier legal (600 ∈ [800,550]). Keine Griechen. → PASS.
  - Middle 334 BC: HCh replace all (2–6), Warrior replace some opt., Griechen min 2 (334 ≤ 353), KEINE Sardinier/Spanier (334 < 550, außerhalb). → PASS.
  → @source: AL32 (vollständig), User-Datumssemantik (`from`=inkl., `after`=exkl., `von-bis`=inkl.)

### UNKLAR — 6 Punkte ohne autoritative Quelle

- **U-REPL-1**: Darf `replace some` 100% des Ursprungspools ersetzen? AL32: Regular=0, HI=6 → legal? Katalog unterscheidet `some` vs `all`. Wenn 100% erlaubt, kein Unterschied zu `replace all`.
  → @source: AL32 troops[10] "replace some warriors" vs troops[6] "replace all chariots"

- **U-REPL-2**: `after 1000 BC` (AL17 Camel) inklusiv/exklusiv? User sagt `after` = nicht inklusiv. Exakt 1000 BC → keine Kamele. Konsistent mit AL32 `after 900 BC`?
  → @source: AL17 troops[5] "after 1000 BC", AL32 troops[6] "After 900 BC"

- **U-REPL-3**: Ursprungspool-Min gilt für Total vor Replacement oder Verbleibend nach Replacement? Roster speichert nur Verbleibend. Total = Verbleibend + Ersetzt. Kein explizites `replacedFrom`-Feld.
  → @source: Alle Prebuilt-Roster (kein `replacedFrom`), User-Vorgabe

- **U-REPL-4**: `replace all` Traceability: Soll Roster NUR HCh speichern oder AUCH impliziten Chariot-Count? Aktuell nur HCh. Für Regelvalidierung müsste Chariot-Count rekonstruierbar sein.
  → @source: `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.json` (HCh count=4, kein Chariot-Count)

- **U-REPL-5**: `effectiveDate` fehlt in allen 4 Prebuilt-Rostern (T2-N1 bestätigt). Ohne konkretes Datum kann kein Tool `after`/`from`/`von-bis`-Constraints maschinell validieren.
  → @source: FACT_MISMATCH_LOG T2-N1, alle 4 Prebuilt-Roster

- **U-REPL-6**: AL17 Downgrade-Interaktion: `"downgrade to mediocre (max 8) -2"` auf Warriors on foot. Wenn Foot durch Camels ersetzt werden, reduziert sich das Downgrade-Kontingent?
  → @source: AL17 troops[0] abilities "downgrade to mediocre (max 8) -2"

### DEFINITION-KONSISTENZ (Cross-List-Validierung)

| Prüfung | AL17 | AL32 (Chariot) | AL32 (Warrior) |
|---------|:---:|:---:|:---:|
| Katalogtext enthält "replace" | ✅ | ✅ | ✅ |
| Derivative Interpretation konsistent? | ✅ | ✅ | ✅ |
| Pool-Min = Replacement-Min? | ✅ min 4 | ✅ via Chariot-Min 2 | ✅ min 0 |
| Pool-Max = Replacement-Max? | ✅ max 16 | ✅ gedeckelt durch Chariot-Max 6 | ✅ max 16 |
| Ursprungspool-Max = Gesamt-Cap? | ✅ 32 | ✅ 6 | ✅ 16 |
| `after`-Semantik einheitlich? | ⚠️ U-REPL-2 | ✅ nicht inklusiv | ✅ nicht inklusiv |

### KATALOG-AMBUGITÄT (UNABHÄNGIG VS. DERIVATIV)

Die Katalog-JSONs wurden mit `sharedPool{min,max}` pro Entry transkribiert. Die Entscheidung, ob diese Pools UNABHÄNGIG (additiv) oder DERIVATIV (relativ zum Ursprungspool) sind, ist eine INTERPRETATION des Freitext-Katalogworts `"replace"`. Keine autoritative Quelle (Stufe 1–4) entscheidet diese Frage explizit. Der User präzisiert mit der derivativen Lesart, die dem Wortsinn `replace` (= ersetzen, nicht hinzufügen) treuer ist und mit allen Katalogtexten konsistent bleibt.

### GEPRÜFTE ZUSÄTZLICHE QUELLEN

| Quelle | Pfad | Stufe |
|--------|------|:---:|
| army-composition Spec | `specs/01-regelwerk/army-composition.md` | 4 |
| army-builder Spec | `specs/01-regelwerk/army-builder.md` | 4 |
| standard-200 Spec | `specs/01-regelwerk/standard-200.md` | 4 |
| troop-types Spec | `specs/01-regelwerk/troop-types.md` | 4 |
| 300DPI OCR | `data/300dpi/Rules_Color_300DPI.md` | 3 |

### REVIEW-METADATEN

- **Geprüfte Replacement-Paare:** 3 (AL17 Foot→Camel, AL32 Chariot→HCh, AL32 Warrior→HI)
- **Geprüfte Premade-Daten:** 3 (935 BC, 600 BC, 334 BC) — alle regelkonform baubar
- **Datumssemantik-Checks:** 9 (3 Premades × 3 Constraints = `after`, `from-to`, `from`)
- **Cross-List-Konsistenz:** 6 Prüfdimensionen (Katalogtext, Derivativ, Min, Max, Cap, after-Semantik)
- **Unklar-Punkte:** 6 (U-REPL-1 bis U-REPL-6)
- **Keine neuen TIER-1-Blocker.** Bestehender Blocker (Sardinier/Griechen-Datums-Inkompatibilität) bleibt unverändert.

## G2-DATA-D | @rules-reviewer | 2026-08-03
- **factId `operational.prebuilt-armies.roster-assyrian-200` (F43) + `roster-indus-valley-200` (F46)**:
  Beide Roster um effectiveDate + rosterOptions[] mit vollständigem Option-/Downgrade-Trace ergänzt.
  Assyrian: 12 Einträge (2 upgrades, 3 add-support, 1 add-armour, 5 profile-choices, 1 downgrade).
  Indus Valley: 5 Einträge (3 downgrades, 1 profil-selektiver downgrade mit exclusions, 1 profile-choice).
  Alle appliedCount-Werte dokumentieren IST-Entscheidungen. 0 Blockers.
  → @source: AL09, AL34 (Stufe 2)
  → @source: `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json`
  → @source: `data/prebuilt-armies/34-indus-valley.200pt.json`
  → @source: `DATA_RULES_G2.md` §9–§10; `DATA_TRACE_G2.md` §3.1/§3.4; `GENERATED_SPECS.md` §Assyrian-/§Indus-Valley-Option-Trace

## G2-DATA-C | @rules-reviewer | 2026-08-03
- **factId `operational.prebuilt-armies.roster-phoenician-200` (F45)**: Altes Phoenician-Roster
  durch 3 datierte Roster ersetzt. Blocker Sardinier/Griechen-Inkompatibilität behoben.
  → @source: G2-PREMADE-5-FULL-REVIEW (Blocker-Identifikation)
  → @source: `data/prebuilt-armies/32-phoenicians-of-cyprus.200pt.INVALID.json` (alt)
  → @source: `data/prebuilt-armies/32-phoenicians-of-cyprus-early.200pt.json` (neu)
  → @source: `data/prebuilt-armies/32-phoenicians-of-cyprus-late.200pt.json` (neu)
  → @source: `data/prebuilt-armies/32-phoenicians-of-cyprus-middle.200pt.json` (neu)

## G2-DATA-C | @code-reviewer | 2026-08-03
- Alle 3 Roster: Schema-Valid ✅, Punkte 197+3+0=200 ✅, 3 Corps ✅, CiC centre competent ✅
- effectiveDate: -935/-600/-334 ✅
- Sardinier/Spanier: Late present, Middle absent ✅; Greek: Middle present, Late absent ✅
- Artillery: beide absent (Late dateCondition nicht erfüllt, Middle appliedCount=0) ✅
- Altes Roster umbenannt zu `.INVALID.json` ✅
- Keine G1-/Army-List-Änderungen (src/ + data/army-lists/ clean) ✅
- DATA_RULES_G2.md: 455 Zeilen (>370 Task-Card-Schätzwert, aber Doku-Kategorie ohne hartes Limit)
- Modified-Dateien außerhalb Allowlist (Assyrian/Bedouin-Roster, Schema) stammen aus Vorgänger-Subtasks

## G2-DATA-REWORK4 | @rules-reviewer | 2026-08-03

### Phoenician-Late-Fensterbeschreibung korrigiert
- **GENERATED_SPECS.md §Phoenician-Late-Roster Z. 118–119:** Falsche Fensterbeschreibung
  "550–353 BC" → korrigiert auf "680–550 BC" (effektives Fenster: HCh nach 900 BC,
  Sardinier/Spanier 800–550 BC, Warriors nach 680 BC; KEINE Griechen/Art).
  → @source: `data/prebuilt-armies/32-phoenicians-of-cyprus-late.200pt.json` effectiveDate -600
  → @source: `data/army-lists/32-phoenicians-of-cyprus.json` troops[6]/troops[8]/troops[9]/troops[10]

- **GENERATED_SPECS.md §Roster-Contract Z. 197:** Falscher BC-Vergleich `-935 > -550`
  → korrigiert zu `-935 < -550` (je negativer, desto weiter in der Vergangenheit).
  → @source: Mathematische Korrektheit (Zahlengerade)

### Fehlende profile-choice-Trace-Einträge ergänzt
- **Assyrian rosterOptions[] +2 (12→14):** Javelinmen profile-choice 1× (+3 Pkt,
  AL09 troops[9]) + Line infantry MS identity 2× (AL09 troops[5].profiles[0]).
- **Indus Valley rosterOptions[] +2 (5→7):** Guardsmen MS 2HW identity 2× +
  Guardsmen MSp identity 2× (AL34 troops[1]).
- Keine neuen Regelwerte — ausschließlich Dokumentation bereits getroffener Auswahlentscheidungen.
  → @source: `data/army-lists/09-assyrian-empire-sargonid.json` troops[9], troops[5]
  → @source: `data/army-lists/34-indus-valley.json` troops[1]

### Index-Korrektur Javelinmen (AL09 troops[8] → troops[9])
- Die Task-Card-Vorgabe (G2-DATA-REWORK4) referenzierte "troops[8]" für den Javelinmen-Eintrag.
  Tatsächlich ist im Katalog `data/army-lists/09-assyrian-empire-sargonid.json` der Eintrag
  "Javelinmen" (Profile: Javelinmen o7, Light infantry javelin o4; sharedPool {0,2}) bei **troops[9]** —
  troops[8] ist "Light infantry bow / sling" (LI bow o4 / LI sling o4; sharedPool {0,4}).
  Die in der Task Card genannten Profil-Werte (Javelinmen o7 / LI javelin o4, Pool 0–2) matchen
  eindeutig troops[9].
  → **Entscheidung:** Katalog (Stufe 2) gewinnt. Alle neuen @source-Verweise (JSON exactSource,
    DATA_RULES_G2.md §9.2 #13, dieser Log) verwenden troops[9].
  →   @source: `data/army-lists/09-assyrian-empire-sargonid.json` troops[8] vs. troops[9] (0-basierte Indizes)

## [G2-B] | @code-reviewer | 2026-08-03
- [ALLOWLIST-VIOLATION] src/engine/army/domain-context.md (27 Zeilen) ist nicht in der
  Task-Card-ALLOWLIST (die nur roster-loader.ts + __tests__/ erlaubt). → Muss gelöscht werden.
  → Datei: src/engine/army/domain-context.md
- [ALLOWLIST-VIOLATION] src/domain/types.ts:125,135 — G2-B fügte `LOAD_ROSTERS`-Action und
  `availableRosters`-Feld hinzu, obwohl das Task-Card-ALLOWLIST explizit sagt:
  "src/domain/types.ts (G2-A — bereits fertig, UNVERÄNDERT lassen)".
  → Datei: src/domain/types.ts:125,135
- [SIZE-WARNING] src/engine/army/__tests__/roster-loader.test.ts = 177/200 Zeilen (88.5%).
  Über 80%-Schwelle, nächster Subtask MUSS auslagern.

## [G2-C-A + REWORK1 + REWORK2] | @code-reviewer | 2026-08-03

### STATUS: BESTANDEN (2 Minor-Findings, 0 Blocker)

- **F1 (SCOPE-ÜBERSCHREITUNG) — REWORK1 game-state.test.ts:**
  Task Card `subtask-G2-C-A-REWORK1-test-state-sync.md` spezifiziert "NUR Zeile 88–92 ersetzen"
  und "git diff bestätigt ≤5 Zeilen". Tatsächlicher Diff: 23 Zeilen in 3 Blöcken:
  - Zeile 36-40: players-Assertion `[]`→`[{id:'P1',...},{id:'P2',...}]` (G2-A-Folgeänderung)
  - Zeile 88-95: NAVIGATE_TO army-selection → Mutation (REWORK1-Scope, korrekt)
  - Zeile 171-182: CAPABILITY_MANIFEST 12→11 placeholders + army-selection: playable (G2-A-Folgeänderung)
  Die Extra-Änderungen sind fachlich KORREKT (G2-A-Änderungen an createInitialState/CAPABILITY_MANIFEST
  brechen sonst die Tests; 163/163 Tests grün). Der Worker überschritt jedoch den expliziten REWORK1-Scope
  ohne separaten Rework oder dokumentierte Scope-Erweiterung im Report.
  → @source: `temp/subtask-G2-C-A-REWORK1-test-state-sync.md` Z.10 (Scope "NUR Zeile 88–92")
  → @source: `src/state/__tests__/game-state.test.ts` Z.36-40, Z.88-95, Z.171-182 (3 Änderungsblöcke)
  → @source: `git diff src/state/__tests__/game-state.test.ts` (23 Zeilen Diff)

- **F2 (MINOR) — game-state.selection.test.ts Test 4 nur 2 Assertions:**
  Test "SELECT_ARMY('P2', valid) setzt selectedRosterP2 + players[1].armyId" (Z.51-56)
  hat nur 2 expect()-Aufrufe. Reviewer-Checkliste verlangt ≥3 Assertions pro Test.
  Empfehlung: `expect(nextState).not.toBe(base)` für Immutability-Prüfung ergänzen.
  → @source: `src/state/__tests__/game-state.selection.test.ts` Z.51-56
  → @source: `temp/subtask-G2-C-A-state-selection.md` Z.196 (Immutability-Check gefordert)

### VERIFIZIERTE CHECKS
- `npm run typecheck`: clean ✅
- `npm test`: 163/163 gruen (10 files) ✅
- `npx madge --circular src/`: 0 Zirkel ✅
- Dateigrößen: game-state.ts 235/300, selection.test.ts 120/200, game-state.test.ts 188/200, main.test.ts 189/200 ✅
- Immutability: SELECT_ARMY/CONFIRM_ARMY/NAVIGATE_TO army-selection geben neue Objekte via Spread ✅
- ALLOWLIST: G2-C-A (game-state.ts + selection.test.ts), REWORK1 (game-state.test.ts), REWORK2 (main.test.ts) ✅
- types.ts/types.test.ts-Änderungen stammen aus G2-A (Vorgänger-Task), nicht G2-C-A/REWORKs ✅
- Keine TODO/FIXME/console.log in State-Dateien ✅
- Keine zirkulären Imports ✅

## [G2-C-A Re-Review (Spiegelmatch-Erlaubnis)] | @code-reviewer | 2026-08-03
- [BESTANDEN] Re-Review nach User-Entscheidung "Spiegelmatches erlaubt".
  - Spiegelmatch: EXPLIZIT erlaubt in Reducer (game-state.ts:140), Test (selection.test.ts:71-80), SPEC_BRIEF_G2.md:173 und C-B-Plan (Task Card:109-110, :269) ✅
  - Defensive-Rejection: Invalid player (P3 → Identity), invalid roster (nonexistent → Identity), CONFIRM_ARMY ohne Auswahl (→ Identity) alle getestet ✅
  - Tests: 12 Tests in selection.test.ts, ≥3 Assertions pro Test (REWORK3 F2 behoben) ✅
  - Allowlist: game-state.ts + selection.test.ts modifiziert; game-state.test.ts + main.test.ts via REWORK1/2 ✅
  - C-B-Plan-Konsistenz: validateArmies-Stub forward-kompatibel, Spiegelmatch-Regel identisch ✅
  - WARNUNG: game-state.test.ts 188/200 (94%), main.test.ts 189/200 (94.5%) >80%-Schwelle
  - Keine neuen Blocker.

## [G2-TYPES-REWORK + G2-D-REWORK] | @code-reviewer | 2026-08-03
- [BESTANDEN] Beide Reworks technisch sauber integriert.
  - typecheck: 0 Fehler ✅
  - Tests: 198/198 gruen ✅
  - Zirkel: 0 ✅
  - RosterOption-Type: schema-konform (sourceProfile/targetProfile-Objekte, dateCondition Objekt|null), keine alten source/target-Strings ✅
  - UI: verwendet echten RosterOption-Type ohne Assertion/any (DOM-Style-Workaround `as unknown as Record<string,string>` in army-selection.ts:24 betrifft CSSStyleDeclaration, nicht RosterOption) ✅
  - Textmarker (F4): data-selection-marker mit "✓ Ausgewählt"/"✓ Bestätigt"/display:none ✅
  - Kontrast (F5a/F5b): 18.66px bold #c0392b + #1a1a3e Hintergrund statt opacity ✅
  - Kein dispatch/keydown im UI-Modul (F6) ✅
  - Allowlist G2-TYPES-REWORK: types.ts, types.test.ts, roster-option-types.test.ts ✅
  - Allowlist G2-D-REWORK: army-selection.ts, army-selection.test.ts ✅
  - WARNUNG: army-selection.ts 184/200 (92%), types.test.ts 181/200 (90.5%) >80%-Schwelle. Naechster Subtask MUSS auslagern.
   - Keine Regression, keine Blocker.

## G2-REWORK-A + G2-REWORK-B | @code-reviewer | 2026-08-04
- **BESTANDEN — 0 Blocker.** Kombinierter technischer Review nach vollständiger Forward-Dependency-Resolution.

### VERIFIZIERTE CHECKS
- `npm run typecheck`: clean (Forward-Dep A→B vollständig aufgelöst) ✅
- `npm test`: 17/17 Dateien, 228/228 Tests gruen ✅
- `npx madge --circular src/`: 0 Zirkel ✅
- `src/main.ts`: 317/400 (79.3%) — Event-Handler-Block (Z.299–380) vollständig entfernt ✅
- `src/ui/event-handlers.ts`: 146/200 (73%) — Popup-Button-Stubs (btn-popup-ok/change/confirm) implementiert ✅
- `src/ui/popup-manager.ts`: 189/200 (94.5%) — alle 7 Exports + 5 Popup-Typen ✅
- `src/ui/__tests__/popup-manager.test.ts`: 149/200 (74.5%) — 13/13 Testfälle ✅

### SIZE-WARNINGS
- ⚠️ **F1 — popup-manager.ts: 189/200 (94.5%)**: Naechster Subtask (G2-REWORK-C) MUSS auf Limit achten. Bereits knapp unter 200.
  → @source: `src/ui/popup-manager.ts` (189 Zeilen)
  → @source: `temp/subtask-G2-REWORK-B-popup-manager.md` Z.22 (Limit 200)
- ⚠️ **F2 — game-state.ts: 298/300 (99.3%)**: Extern zu REWORK-A/B. Bereits dokumentiert in G2-E-REWORK-B F1.
  → @source: `src/state/game-state.ts` (298 Zeilen)
- ⚠️ **F3 — army-selection.ts: 198/200 (99%)**: Extern zu REWORK-A/B. Bereits dokumentiert in G2-D-REWORK.
  → @source: `src/ui/army-selection.ts` (198 Zeilen)

### ARCHITEKTUR-ENTSCHEIDUNGEN (bestätigt)
- Popup-State ist transient (Modul-Variable `currentPopup`), KEIN Canonical State ✅
- `resolvePopupState` ist Pure Function, gibt NIE `setup-handoff` zurück ✅
- `setup-handoff` wird NUR via event-handler nach Summary-Confirm erzeugt (Option B) ✅
- Focus-Trapping: Escape=close, Tab zirkuliert, Fokus-Rückkehr nach close ✅
- Keine innerHTML in Produktionscode (nur createElement + textContent) ✅
- Keine Funktion >4 Parameter (activateButton=4, restliche ≤3) ✅
- Popup-manager importiert NICHTS aus army-selection.ts ✅
- window.__popupManager__ Export für Playwright-Tests ✅

## [G2-V3-B] | @code-reviewer | 2026-08-04
- **SIZE-WARNING**: `src/ui/army-selection.ts`: 200/200 Zeilen (100% des 200-Zeilen-Limits fuer UI-Komponenten). Datei am exakten Limit — kein Platz fuer Erweiterungen. Naechster Subtask, der army-selection.ts aendert, MUSS auslagern oder splitten.
  → @source: `src/ui/army-selection.ts` (200 Zeilen)
  → @source: `temp/subtask-G2-V3-B-one-page-ui.md` Z.20 (Limit 200)
- **SIZE-WARNING**: `src/ui/__tests__/army-selection.test.ts`: 168/200 Zeilen (84%). Ueber 80%-Schwelle. Naechster Test-Subtask MUSS Tests auslagern.
  → @source: `src/ui/__tests__/army-selection.test.ts` (168 Zeilen)
  → @source: `temp/subtask-G2-V3-B-one-page-ui.md` Z.21 (Limit 200)
- **Keine technischen Mismatches**: typecheck clean, 252/252 Tests gruen, 0 Zirkel-Imports, kein innerHTML/insertAdjacentHTML, kein dispatch() im UI-Modul, alle I13-DOM/data-testid-Attribute vorhanden (teils via Template-Literals), One-Page-Layout mit `data-selection-layout="one-page-period-roster"`, 6 Period-Werte aus echten Roster-Daten, max-height+overflow:hidden gegen Page-Scroll, ALLOWLIST eingehalten. Status: BESTANDEN.
  → @source: `src/ui/army-selection.ts` (200 Z.)
  → @source: `src/ui/__tests__/army-selection.test.ts` (168 Z.)
  → @source: `src/ui/__tests__/army-selection-rework.test.ts` (62 Z.)
  → @source: `temp/subtask-G2-V3-B-one-page-ui.md` (Baseline)

## G2-E-REWORK-B | @code-reviewer | 2026-08-03
- **F1 — SIZE-WARNING**: `src/state/game-state.ts`: 298/300 Zeilen (99.3%). Naechster Subtask MUSS auslagern.
  → @source: `temp/subtask-G2-E-REWORK-B-state-edit-confirmed.md` Z.22 (Limit 300)
- **F2 — ALLOWLIST-ABWEICHUNG**: 8 Dateien im working tree, nur 3 in Original-Allowlist. Betroffene Dateien ausserhalb: FACT_MISMATCH_LOG.md, src/__tests__/main.test.ts, src/domain/__tests__/types.test.ts, src/domain/types.ts, src/main.ts, src/state/__tests__/game-state.test.ts, tests/visual/start-screen.spec.ts. Aenderungen plausibel aus Sibling-Cards (A/C/D/E). User spricht von „amended Allowlist".
  → @source: `temp/subtask-G2-E-REWORK-B-state-edit-confirmed.md` Z.247–258 (Original-Allowlist)
- **F3 — SPEC-ABWEICHUNG (EDIT_ARMY-Guard)**: `src/state/game-state.ts:191` hat Guard `if (state.ui[field] === null) return state`. Task-Card-Spec Z.80–98 hat diesen Guard NICHT. Guard ist KORREKT (ermoeglicht `toBe`-Identity fuer unselektierten Spieler). Verbesserung ggü. Spec.
  → @source: `temp/subtask-G2-E-REWORK-B-state-edit-confirmed.md` Z.80–98 (Spec ohne Guard)
  → @source: `src/state/game-state.ts` Z.191 (tatsaechliche Guard-Implementierung)

## G2-REWORK-C | @code-reviewer | 2026-08-04
- **F1 — DOPPELTER triggerPopupIfNeeded-Aufruf (army-selection)**: `dispatch()` Z.314 + `renderApp()` Z.182 rufen beide `triggerPopupIfNeeded` auf. Bei `army-selection`-State-Änderungen doppelter Call. Dedup (Z.256) fängt ab, aber redundanter DOM-Zugriff + Resolver-Aufruf. Task Card verlangt BEIDE Aufrufpunkte explizit → by-design, kein Bug. Kein Blocker.
  → @source: `src/main.ts` Z.182 (renderApp-Aufruf)
  → @source: `src/main.ts` Z.314 (dispatch-Aufruf)
  → @source: `temp/subtask-G2-REWORK-C-popup-integration.md` Z.99–117, 119–144 (Task Card fordert beide)

- **F2 — STALER KOMMENTAR in popup-manager.ts**: Z.30-31 referenziert "Toast=1000 (src/main.ts Z.94)". Toast ist jetzt z-index:50 (main.ts Z.100). popup-manager.ts NICHT in G2-REWORK-C-Allowlist → hier nicht korrigierbar. Kein funktionaler Einfluss.
  → @source: `src/ui/popup-manager.ts` Z.30-31 (stale comment)
  → @source: `src/main.ts` Z.100 (aktueller Toast z-index: 50)

- **F3 — SPEC_BRIEF-Z-Index vs. popup-manager.ts-Z-Index**: SPEC_BRIEF_G2.md Z.260-261 sagt Popup-Overlay=99, Dialog=100. popup-manager.ts (G2-REWORK-B) verwendet 1099/1100. Funktionale Anforderung (Toast 50 < Popup) ist erfüllt. popup-manager.ts nicht in C-Allowlist.
  → @source: `SPEC_BRIEF_G2.md` Z.260–261 (Spezifikation 99/100)
  → @source: `src/ui/popup-manager.ts` Z.31–32 (Implementierung 1099/1100)

- **G2-REWORK-C-Status: BESTANDEN.** typecheck clean, 235/235 Tests, 0 Zirkel, main.ts 341 Z (90.8% von 400), army-selection.ts unverändert 198 Z, Toast z-index 50 korrekt, triggerPopupIfNeeded korrekt integriert, Setup-Handoff-Flow korrekt (Option B). 3 kosmetische Findings (kein Blocker).

## G2-REWORK-REVIEWER-B | @code-reviewer | 2026-08-04
- **SIZE-WARNING**: `src/ui/__tests__/popup-focus.test.ts` = 175/200 Zeilen (87.5%). Über 80%-Schwelle. Baseline-Ziel war ~137 Zeilen (+38 Z durch zusätzliche restoreFocusAfterPopup/focusCurrentScreen-Tests). Nächster Subtask, der popup-focus-Tests erweitert, MUSS auslagern. KEIN BLOCKER — unter 200-Limit.
  → @source: `src/ui/__tests__/popup-focus.test.ts` (175 Zeilen)
  → @source: `temp/subtask-G2-REWORK-REVIEWER-B-popup-focus-v3-selectors.md` Z.49 (Prognose ~137 Z.)
- **G2-REWORK-REVIEWER-B-Status: BESTANDEN.** typecheck clean, 284/284 Tests, 0 Zirkel, v3-Fokus-Priorität korrekt (period-select-p1 → p2 → army-roster-select-p1 → p2 → v2-Legacy → Screen), `:not([disabled])`-Filterung korrekt, `visibleEnabled`-Konstante als DRY-Verbesserung gegenüber Baseline, 18 Tests mit guter Randfallabdeckung, popup-focus.ts 72 Z (36%), Allowlist eingehalten.

## G2-V5-B | @code-reviewer | 2026-08-04
- **SIZE-WARNING (F1):** `src/ui/army-selection.ts`: 195/200 Zeilen (97.5%). Weit über 80%-Schwelle. Nächster Subtask, der army-selection.ts erweitert, MUSS auslagern (z.B. createStatusLine oder emptyStateReason in eigenen Helper extrahieren).
  → @source: `src/ui/army-selection.ts` (195 Zeilen)
- **LINE-COUNT-DELTA (F2):** `src/ui/popup-focus.ts`: 79 Zeilen (Plan ~76). +3 Z durch erweiterte v5-Prioritäts-Kommentare (subperiod-select). Weit unter 200-Limit, kein Handlungsbedarf.
  → @source: `src/ui/popup-focus.ts` (79 Zeilen)
- **DOCSTRING-CODE-DISKREPANZ (F3):** `emptyStateReason`-Docstring (Z.81) listet „No-Match" als behandelten Zustand, aber die Implementierung hat keinen `return 'Kein Roster für diese Auswahl gefunden.'`-Pfad. Task Card stuft „No-Match" als „Defensiv" ein — in aktuellen Codepfaden unreachable. Kein funktionaler Impact.
  → @source: `src/ui/army-selection.ts` Z.81 vs Z.84–95
- **G2-V5-B-Status: BESTANDEN.** typecheck clean, 287/287 Tests, 0 Zirkel, Dreistufen-Hierarchie (Period→SubPeriod→Roster) korrekt implementiert, native `<select>`-Elemente mit dynamischen Counts, 5 Leer-Zustands-Texte, `data-selected-period`/`data-selected-subperiod` statt `data-filter-period`, Popup-Fokus-Gap behoben (subperiod-select Priorität 2), alle I13-DOM-Attribute vorhanden, kein innerHTML/insertAdjacentHTML, kein dispatch()/addEventListener() im UI-Modul, Allowlist eingehalten.

## G3a-PLAN_REVIEW | @code-reviewer | 2026-08-05
- **F01 — rng.ts IST-Größe falsch im PLAN_REVIEW:** PLAN_REVIEW_G3a.md §5.1 behauptet `src/engine/core/rng.ts` = 157 Z. Tatsächliche Messung (`Get-Content | Measure-Object -Line`) = 142 Z. Differenz: −15 Z. Harmlos (überkonservativ), tatsächliche Auslastung 71% statt 78.5%. Kein Blocker.
  → @source: `PLAN_REVIEW_G3a.md` Z.108; `src/engine/core/rng.ts` (142 Z gemessen)
- **F02 — DATA_BRIEF-Deckungsbehauptung ungenau:** PLAN_REVIEW_G3a.md §1 behauptet DATA_BRIEF_G3a.md §2.8 bestätige „IST 221 Z" für types.ts. DATA_BRIEF §2.8 sagt tatsächlich „252 Z". PLAN_REVIEW-Messung (221) ist korrekt, aber die Behauptung, DATA_BRIEF bestätige diesen Wert, ist falsch. Beide Werte unter 400-Limit. Kein Blocker.
  → @source: `PLAN_REVIEW_G3a.md` Z.26; `DATA_BRIEF_G3a.md` Z.240–241
- **F02b — game-state.ts IST-Größe:** PLAN_REVIEW_G3a.md §1 behauptet DATA_BRIEF §3.5 bestätige „~160 Z nach Extraktion" bei IST 293 Z. DATA_BRIEF §3.5 sagt IST = 299 Z. PLAN_REVIEW-Messung (293) ist korrekt, DATA_BRIEF weicht ab. Kein Blocker.
  → @source: `PLAN_REVIEW_G3a.md` Z.34; `DATA_BRIEF_G3a.md` Z.400
- **F03 — Phantom-Referenz INTERACTION_BRIEF_G3a.md:** GOLDEN_ACTIONS_G3a.md Z.49 und SPEC_TRACE_G3a.md Z.12 referenzieren `INTERACTION_BRIEF_G3a.md (@version 1) — existiert als Quelle`. Datei existiert NICHT auf Disk (`Test-Path` = False). N02 im PLAN_REVIEW korrekt identifiziert. Kein funktionaler Schaden (G3a hat keine UI), aber Dokumentation inkonsistent.
  → @source: `GOLDEN_ACTIONS_G3a.md` Z.49; `SPEC_TRACE_G3a.md` Z.12
- **N01 bestätigt — G3a-D Abhängigkeits-Doku ungenau:** GATE_PLAN_G3a.md §G3a-D (Z.75) listet Abhängigkeit „G3a-C (BaseProfile)". `BaseProfile` ist tatsächlich in `src/domain/types.ts` (G3a-A) definiert, nicht in `constants/setup.ts` (G3a-C). PLAN_REVIEW identifiziert dies korrekt. Keine funktionale Auswirkung, Build-Reihenfolge bleibt korrekt.
  → @source: `GATE_PLAN_G3a.md` Z.75; `PLAN_REVIEW_G3a.md` Z.253–258
- **CONSTRAINT-11-Spannung (G3a-E):** Subtask G3a-E berührt 2 Source-Dateien (setup-reducer.ts NEU + game-state.ts ÄNDERN) + 1 Test. [2.5]-Check „≤3 Dateien" ist erfüllt. AGENTS.md Constraint 11 „≤1 Source-Datei" wird formal überschritten. Kein Blocker, aber @senior-worker sollte bei Task-Card-Erstellung prüfen, ob game-state.ts-Änderung trivial genug ist (reine Delegation).
  → @source: `GATE_PLAN_G3a.md` Z.79–86; `AGENTS.md` Constraint 11
- **PLAN_REVIEW_G3a-Status: BESTANDEN.** typecheck clean, 287/287 Tests, 0 Zirkel. Alle 7 [2.5]-Checks durchgeführt und korrekt (bis auf F01/F02 Messungenauigkeiten). 5 AUTO-Aktionen vollständig 1:1 gemappt. Größenwarnungen W01/W02 transparent. Plan delegierbar.

## G3a-A | @code-reviewer | 2026-08-05
- **ALLOWLIST-VIOLATION (Check 7):** `FACT_MISMATCH_LOG.md` und `GENERATED_SPECS.md` als `modified` in `git status`, aber NICHT in Allowlist (`src/domain/types.ts` + `src/domain/__tests__/setup-types.test.ts`). Änderungen stammen wahrscheinlich aus Planning/Discovery-Phase, nicht aus Code-Implementierung.
  → @source: `temp/subtask-G3a-A-domain-setup-types.md` §7 (Allowlist)
- **80%-WARNUNG — types.ts:** 329/400 Z (82.3%). Nächster Subtask muss auslagern.
  → @source: `src/domain/types.ts` (329 Zeilen)
- **80%-WARNUNG — setup-types.test.ts:** 193/200 Z (96.5%). Nächster Subtask muss auslagern.
  → @source: `src/domain/__tests__/setup-types.test.ts` (193 Zeilen)
- **G3a-A-Status: NICHT BESTANDEN.** typecheck clean (0 Fehler), 308/308 Tests (21 neu), 0 Zirkel. Alle @rule-factIds verifiziert (20/20 fact-Dateien existieren). Alle Typen readonly, Tests immutable. Allowlist-Violation ist einziger Blocker — Code selbst technisch korrekt.

## G3a-C | @code-reviewer | 2026-08-05
- **80%-WARNUNG — setup.ts:** 131/150 Z (87.3%). Nächster Subtask MUSS auslagern bei neuen Konstanten.
  → @source: `src/constants/setup.ts` (131 Zeilen; Limit 150 gem. Task Card)
- **80%-WARNUNG — setup-constants.test.ts:** 73/80 Z (91.2%). Weitere Tests brauchen eigene Test-Datei.
  → @source: `src/constants/__tests__/setup-constants.test.ts` (73 Zeilen; Limit 80 gem. Task Card)
- **MINOR — T7-Testabdeckung unvollständig:** `setup-constants.test.ts` prüft `REGION_AVAILABILITY_MAP` nur für `Plain`-Region. `Forest`, `Mountain`, `Desert`, `Steppes` nicht getestet. @rules-reviewer sollte Vollständigkeit der restlichen Regionen prüfen.
  → @source: `src/constants/__tests__/setup-constants.test.ts` Z.47–54; `temp/subtask-G3a-C-setup-constants.md` T7
- **G3a-C-Status: BESTANDEN.** typecheck clean (0 Fehler), 323/323 Tests (7 neu), 0 Zirkel. Alle 9 @rule-factIds existieren. Alle Exporte immutable (Object.freeze/readonly). Keine Allowlist-Violation. Keine Engine/UI-Logik. Kein innerHTML/data-testid. Reine Konstanten-Datei — technisch korrekt.


## [G3a-C-REWORK] | @rules-reviewer | 2026-08-05

### RESOLVED — Beide TIER-1 BLOCKER aus vorherigem G3a-C-Review behoben ✅

- **F1 (RESOLVED):** `REGION_AVAILABILITY_MAP.Mountain['steep-hill'] = 4` → `hills: 4`. Table_Page_74 Z.8 "4 (1 S)" = 4 Hills total (gentle + steep), 1 Compulsory Steep Hill zählt zum Maximum. Compulsory-Typ bleibt separat in `REGION_COMPULSORY_MAP.Mountain: 'steep-hill'`.
  → @source: `data/tables/Table_Page_74.json` Z.8; `src/constants/setup.ts` Z.96
  → @source: `src/constants/__tests__/setup-constants.test.ts` T7b (Z.56–64)

- **F2 (RESOLVED):** `REGION_AVAILABILITY_MAP.Steppes['gentle-hill'] = 4` → `hills: 4`. Table_Page_74 Z.8 "4 (1 G)" = 4 Hills total (gentle + steep), 1 Compulsory Gentle Hill zählt zum Maximum. Compulsory-Typ bleibt separat in `REGION_COMPULSORY_MAP.Steppes: 'gentle-hill'`.
  → @source: `data/tables/Table_Page_74.json` Z.8; `src/constants/setup.ts` Z.116
  → @source: `src/constants/__tests__/setup-constants.test.ts` T7c (Z.66–86)

- **REGRESSION-CHECK:** Alle anderen Regionen (Plain `gentle-hill: 1`, Forest `hills: 2`, Desert `hills: 2`) unverändert korrekt gegen Table_Page_74. `REGION_COMPULSORY_MAP` unverändert. `@rule`-Docstring unverändert. Fact F65 war und ist korrekt.
  → @source: `src/constants/setup.ts` Z.62–123 (vollständig)
  → @source: `src/constants/__tests__/setup-constants.test.ts` Z.75–86 (Regression-Checks)

- **STATUS: PASS — 0 BLOCKER.** 19 Feld-Prüfungen + 9 Cross-Field-Constraints + 5 Test-Prüfungen = alle bestanden.

## [G3a-E] | @code-reviewer | 2026-08-05
- **80%-WARNUNG — setup-reducer.test.ts:** 135/150 Z (90%). Naechster Subtask MUSS auslagern bei neuen Setup-Reducer-Tests.
  → @source: `src/state/__tests__/setup-reducer.test.ts` (135 Zeilen; Limit 150 gem. Task Card)
- **80%-WARNUNG — capabilities.ts:** 29/30 Z (96.7%). Weitere Capabilities-Eintraege brauchen eigene Datei.
  → @source: `src/constants/capabilities.ts` (29 Zeilen; Limit 30 gem. Task Card)
- **ALLOWLIST-EXTRA — domain-context.md:** Untracked-Datei `src/state/domain-context.md` (34 Z) nicht in Task-Card-Allowlist. Kein funktionaler Schaden (Dokumentation), aber formal nicht erlaubt.
  → @source: `temp/subtask-G3a-E-setup-state-reducer.md` §ALLOWLIST; `src/state/domain-context.md`
- **MINOR — default-Case ohne never-Exhaustiveness:** `reduceSetupState()` default-Case (Z.74-76) verwendet Kommentar statt `const _exhaustive: never = action`. Task-Card-Spec verlangte never-Check fuer Compile-Sicherheit bei neuen SetupAction-Varianten (G3b+). Kein funktionaler Schaden aktuell, aber zukuenftige Subtasks koennten versehentlich unvollstaendige Reducer produzieren.
  → @source: `temp/subtask-G3a-E-setup-state-reducer.md` Z.289-292; `src/state/setup-reducer.ts` Z.74-76
- **INFO — 8 Tests statt 7:** Task Card plante 7 Tests; Delegation-Test in 2 Cases gesplittet (isSetupAction + reduceAppState-Delegation). Mehr Coverage, keine Negativfolge.
  → @source: `src/state/__tests__/setup-reducer.test.ts` (Delegation-Describe)
- **G3a-E-Status: BESTANDEN.** typecheck clean (0 Fehler), 343/343 Tests (8 neu), 0 Zirkel. Alle @rule-factIds verifiziert (9/9 fact-Dateien existieren). Immutability korrekt (Spread, keine Direkt-Mutation). START_SETUP initialisiert game-Feld korrekt. Reducer-Delegation via isSetupAction+reduceSetupState im default-Case funktioniert. Keine Allowlist-Blocker (domain-context.md ist Minor).

---

## [G3a-REWORK-CLEANUP-AUDIT] | @code-reviewer | 2026-08-05

### Technical Gate Results (nach Preflight)
- `npm run typecheck`: clean (0 Fehler)
- `npm test`: 343/343 gruen (29 Files)
- `npx madge --circular src/`: Keine Zirkelimporte

### F1: Fact-Count-Korrekturen (F2.1–F2.5)
- **F2.1** §1 Z.20: "(GATE_PLAN_G3a.md) — NUR die Pflicht-Facts" ✅
- **F2.2** §2.1 Z.32: "14" → "15 factIds" ✅
- **F2.3** §2.1 Z.59–60: "20 @rule-annotierte factIds im IST-Code", "6 mehr als v1" ✅
- **F2.4** §3.1 Z.176: "v1: 26 prognostiziert… v2: 7 zusätzlich" ✅
- **F2.5** §6 Z.273: "15", "20 @rule-annotiert (21 Tabelleneinträge)" ✅
  → @source: `temp/subtask-G3a-REWORK-CLEANUP-fact-audit-doc.md` §§F1–F3

### F2 (separat): §5.5 FACT_MISMATCH_LOG-Claim korrigiert
- **§5.5** vollständig ersetzt: Tabelle mit 5 G3a-Sektions-Headern, 26 Einträge, 0 offene Mismatches ✅
  → @source: `temp/subtask-G3a-REWORK-CLEANUP-fact-audit-doc.md` §F1 Zeilen 29–49; `FACT_AUDIT_G3a.md` Z.253–265

### F3: Directory-Counts in §9 korrigiert
- **§9 Terrain-&-Setup:** "(73)" → "(77)" ✅ → @source: `FACT_AUDIT_G3a.md` Z.343
- **§9 Testing-Strategie:** "(25)" → "(26)" ✅ → @source: `FACT_AUDIT_G3a.md` Z.354

### Header / Metadaten
- @gate: G3a ✅, @version: 3 ✅, @generated: 2026-08-05 ✅, @profile: STATE_MACHINE ✅
- @previous-version: v2 ✅, @step: Pipeline [5] CLEANUP ✅
  → @source: `FACT_AUDIT_G3a.md` Z.3–9

---

### 🔴 F1 (ALLOWLIST-VIOLATION): GOLDEN_ACTIONS_G3a.md unerlaubt modifiziert

**Task-Card-ALLOWLIST:**
```
FACT_AUDIT_G3a.md   ← EINZIGE Datei, die geändert werden darf
AUSDRÜCKLICH NICHT ERLAUBT:
- GOLDEN_ACTIONS_G3a.md — unverändert
```

**Tatsache:** `git diff --name-only` zeigt zwei modifizierte Dateien:
1. `FACT_AUDIT_G3a.md` (erlaubt) ✅
2. `GOLDEN_ACTIONS_G3a.md` (VERBOTEN) ❌

**Unerlaubte Änderungen in `GOLDEN_ACTIONS_G3a.md`:**
- `@version: 1` → `@version: 2`
- Neue `@implementation`-Headerzeile
- Status-Spalte in der Aktionstabelle ("✅ implementiert in G3a-X")
- Neue Sektion "Implementierungsstatus (v2)" (~35 Zeilen)
- INTERACTION_BRIEF-Referenz aktualisiert

**Schwere:** 🔴 **BLOCKER.** Die Task-Card definiert den Subtask als `@type: DOCUMENTATION-ONLY — keine Code-Änderungen`. `GOLDEN_ACTIONS_G3a.md` ist explizit in der "NICHT ERLAUBT"-Liste und wurde dennoch substanziell modifiziert.

→ @source: `temp/subtask-G3a-REWORK-CLEANUP-fact-audit-doc.md` §4 ALLOWLIST Z.158–161; `git diff --name-only` (2 Dateien); `git diff GOLDEN_ACTIONS_G3a.md` (2 Dateien)

---

### 🟡 F2 (SELBSTCHECK-WIDERSPRUCH): §10 Z.377 vs. §5.5

**Zeile 377 (Selbstcheck §10):**
```
| ☐ FACT_MISMATCH_LOG auf G3a-Relevanz geprüft? | ✅ (0 G3a-Einträge) |
```

**§5.5 (Zeilen 253–265)** dokumentiert jedoch **26 G3a-bezogene Review-Einträge** in 5 Sektions-Headern (G3a-PLAN_REVIEW, G3a-A, G3a-C, G3a-C-REWORK, G3a-E) mit dem Ergebnis „0 offene/ungeklärte Tier-1-Fact-Mismatches".

Das `(0 G3a-Einträge)` ist faktisch falsch. Gemeint war erkennbar `(0 offene Mismatches)` — konsistent mit dem Ergebnis-Satz in §5.5.

**Schwere:** 🟡 **MINOR.** Dokumentations-integrität leicht gemindert. Kein funktionaler Schaden.

→ @source: `FACT_AUDIT_G3a.md` Z.377 (Selbstcheck) vs. Z.253–265 (FACT_MISMATCH_LOG-Einträge)

---

### Verdict
- **F1/F2/F3-Korrekturen:** Alle 8 Einzeländerungen korrekt umgesetzt ✅
- **Header/Metadaten:** Vollständig und korrekt ✅
- **FACT_MISMATCH_LOG.md:** Nicht modifiziert ✅
- **ALLOWLIST:** 🔴 Verletzt — `GOLDEN_ACTIONS_G3a.md` unerlaubt modifiziert
- **Selbstcheck-Konsistenz:** 🟡 Widerspruch §10 vs. §5.5

**Status: NICHT BESTANDEN** — ALLOWLIST-VIOLATION (F1) blockiert. Rework an @worker zurück.
