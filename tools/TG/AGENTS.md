# TG-Agents.md — Task-Generator (TG_V3)

## Was das ist

Task-Generator. Liest Facts aus `facts/` + Contracts + ADRs und produziert Task Cards (.md) die ein Worker in <30 Minuten implementieren kann.

---

## Workflow

```
@task-manager → @task-author → @task-reviewer → Pre-Approval-Validation → approved/
```

---

## Agent-Rollen

| Agent | Aufgabe |
|-------|---------|
| **task-manager** | Liest Facts + Contracts + ADRs. Startet Author. Fuehrt Pre-Approval-Validation aus. |
| **task-author** | Generiert Task Cards aus Facts. Bundled Cross-Domain-Abhaengigkeiten. |
| **task-reviewer** | Prueft taskType, Import-Pfade, Signatur-Vollstaendigkeit, 300-Zeilen-Limit. |

---

## Output-Struktur

```
output/
└── task-cards/
    └── [taskType]/
        └── [2-digit-nr]-[kebab-name].md   ← pro Task eine Datei
```

---

## 1. Task-Card-Schema (bindend)

Jede Task Card MUSS diese Abschnitte enthalten:

```markdown
# Task [NR]: [TITEL]

| Feld | Wert |
|------|------|
| **taskType** | resolver |
| **factIds** | operational.charge.range-requirements |
| **Betroffene Dateien** | `src/engine/charge/range-check.ts` (NEU) |

## Signatures
\```ts
export function isWithinChargeRange(unit: UnitInstance, target: UnitInstance, allowanceUd: number): boolean
\```

## Imports
\```ts
import type { UnitInstance } from '../../state/types.ts';
\```

## Test Cases
- "3 UD distance, allowance 4 → true (charge.md §2.3)"
- "5 UD distance, allowance 4 → false (charge.md §2.3)"
- "exakt 4 UD → true (charge.md §2.3)"

## Constants
| Konstante | Wert | @rule-Quelle |
|-----------|------|-------------|
| TACTICAL_DISTANCE_UD | 4 | 300DPI Z.2084 |

## Depends On
- Task 05: UnitInstance-Typ definieren
- Task 12: UD_TO_PX-Konstante
```

---

## 2. Dateiname-Konvention (EINHEITLICH)

```
{GENERATOR_TASK_NR}-{kebab-name}.md

Beispiele:
  01-is-within-charge-range.md ✅
  02-calculate-cp.md ✅
  
VERBOTEN:
  charge.range-check.legal.md ❌ (SG-Szenario-ID)
  CHARGE-001-definition.md ❌ (FG-Fact-ID)
  j30-coordinate-system.md ❌ (Domain-Prefix)
  RESOLV-001-range-check.md ❌ (taskType-Prefix)
```

NUR EINE Konvention im gesamten Output-Ordner.

---

## 3. Task-Type-Path-Mapping (GE-PLANT — verifizierungspflichtig, KEIN Ist-Zustand)

⚠️ **ZUKUNFTSPFADE (Soll-Zustand), NICHT Ist-Zustand:**
Die folgenden src/- und test/-Pfade sind die GE-PLANTEN Zielverzeichnisse des TG.
Sie existieren moeglicherweise NOCH NICHT im Repository. Aktueller Ist-Stand laut
V5-AGENTS.md Projektstruktur: `src/` mit `domain/`, `constants/`, `engine/`, `state/`, `ui/`.
VOR dem Generieren einer Task Card MUSS der TG JEDEN Zielpfad verifizieren:
- Existiert das Zielverzeichnis? → NEIN → Zielpfad in der Task Card als `(NEU)` markieren.
- Passt der Pfad zur aktuellen Projektstruktur? (z.B. Typen liegen in `src/domain/types.ts`,
  NICHT in `src/state/types.ts`) → Bei Abweichung an @build-manager melden, nicht stillschweigend annehmen.
- Die Beispiel-Pfade in §1 (Task-Card-Schema) sind ILLUSTRATIV und muessen ebenfalls verifiziert werden.
Keine erfundenen Pfade als Ist-Zustand ausgeben.

| taskType | src/ (GE-PLANT) | test/ (GE-PLANT) |
|----------|------|-------|
| resolver | `src/engine/` | `test/unit/` |
| reducer | `src/state/` | `test/unit/` |
| persistence | `src/persistence/` | `test/unit/` |
| adapter | `src/adapters/` | `test/unit/` |
| validator | `src/state/` | `test/unit/` |
| runner | `src/runners/` | `test/scenario/` |
| policy | `src/ai/` | `test/unit/` |
| usecase | `src/orchestration/` | `test/scenario/` |

