# AGENTS.md — ADG V5

## Was ist V5?

V5 ist der Neubau. **Pipeline-driven, Manager-orchestrated.**

Der @build-manager IST der Orchestrator. Er plant NICHT selbst — @planner tut das.
Er implementiert NICHT — @worker tut das. Er reviewt NICHT — @code-reviewer, @rules-reviewer, @game-designer tun das.

**Golden Thread:** Das MINIMUM um Hotseat einmal von START bis VICTORY durchzuspielen.

---

## Golden Thread — Spieler-Aktionen (nicht Screen-IDs)

```
P1+P2 waehlen Armeen
  → Initiative-Wurf (echter D6, Gewinner waehlt Attacker/Defender)
  → 2 Terrain-Stuecke platziert (Defender zuerst)
  → 6 Units deployt (abwechselnd pro Corps)
  → Advance, Wheel, Slide, Turn (pro Einheit, KEINE Gruppen)
  → Charge (Target → Evade → Conformation)
  → Shooting (Mehrere Shooter, simultan via Buffer)
  → Melee (Main Unit → Support → Flank → 1D6, simultan via Buffer)
  → Rout + Pursuit → Army-Cohesion → Victory
```

**Jeder Eintrag = eine Spieler-Aktion mit sichtbarem Effekt.**
"Naechster Schritt"-Buttons zaehlen NICHT.

---

## Minimum-First-Prinzip (nicht verhandelbar)

```
Jedes Gate MUSS mit der Frage starten:
  "Was ist das MINIMUM, das der Spieler nach diesem Gate TUN kann?"

Ein Gate ist erst bestanden, wenn:
  - Der Spieler eine SPIELERISCHE HANDLUNG ausfuehren kann
  - Diese Handlung einen SICHTBAREN EFFEKT hat
  - Die Handlung auf ECHTEN DATEN basiert (nicht hartcodierten Platzhaltern)

Alles was nicht MVP ist → GOLDEN_ACTIONS_{GATE}.md fuehrt es als PASS_2 (MVP-Klasse PASS_2).
Kein Feature wird vergessen. Kein Gate nach G8 baut auf MVP-Luecken auf.
```

---

## MINIMUM_PLAYABLE.md — HISTORISCH / NICHT AUTORITATIV

> **ERSETZT durch `GOLDEN_ACTIONS_{GATE}.md`** — die ALLEINIGE autoritative MVP-Quelle.
> MINIMUM_PLAYABLE.md wird NICHT mehr gepflegt und NICHT mehr gelesen.
> Sie bleibt ausschliesslich als historische Referenz (Gate-Ideen G2-G10) erhalten.

**Autoritative MVP-Quelle pro Gate:** `GOLDEN_ACTIONS_{GATE}.md`
- Generiert von @game-director in Schritt [0.8] aus den relevanten Trace-/Interaction-/Foundation-Quellen
  des aktiven Scopes (SPEC_TRACE_{GATE}.md, INTERACTION_BRIEF_{GATE}.md; bei FOUNDATION: feature-gates,
  ADRs, capability-states, AGENTS.md I1) — gem. zentraler SPEC_TRACE-Profilmatrix
- MVP-Klassen (VOLL/ANZEIGE/AUTO/PASS_2) werden vom User in Schritt [0.85] bestaetigt → GESPERRT
  OUT_OF_SCOPE ist KEINE MVP-Klasse.
- @planner MUSS `GOLDEN_ACTIONS_{GATE}.md` folgen. Kein anderes Dokument entscheidet ueber MVP.

---

## Agent-Rollen

| Agent | Aufgabe | Schreibt Code? | Wann? |
|-------|---------|:---:|-------|
| **@planner** | Specs lesen, IST-Code abgleichen, Subtasks definieren | Nein | VOR jedem Gate |
| **@build-manager** | Orchestriert. Reviewt Plaene. User-Gate. Delegiert. | Nein | Ganzer Build |
| **@game-director** | VISION-DATA-ABGLEICH, SPEC_TRACE, GOLDEN_ACTIONS, POST-BUILD-SMOKE | Nein | VOR @planner, nach jedem Gate |
| **@worker-pro** | DATA DISCOVERY [0.5], FACT-AUDIT [0.6], Reviewt GATE_PLAN (4-Augen). Erster Subtask einer Domain. | Ja | VOR Planung, Gate-Planung, Domain-Start |
| **@worker** | Implementiert EINEN Subtask | Ja | Pro Subtask |
| **@senior-worker** | Splittet zu grosse Subtasks | Nein | Bei >5 Subtasks |
| **@code-reviewer** | tsc, tests, @rule, imports, 200-Zeilen, Immutability | Nein | Nach JEDEM Subtask |
| **@rules-reviewer** | Facts vs Code (NUR bei @rule-Code) | Nein | Nach Subtask mit @rule |
| **@game-designer** | UI vs ui-layout.md (NUR bei UI-Code) | Nein | Nach UI-Subtask |
| **@visual-artist** | DOM/CSS vs Layout-Vorgaben (NUR bei DOM/CSS-Code) | Nein | Nach Subtask mit DOM/CSS |
| **@server** | Dev-Server start/stop/status. NUR dieser Agent! | Nein | Vor/nach visuellen Checks |
| **@game-tester** | Smoke-Tests vor User-Gate. Startet KEINEN Server! | Nein | Vor User-Gate |
| **@scribe** | Schreibt Dateien auf Anweisung des @build-manager (Dateiname + Inhalt). Verifiziert nach jedem Schreiben (Existenz, erste/letzte Zeile, keine Korruption). | Nein | Pro Datei/Subtask |

---

## Decision-Tree: Welcher Reviewer?

