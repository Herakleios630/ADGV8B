# GATE_PLAN — G2: ARMY SELECTION (v5: [2.5]-Split — A→A1/A2, D Rewrite, E→E1/E2/E3)

@gate: G2 | @version: 5 | @profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 ausschliesslich Schritt 1 „BEIDE Spieler waehlen eine Armee". Keine Initiative, Terrain, Region, Camps, Battle Plans, Ambush, Deployment, Dismounting, Battle oder separater Army Builder.

@rework-scope: [2.5] 4-Augen-Review fand 4 mechanische Planfehler in v4 + 1 I3-Blocker im [2.5]-Mechanik-Check: (1) G2-V4-A hatte 5 Dateien > Constraint-Limit → gesplittet in A1 (period-model) + A2 (types+selectors+reducer). (2) G2-V4-E hatte 8 Testdateien > Limit → gesplittet in E1/E2/E3 mit je ≤3 Dateien. (3) Drei Playwright-Testdateien bei 200 Z mit geplanten Dreistufen-Erweiterungen → bestehende Dateien (army-selection.spec.ts, army-selection-rework.spec.ts) werden auf v5-Dreistufen-Selectoren UMgeschrieben (Rewrite, kein Zeilenwachstum); popup.spec.ts nur minimale Selector-Updates. (4) popup-focus.ts IST 71 Z (nicht 49) — Tabelle korrigiert; SubPeriod-Fokus-Gap behoben: popup-focus.ts in V5-B-Allowlist + subperiod-select-Prioritaet. (5) 🔴 [2.5]-Mechanik-Check: bestehende 200-Z-Playwright-Dateien duerfen NICHT unangetastet bleiben — ihre v3-Selectoren (data-filter-period, numerische Jahr-Werte, „BC"-Toasts) brechen nach v5-Dreistufen-Umbau → I3 rot. Fix: Rewrite (Option A) — v3-Inhalt entfernt, v5-Dreistufen-Inhalt eingefuegt; keine NEU-Dateien. Alle sechs GOLDEN_ACTIONS, INTERACTION_BRIEF v4 (Dreistufen, sieben Perioden, fuenf SubPeriods, Popup-Preservation, kein Army Builder/G3) unveraendert.

---

## Relevante Specs

| Spec | §§ | Inhalt |
|------|-----|--------|
| `specs/01-regelwerk/army-composition.md` | §structure, §corps-composition, §commander-in-chief, §budget, §player-agency | 3 Corps, ≥1 Unit/Corps, genau 1 CiC, 200 Pkt Budget |
| `specs/01-regelwerk/standard-200.md` | §project-default, §profile-fields, §data-separation | 200 Punkte, 3 Corps, Pflicht-Camp, Format-Profil |
| `specs/01-regelwerk/command-and-cp.md` | §army-structure, §command-value | 1 CiC + 2 Sub-Commander, CV 2–6, Quality-Werte |
| `specs/01-regelwerk/troop-types.md` | §categories, §quality | 13 Kategorien, Elite/Ordinary/Mediocre |
| `specs/01-regelwerk/units-and-bases.md` | §roster, §core-separation | Roster = Pre-Battle; Trennung Roster/UnitInstance |
| `specs/01-regelwerk/army-builder.md` | §List-Selection, §validation-rules | UI-Verhalten Army-Auswahl (Referenz), Builder ≠ Selection |
| `specs/02-architektur/ui-layout.md` | §Army-Selection, §Dialogs/Modals | Layout: One-Page ohne Page-Scroll ab 1024px; Modals DOM-basiert |
| `specs/04-product/screen-flows.md` | §1, §3 | App-Flow: New Game → ARMY-SELECTION → SETUP; One-Page-Auswahlfluss |
| `specs/04-product/visual-direction.md` | §1, §8 | Dark panels #1a1a2e, Text #e0d5c0, Parchment #d4c5a9, Font |
| `specs/04-product/visual-semantics.md` | §1–§2 | Token-Farben: selection=gold, illegal=red, inactive=gray, P1/P2 via Player View |
| `specs/04-product/accessibility.md` | §1.1–§1.6 | WCAG AA, Keyboard-Paritaet, Fokus-Trapping, aria-live=polite, aria-modal |
| `specs/04-product/capability-states.md` | §1–§3 | placeholder→playable, Feature-Gate-Matrix |
| `GENERATED_SPECS.md` | §Prebuilt-Roster | rosterId-Konvention, Schema v1.0, Prebuilt-Roster-Design |
| `DATA_RULES_G2.md` | §§1–5, 7–10 | Modellgrenze, Feld-zu-Quelle, Pool-/Punkte-Validierung, Replacement-Traces, Option-Traces |
| `DATA_TRACE_G2.md` | §§2–4 | Contract→Schema→Roster Feld-Trace, Cross-Field-Constraints, effectiveDate/rosterOptions[] |
| `contracts/contract-roster.json` | requiredFields, provenanceModel | Contract-Pflichtfelder, Provenance-Modell |
| `schemas/prebuilt-roster.schema.json` | v1.0 | JSON-Schema für Prebuilt-Roster (6 gültige + 1 INVALID ausgeschlossen) |
| `specs/05-lessons/` | — | Keine G2-relevanten V2-Lessons (kein Evade/Charge/Wheel/Combat in Scope) |

---

## IST-Code-Abgleich (v5 — korrigierte Zahlen nach [2.5]-Size-Check)

### Vorhanden (G2-v3-Erbe — One-Page Period/Roster)

| Datei | Zeilen | Limit | v5-Status |
|-------|:---:|:---:|-------|
| `src/domain/types.ts` | 249 | 400 | AENDERN (+16 Z): `filterPeriodP1/P2` → `string \| null`; NEU `filterSubPeriodP1/P2`; NEU `SELECT_SUBPERIOD` Action; `SELECT_PERIOD` nimmt `period: string` |
| `src/state/game-state.ts` | 285 | 300 | AENDERN (+10 Z): `SELECT_PERIOD`-Case anpassen (string statt number); NEU `SELECT_SUBPERIOD`-Case (~10 Z); `createInitialState` ergaenzt subPeriod-Felder |
| `src/state/army-selection-state.ts` | 77 | 200 | AENDERN (+55 Z → ~132): `selectPeriods` → `{name,count}[]`; NEU `selectSubPeriods`; `selectRostersForPeriod` → `selectRostersForSubPeriod`; alter year-basierter Code ENTFERNT |
| `src/constants/period-model.ts` | — | — | NEU (~65 Z): Period/SubPeriod-Namen, ROSTER_PERIOD_MAP, PERIODS-Array, SUB_PERIODS-Map. Reine Daten, keine State-Abhaengigkeit. |
| `src/constants/index.ts` | 20 | — | AENDERN (+2 Z): `period-model`-Re-Export (PeriodName-Typ + PERIODS/SUB_PERIODS/ROSTER_PERIOD_MAP) |
| `src/ui/army-selection.ts` | 176 | 200 | AENDERN (+22 Z → ~198): Dreistufige Dropdowns (Period→SubPeriod→Roster); `data-selected-period`/`data-selected-subperiod`; Sub-Period-Empty-State; `subperiod-select-p1/p2` |
| `src/ui/army-detail-card.ts` | 97 | 200 | AENDERN (+3 Z → ~100): Keine strukturellen Aenderungen; nur ggf. Minor-Import-Anpassung |
| `src/ui/event-handlers.ts` | 192 | 200 | 🔴 AENDERN (-29 +5 → ~168): Change-Handler-Block (Z.151–179) extrahieren nach `src/ui/change-handlers.ts`; nur Re-Export/Delegation bleibt |
| `src/ui/change-handlers.ts` | — | 200 | NEU (~40 Z): Extrahierter Change-Handler + NEU `subperiod-select-p1/p2` → dispatch SELECT_SUBPERIOD |
| `src/main.ts` | 362 | 400 | AENDERN (+8 Z → ~370): NEUE Transient-Messages fuer SELECT_SUBPERIOD + angepasste SELECT_PERIOD-Message (Period-Name statt Year) |
| `src/ui/popup-manager.ts` | 199 | 200 | ✅ Unveraendert (resolvePopupState nutzt selectedRosterP1/P2 — keine Aenderung) |
| `src/ui/popup-focus.ts` | **71** | 200 | ⚠️ AENDERN (+5 Z → ~76): `subperiod-select-p1/p2`-Prioritaet im Fokus-Ziel nach Popup-OK (Z.9–14 ergaenzen). **[2.5]-Korrektur: war fälschlich als 49 Z dokumentiert.** |
| `src/ui/popup-acknowledge.ts` | 27 | 200 | ✅ Unveraendert |
| `src/engine/army/roster-loader.ts` | 125 | 200 | ✅ Unveraendert |
| `src/constants/standard-200.ts` | 36 | — | ✅ Unveraendert |

### Playwright-Testdateien ([2.5]-Korrektur — Option A: Rewrite statt NEU-Dateien)

| Datei | IST-Zeilen | Limit | v5-Ansatz |
|-------|:---:|:---:|-------|
| `tests/visual/army-selection.spec.ts` | **200** | 200 | 🔄 **REWRITE (~195 Z):** V3-Inhalt ENTFERNT → Dreistufen-Core-Flow T1–T10 (Period→SubPeriod→Roster→Detailkarte→Confirm→Summary→Setup). **[2.5]-Fix: bestehende Datei MUSS migriert werden — v3-Selectoren (data-filter-period, Jahr-Werte, „BC"-Toast) brechen nach v5 → I3 rot.** |
| `tests/visual/army-selection-rework.spec.ts` | **200** | 200 | 🔄 **REWRITE (~195 Z):** V3-Inhalt ENTFERNT → T11–T16 (Spiegelmatch, Confirm-Pflicht, Change-E2E, Period/SubPeriod-Wechsel-Reset). **[2.5]-Fix: bestehende Datei MUSS migriert werden.** |
| `tests/visual/army-selection-popup.spec.ts` | **199** | 200 | ⚠️ **Minimale Selector-Updates:** period=String, subperiod-select; entfernt obsolete v2/v3-Selectoren um Platz zu schaffen. Popup-Attribute (T17–T26) unveraendert. |

### Unit-Testdateien (korrigierte IST-Zahlen)

| Datei | IST-Zeilen | Limit |
|-------|:---:|:---:|
| `src/ui/__tests__/army-selection.test.ts` | **200** | 200 |
| `src/ui/__tests__/army-selection-state.test.ts` | **81** | 200 |
| `src/ui/__tests__/army-selection-rework.test.ts` | **62** | 200 |
| `src/ui/__tests__/army-selection-period-change.test.ts` | **156** | 200 |
| `src/ui/__tests__/army-selection-datecondition.test.ts` | **87** | 200 |
| `src/ui/__tests__/army-selection-aria.test.ts` | **74** | 200 |
| `src/ui/__tests__/popup-manager.test.ts` | **200** | 200 |
| `src/ui/__tests__/popup-focus.test.ts` | **174** | 200 |

### v5-Fehlende Elemente

| Gap | Schwere | Beschreibung |
|-----|:---:|------|
| 🔴 Kein Period/SubPeriod-Datenmodell | HOCH | Keine Period-Namen, SubPeriod-Namen, Roster→Period/SubPeriod-Mapping. Keine Konstanten-Datei. Ohne Modell kein Dreistufen-Flow. |
| 🔴 filterPeriod-Felder sind number-basiert | HOCH | `filterPeriodP1: number \| null` muss zu `string \| null` werden (Period-Name). SubPeriod-Felder fehlen komplett. |
| 🔴 Kein SubPeriod-Dropdown | HOCH | `subperiod-select-p1/p2` existiert nicht. UI rendert nur Period→Roster (zwei Stufen). |
| 🔴 Keine Period/SubPeriod-Selectors | HOCH | `selectPeriods()` gibt `number[]` (Jahre) → muss `{name: string, count: number}[]` (Named Periods) werden. `selectSubPeriods` und `selectRostersForSubPeriod` fehlen. |
| 🔴 Change-Handler fuer subperiod-select fehlt | HOCH | Keine Event-Behandlung fuer das neue SubPeriod-Dropdown. |
| 🟡 `event-handlers.ts` (192 Z) zu nah am Limit | MITTEL | Change-Handler-Block muss extrahiert werden, um Platz fuer SubPeriod-Integration zu schaffen. |
| 🟡 popup-focus.ts: subperiod-select-Prioritaet fehlt | MITTEL | Nach Popup-OK muss Fokus auf `subperiod-select` statt nur `period-select` gehen koennen. |

---

## Benoetigte Facts

| factId | Verwendung | Subtask |
|--------|-----------|:---:|
| `operational.prebuilt-armies.roster-schema` | Schema-Referenz (unveraendert) | — |
| `operational.prebuilt-armies.roster-assyrian-200` | Assyrian Roster-Daten (unveraendert) | — |
| `operational.prebuilt-armies.roster-bedouin-200` | Bedouin Roster-Daten (unveraendert) | — |
| `operational.prebuilt-armies.roster-phoenician-200` | Phoenician Early/Late/Middle Roster-Daten (3 Varianten, unveraendert) | — |
| `operational.prebuilt-armies.roster-indus-valley-200` | Indus Valley Roster-Daten (unveraendert) | — |
| `operational.standard-200.points-per-army` | 200-Punkte-Anzeige + Validierung (unveraendert) | — |
| `operational.standard-200.corps-per-army` | 3-Corps-Anzeige + Validierung (unveraendert) | — |
| `operational.army-composition.commander-in-chief` | CiC-Validierung (unveraendert) | — |
| `operational.army-composition.budget` | Budget-Validierung (unveraendert) | — |

**Fact-Abdeckung:** Unveraendert — v5-Redesign fuegt KEINE neuen @rule factIds hinzu (Period/SubPeriod-Dropdown = UI-Flow + Datenmodell, keine neue Regel-Logik). Keine neuen Facts benoetigt.

---

## Subtasks

> **Hinweis:** 8 Subtasks. AGENTS.md erlaubt max 5 pro Gate; @senior-worker prüft auf weiteren Split-Bedarf in [2.5]. Die Aufteilung folgt zwingend den Constraint-#11-Datei-Limits (≤3 Dateien pro Subtask) und dem Size-Check (keine 200-Z-Datei erweitern).

### G2-V5-A1: Period/SubPeriod-Datenmodell

- **Dateien:**
  - `src/constants/period-model.ts` (NEU, ~65 Z) — `PERIODS`, `SUB_PERIODS`, `ROSTER_PERIOD_MAP`; alle 7 Perioden mit offiziellen Namen; 5 Ancient-SubPeriods; 6 Roster-Mappings; andere Perioden mit vorbereiteten leeren SubPeriod-Listen. Reine Konstanten, keine State-Abhaengigkeit.
  - `src/constants/index.ts` (AENDERN, 20→~22 Z) — Re-Export: `PeriodName`-Typ + `PERIODS`/`SUB_PERIODS`/`ROSTER_PERIOD_MAP` aus period-model
- **Abhaengigkeiten:** Keine (erster v5-Subtask, Dateninfrastruktur vor State/UI)
- **Worker:** @worker
- **Designer:** NEIN
- **Rules-Reviewer:** NEIN (keine @rule-Referenzen; period-model.ts = Design-Daten, keine Regel-Autoritaet)
- **Visual-Artist:** NEIN
- **Allowlist:** `src/constants/period-model.ts` (NEU), `src/constants/index.ts`
- **Features (1, erstmalig Domain — Period/SubPeriod-Modell):**
  1. Period/SubPeriod-Datenmodell: `PERIODS`-Array (7 offizielle Namen in Reihenfolge), `SUB_PERIODS`-Map (Period→SubPeriod-Namen[]), `ROSTER_PERIOD_MAP` (rosterId→{period, subPeriod}). Reine Konstanten.

- **SPEC_BRIEF-Quellen:**
  - `INTERACTION_BRIEF_G2.md` §v4-DELTA — Sieben Perioden, fuenf Ancient-SubPeriods, dynamische Counts, Roster-Zuordnung
  - `INTERACTION_BRIEF_G2.md` §PERIOD- UND SUB-PERIOD-MODELL (v4) — Tabelle Period/SubPeriod/Roster/Anzahl
  - `INTERACTION_BRIEF_G2.md` §ECHTE ROSTER — Roster-ID↔SubPeriod-Mapping

- **`src/constants/period-model.ts` (NEU, ~65 Z):**
  ```ts
  // === PERIOD MODEL (G2-V5-A1) — Offizielle Perioden und SubPeriods ===
  // @source INTERACTION_BRIEF_G2.md §v4-DELTA, §PERIOD- UND SUB-PERIOD-MODELL
  // Reine Konstanten — keine State-Abhaengigkeit, keine @rule-Referenzen.

  /** Alle 7 offiziellen Perioden in kanonischer Reihenfolge. */
  export const PERIODS = [
    'Ancient Period', 'Classical', 'Roman', 'Dark Ages', 'Feudal', 'Late Middle', 'America',
  ] as const;
  export type PeriodName = (typeof PERIODS)[number];

  /** SubPeriods je Period. Nur Ancient Period hat aktuell transkribierte Roster-Zuordnungen;
   *  andere Perioden haben vorbereitete leere Listen (0 Roster). */
  export const SUB_PERIODS: Record<PeriodName, readonly string[]> = {
    'Ancient Period': ['Sumer & Babylon', 'Ancient Egypt', 'Middle East', 'Early Europe', 'Early Asia'],
    'Classical': [],
    'Roman': [],
    'Dark Ages': [],
    'Feudal': [],
    'Late Middle': [],
    'America': [],
  };

  /** Roster-ID → { period, subPeriod }. Genau 6 Mappings via INTERACTION_BRIEF_G2.md §PERIOD- UND SUB-PERIOD-MODELL.
   *  Dient als Lookup-Table fuer selectPeriods/selectSubPeriods/selectRostersForSubPeriod. */
  export const ROSTER_PERIOD_MAP: Record<string, { period: PeriodName; subPeriod: string }> = {
    'roster.09-assyrian-empire-sargonid.200':            { period: 'Ancient Period', subPeriod: 'Sumer & Babylon' },
    'roster.17-ancient-bedouin.200':                     { period: 'Ancient Period', subPeriod: 'Middle East' },
    'roster.32-phoenicians-of-cyprus-early.200':         { period: 'Ancient Period', subPeriod: 'Early Europe' },
    'roster.32-phoenicians-of-cyprus-late.200':          { period: 'Ancient Period', subPeriod: 'Early Europe' },
    'roster.32-phoenicians-of-cyprus-middle.200':        { period: 'Ancient Period', subPeriod: 'Early Europe' },
    'roster.34-indus-valley.200':                        { period: 'Ancient Period', subPeriod: 'Early Asia' },
  };
  ```

- **`src/constants/index.ts` Aenderung (+2 Z):**
  ```ts
  // Re-Export Period/SubPeriod-Modell (G2-V5-A1)
  export { PERIODS, SUB_PERIODS, ROSTER_PERIOD_MAP, type PeriodName } from './period-model';
  ```

- **Test-Szenarien:**
  - `npm run typecheck` clean (period-model.ts typisiert, PeriodName-Type korrekt exportiert)
  - `npm test`: Alle bestehenden Tests 100% gruen (keine bestehenden Imports brechen)
  - `PERIODS.length === 7`, `PERIODS[0] === 'Ancient Period'`
  - `SUB_PERIODS['Ancient Period'].length === 5`
  - `ROSTER_PERIOD_MAP['roster.09-assyrian-empire-sargonid.200'].period === 'Ancient Period'`

---

### G2-V5-A2: State-Adaptierung auf Dreistufen-Filter

- **Dateien:**
  - `src/domain/types.ts` (AENDERN, 249→~265 Z) — `filterPeriodP1/P2: string | null` (war `number | null`); NEU `filterSubPeriodP1/P2: string | null`; `SELECT_PERIOD` nimmt `period: string`; NEU `SELECT_SUBPERIOD` Action
  - `src/state/army-selection-state.ts` (AENDERN, 77→~132 Z) — `selectPeriods` → `{name, count}[]`; NEU `selectSubPeriods(state, period)`; `selectRostersForPeriod` → `selectRostersForSubPeriod(state, period, subPeriod)`; alter year-basierter Code ENTFERNT; `selectFilterPeriod` angepasst auf string; NEU `selectFilterSubPeriod`
  - `src/state/game-state.ts` (AENDERN, 285→~295 Z) — `createInitialState`: `filterPeriodP1/P2: null` (string), `filterSubPeriodP1/P2: null`; `SELECT_PERIOD` Reducer-Case: `period: string` statt `period: number`; NEU `SELECT_SUBPERIOD` Reducer-Case (analog SELECT_PERIOD, setzt filterSubPeriod + reset Roster)
- **Abhaengigkeiten:** G2-V5-A1 (Period-Model-Typen und ROSTER_PERIOD_MAP benoetigt)
- **Worker:** @worker
- **Designer:** NEIN
- **Rules-Reviewer:** NEIN (keine neuen @rule-Referenzen)
- **Visual-Artist:** NEIN
- **Allowlist:** `src/domain/types.ts`, `src/state/army-selection-state.ts`, `src/state/game-state.ts`
- **Features (2, erstmalig Domain — State-Adaptierung):**
  1. `filterPeriodP1/P2` string-basiert + `filterSubPeriodP1/P2` neu im AppState.ui
  2. Neue Selectors (`selectPeriods`→Named+Count, `selectSubPeriods`, `selectRostersForSubPeriod`, `selectFilterSubPeriod`) + `SELECT_SUBPERIOD` Action + Reducer-Case; alter year-basierter Code entfernt.

- **SPEC_BRIEF-Quellen:**
  - `SPEC_BRIEF_G2.md` §G2-V5-A2 (Code-Details)
  - `INTERACTION_BRIEF_G2.md` §THREE-LEVEL PERIOD → SUB-PERIOD → ROSTER SELECTION §HEADLESS-INTENTS (Intents #1–#4)
  - `INTERACTION_BRIEF_G2.md` §PERIOD- UND SUB-PERIOD-MODELL (v4)
  - `DATA_TRACE_G2.md` §§3.1–3.7 — effectiveDate.year je Roster (Hintergrund, nicht mehr primaerer Filter)
  - `specs/02-architektur/data-flow.md` §1, §3 — dispatch → Reducer → State → UI

- **`src/domain/types.ts` Aenderungen (+16 Z):**
  - `AppState.ui.filterPeriodP1/P2: number | null` → `string | null`
  - NEU VOR `selectedRosterP1`:
    ```ts
    readonly filterSubPeriodP1: string | null;
    readonly filterSubPeriodP2: string | null;
    ```
  - Action-Union: `SELECT_PERIOD.playerId: string; period: string` (war `number`)
  - NEU Action:
    ```ts
    | { readonly type: 'SELECT_SUBPERIOD'; readonly playerId: string; readonly subPeriod: string }
    ```

- **`src/state/army-selection-state.ts` Aenderungen (+55 Z):**
  - **ENTFERNEN:** `selectPeriods()` (gab `number[]`), `selectRostersForPeriod(state, period: number)`, `selectFilterPeriod` (number-basiert)
  - **NEU:**
    ```ts
    import { PERIODS, ROSTER_PERIOD_MAP, SUB_PERIODS, type PeriodName } from '../constants/period-model';

    export function selectPeriods(state: AppState): readonly { name: PeriodName; count: number }[] {
      const counts = new Map<PeriodName, number>();
      for (const r of state.availableRosters) {
        const mapping = ROSTER_PERIOD_MAP[r.rosterId];
        if (mapping) counts.set(mapping.period, (counts.get(mapping.period) ?? 0) + 1);
      }
      return PERIODS.map(name => ({ name, count: counts.get(name) ?? 0 }));
    }

    export function selectSubPeriods(state: AppState, period: PeriodName): readonly { name: string; count: number }[] {
      const subNames = SUB_PERIODS[period] ?? [];
      const counts = new Map<string, number>();
      for (const r of state.availableRosters) {
        const mapping = ROSTER_PERIOD_MAP[r.rosterId];
        if (mapping && mapping.period === period) {
          counts.set(mapping.subPeriod, (counts.get(mapping.subPeriod) ?? 0) + 1);
        }
      }
      return subNames.map(name => ({ name, count: counts.get(name) ?? 0 }));
    }

    export function selectRostersForSubPeriod(state: AppState, period: string, subPeriod: string): readonly PrebuiltRoster[] {
      return state.availableRosters.filter(r => {
        const m = ROSTER_PERIOD_MAP[r.rosterId];
        return m && m.period === period && m.subPeriod === subPeriod;
      });
    }

    export function selectFilterPeriod(state: AppState, playerId: 'P1' | 'P2'): string | null {
      return playerId === 'P1' ? state.ui.filterPeriodP1 : state.ui.filterPeriodP2;
    }

    export function selectFilterSubPeriod(state: AppState, playerId: 'P1' | 'P2'): string | null {
      return playerId === 'P1' ? state.ui.filterSubPeriodP1 : state.ui.filterSubPeriodP2;
    }
    ```

- **`src/state/game-state.ts` Aenderungen (+10 Z):**
  - `createInitialState`: `filterPeriodP1: null, filterPeriodP2: null,` (Typ implizit `string | null`); NEU `filterSubPeriodP1: null, filterSubPeriodP2: null,`
  - `SELECT_PERIOD` Reducer-Case: `action.period` ist `string` (kein `parseInt` mehr); setzt auch `filterSubPeriod` auf `null`
  - NEU `SELECT_SUBPERIOD` Reducer-Case (nach SELECT_PERIOD, vor SELECT_ARMY):
    ```ts
    case 'SELECT_SUBPERIOD': {
      const pi = getPlayerIndex(action.playerId);
      if (pi === -1) return state;
      if (action.playerId === 'P2' && !state.ui.confirmedP1) return state;
      const subField = pi === 0 ? 'filterSubPeriodP1' : 'filterSubPeriodP2';
      const rosterField = pi === 0 ? 'selectedRosterP1' : 'selectedRosterP2';
      const cField = pi === 0 ? 'confirmedP1' : 'confirmedP2';
      const hadPriorSelection = state.ui[rosterField] !== null;
      const players = state.players.map((p, i) => (i === pi ? { ...p, armyId: null } : p));
      const newUi: AppState['ui'] = { ...state.ui, [subField]: action.subPeriod, [rosterField]: null, [cField]: false,
        transientMessage: hadPriorSelection ? 'Auswahl zurückgesetzt — Sub-Periode geändert.' : state.ui.transientMessage };
      return { ...state, players, ui: { ...newUi, armyValidation: validateArmies({ ...state, players, ui: newUi }) } };
    }
    ```
  - Re-Export aus `army-selection-state.ts` ergaenzen: `selectSubPeriods`, `selectRostersForSubPeriod`, `selectFilterSubPeriod`

- **Test-Szenarien:**
  - `npm run typecheck` clean (neue Types/Selectors typisiert, kein year/number-Leck)
  - `npm test`: Alle bestehenden G2-Tests 100% gruen (SELECT_PERIOD-String-Anpassung via bestehende Integration)
  - `selectPeriods(state)` gibt exakt `[{name:'Ancient Period',count:6},{name:'Classical',count:0},...{name:'America',count:0}]`
  - `selectSubPeriods(state, 'Ancient Period')` gibt 5 SubPeriods mit Counts: Sumer & Babylon(1), Ancient Egypt(0), Middle East(1), Early Europe(3), Early Asia(1)
  - `selectRostersForSubPeriod(state, 'Ancient Period', 'Early Europe')` gibt 3 Phoenician-Roster
  - `SELECT_PERIOD('Ancient Period')` setzt `filterPeriodP1='Ancient Period'`, loescht `filterSubPeriodP1=null` + `selectedRosterP1=null` + `confirmedP1=false`
  - `SELECT_SUBPERIOD('Early Europe')` setzt `filterSubPeriodP1='Early Europe'`, loescht Roster + confirmed

---

### G2-V5-B: Three-Level Dropdown UI + Popup-Fokus-Erweiterung

- **Dateien:**
  - `src/ui/army-selection.ts` (AENDERN, 176→~198 Z) — `createPeriodDropdown`: native `<select>` mit allen 7 Period-Namen + dynamischen Counts, `data-selected-period`. NEU `createSubPeriodDropdown`: native `<select>` zwischen Period und Roster, `data-selected-subperiod`, `data-subperiod-roster-count`. `createRosterDropdown`: gefiltert nach Period+SubPeriod. `emptyStateReason` erweitert um SubPeriod-Leerzustaende. `playerColumn`-Layout: 3 Dropdowns.
  - `src/ui/army-detail-card.ts` (AENDERN, 97→~100 Z) — Keine strukturellen Aenderungen; nur ggf. Minor-Import-Anpassung.
  - `src/ui/popup-focus.ts` (AENDERN, 71→~76 Z) — **[2.5]-Fokus-Gap:** Prioritaets-Liste (Z.9–14) um `subperiod-select-p1/p2` erweitern (2. Prioritaet nach period-select, vor roster-select). Nach Popup-OK (`army-selection-p1`/`army-selection-p2`) soll Fokus auf `subperiod-select` gehen wenn Period bereits gewaehlt und SubPeriod noch nicht.
- **Abhaengigkeiten:** G2-V5-A2 (Selectors verfuegbar)
- **Worker:** @worker
- **Designer:** JA (gegen `INTERACTION_BRIEF_G2.md` §THREE-LEVEL PERIOD → SUB-PERIOD → ROSTER SELECTION, `specs/02-architektur/ui-layout.md` §Army-Selection)
- **Visual-Artist:** JA (DOM/CSS — Drei Dropdowns, SubPeriod-Styling, Dark-Theme-Tokens, Empty-State)
- **Rules-Reviewer:** NEIN
- **Allowlist:** `src/ui/army-selection.ts`, `src/ui/army-detail-card.ts`, `src/ui/popup-focus.ts`
- **Features (2, Routine UI + Fokus-Fix):**
  1. Dreistufige Dropdown-Hierarchie: Period→SubPeriod→Roster mit nativen `<select>`-Elementen, dynamischen Counts, kaskadierender Filterung, SubPeriod-Empty-States, Statuszeile
  2. Popup-Fokus-Erweiterung: `subperiod-select-p1/p2` in Fokus-Prioritaetsliste (nach period-select, vor roster-select)

- **SPEC_BRIEF-Quellen:**
  - `INTERACTION_BRIEF_G2.md` §THREE-LEVEL PERIOD → SUB-PERIOD → ROSTER SELECTION (gesamte Sektion)
  - `INTERACTION_BRIEF_G2.md` §PERIOD- UND SUB-PERIOD-MODELL (v4)
  - `INTERACTION_BRIEF_G2.md` §ECHTE ROSTER
  - `INTERACTION_BRIEF_G2.md` §DESIGN / ACCESSIBILITY
  - `INTERACTION_BRIEF_G2.md` §ARMY-BUILDER-ABGRENZUNG
  - `specs/02-architektur/ui-layout.md` §Army-Selection
  - `specs/04-product/visual-direction.md` §1, §8
  - `specs/04-product/visual-semantics.md` §1–§2
  - `specs/04-product/accessibility.md` §1.1–§1.6

- **`src/ui/popup-focus.ts` Aenderungen (+5 Z) — SubPeriod-Fokus-Prioritaet:**
  ```ts
  // Priorität (nach Z.8–9 bestehender Logik):
  //   1. v3 Period-Dropdowns (period-select-p1/p2, sichtbar, nicht disabled)
  //   2. NEU v4 SubPeriod-Dropdowns (subperiod-select-p1/p2, sichtbar, nicht disabled) — [2.5]-Fix
  //   3. v3 Roster-Dropdowns (army-roster-select-p1/p2, sichtbar, nicht disabled)
  //   4. v2 Legacy-Buttons (btn-select-roster-*) — Abwärtskompatibilität
  //   5. Container selbst (mit tabindex=-1) — generischer Fallback
  ```
  Das heisst: Nach Popup-OK prueft `findFocusTarget()` zuerst period-select, dann subperiod-select, dann roster-select.

- **Test-Szenarien:**
  - T1: Army-Selection oeffnen → `data-selection-layout="one-page-period-roster"`; Period-Dropdowns mit 7 Optionen; SubPeriod-/Roster-Dropdowns leer
  - T2: Period waehlen („Ancient Period") → `data-selected-period="Ancient Period"`, `data-period-roster-count="6"`; SubPeriod-Dropdown zeigt 5 Optionen
  - T3: SubPeriod waehlen („Early Europe") → `data-selected-subperiod="Early Europe"`, `data-subperiod-roster-count="3"`; Roster-Dropdown zeigt 3 Phoenician
  - T4: Roster waehlen → Detailkarte gefuellt; Confirm enabled
  - T5: Leere SubPeriod („Ancient Egypt") → Empty-State
  - T6: Period-Wechsel → SubPeriod+Roster zurueckgesetzt
  - T7: P1 bestaetigen → Popup `army-selection-p2`; P1 read-only
  - T8: Gleiche-Roster: P1+P2 beide Assyrian → erlaubt
  - T9: `btn-start-setup` IMMER disabled
  - T10: Nach Popup-OK (`army-selection-p1`) → Fokus geht auf `period-select-p1` (wenn keine Period) ODER `subperiod-select-p1` (wenn Period gewaehlt, SubPeriod nicht)
  - Kein innerHTML, kein dispatch(), kein addEventListener im UI-Modul

---

### G2-V5-C: Integration — Change-Handler-Extraktion + SubPeriod-Integration + main.ts

- **Dateien:**
  - `src/ui/change-handlers.ts` (NEU, ~40 Z) — Extrahierter Change-Handler aus `event-handlers.ts` (Z.151–179) + NEU `subperiod-select-p1/p2`-Handler. Exportiert `attachChangeHandler(dispatch)`.
  - `src/ui/event-handlers.ts` (AENDERN, 192→~168 Z) — Change-Handler-Block (Z.151–179, 29 Z) ENTFERNT; ersetzt durch Import + Delegation: `import { attachChangeHandler } from './change-handlers'`. `attachAllEventHandlers` ruft `attachChangeHandler(dispatch)` auf.
  - `src/main.ts` (AENDERN, 362→~370 Z) — NEUE Transient-Messages: `SELECT_SUBPERIOD` → Toast mit Period/SubPeriod-Name; `SELECT_PERIOD`-Message angepasst (Period-Name statt „{Year} BC"). Bestehende Messages unveraendert.
- **Abhaengigkeiten:** G2-V5-A2 (State-Selectors), G2-V5-B (UI-Elemente mit data-testid)
- **Worker:** @worker
- **Designer:** JA (gegen `INTERACTION_BRIEF_G2.md` §THREE-LEVEL UI-FLOW + §POPUP-UI-FLOW — Dropdown-Interaktion via Event-Delegation)
- **Visual-Artist:** NEIN
- **Rules-Reviewer:** NEIN
- **Allowlist:** `src/ui/change-handlers.ts` (NEU), `src/ui/event-handlers.ts`, `src/main.ts`
- **Features (1, Integration):**
  1. Dreistufen-Change-Handler + Transient-Messages: `period-select`→SELECT_PERIOD, `subperiod-select`→SELECT_SUBPERIOD, `army-roster-select`→SELECT_ARMY; Toast-Messages fuer jede Stufe; Popup-Integration unveraendert

- **SPEC_BRIEF-Quellen:**
  - `INTERACTION_BRIEF_G2.md` §THREE-LEVEL PERIOD → SUB-PERIOD → ROSTER SELECTION §UI-FLOW
  - `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW (unveraendert)
  - `INTERACTION_BRIEF_G2.md` §TRANSIENT-EVENTS
  - `specs/02-architektur/data-flow.md` §1, §3

- **`src/ui/change-handlers.ts` (NEU, ~40 Z):**
  ```ts
  // === CHANGE-HANDLER (G2-V5-C) — Extrahiert aus event-handlers.ts + SubPeriod-Integration ===
  import type { Action } from '../domain/types';
  type DispatchFn = (action: Action) => void;
  let attached = false;

  function handleSelectChange(select: HTMLSelectElement, dispatch: DispatchFn): void {
    const testId = select.getAttribute('data-testid');
    if (!testId) return;
    if (testId === 'period-select-p1' || testId === 'period-select-p2') {
      const period = select.value;  // string — kein parseInt mehr (v5)
      if (period) dispatch({ type: 'SELECT_PERIOD', playerId: testId.includes('p1') ? 'P1' : 'P2', period });
      return;
    }
    if (testId === 'subperiod-select-p1' || testId === 'subperiod-select-p2') {
      const subPeriod = select.value;
      if (subPeriod) dispatch({ type: 'SELECT_SUBPERIOD', playerId: testId.includes('p1') ? 'P1' : 'P2', subPeriod });
      return;
    }
    if (testId === 'army-roster-select-p1' || testId === 'army-roster-select-p2') {
      const rosterId = select.value;
      if (rosterId) dispatch({ type: 'SELECT_ARMY', playerId: testId.includes('p1') ? 'P1' : 'P2', rosterId });
      return;
    }
  }

  export function attachChangeHandler(dispatch: DispatchFn): void {
    if (attached) return;
    document.addEventListener('change', (event) => {
      const select = event.target as HTMLSelectElement | null;
      if (select) handleSelectChange(select, dispatch);
    });
    attached = true;
  }
  ```

- **`src/ui/event-handlers.ts` Aenderungen (-29 +5, 192→~168):**
  - ENTFERNEN: Zeilen 151–179 (Change-Handler-Block)
  - NEU Import: `import { attachChangeHandler } from './change-handlers';`
  - `attachAllEventHandlers`-Aufruf bleibt: `attachChangeHandler(dispatch);` (ruft jetzt Import auf)

- **`src/main.ts` Aenderungen (+8 Z):**
  - NEU `SELECT_SUBPERIOD` case in `handleTransient()` (nach SELECT_PERIOD, vor SELECT_ARMY)
  - `SELECT_PERIOD`-Message: `Period „${action.period}" gewählt.` (String, kein `Math.abs`)
  - Reset-Toast-Checks auf beide transientMessages (Periode + Sub-Periode)

- **Test-Szenarien:**
  - Period-Dropdown-Change dispatched SELECT_PERIOD mit Period-Namen-String (nicht Year-Number)
  - SubPeriod-Dropdown-Change dispatched SELECT_SUBPERIOD → State filterSubPeriod gesetzt, Toast erscheint
  - Roster-Dropdown-Change dispatched SELECT_ARMY (unveraendert)
  - `npm run typecheck` clean, `npm test` 100% gruen
  - Change-Handler idempotent (keine doppelte Registrierung bei Hot-Reload)

---

### G2-V5-D: Playwright E2E Tests (Rewrite bestehender Dateien + Popup-Minimal-Update)

> **[2.5]-Mechanik-Fix (Finding 1):** Die bestehenden 200-Z-Dateien `army-selection.spec.ts` und `army-selection-rework.spec.ts` duerfen NICHT unangetastet bleiben — ihre v3-Selectoren (`data-filter-period`, numerische Jahr-Werte, „BC"-Toasts) brechen nach v5-Dreistufen-Umbau → I3 rot. Option A: Rewrite (v3-Inhalt ENTFERNT, v5-Dreistufen-Inhalt eingefuegt). Keine NEU-Dateien.

- **Dateien:**
  - `tests/visual/army-selection.spec.ts` (REWRITE, 200→~195 Z) — V3-Inhalt ENTFERNT → Dreistufen-Core-Flow T1–T10: Period→SubPeriod→Roster→Detailkarte→Confirm→Summary→Popup→Setup. Period-Strings, SubPeriod-Strings, `data-selected-period`/`data-selected-subperiod`. Keine `data-filter-period`, keine Jahr-Werte, keine „BC"-Toasts.
  - `tests/visual/army-selection-rework.spec.ts` (REWRITE, 200→~195 Z) — V3-Inhalt ENTFERNT → T11–T16: Spiegelmatch, Confirm-Pflicht, Change-E2E mit Dreistufen, Period/SubPeriod-Wechsel-Reset. Alle Selectoren auf v5-Dreistufen-Strings migriert.
  - `tests/visual/army-selection-popup.spec.ts` (AENDERN, 199→~200 Z) — **NUR minimale Selector-Updates:** `period-select`=String; `subperiod-select-p1/p2` + `page.selectOption()`; entfernt obsolete v2/v3-Selectoren um Platz zu schaffen. Popup-Attribute unveraendert.
- **Abhaengigkeiten:** G2-V5-C (Integration fully wired)
- **Worker:** @worker
- **Designer:** NEIN (reine Test-Implementierung)
- **Visual-Artist:** NEIN
- **Rules-Reviewer:** NEIN
- **Allowlist:** `tests/visual/army-selection.spec.ts`, `tests/visual/army-selection-rework.spec.ts`, `tests/visual/army-selection-popup.spec.ts`
- **Features (2, Test Coverage):**
  1. Playwright-Dreistufen-Core (army-selection.spec.ts Rewrite): Period→SubPeriod→Roster→Detailkarte→Confirm→Summary→Setup
  2. Playwright-Rework + Popup-Minimal (army-selection-rework.spec.ts Rewrite + popup.spec.ts-Update): Spiegelmatch, Confirm, Change, Reset; Popup-Selector-Updates

- **SPEC_BRIEF-Quellen:**
  - `INTERACTION_BRIEF_G2.md` §THREE-LEVEL PERIOD → SUB-PERIOD → ROSTER SELECTION §UI-FLOW
  - `INTERACTION_BRIEF_G2.md` §THREE-LEVEL DOM-ATTRIBUTE
  - `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW
  - `INTERACTION_BRIEF_G2.md` §POPUP-DOM-ATTRIBUTE

- **`tests/visual/army-selection.spec.ts` (REWRITE, ~195 Z):**
  Hilfsfunktionen `selectPeriod(page, player, period)` (String-Werte), `selectSubPeriod(page, player, subPeriod)`, `selectRoster(page, player, rosterId)`.
  Testfaelle (KEINE `data-filter-period`, KEINE Jahr-Werte, KEINE „BC"-Toasts):
  - **T1:** openArmySelection → `data-selection-layout="one-page-period-roster"`; Period-Dropdowns 7 Optionen; SubPeriod-/Roster leer; Confirm disabled
  - **T2:** `selectPeriod(p1, 'Ancient Period')` → `data-selected-period="Ancient Period"`, `data-period-roster-count="6"`; SubPeriod 5 Optionen
  - **T3:** `selectSubPeriod(p1, 'Early Europe')` → `data-selected-subperiod="Early Europe"`, Roster 3 Phoenician
  - **T4:** `selectRoster(p1, PHOENICIAN_EARLY)` → Detailkarte; `btn-confirm-p1` enabled
  - **T5:** Leere SubPeriod (`Ancient Egypt`) → Empty-State
  - **T6:** `btn-confirm-p1` → Popup `army-selection-p2`; P1 read-only
  - **T7:** P2 Dreistufen → Detailkarte P2; `btn-confirm-p2` enabled
  - **T8:** `btn-start-setup` IMMER disabled
  - **T9:** beide confirmed → Summary → Confirm → setup-handoff → `[data-screen="setup"]`
  - **T10:** Zurueck → `[data-screen="start"]`

- **`tests/visual/army-selection-rework.spec.ts` (REWRITE, ~195 Z):**
  - **T11** (Spiegelmatch): P1+P2 beide Assyrian via Dreistufen → Summary → OK → setup
  - **T12** (Confirm-Pflicht): Nur P1 confirmed → Popup `army-selection-p2` (KEIN Summary)
  - **T13** (Change-E2E): Beide confirmed → Summary → Aendern → P1 aendert via Dreistufen
  - **T14** (Period-Wechsel-Reset): P1 Period→SubPeriod→Roster, wechselt Period → SubPeriod+Roster reset
  - **T15** (SubPeriod-Wechsel-Reset): P1 SubPeriod wechselt → Roster reset
  - **T16** (Gleiche-Roster): Beide Phoenician Early → beide Detailkarten → OK

- **`tests/visual/army-selection-popup.spec.ts` (Minimal-Updates):**
  - Selector-Updates: `period-select` jetzt mit String-Values; neu `subperiod-select-p1/p2`
  - Entfernt obsolete `btn-select-roster-*`-Referenzen → Platzgewinn
  - Popup-Attribute (T17–T26) unveraendert; T24 (Invalid) unveraendert

---

### G2-V5-E1: Unit Tests — Selector + Period-Change

- **Dateien:**
  - `src/ui/__tests__/army-selection-state.test.ts` (AENDERN, 81→~60 Z) — Neue Selector-Tests: `selectPeriods`→Named-Periods, `selectSubPeriods`→Counts, `selectRostersForSubPeriod`→Filter, `selectFilterSubPeriod`
  - `src/ui/__tests__/army-selection-period-change.test.ts` (AENDERN, 156→~55 Z) — Period-Wechsel→SubPeriod+Roster reset; SubPeriod-Wechsel→Roster reset; Reset-TransientMessages
- **Abhaengigkeiten:** G2-V5-A2 (neue Selectors verfuegbar)
- **Worker:** @worker
- **Designer:** NEIN
- **Rules-Reviewer:** NEIN
- **Visual-Artist:** NEIN
- **Allowlist:** `src/ui/__tests__/army-selection-state.test.ts`, `src/ui/__tests__/army-selection-period-change.test.ts`
- **Features (1, Selector-Validierung):**
  1. Selector-Tests: `selectPeriods`→Named-Period-Array, `selectSubPeriods`→SubPeriod-Counts, `selectRostersForSubPeriod`→Filter, `selectFilterPeriod`/`selectFilterSubPeriod`→korrekte string|null-Werte; Period/SubPeriod-Wechsel-Reset-Tests

- **SPEC_BRIEF-Quellen:**
  - `INTERACTION_BRIEF_G2.md` §THREE-LEVEL PERIOD → SUB-PERIOD → ROSTER SELECTION §HEADLESS-INTENTS
  - `INTERACTION_BRIEF_G2.md` §PERIOD- UND SUB-PERIOD-MODELL (v4)

- **Test-Updates:**
  - `state.test.ts`: `selectPeriods`→[7 Named-Periods mit Counts]; `selectSubPeriods('Ancient Period')`→5 SubPeriods; `selectRostersForSubPeriod('Ancient Period', 'Early Europe')`→3; `selectRostersForSubPeriod('Ancient Period', 'Ancient Egypt')`→[]; `selectFilterSubPeriod` korrekt
  - `period-change.test.ts`: SELECT_PERIOD(Classical)→filterSubPeriod=null,Roster=null,confirmed=false; SELECT_SUBPERIOD(Sumer&Babylon)→Roster=null,confirmed=false; Reset-TransientMessages

---

### G2-V5-E2: Unit Tests — UI + DateCondition + ARIA

- **Dateien:**
  - `src/ui/__tests__/army-selection.test.ts` (AENDERN, 200→~195 Z) — **[2.5]-Korrektur:** Bestehende 200-Z-Datei wird NICHT erweitert. Alte v3-Year-Tests ENTFERNT; Dreistufen-Tests integriert mit gleicher Zeilenzahl. Period-Dropdown: 7 Named-Periods; SubPeriod-Dropdown; `data-selected-period`/`data-selected-subperiod`; Empty-States
  - `src/ui/__tests__/army-selection-datecondition.test.ts` (AENDERN, 87→~80 Z) — Dreistufen-Auswahl (Period→SubPeriod→Roster); dateCondition-Trace in Detailkarte
  - `src/ui/__tests__/army-selection-aria.test.ts` (AENDERN, 74→~45 Z) — aria-live Dreistufen-Zustaende; `data-selected-period`/`data-selected-subperiod`
- **Abhaengigkeiten:** G2-V5-B (neues UI-Layout), G2-V5-C (Integration)
- **Worker:** @worker
- **Designer:** NEIN
- **Rules-Reviewer:** NEIN
- **Visual-Artist:** NEIN
- **Allowlist:** `src/ui/__tests__/army-selection.test.ts`, `src/ui/__tests__/army-selection-datecondition.test.ts`, `src/ui/__tests__/army-selection-aria.test.ts`
- **Features (1, UI-Test-Konsolidierung):**
  1. UI-Tests Dreistufen: Benannte Periods, SubPeriods, `data-selected-period`/`data-selected-subperiod`, Empty-States, dateCondition, aria-live. Entfernt v3-Year-Code; KEINE Zeilen-Erweiterung der 200-Z-Datei (v3-Tests weichen v4-Tests).

- **SPEC_BRIEF-Quellen:**
  - `INTERACTION_BRIEF_G2.md` §THREE-LEVEL (UI-FLOW, DOM-ATTRIBUTE, ZUSTÄNDE)
  - `INTERACTION_BRIEF_G2.md` §DESIGN / ACCESSIBILITY

- **Test-Updates:** Alle behalten bestehende Assertions wo moeglich, ersetzen Year-basierte durch Named-Period-Assertions.

---

### G2-V5-E3: Unit Tests — Rework + Popup-Unchanged-Verify

- **Dateien:**
  - `src/ui/__tests__/army-selection-rework.test.ts` (AENDERN, 62→~75 Z) — Dreistufen-Selectoren: Spiegelmatch, Confirm-Pflicht, Change-E2E mit SubPeriod
  - `src/ui/__tests__/popup-manager.test.ts` (UNVERAENDERT, 200 Z) — resolvePopupState unveraendert. Alle 16 Tests bleiben gruen. Verify-only.
  - `src/ui/__tests__/popup-focus.test.ts` (UNVERAENDERT, 174 Z) — Screen-agnostisch. Keine Aenderung. Verify-only.
- **Abhaengigkeiten:** G2-V5-B (UI-Layout + Fokus), G2-V5-C (Integration)
- **Worker:** @worker
- **Designer:** NEIN
- **Rules-Reviewer:** NEIN
- **Visual-Artist:** NEIN
- **Allowlist:** `src/ui/__tests__/army-selection-rework.test.ts`, `src/ui/__tests__/popup-manager.test.ts`, `src/ui/__tests__/popup-focus.test.ts`
- **Features (1, Regression-Verify):**
  1. Rework-Tests Dreistufen + Popup-Unchanged-Verify: Spiegelmatch, Confirm, Change via Dreistufen; popup-manager/popup-focus Tests UNVERAENDERT bestaetigt gruen

- **SPEC_BRIEF-Quellen:**
  - `INTERACTION_BRIEF_G2.md` §THREE-LEVEL (UI-FLOW, ZUSTÄNDE)
  - `INTERACTION_BRIEF_G2.md` §POPUP-SPEZIFIKATION

- **Test-Updates:**
  - `rework.test.ts`: Spiegelmatch ueber Dreistufen; Confirm-Pflicht mit SubPeriod; Change nach Summary via Dreistufen
  - `popup-manager.test.ts`: KEINE Aenderung — alle 16 Tests gruen
  - `popup-focus.test.ts`: KEINE Aenderung — screen-agnostisch

---

## Post-G2-v5 Playable State

Nach G2-v5 kann der Spieler:

1. **ROSTER-LISTE ANSEHEN** (G2-A1 ANZEIGE): Vom START-Screen ueber „Neues Spiel" → Army-Selection oeffnet → **Popup `army-selection-p1` blockiert** → nach OK: Period-Dropdowns mit 7 Perioden + dynamischen Counts, SubPeriod-Dropdowns, Roster-Dropdowns
2. **ROSTER-METADATEN & EINHEITENUEBERSICHT ANSEHEN** (G2-A2 VOLL): Period waehlen → SubPeriod waehlen → Roster waehlen → **eine Detailkarte** zeigt Commander-Info, Budget-Trace, effectiveDate, rosterOptions[]-Trace, Unit-Tabellen
3. **P1-ARMEE WAEHLEN** (G2-A3 VOLL): P1 waehlt Period → SubPeriod → Roster aus Dropdowns → Gold-Highlight auf Detailkarte → bestaetigt → Auswahl gesperrt → **Popup `army-selection-p2` blockiert** → nach OK: P2 aktiv. Nach Popup-OK: Fokus auf `subperiod-select-p2` (wenn P2 bereits Period gewaehlt hat).
4. **P2-ARMEE WAEHLEN** (G2-A4 VOLL): P2 waehlt Period → SubPeriod → Roster aus Dropdowns → bestaetigt → **Popup `army-selection-summary` oder `army-validation-error`** → Summary: Aendern/Bestaetigen. P1+P2 duerfen denselben Roster waehlen.
5. **ARMEEAUSWAHL VALIDIEREN** (G2-A5 AUTO): Automatisch nach P1+P2-Auswahl — zeigt `valid`/`invalid` + Diagnostik im Popup
6. **SETUP STARTEN** (G2-A6 VOLL): Summary-Bestaetigung → **Popup `setup-handoff`** → OK → Screen wechselt zu `'setup'` (G3-Handoff)

---

## Bewusster Verzicht (Pass 2 / spaetere Gates)

| Feature | Warum nicht in v5? | Kommt in |
|---------|-------------------|----------|
| Sub-Periods fuer Classical/Roman/Dark Ages/Feudal/Late Middle/America transkribiert | Offizielle Zuordnungen noch nicht im Workspace transkribiert; Datenmodell vorbereitet (0) | spaetere Daten-Gates |
| Army Builder (Period→SubPeriod→Army-List-Katalog→Builder) | Explizit ausgeschlossen in INTERACTION_BRIEF v4 §ARMY-BUILDER-ABGRENZUNG; Contract/Zukunft vorbereitet | G3+ |
| Period/SubPeriod-Filter mit visuellen Icons oder Timeline | Minimum = native Dropdowns mit Text+Counts | Pass 2 |
| Period-Wechsel mit Animation | Minimum = sofortiger DOM-Update | Pass 2 |
| i18n der Period/SubPeriod-Namen | Alle Texte hartcodiert (DE/EN-Mix) | i18n-Gate |
| Popup-Animation (Slide/Fade) | Minimum = funktionales Modal | Pass 2 |
| `prefers-reduced-motion` | accessibility.md §1.5 — Pass 2 | Pass 2 |

---

## Vorzubereitende Interfaces (fuer spaetere Gates)

| Interface | Benoetigt von | JETZT vorsehen |
|-----------|-------------|----------------|
| `PERIODS`/`SUB_PERIODS`/`ROSTER_PERIOD_MAP` (period-model.ts) | Army Builder (G3+): Period→SubPeriod→Army-List-Katalog | ✅ Exportiert, reine Konstanten, wiederverwendbar |
| `selectPeriods`/`selectSubPeriods`/`selectRostersForSubPeriod` (Selector-Signaturen) | Jedes Gate das Roster nach Period/SubPeriod filtern muss | ✅ Pure functions, exportiert |
| `SELECT_SUBPERIOD` Action + Reducer-Pattern | Army Builder: analoge SubPeriod-Auswahl | ✅ Pattern dokumentiert, kann kopiert werden |
| Dreistufen-Dropdown-Komponente (Period→SubPeriod→Roster) | Army Builder: gleiche Hierarchie, andere Datenquellen | ✅ Pattern in army-selection.ts dokumentiert |

---

## Fact-Mismatches

- **GAP-01** (dokumentarisch, unveraendert): Schema-Fact `operational.prebuilt-armies.roster-schema` enthaelt „Genau 1 Commander MUSS isCic=true sein" — Schema prueft dies nicht maschinell. Code in roster-loader.ts prueft es.
- **GAP-02** (Scope-Drift, unveraendert): Fact `product.feature-gates.g2-setup` beschreibt Setup — in V8 ist G2=Army-Selection, G3=Setup. Kein Code-Impact.
- **KEINE neuen Fact-Mismatches durch v5.** (Period/SubPeriod-Modell = UI-Datenmodell, keine Regel-Logik)

---

## Groessenwarnungen (v5 — korrigiert nach [2.5]-Size-Check)

| Datei | IST | Limit | v5-Plan | Nach v5 | Status |
|-------|:---:|:---:|:---:|:---:|:---:|
| `src/domain/types.ts` | 249 | 400 | +16 | **~265** | ✅ |
| `src/state/game-state.ts` | 285 | 300 | +10 | **~295** | ⚠️ Nahe Limit (98.3%) |
| `src/state/army-selection-state.ts` | 77 | 200 | +55 | **~132** | ✅ |
| `src/constants/period-model.ts` | — | — | NEU ~65 | **~65** | ✅ (Konstanten) |
| `src/constants/index.ts` | 20 | — | +2 | **~22** | ✅ |
| `src/ui/army-selection.ts` | 176 | 200 | +22 | **~198** | ⚠️ Sehr nah am Limit (99%) |
| `src/ui/army-detail-card.ts` | 97 | 200 | +3 | **~100** | ✅ |
| `src/ui/popup-focus.ts` | **71** | 200 | +5 | **~76** | ✅ **[2.5]-Korrektur: war 49** |
| `src/ui/event-handlers.ts` | 192 | 200 | -29 +5 | **~168** | ✅ Entlastet |
| `src/ui/change-handlers.ts` | — | 200 | NEU ~40 | **~40** | ✅ |
| `src/main.ts` | 362 | 400 | +8 | **~370** | ✅ |
| `src/ui/popup-manager.ts` | 199 | 200 | 0 | **199** | ✅ Unveraendert |
| `src/ui/popup-acknowledge.ts` | 27 | 200 | 0 | **27** | ✅ |
| `src/engine/army/roster-loader.ts` | 125 | 200 | 0 | **125** | ✅ |
| `src/constants/standard-200.ts` | 36 | — | 0 | **36** | ✅ |
| `tests/visual/army-selection.spec.ts` | **200** | 200 | REWRITE ~195 (v3→v5) | **~195** | 🔄 Migriert (Option A) |
| `tests/visual/army-selection-rework.spec.ts` | **200** | 200 | REWRITE ~195 (v3→v5) | **~195** | 🔄 Migriert (Option A) |
| `tests/visual/army-selection-popup.spec.ts` | **199** | 200 | ~0 (nur Selector-Tausch) | **~200** | ⚠️ Am Limit |
| `src/ui/__tests__/army-selection.test.ts` | **200** | 200 | v3→v5-Tausch (kein Wachstum) | **~195** | ⚠️ Am Limit |
| `src/ui/__tests__/popup-manager.test.ts` | **200** | 200 | 0 | **200** | ✅ Unveraendert |

> **Hinweis (v5 korrigiert — [2.5]-Mechanik-Fix):** `army-selection.spec.ts` und `army-selection-rework.spec.ts` werden in G2-V5-D auf v5-Dreistufen-Selectoren umgeschrieben (Rewrite). V3-Inhalt (data-filter-period, Jahr-Werte, BC-Toasts) wird ENTFERNT. Keine NEU-Dateien — Option A.

---

## Reviewer-Bedarf pro Subtask

| Subtask | @code-reviewer | @rules-reviewer | @game-designer | @visual-artist |
|---------|:---:|:---:|:---:|:---:|
| G2-V5-A1 (Period-Modell) | ✅ (tsc, tests, 200 Z) | ❌ | ❌ | ❌ |
| G2-V5-A2 (State-Adaptierung) | ✅ (tsc, tests, 200 Z) | ❌ | ❌ | ❌ |
| G2-V5-B (Three-Level UI + Fokus) | ✅ (tsc, tests, 200 Z, data-testid) | ❌ | ✅ (gegen INTERACTION_BRIEF §THREE-LEVEL + ui-layout.md) | ✅ (DOM/CSS, drei Dropdowns, Dark-Theme) |
| G2-V5-C (Integration) | ✅ (tsc, tests, 200 Z) | ❌ | ✅ (gegen INTERACTION_BRIEF §THREE-LEVEL UI-FLOW + §POPUP-UI-FLOW) | ❌ |
| G2-V5-D (Playwright E2E) | ✅ (Playwright, I10/I11/I13) | ❌ | ❌ | ❌ |
| G2-V5-E1 (Selector/Period-Change Tests) | ✅ (vitest, 100% gruen) | ❌ | ❌ | ❌ |
| G2-V5-E2 (UI/DateCondition/ARIA Tests) | ✅ (vitest, 100% gruen) | ❌ | ❌ | ❌ |
| G2-V5-E3 (Rework/Popup-Verify) | ✅ (vitest, 100% gruen) | ❌ | ❌ | ❌ |

---

## [2.5]-Senior-Worker-Hinweis

8 Subtasks > AGENTS.md-Limit von 5. Die Aufteilung folgt zwingend Constraint-#11 (≤3 Dateien/Subtask) und dem [2.5]-Size-Check. @senior-worker: Pruefe auf weiteren Split-Bedarf oder gruppiere thematisch verwandte Subtasks (z.B. E1+E2+E3 als gemeinsamen Test-Konsolidierungs-Block).
