# VISION_DATA_REVIEW_G2 — APPROVED (final, nach Cards A–D und REWORK3–5)

@gate: G2
@version: 1
@generated: 2026-08-03
@step: [0.55] VISION-DATA-ABGLEICH nach AUTO-RESOLVE + REWORK

## Entscheidung
✅ APPROVED — Die G2-Datenbasis ist für die Army-Selection geeignet.

## Auswählbare Prebuilt-Roster (exakt sechs, regulär)
| # | Roster | Zeitraum | Anmerkung |
|---|--------|----------|-----------|
| 1 | Assyrian | — | regulär auswählbar |
| 2 | Bedouin | — | regulär auswählbar; derivativer Camel-Replacement |
| 3 | Phoenician Early | -935 | regulär auswählbar; disjunkte Zeitvariante |
| 4 | Phoenician Late | -600 | regulär auswählbar; disjunkte Zeitvariante |
| 5 | Phoenician Middle | -334 | regulär auswählbar; disjunkte Zeitvariante |
| 6 | Indus Valley | — | regulär auswählbar |

⚠️ **`data/army-lists/32-phoenicians-of-cyprus.200pt.INVALID.json` ist ausdrücklich historisch/deprecated und NICHT auswählbar.** Sie wird in keinem Auswahlpfad geführt und nicht als regulärer Prebuilt-Roster gelistet. @source `DATA_RULES_G2.md §§7–10`; @source `DATA_TRACE_G2.md §3.1, §3.2`

## Vision-Anforderungen
| Anforderung | Befund | Quellen |
|---|---|---|
| Sechs eingebaute auswählbare Armeen | 6 konkrete, reguläre Prebuilt-Roster vorhanden: Assyrian, Bedouin, Phoenician Early (-935), Phoenician Late (-600), Phoenician Middle (-334), Indus Valley; `32-phoenicians-of-cyprus.200pt.INVALID.json` historisch/deprecated und nicht auswählbar | @vision `GAME_VISION.md §3–§4`; @data `data/army-lists/*.json`; @data-rules `DATA_RULES_G2.md §§7–10`; @trace `DATA_TRACE_G2.md §3.1, §3.2` |
| Fertige Roster statt Katalog-Bandbreiten | Alle sechs Roster enthalten fixe Counts, konkrete Profile, Corps-Zuordnung, Commander, Camp und Punkt-Summe | @vision `GAME_VISION.md §3`; @schema `schemas/prebuilt-roster.schema.json`; @contract `contracts/contract-roster.json`; @data `data/army-lists/*.json` |
| Army-Selection-Metadaten | Name, Punkte, Einheiten-/Corps-Übersicht, Region, Zeitraum und Command-Value vorhanden | @vision `GAME_VISION.md §4`; @schema `schemas/prebuilt-roster.schema.json`; @contract `contracts/contract-roster.json` |
| Regelkonforme Struktur | Je Roster 3 Corps, mindestens eine Einheit je Corps, exakt 1 CiC, 197 + 3 + 0 = 200 (alle sechs Roster) | @spec `specs/01-regelwerk/army-composition.md §structure, §corps-composition, §commander-in-chief, §budget`; @spec `specs/01-regelwerk/standard-200.md §project-default`; @trace `DATA_TRACE_G2.md §3.5–§3.7`; @data-rules `DATA_RULES_G2.md §§7–10` |
| Effektive Daten | Alle Roster basieren auf effektiven, regelkonformen Daten; keine Platzhalter oder INVALID-Dateien im Auswahlpfad | @data-rules `DATA_RULES_G2.md §§7–10`; @trace `DATA_TRACE_G2.md §3.5–§3.7, §4`; @contract `contracts/contract-roster.json` |
| Bedouin derivativer Camel-Replacement | Bedouin-Roster ersetzt Katalog-Kavallerie derivativ durch Camel-Units; konsistent und regelkonform umgesetzt | @data `data/army-lists/12-bedouin*.json`; @data-rules `DATA_RULES_G2.md §§7–10`; @trace `DATA_TRACE_G2.md §3.6` |
| Phoenician replace-all/replace-some | Phoenician-Roster nutzen klar abgegrenzte Replace-Mechaniken (replace-all bzw. replace-some) | @data `data/army-lists/32-phoenicians-of-cyprus.json`; @data-rules `DATA_RULES_G2.md §§7–10`; @trace `DATA_TRACE_G2.md §3.2, §3.5` |
| Disjunkte Zeitvarianten | Phoenician Early (-935), Late (-600) und Middle (-334) sind disjunkte Zeitvarianten ohne Überlappung im Auswahlpfad | @data `data/army-lists/32-phoenicians-of-cyprus.json §dateRange`; @data-rules `DATA_RULES_G2.md §§7–10`; @trace `DATA_TRACE_G2.md §3.1, §3.2` |
| Assyrian/Indus Option-Traces | Assyrian und Indus Valley tragen lückenlose Option-Traces (Katalog-Optionen → Roster-Entscheidungen) | @trace `DATA_TRACE_G2.md §4`; @data `data/army-lists/01-assyrian*.json`, `data/army-lists/34-indus-valley.json`; @data-rules `DATA_RULES_G2.md §§7–10` |
| Kanonische Provenance | Alle sechs Roster führen contractVersion, generatedBy, generatedAt als ISO-8601 date-time, releaseId und isReadOnly | @contract `contracts/contract-roster.json §requiredFields, §provenanceModel`; @schema `schemas/prebuilt-roster.schema.json`; @data `data/army-lists/*.json` |
| Fact-Abdeckung | Roster-Facts existieren und sind im Contract referenziert | @fact `facts/prebuilt-armies/operational.prebuilt-armies.roster-phoenician-200.json`; @fact `facts/prebuilt-armies/operational.prebuilt-armies.roster-indus-valley-200.json`; @contract `contracts/contract-roster.json §relevantFactIds` |
| Historische Metadaten | Phoenix und Indus stimmen mit den autoritativen Katalogen überein | @army `data/army-lists/32-phoenicians-of-cyprus.json §dateRange, §region`; @army `data/army-lists/34-indus-valley.json §dateRange, §region`; @fact `facts/army-builder/product.army-builder.army-selection.json` |
| Laufender Spielzustand ausgeschlossen | Keine Phase, CP, UI-Auswahl, Position, Facing oder laufende Cohesion-Verluste in den Roster-Daten | @vision `GAME_VISION.md §3`; @data-rules `DATA_RULES_G2.md §§7–10`; @schema `schemas/prebuilt-roster.schema.json` |