```
Subtask enthaelt @rule factId? ──── JA → @rules-reviewer
                              └─── NEIN → kein Rules-Review

Subtask aendert UI (Canvas, Screen)? ──── JA → @game-designer
                                    └─── NEIN → kein Game-Designer

Subtask aendert DOM/CSS? ──── JA → @visual-artist
                        └─── NEIN → kein Visual-Artist-Review

Subtask ist Config/Types/Core-Utility? ──── NUR @code-reviewer
```

---

## Autoritaets-Hierarchie

```
1. Errata PDF                           ← Hoechste Korrektur
2. data/tables/Table_Page_*.json        ← Manuell verifiziert (User-transcribed, doppelt geprueft)
3. 300DPI (Rules_Color_300DPI.md)       ← OCR-Extraktion, kann Fehler enthalten
4. Specs (Regeln + Architektur)          ← Was gebaut werden soll
5. Facts (facts/)                        ← Extrahiert — koennen veralten
6. GENERATED_SPECS.md — Build-Entscheidungen — NUR Dokumentation, NIE autoritativ
7. Code — Folgt 1-6
```

**⚠️ Bei Widerspruch zwischen Tabelle und 300DPI.md: Tabelle gewinnt.**
Die Tabellen sind manuell transkribiert und verifiziert. 300DPI.md ist eine OCR-Extraktion.

**Abweichung von existierender Autoritaet (Tables, Specs, Facts) = IMMER BLOCKER.**
Design-Entscheidungen ohne existierende Autoritaet = OK wenn in GENERATED_SPECS.md dokumentiert.
```

---

## Constraints (nicht verhandelbar — werden JEDEM @worker und @planner mitgegeben)

1. **TypeScript strict** — `tsconfig.json` mit `strict: true`
2. **Engine = pure functions** — kein DOM, keine State-Mutation
3. **State = immutable** — Reducer geben neues Objekt zurueck
4. **UI = Canvas** — keine Regel-Logik im UI
5. **Datei-Groessen-Limits** (12GB-VRAM-lesbar):
   | Kategorie | Max | Bei Ueberschreitung |
   |-----------|:---:|---------------------|
   | Engine-Logik | 200 | 🔴 BLOCKED → in Stage-Funktionen splitten |
   | Tests | 200 | 🔴 BLOCKED → pro Feature eine Test-Datei |
   | UI-Komponenten | 200 | 🔴 BLOCKED → Sub-Komponenten auslagern |
   | State-Reducer | 300 | 🟡 WARNING → Feature-Reducer auslagern |
   | Typ-Definitionen | 400 | 🟡 WARNING → `types-game.ts` + `types-engine.ts` |
   | App-Verdrahtung (main.ts, app.ts) | 400 | 🟢 HINWEIS → Routen in eigene Datei |
   | Konstanten/Barrel | beliebig | — (reine Daten, keine Logik) |
   | Config (package.json, tsconfig) | beliebig | — |
6. **Konstanten in `src/constants/`** — mit `@rule factId` Docstring
7. **`npm run typecheck` + `npm test`** vor jedem "done" — `vitest` ist der aktuelle Test-Runner. `node --test` NUR wenn die konkrete Task Card es ausdruecklich verlangt.
8. **Keine zirkulaeren Imports**
9. **Deterministisches RNG** — seeded, injiziert
10. **Interface vor Implementation** — Schnittstellen fuer spaetere Features JETZT vorsehen
11. **Kein Subtask >1 Source-Datei + 2 Test-Dateien** — 1 Engine-Datei = 1 Subtask. Harte Grenze.
12. **Kein Task ohne SPEC_BRIEF** — @worker bekommt immer die relevanten Spec-Referenzen
13. **FACT_MISMATCH_LOG.md** — Fact-Abweichungen werden PRO GATE dokumentiert (factId, Problem, Entscheidung). Kein verlorenes Wissen.

---

## Artifact-Naming und Versionierung

**Alle Build-Artefakte pro Gate:** `{ARTIFACT}_{GATE}.md`

| Artefakt | Dateiname |
|----------|-----------|
| Daten-Analyse | `DATA_BRIEF_G3.md` |
| Spec-Trace | `SPEC_TRACE_G3.md` |
| Feature-Liste | `GOLDEN_ACTIONS_G3.md` |
| Playability-Review | `PLAYABILITY_REVIEW_G3.md` |
| UI-Spezifikation | `INTERACTION_BRIEF_G3.md` |
| Bauplan | `GATE_PLAN_G3.md` |
| Kurz-Spec | `SPEC_BRIEF_G3.md` |
| Fact-Prüfung | `FACT_AUDIT_G3.md` |
| State-Smoke | `SMOKE_REPORT_G3.md` |

**Jede Datei hat einen Header:**
```
@gate: G3
@version: 1
@generated: 2026-07-30
```

**Versionierung:** Bei jedem neuen Run wird `@version` inkrementiert (1→2→3).
Alte Versionen werden vom Build-Manager in Schritt [0] als STALE erkannt und gelöscht.
Kein Ratespiel ob eine Datei "aktuell" ist. @version 1 ≠ @version 2.

**Pipeline als State-Machine:** 
[0]→[0.1]→[0.5]→[0.55]→[0.6]→[0.7]→[0.75]→[0.8]→[0.85]→[0.86]→[1]→[1.5]→[2.0]→[2.5]→[3.0]→[3.1]→[3.2]→[3.2a]→[3.5]→[3.6]→[4]→[4.5]→[5]
Jeder Schritt MUSS completed sein bevor der nächste startet. Kein Überspringen. Kein "schnell durch".

---

## PRE-G0 und EXPECTED_BOOTSTRAP_REQUIRED (Foundation-Startzustand)

**PRE-G0 (vor dem ersten Gate):** Die Pipeline-/Agentenpruefung KANN PASS sein, obwohl die
Root-App-Struktur (Root-package.json, `src/`, `index.html`) ABSICHTLICH fehlt.
Es sind keine G0-Artefakte vorhanden. Das ist der ERWARTETE Foundation-Startzustand —
KEIN beschädigtes Gate und KEIN GATE BLOCKED.

**Status `EXPECTED_BOOTSTRAP_REQUIRED`:** Erwarteter Foundation-Startzustand, kein Fehler.
Er wird im PRE-G0-Preflight mechanisch erkannt (Kriterien unten) und loest den
Bootstrap-Handoff aus.

**Zustandsfolge (verbindlich):**
```
PRE-G0 PREFLIGHT
  → EXPECTED_BOOTSTRAP_REQUIRED
  → explizite User-Anweisung `starte G0-Bootstrap`
  → G0 FOUNDATION-Pipeline (normaler Gate-Durchlauf)
