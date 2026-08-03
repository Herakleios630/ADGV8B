# G2 DATA-REWORK #3 — `effectiveDate`-Vergleichsnotation korrigieren (F1)

@gate: G2
@subtask: G2-DATA-REWORK3
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@rework-of: @rules-reviewer Finding F1 — Vergleichsnotation `-935 > -550` in DATA_TRACE_G2.md

> **Pipeline-Schritt:** REWORK — @rules-reviewer-Nachbesserung
> **Auftrag:** Die mathematisch FALSCHE Vergleichsnotation in `DATA_TRACE_G2.md` Zeile 89
> korrigieren und die Erklärung präzisieren. KEIN Code. KEIN State. KEIN UI. KEINE Engine.
> **REINE dokumentarische Textkorrektur.**

---

## FINDING (F1)

@source: @rules-reviewer-Finding F1 während G2-DATA-REVIEW

```diff
- Vergleich `-935 > -550` → 935 BC ist FRÜHER als 550 BC (weniger negativ = später).
+ Vergleich `-935 < -550` → 935 BC ist FRÜHER als 550 BC (weniger negativ = später).
```

**Problem:** Die Notation `-935 > -550` behauptet mathematisch, dass −935 GRÖSSER als −550 sei.
Das ist falsch. Auf der Zahlengerade gilt: `-935 < -550` (je negativer, desto kleiner).

**Semantik bleibt korrekt:** 935 BC IST früher als 550 BC. Aber der Operator muss `<` sein,
nicht `>`. Die Klammer-Erklärung „(weniger negativ = später)" ist bereits richtig und
muss erhalten bleiben — sie wird nur durch den korrekten Operator untermauert.

---

## SPEC_BRIEF-Referenz

@source `DATA_TRACE_G2.md` §2 Zeile 89 — `effectiveDate`-Feldbeschreibung mit Vergleichsnotation
@source `GENERATED_SPECS.md` Zeile 143 — gleiche fehlerhafte Notation (wird HIER NICHT angefasst;
  diese Task Card ändert AUSSCHLIESSLICH `DATA_TRACE_G2.md`)
@source `temp/subtask-G2-DATA-A-canonical-trace.md` Zeilen 103/187/236 — Plan-Artefakt mit
  derselben Notation (wird HIER NICHT angefasst; Task Cards sind historisch/nicht autoritativ)

---

## ÄNDERUNG (exakt EINE Zeile in EINER Datei)

### Betroffene Stelle

**Datei:** `DATA_TRACE_G2.md`
**Zeile:** 89
**Aktueller Text:**

```
| **NEU: `effectiveDate.{year,month,day}`** | `optionalFields` (NEU in Card A) | `effectiveDate` | object | ❌ (optional) | Konkretes Spieler-Datum für diesen Roster-Build. `year` = negative Integer (BC): `-935` = 935 BC; `from`/`ab` = inklusiv, `after` = exklusiv, `von-bis` = inklusiv beider Jahre; Vergleich `-935 > -550` → 935 BC ist FRÜHER als 550 BC (weniger negativ = später). `month`/`day` nullable. @source User-Vorgabe ("Spieler wählt mindestens ein konkretes Jahr; month/day nullable vorbereiten"); FACT_MISMATCH_LOG.md T2-N1, U-REPL-5 |
```

**Neuer Text (exakt gleiche Länge, nur `>` → `<`):**

```
| **NEU: `effectiveDate.{year,month,day}`** | `optionalFields` (NEU in Card A) | `effectiveDate` | object | ❌ (optional) | Konkretes Spieler-Datum für diesen Roster-Build. `year` = negative Integer (BC): `-935` = 935 BC; `from`/`ab` = inklusiv, `after` = exklusiv, `von-bis` = inklusiv beider Jahre; Vergleich `-935 < -550` → 935 BC ist FRÜHER als 550 BC (weniger negativ = später). `month`/`day` nullable. @source User-Vorgabe ("Spieler wählt mindestens ein konkretes Jahr; month/day nullable vorbereiten"); FACT_MISMATCH_LOG.md T2-N1, U-REPL-5 |
```

**Was sich ändert:** GENAU EIN Zeichen — `>` wird zu `<`.

**Warum das reicht:** Die nachfolgende Erklärung „(weniger negativ = später)" ist bereits
mathematisch korrekt und selbsterklärend. `-935 < -550` LIEST sich als „−935 ist kleiner
als −550" und bedeutet auf der Zeitachse: 935 BC liegt WEITER VORNE (früher) als 550 BC.
Je weniger negativ die Zahl, desto näher an der Zeitenwende / AD — also SPÄTER.

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Erwartet | Aktion |
|-------|:--------:|--------|
| `DATA_TRACE_G2.md` | ✅ existiert (284 Zeilen) | Zeile 89: `>` → `<` |

### ERWARTETE EXPORTE/SCHLUESSEL

N/A — reine Dokumentationsdatei, kein Code, keine Exporte.

### ERLAUBTE NEBENPRODUKTE

Keine. Diese Task Card produziert KEINE neuen Dateien.

### ERWARTETE ÄNDERUNGEN

| # | Was | Wo | Änderungstyp |
|---|-----|----|:---:|
| 1 | `-935 > -550` → `-935 < -550` | `DATA_TRACE_G2.md` Zeile 89 | 1-Zeichen-Ersatz |

### ALLOWLIST (exakte Pfade, die der Worker ändern darf)

- `DATA_TRACE_G2.md`

**⚠️ EXPLIZIT AUSGESCHLOSSEN (nicht anfassen, nicht ändern):**
- `GENERATED_SPECS.md` — enthält dieselbe fehlerhafte Notation auf Zeile 143, wird HIER NICHT korrigiert
- `temp/subtask-G2-DATA-A-canonical-trace.md` — enthält dieselbe Notation auf Zeilen 103/187/236, wird HIER NICHT korrigiert (Task Cards sind historisch, nicht autoritativ)
- ALLE anderen Dateien im Workspace

---

## VALIDIERUNG-CHECKLISTE

- [ ] `DATA_TRACE_G2.md` Zeile 89 enthält `-935 < -550` (nicht mehr `>`)
- [ ] `DATA_TRACE_G2.md` Zeile 89 enthält weiterhin vollständige Erklärung „(weniger negativ = später)"
- [ ] `DATA_TRACE_G2.md` hat weiterhin 284 Zeilen (keine Zeilen hinzugefügt/entfernt)
- [ ] Keine weitere Datei wurde geändert (`git diff --name-only` zeigt NUR `DATA_TRACE_G2.md`)
- [ ] `GENERATED_SPECS.md` Zeile 143 ist UNVERÄNDERT (darf NICHT angerührt werden)
- [ ] `temp/subtask-G2-DATA-A-canonical-trace.md` ist UNVERÄNDERT (darf NICHT angerührt werden)

---

## REVIEWER

| Reviewer | Grund |
|----------|-------|
| **@rules-reviewer** | Finding F1 stammt vom @rules-reviewer — Re-Validierung der Korrektur gegen die ursprüngliche Beanstandung |

**Kein @code-reviewer:** Kein TypeScript-Code, keine Tests, keine Imports.
**Kein @game-designer:** Kein UI/Canvas/Screen.
**Kein @visual-artist:** Kein DOM/CSS.

---

## ABHÄNGIGKEITEN

- Keine. Dieser Rework ist unabhängig von allen anderen Subtasks.
- Kann jederzeit parallel zu anderen Subtasks ausgeführt werden.
- Blockiert keine anderen Subtasks.
