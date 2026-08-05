@gate: G2
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@scope: GAME_VISION.md §2 ausschließlich Schritt 1 „BEIDE Spieler waehlen eine Armee“. Keine Initiative, Terrain, Region, Camps, Battle Plans, Ambush, Deployment, Dismounting, Battle oder separater Army Builder.

# SPEC_TRACE — G2: ARMY SELECTION

| §2-Schritt | Gelesene Specs | §§ |
|---|---|---|
| 1. BEIDE Spieler waehlen eine Armee | `specs/01-regelwerk/army-composition.md`; `standard-200.md`; `command-and-cp.md`; `troop-types.md`; `units-and-bases.md`; `army-builder.md`; `specs/02-architektur/ui-layout.md`; `specs/04-product/screen-flows.md`; `accessibility.md`; `visual-direction.md`; `visual-semantics.md` | `army-composition.md §structure, §corps-composition, §commander-in-chief, §budget, §player-agency`; `standard-200.md §project-default, §profile-fields, §data-separation`; `command-and-cp.md §army-structure, §command-value`; `troop-types.md §categories, §quality`; `units-and-bases.md §roster`; `army-builder.md §1, §3.1, §5.2, §6`; `ui-layout.md §Army-Selection`; `screen-flows.md §1, §3`; `accessibility.md §1`; `visual-direction.md §1, §8`; `visual-semantics.md §1–§2` |

## Scope-relevante Datenquellen
- `DATA_TRACE_G2.md §§2–4`: Contract-/Schema-/Roster-Feldtrace.
- `DATA_RULES_G2.md §§1–5, 7–10`: Modellgrenze, Pools, Punkte, Kategorien, Replacement-/Option-Traces.
- `INTERACTION_BRIEF_G2.md`: UI-FLOW, HEADLESS-INTENTS, DOM-ATTRIBUTE, TRANSIENT-EVENTS.
- `contracts/contract-roster.json`, `schemas/prebuilt-roster.schema.json`.
- Gültige Roster: `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json`, `17-ancient-bedouin.200pt.json`, `32-phoenicians-of-cyprus-early.200pt.json`, `32-phoenicians-of-cyprus-late.200pt.json`, `32-phoenicians-of-cyprus-middle.200pt.json`, `34-indus-valley.200pt.json`.
- `32-phoenicians-of-cyprus.200pt.INVALID.json` ist historische Audit-Datenquelle, nicht auswählbar.

@source: GAME_VISION.md §2, §4; AGENTS.md SPEC_TRACE-Profilmatrix; SPEC_INDEX.md §G2; DATA_TRACE_G2.md §§2–4; DATA_RULES_G2.md §§1–5, 7–10; INTERACTION_BRIEF_G2.md; alle genannten Specs/Schemas/Contracts/Roster-Dateien.