```

**Handoff-Grenzen (nicht verhandelbar):**
- Der Handoff erzeugt KEINEN Code eigenmaechtig (kein Bash-Schreiben, kein Set-Content/Out-File).
- Der Handoff ueberspringt NICHT die normale Pipeline.
- G0 benoetigt weiterhin: @planner (GATE_PLAN + SPEC_BRIEF), Foundation-Golden-Actions,
  User-Gate 0.85, Senior-Task-Cards, @worker, [3.2a] Workspace-Verifikation, Reviewer
  und finalen User-Gate [4].

**Mechanische Erkennung (EXPECTED_BOOTSTRAP_REQUIRED GENAU DANN, wenn ALLE vier Kriterien gelten):**
- Root-package.json fehlt
- `src/` fehlt
- `index.html` fehlt
- KEINE G0-Artefakte vorhanden (keine GOLDEN_ACTIONS_G0.md, kein GATE_PLAN_G0.md, keine G0-Task-Cards)

Bei Teilinitialisierung (z.B. package.json existiert, `src/` fehlt) ODER vorhandenen G0-Artefakten
→ NORMALER BLOCKED-/REWORK-Fall. KEIN Handoff.

**I1 bleibt global gueltig (keine Abschwaechung):**
- VOR G0: I1 ist NUR dann als ERWARTETE AUSNAHME klassifiziert, wenn Root-package.json,
  `src/` UND `index.html` VOLLSTAENDIG fehlen UND keine G0-Artefakte vorhanden sind.
- NACH G0: I1 MUSS gruen sein (`npm run dev` startet sichtbare Applikation). Keine Ausnahme.

**G0/G1-Zuordnung (eindeutig — keine alte widerspruechliche Zuordnung aktiv):**
- G0 = FOUNDATION / BOOTSTRAP (Projekt-Struktur, Config, Platzhalter-Status)
- G1 = UI_PRODUCT / START-SCREEN
- G1 ist KEIN Bootstrap-Gate und startet NIE ohne vorhandene Root-App-Struktur.
- Unveraendert (SPEC_TRACE-Profilmatrix): FOUNDATION hat KEINE GAME_VISION-§2-Gameplay-Schritte;
  G0-Step 10 wird NICHT kuenstlich als G0-Gameplay-Schritt verwendet.

---

## Invariants (Manager prueft — Geltungsbereich pro Invariant)

Invariants sind NICHT optional. Sie sind wie `npm run typecheck`. Der Manager prueft sie automatisch.
Sie blocken das Gate wenn sie fehlschlagen. Kein "spaeter fixen".

**IMMER gueltig (jedes Gate):** I1, I2, I3, I6, I7, I9, I10, I11, I13, I15, I16.
**GATE-ABHAENGIG (I4/I5/I12/I14):** Der Geltungsbereich bestimmt DETERMINISTISCH das
`@profile` im GATE_PLAN_{GATE}.md-Header (FOUNDATION|UI_PRODUCT|DATA_RULES|STATE_MACHINE|
ENGINE_GEOMETRY|COMBAT|MAJOR). Kein Manager-Ermessen. Fehlendes oder ungueltiges @profile
→ GATE_PLAN REJECTED in [1.5].

| # | Invariant | Wer prueft? | Was bei FAIL? | Geltungsbereich |
|---|-----------|------------|---------------|-----------------|
| **I1** | `npm run dev` startet sichtbare Applikation | @build-manager (vor jedem Gate) | GATE BLOCKED. Erst fixen. | IMMER |
| **I2** | `npm run typecheck` = 0 Fehler | @code-reviewer (nach jedem Subtask) | Subtask zurueck an @worker | IMMER |
| **I3** | `npm test` = 100% gruen (kein WIP/todo/skip) | @code-reviewer (nach jedem Subtask) | Subtask zurueck an @worker | IMMER |
| **I4** | Canvas rendert alle fuer die aktuelle Phase erforderlichen Elemente | @game-tester (vor User-Gate) | GATE BLOCKED | UI_PRODUCT, COMBAT, MAJOR |
| **I5** | Jedes visuelle Gate zeigt Aenderung auf Canvas | @game-tester (vor User-Gate) | GATE BLOCKED. Kein User-Gate. | UI_PRODUCT, COMBAT, MAJOR |
| **I6** | Keine toten Code-Pfade | @code-reviewer (nach jedem Subtask) | Subtask zurueck an @worker | IMMER |
| **I7** | @game-tester laeuft VOR User-Gate | @build-manager (vor User-Gate) | User-Gate BLOCKED | IMMER |
| **I9** | `npm run test:visual` existiert und ist ausfuehrbar | @build-manager (G0) | G0 BLOCKED | IMMER |
| **I10** | Jeder UI-Subtask produziert Playwright-INTERAKTIONS-Tests (nicht nur Existenz-Checks) (`*.spec.ts`) | @code-reviewer | Subtask zurueck an @worker | IMMER |
| **I11** | Playwright-Interaktionstests 100% gruen (click+expect, nicht nur toBeVisible) | @game-tester | GATE BLOCKED | IMMER |
| **I12** | Jeder Subtask verdrahtet Engine MIT UI (kein Engine-Only-Subtask) | @code-reviewer | Subtask zurueck an @worker | UI_PRODUCT, STATE_MACHINE, ENGINE_GEOMETRY, COMBAT, MAJOR |
| **I13** | Alle UI-Elemente haben `data-testid`-Attribute. Canvas-Entities haben `data-unit`, `data-x-ud`, `data-y-ud` | @code-reviewer | Subtask zurueck an @worker | IMMER |
| **I14** | `test/integration/golden-thread.spec.ts` existiert und laeuft gruen | @game-tester | GATE BLOCKED | NUR MAJOR — FOUNDATION ist explizite Ausnahme |
| **I15** | SPEC_TRACE_{GATE}.md enthaelt GENAU die fuer @profile + konkreten Gate-Scope relevanten GAME_VISION-§2-Schritte (zentrale SPEC_TRACE-Profilmatrix in AGENTS.md, Scope aus GATE_PLAN). Keine pauschale Vollbelegung aller §2-Schritte. | @build-manager (1.5) | GATE BLOCKED. Scope stimmt nicht mit @profile/GATE_PLAN ueberein. | IMMER |
| **I16** | JEDE GOLDEN_ACTIONS-Aktion hat @source auf konkreten Spec-Paragraphen | @build-manager (1.5) | GATE BLOCKED. Behauptung ohne @source = erfunden. | IMMER |

**I14 ist eine MAJOR-GATE-REGEL:** Nur `MAJOR`-Gates verlangen den gruenen
Golden-Thread-Integrationstest (test/integration/golden-thread.spec.ts).
`FOUNDATION` ist die EXPLIZITE AUSNAHME: Foundation-Gates haben keinen
Golden-Thread-Test (existiert bis zum ersten MAJOR nicht). Kein Manager-Ermessen.

**Deterministische @profile-Matrix (aus build-manager.md — kein Ermessen):**

| Invariant | FOUNDATION | UI_PRODUCT | DATA_RULES | STATE_MACHINE | ENGINE_GEOMETRY | COMBAT | MAJOR |
|-----------|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **I4**  Canvas rendert alle Phasen-Elemente | ❌ | ✅ | ❌ | ❌ | ❌ | ✅ | ✅ |
| **I5**  Visuelles Gate zeigt Aenderung auf Canvas | ❌ | ✅ | ❌ | ❌ | ❌ | ✅ | ✅ |
| **I12** Jeder Subtask verdrahtet Engine MIT UI | ❌ | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ |
| **I14** Golden-Thread-Integrationstest gruen | ❌ Ausnahme | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ Regel |

**SPEC_TRACE-Profilmatrix (ZENTRAL in AGENTS.md — kein Ermessen):**
Bestimmt DETERMINISTISCH, welche GAME_VISION-§2-Schritte SPEC_TRACE_{GATE}.md enthalten MUSS.
Scope-Quelle: GATE_PLAN_{GATE}.md (@profile + §Trace-Scope). @profile + Trace-Scope setzt der
@planner, der @senior-worker validiert beides VOR SPEC_TRACE. Der @build-manager hat kein Ermessen.
I15 prueft gegen DIESE Matrix + konkreten Gate-Scope — NICHT pauschal gegen alle §2-Schritte.

| @profile | SPEC_TRACE-Scope |
|----------|------------------|
| FOUNDATION | KEINE GAME_VISION-§2-Gameplay-Schritte. Quellen fuer G0-Bootstrap-Aktionen: feature-gates, ADRs, capability-states, INTERACTION_BRIEF_{GATE}.md, AGENTS.md I1. Step 10 „Spiel starten" darf NICHT kuenstlich als G0-Gameplay-Schritt verwendet werden. |
| UI_PRODUCT | Gameplay-Trace bleibt §2-basiert, NUR fuer die im GATE_PLAN-Scope relevanten Schritte. UI-Sicht/Spielerfluss kommt aus INTERACTION_BRIEF_{GATE}.md + GAME_VISION.md §4 — §4 wird NICHT kuenstlich als §2-Tracezeile gezaehlt. |
| DATA_RULES | NUR konkrete relevante GAME_VISION-§2-Schritte des jeweiligen GATE_PLAN-Scope. KEINE automatische Vollbelegung. |
| STATE_MACHINE | NUR konkrete relevante GAME_VISION-§2-Schritte des jeweiligen GATE_PLAN-Scope. KEINE automatische Vollbelegung. |
| ENGINE_GEOMETRY | NUR konkrete relevante GAME_VISION-§2-Schritte des jeweiligen GATE_PLAN-Scope. KEINE automatische Vollbelegung. |
| COMBAT | NUR konkrete relevante GAME_VISION-§2-Schritte des jeweiligen GATE_PLAN-Scope. KEINE automatische Vollbelegung. |
| MAJOR | VOLLSTAENDIGER GAME_VISION-§2-Golden-Thread-Scope (alle Schritte). |

GOLDEN_ACTIONS_{GATE}.md wird NUR aus den relevanten Quellen des aktiven Scopes erzeugt
(SPEC_TRACE_{GATE}.md, INTERACTION_BRIEF_{GATE}.md; FOUNDATION: feature-gates, ADRs,
capability-states, AGENTS.md I1). PASS_2 bleibt gueltige MVP-Klasse.
OUT_OF_SCOPE wird NICHT als MVP-Klasse eingefuehrt.

---

## Die Pipeline (pro Gate)

```
GATE N — START
  │
  ├─[0] INVARIANT-CHECK + STALE-ARTIFACT-DETECTION (Manager)
  │     npm run dev startet? → NEIN → GATE BLOCKED. Erst fixen.
  │     npm run typecheck clean? npm test 100% gruen?
  │     package.json / tsconfig.json / index.html unveraendert seit letztem Gate?
  │     STALE-CHECK: Alle `*_G[N].md` einlesen, @version vergleichen.
  │       Mismatch ODER Datei von frueherem Run? → STALE → loeschen, @run inkrementieren.
  │
  ├─[0.1] GIT-BRANCH (vor Build — isoliertes Gate)
  │     git checkout main → git pull → git checkout -b G[N]-[gate-name]
  │     ⚠️ KEIN merge. Nur Branch erstellen und wechseln.
  │
  ├─[0.5] DATA DISCOVERY (@worker-pro)
  │     Analysiert ALLE Daten-Dateien fuer dieses Gate.
  │     Output: DATA_BRIEF.md (max 1 Seite)
  │     - Dateistruktur: was steht wo?
  │     - Constraints: min/max, Abhaengigkeiten
  │     - Implikationen: was MUSS der Code tun?
  │     - Fallstricke: was koennte falsch verstanden werden?
  │     ⚠️ data/army-lists/*.json sind AUTORITAET (Stufe 2) — vor Specs!
  │     ⚠️ MUSS enthalten: "Welche Daten FEHLEN, die GAME_VISION.md fuer dieses Gate verlangt?"
  │     ⚠️ Existenz ≠ Eignung. Daten koennen DA sein aber NICHT ausreichen.
  │
  ├─[0.55] VISION-DATA-ABGLEICH (@game-director — VOR @planner!)
  │     Prueft: "GAME_VISION.md §[X] verlangt [Y]. Existieren die Daten? Sind sie GEEIGNET?"
  │     ✅ APPROVED → weiter zu @planner
  │     🔴 BLOCKED → AUTO-RESOLVE (ohne User zu fragen!):
  │       @worker erstellt Daten + Schema + Facts + DATA_RULES.md
  │       → DATA_RULES.md: Mapping Feld → @source (cohesion → @spec troop-types.md §cohesion)
  │       → @rules-reviewer validiert (liest DATA_RULES.md, jagt Quellen)
  │       → @game-director prueft (gegen GAME_VISION.md)
  │       → @worker dokumentiert in GENERATED_SPECS.md:
  │           - Was wurde erstellt? (Daten, Schema, Typen)
  │           - Welche Constraints gelten?
  │           - Welche factIds wurden zugewiesen?
  │           - Welche Gates nutzen diese Daten?
  │       → VISION-DATA-ABGLEICH erneut
  │       → ✅ → weiter zu @planner
  │
  ├─[0.6] FACT-AUDIT (@worker-pro — VOR GATE_PLAN)
  │     Prueft ALLE @rule factIds die in diesem Gate voraussichtlich benoetigt werden.
  │     Output: FACT_AUDIT.md
  │     - Welche factIds werden benoetigt?
  │     - Existieren sie in facts/?
  │     - Welche Facts fehlen? → VOR Build extrahieren, nicht waehrend.
  │
  ├─[0.7] INTERACTION_BRIEF (@game-designer — PFLICHT vor Planner)
  │     Definiert WAS der Spieler sieht und tut auf JEDEM Screen.
  │     Output: INTERACTION_BRIEF.md (max 1 Seite, nur neue Screens dieses Gates)
  │     Drei Sektionen PRO SCREEN:
  │       §UI-FLOW: Button-Sequenz (Selector + Erwartung)
  │       §HEADLESS-INTENTS: dispatch(action) + erwarteter State
  │       §DOM-ATTRIBUTE: data-* Werte nach Intents
  │     + TRANSIENT-EVENTS: Welche Popups/Toasts/Meldungen?
  │     ⚠️ JEDER Screen im Golden Thread MUSS ≥1 Eintrag pro Sektion haben!
  │
  ├─[0.75] SPEC_TRACE (@game-director — VOR GOLDEN_ACTIONS)
  │     VORHER: @senior-worker validiert @profile + konkreten Trace-Scope aus GATE_PLAN
  │       (MUSS vor SPEC_TRACE erfolgen. Manager hat kein Ermessen.)
  │     "Erstelle SPEC_TRACE_{GATE}.md NUR innerhalb des erlaubten Profils/Gate-Scopes.
  │      Scope-Quelle: GATE_PLAN_{GATE}.md (@profile + §Trace-Scope).
  │      Belegung NACH zentraler SPEC_TRACE-Profilmatrix (AGENTS.md):
  │        FOUNDATION: KEINE §2-Gameplay-Schritte — Quellen: feature-gates, ADRs,
  │          capability-states, INTERACTION_BRIEF, AGENTS.md I1. Step 10 NICHT kuenstlich als G0-Gameplay-Schritt.
  │        UI_PRODUCT: §2-Trace nur fuer relevante Schritte; UI-Sicht aus INTERACTION_BRIEF/GAME_VISION §4 (nicht als §2-Zeile).
  │        DATA_RULES/STATE_MACHINE/ENGINE_GEOMETRY/COMBAT: nur konkrete relevante Schritte des Gate-Scope, KEINE Vollbelegung.
  │        MAJOR: vollstaendiger GAME_VISION-§2-Golden-Thread-Scope.
  │      Format: §2-Schritt | Gelesene Specs | §§
  │      Dokumentiere Scope + Schrittumfang im Datei-Header (I15)."
  │
  ├─[0.8] GOLDEN_ACTIONS GENERIEREN (@game-director — VOR @planner)
  │     Basis: NUR relevante Quellen des aktiven Scopes — SPEC_TRACE_{GATE}.md (Trace-Zeilen),
  │       INTERACTION_BRIEF_{GATE}.md (UI-Sicht/Spielerfluss); bei FOUNDATION: feature-gates,
  │       ADRs, capability-states, AGENTS.md I1. Jede Quelle → ≥1 Aktion.
  │     Format: ID | Aktion (VERB+OBJEKT) | MVP-Klasse | Quelle(n)
  │     MVP-Klassen: VOLL | ANZEIGE | AUTO | PASS_2 — OUT_OF_SCOPE wird NICHT eingefuehrt.
  │     PLAYABILITY-CHECK je Aktion: Kann der Spieler sie regelkonform ausfuehren? (GAME_VISION.md §5)
  │     ⚠️ JEDE Aktion braucht @source (I16). Kein @source → existiert nicht.
  │     Output: GOLDEN_ACTIONS_{GATE}.md + PLAYABILITY_REVIEW_{GATE}.md (APPROVED / REJECTED + Gap)
  │     REJECTED → Gap zurueck an @game-director. Kein @planner.
  │
  ├─[0.85] USER-GATE: PASS-ENTSCHEIDUNG (VOR @planner!)
  │     User bestaetigt oder aendert MVP-Klassen (VOLL/ANZEIGE/AUTO/PASS_2).
  │     → GOLDEN_ACTIONS_{GATE}.md ist ab jetzt GESPERRT. @planner MUSS folgen.
  │
  ├─[0.86] INTERACTION_BRIEF-SYNC (nach User-Entscheidung — IMMER)
  │     VOLL/ANZEIGE-Aktionen gegen INTERACTION_BRIEF_{GATE}.md abdecken.
  │     WENN User MVP-Klassen geaendert hat: @game-designer aktualisiert.
  │     Fehlende Eintraege → @game-designer ergaenzen. ⚠️ DARF NIE entfallen.
  │
  ├─[1] @planner (PFLICHT — kein Worker ohne Planner-Output)
  │     MUSS DATA_BRIEF.md + INTERACTION_BRIEF.md + SPEC_INDEX.md + GOLDEN_ACTIONS.md lesen
  │     Gleicht mit IST-Code ab
  │     Setzt @profile UND konkreten Trace-Scope (welche GAME_VISION-§2-Schritte fuer
  │       dieses Gate relevant sind — nach zentraler SPEC_TRACE-Profilmatrix).
  │     Definiert Subtasks (max 1 Source + 2 Tests pro Subtask)
  │     Definiert Test-Szenarien
  │     GATE_PLAN MUSS enthalten:
  │       §Post-Gate Playable State: Was KANN der Spieler TUN?
  │       §Bewusster Verzicht: Was wurde weggelassen? Warum? Kommt in Pass 2.
  │       §Trace-Scope: Konkrete Liste der GAME_VISION-§2-Schritte dieses Gates (I15-Basis).
  │     Header: @gate: G[N], @version: {run},
  │             @profile: {FOUNDATION|UI_PRODUCT|DATA_RULES|STATE_MACHINE|ENGINE_GEOMETRY|COMBAT|MAJOR}
  │     ⚠️ Plant NUR im aktiven Scope und NUR VOLL/ANZEIGE/AUTO. PASS_2 ist EXPLIZIT
  │       ausgeschlossen und wird NICHT als Subtask eingeplant.
  │     Output: GATE_PLAN.md + SPEC_BRIEF.md
  │
  ├─[1.5] PLAN-VALIDIERUNG (Manager — mechanischer Diff)
  │     CHECK 1 — SPEC_TRACE vs Profilmatrix + Gate-Scope (I15):
  │       SPEC_TRACE_{GATE}.md enthaelt genau die im GATE_PLAN gesetzten, fuer @profile
  │       relevanten GAME_VISION-§2-Schritte? (zentrale SPEC_TRACE-Profilmatrix in AGENTS.md).
  │       Abweichung von Profilmatrix ODER Gate-Scope → ❌ REJECTED (I15). Kein pauschaler
  │       Vergleich gegen alle GAME_VISION-§2-Schritte.
  │     CHECK 2 — GOLDEN_ACTIONS vs GATE_PLAN: Jede VOLL/ANZEIGE/AUTO-Aktion hat Subtask?
  │       Fehlende Aktion → ❌ REJECTED.
  │     CHECK 3 — @SOURCES: Jede GOLDEN_ACTIONS-Aktion hat @source? → sonst ❌ REJECTED (I16).
  │     CHECK 4 — @PROFILE: GATE_PLAN_{GATE}.md-Header hat @profile aus erlaubter Menge?
  │       Fehlt es ODER Wert ungueltig → ❌ REJECTED.
  │
  ├─[2.0] AUTO-SPLIT (wenn ≥10 Aktionen)
  │     WENN GOLDEN_ACTIONS_{GATE}.md ≥10 Aktionen:
  │       → HARTER SPLIT in Sub-Gates (G3a, G3b, G3c), max 5 Aktionen pro Sub-Gate
  │       → Gruppiert nach natuerlichen Spielphasen (nicht mechanisch)
  │       → Jedes Sub-Gate: eigene `*_{GATE}.md` Dateien + eigener 0.5-0.86 Durchlauf
  │       → Insbesondere: Fuer JEDES Sub-Gate MUSS INTERACTION_BRIEF_{GATE}.md existieren
  │     WENN 8-9 Aktionen: @game-director EMPFIEHLT Split (User entscheidet in 0.85)
  │     WENN ≤7 Aktionen: Kein Split
  │
  ├─[2.5] 4-AUGEN-REVIEW + SIZE-CHECK (@worker-pro)
  │     CHECK: Stimmt GATE_PLAN.md mit DATA_BRIEF.md ueberein?
  │     CHECK: Jede GOLDEN_ACTIONS_{GATE}.md VOLL/ANZEIGE/AUTO hat Subtask?
  │     CHECK: Subtask ≤3 Dateien, ≤200 Zeilen?
  │     FEATURE-DICHTE: Pro Subtask Features zaehlen.
  │       Erstmalig Domain → Limit 2. Routine → Limit 4.
  │       > Limit → ❌ @senior-worker splitten VOR Build.
  │     SIZE-CHECK (Manager): Fuer jede existierende Datei im Subtask:
  │       IST-Groesse + geplante Addition > Limit? → ❌ Subtask splitten VOR Build.
  │     → GATE_PLAN.md final
  │
  ├─[3] Pro Subtask (sequentiell):
  │
  │     [3.0] DIFF-CHECK VOR DELEGATION (Manager — mechanisch)
  │           Pruefe: Enthaelt SPEC_BRIEF_{GATE}.md eine Sektion fuer diesen Subtask?
  │           Enthaelt INTERACTION_BRIEF_{GATE}.md die UI-Vorgaben (wenn UI-Subtask)?
  │           Fehlt die Spec → ❌ BLOCKED. Spec muss VOR Build existieren.
  │
  │     [3.1] DELEGATION (ZWEI Schritte — Manager macht beide)
  │           SCHRITT A — @senior-worker erstellt Task Card in temp/ mit BASELINE:
  │             ERWARTETE DATEIEN | ERWARTETE EXPORTE/SCHLUESSEL | ERLAUBTE NEBENPRODUKTE |
  │             ERWARTETE AENDERUNGEN | ALLOWLIST (exakte Pfade, die der Worker aendern darf)
  │           Fehlt ein Baseline-Element → Task Card zurueck an @senior-worker.
  │           SCHRITT B — Manager delegiert Task Card an @worker:
  │             NUR die Task Card wird gegeben. KEIN Prompt-Inhalt. KEINE eigene Beschreibung.
  │
  │     [3.2] WARTE auf Worker-Ergebnis (Worker ruft Reviewer selbst)
  │           Worker reportet: "Task [ID] done. Reviewer: [Liste]."
  │           ⚠️ Worker-Report OHNE Reviewer-Liste → ❌ REJECTED.
  │
  │     [3.2a] WORKSPACE-VERIFIKATION (PFLICHT — direkt nach Worker-Report, VOR Reviewern)
  │           Manager prueft mechanisch gegen die BASELINE (7 Checks):
  │             ☐ 1 Erwartete Dateien existieren (Test-Path)
  │             ☐ 2 Nicht leer / nicht abgeschnitten (Laenge > 0, kein Abbruch im Block)
  │             ☐ 3 Erwartete Exporte/Schluessel vorhanden (Select-String auf Symbolnamen)
  │             ☐ 4 Erwartete Aenderungen nachweisbar (git diff / Select-String)
  │             ☐ 5 Relevante Checks laut Task Card ausgeuehrt und gruen
  │             ☐ 6 Dateigroessen ≤ Limit (Engine/UI 200, State 300)
  │             ☐ 7 git status NUR in TASK-CARD-ALLOWLIST (keine Fremddateien,
  │                 Spec-Artefakte unveraendert ausser explizit erlaubt)
  │           ❌ Einer der 7 Checks fehlgeschlagen → zurueck an @worker. KEINE Reviewer.
  │           ✅ Alle 7 gruen → Reviewers aufrufen (KEIN Ermessen, KEIN Skip):
  │             @code-reviewer (immer) | @rules-reviewer (NUR @rule factId) |
  │             @game-designer (NUR wenn Code UI betrifft) |
  │             @visual-artist (NUR wenn Code DOM/CSS betrifft)
│           ✅ ALLE Reviewer bestanden → naechster Subtask
│
│           REWORK-AUTO-SPLIT:
│             WENN Rework ≥5 Findings ODER ≥3 Reviewer-Domaenen:
│               → @senior-worker MUSS splitten VOR Delegation
│               → Pro Split-Subtask: ≤2 Findings, ≤1 Reviewer-Domaene
│               → Rework-Subtasks: Feature-Limit = 2 (nicht 4)
│
├─[3.5] VISUAL-CHECK (vor User-Gate)
  │     @server start → @game-tester "Fuehre npx playwright test aus." → @server stop
  │     ❌ Playwright FAIL → GATE BLOCKED. Kein User-Gate.
  │     ✅ 100% gruen → User-Gate
  │
  ├─[3.6] POST-BUILD SMOKE (@game-director — State-Machine-Durchlauf)
  │     Durchlaufe State-Uebergaenge sequentiell via reduceAppState():
  │     Jeder Uebergang produziert definierten State (kein undefined).
  │     Kein Browser. Kein Playwright. Nur State-API.
  │     Output: SMOKE_REPORT.md
  │     ❌ Deadlock/undefined → GATE BLOCKED.
  │
  ├─[4] USER-GATE
  │     Manager: "═══ USER-GATE: G[N] ═══
  │      Tests: [N]/[N] (100%) | tsc: clean | Visual: ✅/❌
  │      Oeffne localhost:5175 → [konkrete Schritte aus GATE_PLAN.md]"
  │     User: "weiter" | "fehlt: [x]" | "design: [y]" | "neu bauen"
  │     NUR bei User-"weiter" → [4.5] GIT-COMMIT + CLEANUP
  │
  ├─[4.5] GIT-COMMIT (nach User-"weiter")
  │     git add . → git commit → git push origin G[N]-[gate-name]
  │     ⚠️ KEIN force-push. KEIN merge. KEIN rebase. Nur commit + push.
  │
  └─[5] CLEANUP
        Fact-Mismatches aus Rules-Review → Korrektur-Subtask an @worker
        FACT_AUDIT.md NEU SCHREIBEN (nach jedem Gate, nicht stale)
        FACT_EXTRACTION: Neue @rule factIds → facts/[domain]/ speichern
        INTERACTION_BRIEF.md gegen IST-Code abgleichen (Werte korrigieren)
        GOLDEN_ACTIONS.md aktualisieren (✅ implementiert in Subtask X)
        Alle `*_{GATE}.md` Dateien mit aktueller @version versehen
        → GATE N+1
```

| Uebernehmen | Vermeiden |
|------------|----------|
| Pure functions im Engine-Layer | 2073-Zeilen evade-solver.js |
| Charge-Preview als State-Machine | 5673-Zeilen p0-state.test.js |
| data-* Event-Delegation | Magic Numbers ueberall |
| Co-located Tests | Kein TypeScript |
| Solver + Diagnostics-Pattern | CSS-Bloat (1728 Zeilen) |
| Factory-Funktionen | p0-* Naming-Chaos |
| Phase-Transition-Hooks | P9V2 kompletter Rewrite |
| | Interfaces nachtraeglich einflicken |

---

## GENERATED_SPECS.md

Immer wenn AUTO-RESOLVE neue Artefakte erstellt (Daten, Schemas, Typen, Design-Entscheidungen),
MUSS @worker sie in GENERATED_SPECS.md dokumentieren:

```markdown
## §[Name] — [Was wurde erstellt]
- Typ: Daten | Schema | Typen | Design-Entscheidung
- Erstellt in: Gate [N]
- Grund: VISION-DATA-ABGLEICH fand Gap: [Beschreibung]
- Verwendet von: [Liste der Gates]
- Constraints: [Welche Regeln gelten?]
- Facts: [Zugewiesene factIds fuer @rules-reviewer]
- Schema: [Pfad zum Schema falls erstellt]
```

Zweck: Kein "wildes JSON". Jeder emergente Datentyp hat Spezifikation,
Schema und Facts — damit spaetere Gates ihn als autoritativ behandeln koennen.

GENERATED_SPECS.md waechst mit jedem Build. Gelesen von @planner und @rules-reviewer.

---

## Projekt-Struktur

```
V5/
├── AGENTS.md                    ← DU BIST HIER
├── opencode.json
├── package.json / tsconfig.json

│
├── .opencode/agents/            ← Build-Agents
│   ├── planner.md               ← NEU: Pre-Gate-Planer
│   ├── build-manager.md
│   ├── game-director.md
│   ├── worker.md / worker-pro.md / senior-worker.md
│   ├── code-reviewer.md / rules-reviewer.md
│   ├── game-designer.md / game-tester.md
│   ├── server.md / visual-artist.md
│   └── scribe.md
│
├── specs/                       ← 55 Specs
├── facts/                       ← 1.200 Facts
├── contracts/ / schemas/ / architecture/adrs/
├── data/ (300dpi, tables, army-lists)
├── tools/ (SG, TG — bei Bedarf)
│
└── src/
    ├── domain/types.ts
    ├── constants/
    ├── engine/ (core/, movement/, charge/, combat/, ...)
    ├── state/
    └── ui/

---

## INTERACTION_BRIEF Template

@game-designer erstellt INTERACTION_BRIEF.md nach diesem exakten Format:

```markdown
# INTERACTION_BRIEF — G[N]: [Name]

## START-SCREEN

### UI-FLOW (Playwright)
| # | Aktion | Selector | Erwartung |
|---|--------|----------|-----------|
| 1 | Title sichtbar | `h1` | "ART DE LA GUERRE" |
| 2 | "Neues Spiel" klicken | `[data-testid="btn-new-game"]` | `#mode-select` sichtbar |
| 3 | "Szenario laden" disabled | `[data-testid="btn-load"]` | `[disabled]` Attribut |

### HEADLESS-INTENTS (State-Verify)
| # | Intent | Erwarteter State |
|---|--------|-----------------|
| 1 | `dispatch({ type: "START_NEW_GAME" })` | `currentScreen === "mode-select"` |
| 2 | `dispatch({ type: "NAVIGATE_TO", screen: "start" })` | `currentScreen === "start"` |

### DOM-ATTRIBUTE (Visual-Verify)
| Element | Attribut | Nach Intent # | Erwarteter Wert |
|---------|----------|:------------:|-----------------|
| `[data-screen]` | `data-screen` | 1 | `"mode-select"` |
| `[data-screen]` | `data-screen` | 2 | `"start"` |

### TRANSIENT-EVENTS (Spieler-Mitteilungen — WIE entscheidet @game-designer)
| Ereignis | Ausloeser | Inhalt | Dringlichkeit |
|----------|----------|--------|:------------:|
| Initiative-Ergebnis | Nach D6-Wurf | P1-Wert, P2-Wert, Gewinner, Differenz | BLOCKEND |
| Phase-Wechsel | Nach State-Transition | Welche Phase beginnt, wer ist dran | HINWEIS |

**Dringlichkeit:** BLOCKEND = Popup bis bestaetigt. HINWEIS = Toast/Banner/Log, Flow geht weiter.
@game-designer entscheidet das WIE (Popup, Toast, Banner, Side-Panel-Log).

## SETUP-SCREEN
...gleiches Format pro Screen...
```

---

## MCP Server

| Server | Nutzen | Status |
|--------|--------|:------:|
| **Playwright MCP** | @game-tester: Browser-Control (Klicks, DOM, Screenshots) | 🔴 PFLICHT |
| **TypeScript LSP MCP** | @code-reviewer: tsc-Fehler in Echtzeit, "gehe zu Definition" | 🟡 Empfohlen |
| **Vitest MCP** | @code-reviewer: Tests ausfuehren, Coverage, Debug | 🟡 Empfohlen |
```
