/**
 * shared-types.mjs — Zentrale JSDoc-annotierte Interface-Deklarationen
 * für den Task-Generator.
 *
 * Diese Datei enthält AUSSCHLIESSLICH @typedef-Deklarationen.
 * Keine Laufzeitlogik, keine Imports, keine Exports.
 *
 * Hilfstypen sind VOR den Haupttypen definiert, die sie referenzieren.
 * Konventionen:
 *   - Interface-Namen: PascalCase
 *   - Property-Namen: camelCase
 *   - Optionale Properties in eckigen Klammern: [propertyName]
 *   - Enum-Werte im @property-Kommentar: enum: wert1 | wert2 | ...
 *   - Unveränderliche Properties mit [readonly] im Beschreibungstext
 */

// =============================================================================
// HILFSTYPEN FÜR FACT
// =============================================================================

/**
 * Quellenbeleg für einen Fact.
 * @typedef {object} SourceReference
 * @property {string}  sourceId    — ID der Quelle (z. B. "rules-v4-300dpi-scan") — [readonly]
 * @property {string}  location    — Fundstelle (z. B. "p.69, Army cohesion losses") — [readonly]
 * @property {string}  [quotedText] — wörtliches Zitat
 * @property {string}  [evidenceId] — Legacy-Evidence-ID aus v1.0
 */

/**
 * Migrations-Metadaten für einen aus v1.0 migrierten Fact.
 * @typedef {object} MigrationRecord
 * @property {string}  migratedFrom   — Ursprungs-Schema-Version (z. B. "1.0") — [readonly]
 * @property {string}  migratedTo     — Ziel-Schema-Version (z. B. "1.1") — [readonly]
 * @property {string}  migratedOn     — ISO-Datum der Migration — [readonly]
 * @property {string}  migrationType  — enum: "schema-upgrade" | "kind-normalization" — [readonly]
 * @property {object}  [changes]      — Map geänderter Felder. Leer bei schema-upgrade.
 * @property {string}  [originalHash] — SHA-256 des ursprünglichen v1.0 Fact-Files — [readonly]
 * @property {string}  [archivedPath] — Pfad zum archivierten v1.0-Original (nur bei kind-normalization) — [readonly]
 * @property {string}  [reason]       — Begründung
 */

// =============================================================================
// HAUPTTYP: Fact
// =============================================================================

/**
 * Ein Fakt / eine Regel aus dem Regelwerk.
 * Quelle: data/schemas/rule-fact-v1.1.schema.json
 * @typedef {object} Fact
 * @property {string}  factId          — fachlicher Bezeichner (z. B. "army-cohesion-losses.by-situation") — [readonly]
 * @property {string}  ruleset         — Ruleset-Zugehörigkeit (z. B. "adg-v4-standard-200-core") — [readonly]
 * @property {string}  kind            — normative Rolle — [readonly]
 *                                       enum: definition | constraint | value | formula |
 *                                       classification | exception | procedure-summary | modifier |
 *                                       permission | timing | prohibition | condition | optional-rule |
 *                                       effect | cost | obligation | priority | table-reference
 * @property {string}  statement       — menschenlesbare Regelaussage (min. 1 Zeichen) — [readonly]
 * @property {*}       [value]         — optionaler strukturierter Wert (z. B. Zahl, Formel-Objekt)
 * @property {string}  status          — Verifikationsstatus — [readonly]
 *                                       enum: raw | ocr-question | conflict |
 *                                       verifier-proposed | source-locked | superseded | rejected
 * @property {string}  [approvedOn]    — ISO-Datum der Freigabe (nur bei status=source-locked garantiert) — [readonly]
 * @property {string}  [approvedBy]    — Freigebender (nur bei status=source-locked garantiert) — [readonly]
 * @property {Array<SourceReference>} sources — Quellenbelege (min. 1) — [readonly]
 * @property {string[]} [domainTags]   — Domänen-Tags (z. B. ["charge", "movement"]) — [readonly]
 * @property {string[]} [sourceFormTags] — Source-Form-Klassifikation (z. B. "table-derived", "errata-amended") — [readonly]
 * @property {string[]} [errata]       — Errata-IDs — [readonly]
 * @property {string[]} [testReferences] — Referenzen auf Test-Szenarien — [readonly]
 * @property {string}   [implementationNotes] — Legacy-Feld aus v1.0
 * @property {MigrationRecord} [migration] — Migrations-Metadaten (nur bei migrierten Facts) — [readonly]
 * @property {string}   [taskType]     — OPTIONAL. Wird von Phase-0-Worker gesetzt
 *                                       (z. B. "resolver", "reducer", "usecase"). Ist NICHT Teil des JSON-Schemas.
 * @property {string}   [filePath]     — OPTIONAL. Pfad zur JSON-Datei relativ zu factDir.
 *                                       Wird vom Loader gesetzt. Ist NICHT Teil des JSON-Schemas.
 */

