# G2-E-REWORK-A: Domain Action/Type — EDIT_ARMY für echte Auswahländerung

@gate: G2
@subtask: G2-E-REWORK-A
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee"
@senior-validated: 2026-08-03
@rework-cause: @game-designer-Blocker — Change-Flow benötigt eigene Action (EDIT_ARMY), die Confirm-Status zurücksetzt und Auswahl löscht. Derzeit dispatcht der Change-Button SELECT_ARMY mit derselben rosterId (kein State-Change). SELECT_ARMY allein kann Change nicht korrekt abbilden, weil es weder confirmedPx auf false setzt noch selectedRosterPx löscht.

> **@source:** GATE_PLAN_G2.md §G2-E; SPEC_BRIEF_G2.md §G2-E; INTERACTION_BRIEF_G2.md §P1-/P2-FLOW UI-FLOW #6 „Auswahl ändern"

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 1 (EDIT_ARMY Action-Type) | ≤2 | ✅ |
| `src/domain/types.ts` IST | 245 Z | 400 | ✅ |
| `src/domain/types.ts` Addition | +2 Z (→ ~247 Z) | 400 | ✅ |
| Test-Datei (NEU) | ~50 Z | 200 | ✅ |
| Reviewer-Domänen | 1 (@code-reviewer) | ≤3 | ✅ |
| Engine/State/UI atomar | 1 Domain-Datei (keine Engine/State/UI) | =1 | ✅ |

---

## ZIEL

`EDIT_ARMY`-Action-Type in `src/domain/types.ts` zur `Action`-Discriminated-Union hinzufügen. **NUR** der Type. Reducer-Logik folgt in Card B.

**`EDIT_ARMY`-Vertrag:**
```ts
| { readonly type: 'EDIT_ARMY'; readonly playerId: string }
```

- `playerId`: `'P1'` oder `'P2'`
- Semantik: "Bestätigten Spieler entsperren, Auswahl löschen, neuen Pick ermöglichen"
- Effekt im Reducer (Card B): `confirmedPx = false`, `selectedRosterPx = null`, `players[x].armyId = null`

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Aktion | Zeilen |
|-------|--------|:---:|
| `src/domain/types.ts` | AENDERN | 245 → ~247 (+2) |
| `src/domain/__tests__/army-selection-actions.test.ts` | NEU | ~50 |

### ERWARTETE EXPORTE/SCHLUESSEL (UNVERÄNDERT)

Keine neuen Exporte. `Action`-Union wird um einen Eintrag erweitert — alle bestehenden Exports bleiben unverändert.

### ERLAUBTE NEBENPRODUKTE

| Datei | Begründung |
|-------|------------|
| `src/domain/__tests__/army-selection-actions.test.ts` (NEU) | Co-located Test: EDIT_ARMY ist im Action-Union enthalten, typeof-Check |

**⚠️ `src/domain/__tests__/types.test.ts` wird NICHT erweitert** (bereits 131 Z; neue Testdatei statt Erweiterung — 24GB-Regel: keine vorhandene Testdatei >200 Z riskieren).

### ERWARTETE AENDERUNGEN

**`src/domain/types.ts` (Z. 130–138 — Action-Union):**

NACH `| { readonly type: 'START_SETUP' }` (Z. 138) EINFÜGEN:
```ts
  | { readonly type: 'EDIT_ARMY'; readonly playerId: string }
```

**KEINE** anderen Änderungen an `types.ts`. Keine neuen Types, keine State-Feld-Änderungen.

**`src/domain/__tests__/army-selection-actions.test.ts` (NEU):**

Drei Tests:
1. `EDIT_ARMY('P1')` ist assignable zu `Action`
2. `EDIT_ARMY('P2')` ist assignable zu `Action`  
3. `EDIT_ARMY`-Objekt hat korrekte Literal-Types (`type: 'EDIT_ARMY'`, `playerId: string`)

Pattern: Type-only-Tests (kein Reducer-Dispatch, keine State-Mutation). Bestehende Action-Tests in `types.test.ts` als Vorlage.

---

## ALLOWLIST (exakte Pfade — Worker darf NUR diese ändern)

```
src/domain/types.ts
src/domain/__tests__/army-selection-actions.test.ts
```

⚠️ **KEINE anderen Dateien anfassen.** Kein `src/state/`, kein `src/ui/`, kein `src/main.ts`, kein `src/engine/`, kein `package.json`, keine Spec-Artefakte, keine bestehenden Testdateien erweitern.

---

## QUELLEN (liest @worker — autoritativ)

| Quelle | Relevanz |
|--------|----------|
| `SPEC_BRIEF_G2.md` §G2-A (Action-Union-Definition) | Bestehende Actions als Vorlage für `EDIT_ARMY`-Syntax |
| `src/domain/types.ts` Z.130–138 | Aktuelle Action-Union — EINFÜGEN nach START_SETUP |
| `INTERACTION_BRIEF_G2.md` §P1-/P2-FLOW UI-FLOW #6 | „Auswahl ändern" — `[data-testid="btn-change-p1"]` / `btn-change-p2` |
| `GATE_PLAN_G2.md` §G2-C-A Z.210 | „SELECT_ARMY NACH CONFIRM_ARMY → Confirm aufgehoben" — Grundlage für EDIT_ARMY-Semantik |

---

## ABHÄNGIGKEITEN

- **Keine.** G2-A (Domain Types) ist abgeschlossen. `Action`-Union existiert. Nur ein Eintrag hinzufügen.

---

## WAS DIESER SUBTASK NICHT DARF

- ❌ Keine Reducer-Logik (kommt in Card B)
- ❌ Keine neuen Types außer `EDIT_ARMY` in der Action-Union
- ❌ Keine Änderungen an `AppState`, `PrebuiltRoster`, oder anderen bestehenden Types
- ❌ Keine `src/state/game-state.ts`-Änderungen
- ❌ Keine `src/domain/__tests__/types.test.ts`-Erweiterung (neue Testdatei statt)
- ❌ Keine UI-Änderungen
- ❌ Keine `src/main.ts`-Änderungen
- ❌ KEINEN @worker starten (das macht der @build-manager)

---

## REVIEWER

| Reviewer | Benötigt? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ | tsc, `npm test` 100% grün, Type-Check (Action-Union-Discriminant), neue Testdatei ≤200 Z, keine toten Code-Pfade (I6) |
| **@rules-reviewer** | ❌ | Keine @rule factIds |
| **@game-designer** | ❌ | Kein UI-Code — nur Domain-Type |
| **@visual-artist** | ❌ | Kein DOM/CSS |

---

## POST-REWORK VERIFIKATION

- [ ] `npm run typecheck` = 0 Fehler
- [ ] `npm test` = 100% grün (3 neue Tests + alle bestehenden)
- [ ] `git diff --stat` NUR `src/domain/types.ts` + `src/domain/__tests__/army-selection-actions.test.ts`
- [ ] `EDIT_ARMY` in `Action`-Union enthalten (TypeScript-Compiler bestätigt)
- [ ] Keine bestehenden Tests gebrochen
- [ ] `src/domain/types.ts` ≤ 400 Z (IST: 245 → 247 ✅)

---

## SEQUENZIELLE REIHENFOLGE

Dies ist **Card A von 5** (A→B→C→D→E). Nächste Card: **G2-E-REWORK-B** (State-Reducer EDIT_ARMY + confirmed-Validation).
