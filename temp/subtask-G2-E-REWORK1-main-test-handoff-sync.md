# G2-E-REWORK1: main.test.ts T4/T6 handleTransient-Handoff-Kommentarsync

@gate: G2
@subtask: G2-E-REWORK1
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee"
@senior-validated: 2026-08-03
@rework-cause: G2-E-Worker-Report — T4/T6-Handoff-Annotationen reflektieren nicht mehr den aktuellen G2-E handleTransient-Flow (army-selection ist erlaubter Screen, Toast-Assertion existiert und ist korrekt, aber Kommentare sagen „entfernt").

> **@source:** GATE_PLAN_G2.md §G2-E; SPEC_BRIEF_G2.md §G2-E; INTERACTION_BRIEF_G2.md §TRANSIENT-EVENTS

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 1 (Kommentarbereinigung T4/T6) | ≤2 | ✅ |
| `src/__tests__/main.test.ts` IST | 183 Z | 200 | ✅ |
| Addition | ~8 Z (Kommentar-Update) | 200 | ✅ |
| Reviewer-Domänen | 1 (@code-reviewer) | ≤3 | ✅ |
| Engine/State/UI atomar | 1 Test-Datei (KEINE Engine/State/UI) | =1 | ✅ |

---

## ZIEL

In `src/__tests__/main.test.ts` die zwei G2-E-Handoff-Assertion-Kommentare (T4 + T6) mit der realen G2-E-`handleTransient`-Logik synchronisieren:

- `NAVIGATE_TO 'army-selection'` ist in `handleTransient` (main.ts Z.244) ein ERLAUBTER Screen — KEIN Toast.
- Die Assertion `.toBeNull()` auf Toast ist KORREKT und bleibt unverändert.
- NUR die verwirrenden Kommentare „Assertion entfernt" werden bereinigt: Die Assertion existiert (sie wurde von G1-Toast-Erwartung auf G2-E-Null-Erwartung UMgestellt, nicht entfernt).
- KEINE anderen Tests, Assertions oder Logik werden geändert.

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Aktion | Zeilen |
|-------|--------|:---:|
| `src/__tests__/main.test.ts` | AENDERN | 183 → ~183 Z (Kommentar-Edit, keine Zeilenänderung) |

### ERWARTETE EXPORTE/SCHLUESSEL (UNVERÄNDERT)

Keine — Test-Datei, keine Exporte betroffen.

### ERLAUBTE NEBENPRODUKTE

Keine.

### ERWARTETE AENDERUNGEN

**NUR zwei Kommentarblöcke — keine Assertion-Logik:**

**1. T4 (aktuelle Z. 66–67) — ERSETZEN:**
```ts
    // G2-E: 'army-selection' ist erlaubter Screen → handleTransient zeigt KEINEN Toast mehr
    // (Assertion laut G2-E-HANDOFF-Annotation entfernt; Toast-Assertion war G1-Realitaet).
```
→ WIRD ZU:
```ts
    // G2-E: 'army-selection' ist in handleTransient (main.ts Z.244) als erlaubter
    // Screen geführt → dispatch(NAVIGATE_TO 'army-selection') zeigt KEINEN Toast.
    // (G1 erwartete hier Toast "Capability noch nicht verfügbar"; G2-E stellt um auf kein Toast.)
```

**2. T6 (aktuelle Z. 131) — ERSETZEN:**
```ts
    // G2-E: 'army-selection' erlaubter Screen → kein Toast (G2-E-HANDOFF-Assertion entfernt)
```
→ WIRD ZU:
```ts
    // G2-E: 'army-selection' erlaubter Screen → kein Toast
    // (Keyboard Enter verhält sich identisch zum Click — handleTransient-Allowlist Check)
```

**Die Assertions selbst (`.toBeNull()`, `.not.toBe(before)`, `.toBe('army-selection')`) bleiben UNVERÄNDERT.**

---

## ALLOWLIST (exakte Pfade — Worker darf NUR diese ändern)

```
src/__tests__/main.test.ts
```

⚠️ **KEINE anderen Dateien anfassen.** Kein `src/main.ts`, kein `src/state/`, kein `src/domain/`, kein `src/ui/`, keine Playwright-Tests, keine Spec-Artefakte.

---

## QUELLEN (liest @worker — autoritativ)

| Quelle | Relevanz |
|--------|----------|
| `src/main.ts` Z.236–274 | `handleTransient()` — bestätigt dass `NAVIGATE_TO 'army-selection'` KEINEN Toast zeigt (Z.244: `action.screen !== 'army-selection'` im erlaubten Set) |
| `SPEC_BRIEF_G2.md` §G2-E Z.365–369 | Transient-Messages-Definition: `NAVIGATE_TO`-Toast entfällt für `army-selection` |
| `INTERACTION_BRIEF_G2.md` §ROSTER-LISTE UI-FLOW #1 | „Army-Selection öffnen" — kein Toast, Screen öffnet direkt |
| `GATE_PLAN_G2.md` §G2-E (Z.350–381) | Subtask-Definition: Screen-Routing, handleTransient-Erweiterung |

---

## ABHÄNGIGKEITEN

- **G2-E** (Main.ts Integration): `handleTransient`-Allowlist enthält `'army-selection'` seit G2-E ✅
- **G2-C-A** (State Selection): `NAVIGATE_TO 'army-selection'` mutiert State (kein Identity mehr) ✅

---

## WAS DIESER SUBTASK NICHT DARF

- ❌ Keine Assertion-Logik ändern (`.toBeNull()`, `.not.toBe()`, `.toBe()` bleiben exakt gleich)
- ❌ Keine anderen Tests (T1–T3, T5, T7–T11) anfassen
- ❌ Keine neuen Imports
- ❌ Keine `src/main.ts`-Änderungen
- ❌ Keine `src/state/`-, `src/domain/`- oder `src/ui/`-Änderungen
- ❌ Keine Playwright-Tests ändern
- ❌ Keine Spec-Artefakte ändern
- ❌ KEINEN @worker starten (das macht der @build-manager)

---

## REVIEWER

| Reviewer | Benötigt? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ | tsc, `npm test` 100% grün, keine Seiteneffekte, nur Kommentare geändert |
| **@rules-reviewer** | ❌ | Keine @rule factIds |
| **@game-designer** | ❌ | Kein UI-Code — nur Test-Kommentare |
| **@visual-artist** | ❌ | Kein DOM/CSS |

---

## POST-REWORK VERIFIKATION

- [ ] `npm run typecheck` = 0 Fehler
- [ ] `npm test` = 100% grün (T4 + T6 weiterhin grün)
- [ ] `git diff --stat` NUR `src/__tests__/main.test.ts`
- [ ] T4-Kommentar: kein „entfernt" mehr, klar dokumentiert G2-E-Allowlist-Verhalten
- [ ] T6-Kommentar: kein „entfernt" mehr, klar dokumentiert Keyboard-Parität
- [ ] Alle anderen Test-Namen und Assertions unverändert

---

## DOKUMENTATION

Dieser Rework ist notwendig, weil G2-E die `handleTransient`-Funktion um `'army-selection'` als erlaubten Screen erweitert hat (main.ts Z.244). Die Tests T4 und T6 wurden während G2-E bereits auf die neuen Assertions (Toast = null) umgestellt, aber die Kommentare enthielten noch die verwirrende Formulierung „Assertion entfernt", die den falschen Eindruck erweckt, die Assertion fehle. Die Assertion existiert — sie wurde lediglich von G1-Toast-Erwartung auf G2-E-Null-Erwartung UMgestellt.

**KEINE G1-Code- oder Artefaktänderung.** Der Rework betrifft ausschliesslich Test-Kommentare. Die G2-E-Realität ist korrekt implementiert und die Assertions sind korrekt.
