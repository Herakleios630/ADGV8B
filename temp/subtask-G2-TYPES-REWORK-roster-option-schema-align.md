@gate: G2
@subtask: G2-TYPES-REWORK-roster-option-schema-align
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT (validiert gegen GATE_PLAN_G2.md-Header)
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee“ (konsistent mit SPEC_TRACE-Profilmatrix UI_PRODUCT)

# Task Card: `RosterOption` Schema-/JSON-Angleichung

> **Typ:** Rework (Typ-Korrektur) | **Atomar:** 1 Domain-Types-Datei + 2 Test-Dateien | **Reviewer:** @code-reviewer
> **Vorbereitung für:** G2-D-UI-Rework (UI passt sich danach an den korrigierten Type an)

---

## SPEC_BRIEF-Referenz

- `SPEC_BRIEF_G2.md` §G2-A — RosterOption-Type-Definition, aktualisiert auf Schema-Konformität
- `schemas/prebuilt-roster.schema.json` v1.0 — §rosterOptions.items: MAßGEBLICHE Property-Definitionen
- `contracts/contract-roster.json` — Provenance-Modell, requiredFields
- `DATA_TRACE_G2.md` §2 — Contract→Schema Feld-Trace (Zeile „NEU: rosterOptions[]“)
- Sechs Prebuilt-Roster (`data/prebuilt-armies/*.200pt.json`) — REALE JSON-Werte, die der Type abbilden muss

---

## ZIEL

`RosterOption` in `src/domain/types.ts` an die **bereits source-locked** Schema-/JSON-Struktur angleichen.
Der aktuelle Type (`source`, `target`, `dateCondition: string?`) spiegelt NICHT die reale JSON-Struktur
der sechs Prebuilt-Roster wider. Er wird durch eine schema-konforme Version ersetzt.

**Gesamtmodellgrenze UNVERÄNDERT:** `PrebuiltRoster`, `PrebuiltCorps`, `PrebuiltUnit`, `PrebuiltCommander`,
`PrebuiltCamp`, `EffectiveDate` — werden NICHT angepasst. Nur `RosterOption` wird korrigiert.

**Keine `any`-Flucht. Keine künstliche Rückwärtskompatibilität** für Felder, die nicht schema-/source-konform sind
(`source`, `target`, `dateCondition: string`).

---

## ERWARTETE DATEIEN

| # | Datei | Aktion | Beschreibung |
|---|-------|:---:|--------------|
| 1 | `src/domain/types.ts` | ÄNDERN | `RosterOption`-Type ersetzen (Zeilen 187–196), `@source`-Docstring aktualisieren |
| 2 | `src/domain/__tests__/types.test.ts` | ÄNDERN | `RosterOption`-Test (Z. 162–169) auf schema-konforme Fixtures umstellen, ≤200 Zeilen |
| 3 | `src/domain/__tests__/roster-option-types.test.ts` | NEU | Umfassende Type-Level-Tests für alle mode-Werte, optionale/erforderliche Felder, dateCondition-Varianten |

---

## ERWARTETE EXPORTE/SCHLUESSEL

**In `src/domain/types.ts`:**
- `export type RosterOption` mit ALLEN folgenden Properties (readonly, korrekt typisiert):

| Property | Typ | Erforderlich? | @source |
|----------|-----|:---:|---------|
| `mode` | `'replace-all' \| 'replace-some' \| 'upgrade' \| 'downgrade' \| 'profile-choice' \| 'add-support' \| 'add-armour' \| 'add-stakes'` | ✅ | Schema `required[0]` |
| `sourceEntry` | `string` | ❌ | Schema `sourceEntry`, JSON real (Bedouin, Phoenician) |
| `sourcePool` | `{ readonly sourceId?: string; readonly entry?: string; readonly min?: number; readonly max?: number }` | ❌ | Schema `sourcePool`, JSON real (Assyrian troops[9], Bedouin troops[0]+troops[5]) |
| `sourceProfile` | `{ readonly type: string; readonly quality: Quality; readonly points: number }` | ❌ | Schema `sourceProfile`, JSON real (ALLE 6 Roster, jedes Option-Objekt) |
| `targetProfile` | `{ readonly type: string; readonly quality: Quality; readonly points: number }` | ✅ | Schema `required[1]` |
| `appliedCount` | `number` | ✅ | Schema `required[2]`, minimum 0 |
| `allowedMax` | `number \| null` | ❌ | Schema `allowedMax` |
| `pointsDelta` | `number` | ✅ | Schema `required[3]` |
| `dateCondition` | `{ readonly after?: number; readonly from?: number; readonly to?: number } \| null` | ❌ | Schema `dateCondition` (object|null mit after/from/to), JSON real (Assyrian: null; Bedouin: `{"after":-1000}`) |
| `exclusions` | `readonly string[]` | ❌ | Schema `exclusions`, JSON real (leere Arrays) |
| `exactSource` | `string` | ✅ | Schema `required[4]` |

- `export type RosterOption` ersetzt die VORHERIGEN Properties `source`, `target`, `dateCondition: string` — diese existieren NICHT mehr im Type
- Kein `any`, kein `unknown`, keine Index-Signaturen
- `@source schemas/prebuilt-roster.schema.json v1.0 §rosterOptions.items` im Docstring

**In `src/domain/__tests__/types.test.ts`:**
- `RosterOption`-Import bleibt erhalten
- Test-Zeilen 162–169 ersetzen durch schema-konforme Fixtures (max. 2 Tests, ≤199 Zeilen gesamt)
- KEINE neue `describe`-Blöcke hinzufügen (Platzmangel — 199/200)