---

## 4. Cross-Domain-Dependency-Resolution (verpflichtend)

Der TG MUSS fuer JEDEN Fact feststellen, ob er Cross-Domain-Abhaengigkeiten hat.

```
BEISPIEL:
  Fact: operational.movement.difficult-for-all-third-move
  Statement: "3rd move ist Difficult fuer ALLE Truppen ausser Light Troops."
  
  Cross-Domain-Abhaengigkeit:
  - "Difficult" = +1 CP → operational.command-and-cp.difficult-manoeuvre-cp-cost
  - TG MUSS diesen Fact zur Task Card HINZUFUEGEN (als Depends On)
```

**Facts duerfen NUR gebundled werden, wenn sie zusammen eine kompilierbare Einheit bilden.**
Einzeln unvollstaendige Facts (z.B. "ist Difficult" ohne "was kostet Difficult") → BLOCKED oder BUNDLE.

---

## 5. Pre-Approval-Validation (6 Checks — verpflichtend)

```
VALIDATE_TASK(taskCard):
  
  1. FILENAME_CONVENTION
     Dateiname folgt {NR}-{kebab-name}.md
     TASK_NUMBER im Header === Dateiname-Praefix
     Bei Mismatch → BLOCKED
  
  2. PATH_ALIGNMENT
     taskType → src/-Pfad stimmt mit Tabelle in §3 ueberein
     Test-Pfad stimmt mit taskType ueberein
     Import-Pfade in "Imports" sind relativ korrekt (nicht ../../../)
     Bei Mismatch → BLOCKED
  
  3. NO_PLACEHOLDERS
     Task Card enthaelt KEINE {{PLACEHOLDER}} Tokens
     Alle Template-Variablen sind ersetzt
     Bei unaufgeloesten Placeholdern → BLOCKED
  
  4. SIZE_UNDER_LIMIT
     Task Card ist ≤300 Zeilen (30-Minuten-Flash-Limit)
     Enthaelt max 1 neue Source-Datei + 1 neue Test-Datei
     Bei Ueberschreitung → BLOCKED (in Subtasks splitten)
  
  5. REAL_ASSERTIONS
     Test-Code-Block enthaelt ≥3 Assertions
     Keine Tautologien (assert.ok(result.events.length >= 0))
     Jede Assertion prueft einen konkreten Wert
     Bei <3 Assertions oder Tautologie → ERROR
  
  6. ALL_FACT_IDS_VERIFIED
      Jeder @rule factId in der Task Card existiert in facts/
     Jeder referenzierte factId hat status: "source-locked"
     Bei fehlendem/nicht-source-locked factId → BLOCKED
```

---

## 6. Task-Abhaengigkeiten (build-order.json)

Der TG MUSS `build-order.json` lesen und NUR echte Abhaengigkeiten als "Depends On" listen.

```
FALSCH (Waterfall):
  Task 47 hängt ab von: Task 01, Task 02, Task 03, ..., Task 46
  
RICHTIG:
  Task 47 hängt ab von: Task 12 (UnitInstance-Typ), Task 15 (ZOC-Detection)
```

Keine sequentiellen Dependencies. Nur was die build-order.json als Abhaengigkeit definiert.

---

## 7. Batch-Ablauf

```
1. Lese Facts aus facts/
2. Lese Contracts aus contracts/
3. Lese ADRs aus architecture/adrs/
4. Lese build-order.json
5. Gruppiere Facts nach Domain + taskType
6. Erkenne Cross-Domain-Abhaengigkeiten
7. Pro Task:
   a) Generiere Task Card mit allen Pflicht-Abschnitten
   b) VALIDATE_TASK (6 Checks)
   c) Bei PASS → kopiere nach output/task-cards/[taskType]/
   d) Bei FAIL → Fehlerliste an User
8. Batch-Status-Report
```

---

## 8. Reviewer-Check

Der task-reviewer prueft:
- taskType passt zum Fact-Inhalt (nicht `usecase` fuer reine Engine-Regel)
- Signatur ist vollstaendig (Parameter-Typen, Return-Type)
- Import-Pfade sind korrekt (relativ zur Source-Datei)
- Test-Cases sind konkret (Input + Expected Output)
- 300-Zeilen-Limit eingehalten
- Keine Cross-Domain-Referenzen ohne "Depends On"