// =============================================================================
// HAUPTTYP: Scenario
// =============================================================================

/**
 * Ein Test-Szenario.
 * Quelle: data/schemas/scenario-contract.schema.json
 * @typedef {object} Scenario
 * @property {string}  scenarioId       — fachlicher Bezeichner (z. B. "army-cohesion.check.below-threshold") — [readonly]
 * @property {string}  rulesetReleaseId — Release-ID des Rulesets (z. B. "combat-endgame-r1") — [readonly]
 * @property {string}  contractKind     — enum: "rule-resolution" | "geometry-observation" — [readonly]
 * @property {string}  [description]    — menschenlesbare Zusammenfassung
 * @property {string[]} factIds         — referenzierte Fact-IDs (min. 1, unique, aus recordDependencies.factIds) — [readonly]
 * @property {string[]} [procedureIds]  — referenzierte Procedure-IDs (aus recordDependencies.procedureIds) — [readonly]
 * @property {string[]} [decisionTableIds] — referenzierte DecisionTable-IDs (aus recordDependencies.decisionTableIds) — [readonly]
 * @property {object}  initialState     — kanonischer Startzustand (freies Objekt) — [readonly]
 * @property {object}  playerViewPreconditions — Sichtbarkeits-Vorbedingungen — [readonly]
 * @property {Array}   [randomInputs]   — vorab festgelegte Zufallswerte — [readonly]
 * @property {object}  [intent]         — Spieler-Intent (Pflicht bei rule-resolution) — [readonly]
 * @property {object}  [observationRequest] — Geometrie-Beobachtungsanfrage (Pflicht bei geometry-observation) — [readonly]
 * @property {object}  expected         — erwartete Ergebnisse — [readonly]
 * @property {object}  [replayCheck]    — Replay-Validierung { requiredForReplayIdentity: boolean, description?: string } — [readonly]
 * @property {string}  schemaVersion    — Schema-Version (z. B. "1.1") — [readonly]
 * @property {string}  [filePath]       — OPTIONAL. Pfad zur JSON-Datei relativ zu scenarioDir.
 *                                       Wird vom Loader gesetzt. Ist NICHT Teil des JSON-Schemas.
 */

// =============================================================================
// HILFSTYPEN FÜR TaskCard
// =============================================================================

/**
 * Eine Dateiaktion in einer TaskCard.
 * @typedef {object} FileAction
 * @property {string} file   — Dateipfad (relativ zum Repository-Root)
 * @property {string} action — enum: "NEU" | "ÄNDERN" | "LÖSCHEN"
 */

/**
 * Ein Testfall in einer TaskCard.
 * @typedef {object} TestCase
 * @property {string}   id           — eindeutige ID (z. B. "Test 1")
 * @property {string}   description  — menschenlesbare Beschreibung
 * @property {string}   code         — TypeScript-Testcode (als String)
 * @property {string[]} [ruleRefs]   — referenzierte @rule-Fact-IDs
 * @property {string}   [scenarioRef] — referenzierte Scenario-ID
 */

/**
 * Eine @rule-Quellenreferenz in einer TaskCard.
 * @typedef {object} RuleSource
 * @property {string} factId    — Fact-ID
 * @property {string} excerpt   — Kurzzitat aus den Regeln
 * @property {string} statement — Vollständige Regelaussage
 */

// =============================================================================
// HAUPTTYP: TaskCard
// =============================================================================

/**
 * Eine generierte Task-Karte.
 * Quelle: Golden-Output-TaskCards (generiertes Zielformat)
 * @typedef {object} TaskCard
 * @property {number}  taskNumber       — fortlaufende Nummer (1-basiert) — [readonly]
 * @property {string}  title            — Kurztitel (z. B. "Resolve LOCK_INITIATIVE_VALUES Intent")
 * @property {string}  release          — Release-Name (z. B. "setup-lifecycle-r1")
 * @property {string}  phase            — Game-Phase + Sub-State (z. B. "Setup, Sub-State S3")
 * @property {string}  [traceability]   — Pfad zur Traceability-JSON
 * @property {string[]} factIds         — referenzierte Fact-IDs (min. 1)
 * @property {string[]} [scenarioIds]   — referenzierte Scenario-IDs
 * @property {number[]} [dependsOn]     — Task-Nummern, von denen diese Task abhängt
 * @property {Array<FileAction>} files  — betroffene Dateien mit Aktion
 * @property {string}   signature       — TypeScript-Signatur der Hauptfunktion (als Code-Block)
 * @property {Array<TestCase>} testCases — beschriebene Testfälle (als Code-Blöcke)
 * @property {Array<RuleSource>} ruleSources — Fact-Referenzen mit Excerpt und Statement
 * @property {string[]} definitionOfDone — Checkliste für Fertigstellung
 * @property {string}   [outputPath]    — OPTIONAL. Zielpfad für die generierte .md-Datei.
 *                                       Wird vom Generator gesetzt.
 * @property {object}   [metadata]      — OPTIONAL. Generator-Metadaten
 * @property {string}   metadata.generatedAt       — ISO-Timestamp der Generierung
 * @property {string}   metadata.generatorVersion  — Generator-Version
 */

