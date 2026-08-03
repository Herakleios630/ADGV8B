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
  → @source: `data/army-lists/09-assyrian-empire-sargonid.json` troops[8] vs. troops[9] (0-basierte Indizes)