## Reviewer-Status
- @rules-reviewer: ✅ APPROVED — 0 TIER-1-Blocker; alle regelrelevanten Felder, Pools, Punkte, Kategorien und Metadaten geprüft (Cards A–D, REWORK3–5 final).
- @code-reviewer: ✅ BESTANDEN — JSON-/Schema-Validierung, Typecheck, Tests und Allowlist bestanden.
- Dokumentarische TIER-2-Findings bleiben transparent dokumentiert: GENERATED_SPECS kind/operationalType-Korrektur sowie die zusammenfassende Phoenician-Medium-Cavalry-Pool-Formulierung. Sie ändern die regelkonformen Roster-Werte nicht. @source `FACT_MISMATCH_LOG.md`; @source `DATA_RULES_G2.md §§7–10`

## Verbleibende Risiken (nicht-blockierende Hinweise)
- Spätere UI-Status-/Tooltip-Darstellung: Wie auswählbare vs. deprecated Roster in der Army-Selection-UI dargestellt werden, wird erst im UI-Build entschieden (kein Daten-Blocker).
- Historische Audit-Abschnitte: `32-phoenicians-of-cyprus.200pt.INVALID.json` bleibt als historisches Audit-Artefakt dokumentiert, ist aber kein Auswahlkandidat (kein Daten-Blocker).
- Spätere Builder-Validatorik: Die Roster-Validierung des separaten Army-Builder-Screens wird in einem späteren Gate verfeinert (kein Daten-Blocker).

## Abgrenzung
Der Resolve deckt ausschließlich die Datenbasis für G2 Army Selection ab (Cards A–D, REWORK3–5 final). Army-Selection-UI, State-Verdrahtung und Auswahlvalidierung werden erst nach dem User-Gate und der normalen G2-Planung gebaut. Army Builder als separater Screen sowie Setup-/Deployment-State bleiben außerhalb dieses Resolve-Schritts. @source `SPEC_INDEX.md §G2`; @source `GAME_VISION.md §2, §4`; @source `GOLDEN_ACTIONS_G1.md §G2-HANDOFF`

## Ergebnis
`VISION-DATA-ABGLEICH: APPROVED`
`G2 DATA-/VISION-RESOLVE: abgeschlossen; UI-/Planner-Pipeline noch nicht gestartet.`