// =============================================================================
// VALIDIERUNGS-TYPEN
// =============================================================================

/**
 * Ein einzelner Validierungsfehler.
 * @typedef {object} ValidationError
 * @property {string}  ruleId      — ID der verletzten Regel (z. B. "noSchemaPaths", "requireWordlaut") — [readonly]
 * @property {string}  severity    — Schweregrad — [readonly]
 *                                   enum: "error" | "warning" | "blocker"
 * @property {string}  message     — menschenlesbare Fehlermeldung — [readonly]
 * @property {string}  [location]  — OPTIONAL. Fundstelle (z. B. "TaskCard.taskNumber=3, Feld=signature")
 * @property {string}  [suggestion] — OPTIONAL. Korrekturvorschlag
 * @property {string}  [code]      — OPTIONAL. Maschinenlesbarer Fehlercode (z. B. "SCHEMA_PATH_IN_SIGNATURE")
 */

/**
 * Ein Validierungsbericht mit aggregierten Ergebnissen.
 * @typedef {object} ValidationReport
 * @property {boolean}  valid        — true wenn keine errors/warnings
 * @property {number}   errorCount   — Anzahl errors + blockers
 * @property {number}   warningCount — Anzahl warnings
 * @property {ValidationError[]} errors — alle gefundenen Probleme
 */

// =============================================================================
// HILFSTYPEN FÜR ProjectConfig
// =============================================================================

/**
 * Pfade zu Markdown-Templates.
 * @typedef {object} TemplatePaths
 * @property {string} resolver — Pfad zum Resolver-Template (.md) — [readonly]
 * @property {string} reducer  — Pfad zum Reducer-Template (.md) — [readonly]
 * @property {string} usecase  — Pfad zum Usecase-Template (.md) — [readonly]
 */

/**
 * Validierungsregeln für die Task-Generierung.
 * @typedef {object} ValidationRules
 * @property {boolean} noSchemaPaths            — verbietet Schema-Pfade in Signaturen
 * @property {boolean} requireWordlaut          — erzwingt wörtliche Regelzitate
 * @property {number}  maxLines                 — max. Zeilen pro generierter TaskCard
 * @property {string}  usecasePolicy            — enum: "always" | "never" | "auto"
 * @property {boolean} requireImmutabilityTest  — erzwingt Replay-Test
 * @property {boolean} requireReplayTest        — erzwingt Determinisums-Test
 */

/**
 * Golden-Output-Test-Konfiguration.
 * @typedef {object} TestSuiteConfig
 * @property {string[]} goldenOutput — Liste der erwarteten Golden-Output-Dateien — [readonly]
 */

/**
 * Feature-Toggle für ein einzelnes Tool.
 * @typedef {object} ToolToggle
 * @property {boolean}  enabled         — Feature aktiv?
 * @property {string[]} [targetDomains] — Ziel-Domains (nur bei scenarioGenerator)
 */

/**
 * Feature-Toggles für Tools.
 * @typedef {object} ToolsConfig
 * @property {ToolToggle} taskGenerator       — Task-Generator-Toggle — [readonly]
 * @property {ToolToggle} [scenarioGenerator] — Scenario-Generator-Toggle — [readonly]
 */

// =============================================================================
// HAUPTTYP: ProjectConfig
// =============================================================================

/**
 * Projekt-Konfiguration.
 * Quelle: config/project-config.json
 * @typedef {object} ProjectConfig
 * @property {string}  projectId     — Projekt-Identifier (z. B. "adg-v3") — [readonly]
 * @property {string}  factDir       — Pfad zu Fact-JSONs (relativ zum Projekt-Root) — [readonly]
 * @property {string}  scenarioDir   — Pfad zu Scenario-JSONs — [readonly]
 * @property {string}  schemaDir     — Pfad zu Schema-JSONs — [readonly]
 * @property {string}  [constantsDir] — Pfad zu generierten Konstanten — [readonly]
 * @property {string}  outputDir     — Pfad für generierte TaskCards — [readonly]
 * @property {TemplatePaths} templates — Pfade zu Markdown-Templates — [readonly]
 * @property {ValidationRules} rules — Validierungsregeln — [readonly]
 * @property {TestSuiteConfig} testSuite — Golden-Output-Test-Konfiguration — [readonly]
 * @property {ToolsConfig} tools     — Feature-Toggles für Tools — [readonly]
 */