**In `src/domain/__tests__/roster-option-types.test.ts` (NEU):**
- `import { type RosterOption } from '../types'` + `import { describe, expect, it } from 'vitest'`
- Mindest-Testabdeckung:
  - Alle 8 mode-Werte akzeptiert
  - Pflichtfelder (mode, targetProfile, appliedCount, pointsDelta, exactSource) → `satisfies RosterOption`
  - Optionale Felder (sourceEntry, sourcePool, sourceProfile, exclusions) → `satisfies RosterOption`
  - `dateCondition: null` vs. `dateCondition: { after: -900 }` vs. `dateCondition: { from: -745, to: -609 }`
  - `allowedMax: null` vs. `allowedMax: 4`
  - `exclusions: []` vs. `exclusions: ['Bowmen', 'Javelinmen']`
  - `sourceProfile` und `targetProfile` mit `Quality`-Literal (nicht `string`)
  - Kein `satisfies`-Test mit den ALTEN Properties `source`, `target`, `dateCondition: string` (diese MÜSSEN Type-Error werfen)
- Dateilänge: ≤200 Zeilen

---

## ERWARTETE ÄNDERUNGEN (konkret)

1. **`src/domain/types.ts` Zeilen 187–196:** Vollständig ersetzen. Das neue `RosterOption` hat:
   - KEIN `source?: string` mehr → ersetzt durch `sourceEntry?: string` + `sourceProfile?: { ... }`
   - KEIN `target?: string` mehr → ersetzt durch `targetProfile: { ... }` (ERFORDERLICH)
   - KEIN `dateCondition?: string` mehr → ersetzt durch `dateCondition?: { after?, from?, to? } | null`
   - NEU: `sourcePool?: { sourceId?, entry?, min?, max? }`
   - NEU: `exclusions?: readonly string[]`
   - `exactSource` wird von optional (`?`) auf ERFORDERLICH geändert (Schema `required[4]`)
   - `mode`-Union: Werte identisch (8 Stück), Reihenfolge alphabetisch nach Schema

2. **`src/domain/__tests__/types.test.ts` Zeilen 162–169:** Ersetzen durch 1–2 Tests mit schema-konformen RosterOption-Objekten. Die alten Fixtures (`source: 'Guard'`, `target: 'Elite Guard'`) verwerfen.

3. **`src/domain/__tests__/roster-option-types.test.ts`:** NEU erstellt mit ≥8 Tests.

---

## ERLAUBTE NEBENPRODUKTE

- `src/domain/__tests__/roster-option-types.test.ts` (explizit als Datei #3 gelistet)
- Keine weiteren neuen Dateien
- Keine Änderungen an `node_modules/`, `package.json`, `tsconfig.json`, `vitest.config.*`

---

## ALLOWLIST (exakte Pfade, die der Worker ändern darf)

```
src/domain/types.ts
src/domain/__tests__/types.test.ts
src/domain/__tests__/roster-option-types.test.ts
```

**AUSSCHLUSS:** `src/ui/army-selection.ts`, `src/ui/__tests__/army-selection.test.ts`, `src/engine/army/__tests__/roster-loader.test.ts` — NICHT in dieser Task Card. Deren Anpassung erfolgt im nachfolgenden G2-D-UI-Rework.

**HINWEIS zur tsc-Auswirkung:** Der Type-Change in `RosterOption` WIRD `npm run typecheck`-Fehler in
`src/ui/army-selection.ts` (Zugriff auf `option.source`, `option.target`, `option.dateCondition` als String)
und `src/ui/__tests__/army-selection.test.ts` (RosterOption-Fixtures mit alten Properties) verursachen.
Diese Fehler sind **erwartet und akzeptiert** — sie werden durch das nachfolgende G2-D-UI-Rework behoben.
Der @code-reviewer MUSS für diese Task Card `npm run typecheck` auf die Domain-Types-Dateien beschränken:

```
npx tsc --noEmit src/domain/types.ts src/domain/__tests__/types.test.ts src/domain/__tests__/roster-option-types.test.ts
```

Und `npm test` nur für die Domain-Tests ausführen:
```
npx vitest run src/domain/__tests__/types.test.ts src/domain/__tests__/roster-option-types.test.ts
```

---

## VALIDIERUNGS-CHECKLISTE (Senior vor Übergabe an Manager)

- [x] ≤2 Features (1 Feature: RosterOption-Type-Schema-Angleichung)
- [x] ≤200 Zeilen Output geschätzt (~30 Z types.ts Ersatz + ~15 Z types.test.ts Update + ~120 Z neuer Test = ~165 Z)
- [x] ≤1 Reviewer-Domäne (@code-reviewer)
- [x] Klare SPEC_BRIEF-Referenz (SPEC_BRIEF_G2.md §G2-A + Schema + DATA_TRACE_G2.md)
- [x] Test-Szenarien definiert (≥8 Tests in roster-option-types.test.ts)
- [x] @profile vorhanden + aus erlaubter Menge (UI_PRODUCT)
- [x] Trace-Scope konsistent mit zentraler Profilmatrix (GAME_VISION §2 Schritt 1, UI_PRODUCT-Scope)
- [x] Baseline komplett: ERWARTETE DATEIEN / EXPORTE / NEBENPRODUKTE / ÄNDERUNGEN / ALLOWLIST
- [x] Engine/State/UI atomar: types.ts ist Domain-Types (keine Logic-Datei) — Config/Doku-Bündelung analog, 1 Domain-Type-Datei + 2 Tests
- [x] Keine `any`-Flucht, keine künstliche Rückwärtskompatibilität für nicht schema-konforme Properties
