# TASK CARD — G1-B: UI-Komponente — start-screen.ts + Canvas-Hintergrund

@gate: G1
@subtask: G1-B
@version: 1
@generated: 2026-08-02
@profile: UI_PRODUCT
@trace-scope: ZERO GAME_VISION-§2-Gameplay-Zeilen — G1 = START-SCREEN UI only (SPEC_TRACE-Profilmatrix UI_PRODUCT)

---

## 1. ZIEL

Erstelle `renderStartScreen(container, state)` die den START-SCREEN-DOM baut (Titel,
Untertitel, 6 Buttons). Erstelle `createParchmentCanvas()` die ein Canvas-Element mit
`#d4c5a9`-Hintergrund fur I5 (sichtbare Canvas-Anderung beim Wechsel
Foundation→START) liefert. KEIN `innerHTML`. Alle Elemente per `document.createElement`.

**Aktionen gedeckt:** A02 (Titel + Untertitel ansehen), A04 (Platzhalter-Optionen prufen)
— Rendering-only. A03 („Neues Spiel" aktivieren), A05 (Platzhalter aktivieren) und A06
(Keyboard) werden in G1-C (main.ts Event-Handler) verdrahtet.

**npm test MUSS 100% grun sein nach diesem Subtask.** Alle neuen Unit-Tests +
bestehende Tests mussen passen (I3).

---

## 2. 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | Status |
|-----------|------|:---:|:---:|
| Features | 2 (renderStartScreen, createParchmentCanvas) | ≤2 (Erstmalig in Domain) | ✅ |
| Geschatzte Output-Zeilen (Source + Tests) | ~270 Z (150 + 120) | ≤200 (~) | ⚠️ Grenzwertig |
| Reviewer-Domanen | 2 (game-designer + visual-artist; code-reviewer universell) | ≤1? | ⚠️ Siehe unten |
| Logik-Dateien | 1 (`src/ui/start-screen.ts`) | 1 atomar | ✅ |

**Split-Entscheidung: KEINE SPLITTUNG.**

**Begrundung:**
1. **Constraint #11 (hart):** 1 Engine-/State-/UI-Source-Datei = 1 Task Card. Beide
   Exporte (`renderStartScreen`, `createParchmentCanvas`) stammen aus derselben
   Source-Datei `src/ui/start-screen.ts`. Die atomare Grenze verbietet eine Aufteilung
   auf zwei Task Cards.
2. **Per-File-Limits respektiert:** `start-screen.ts` (~150 Z) ≤ 200 (UI-Komponente),
   `start-screen.test.ts` (~120 Z) ≤ 200 (Test). Beide innerhalb der harten
   Constraint-5-Grenzen.
3. **~270 Z Output:** Moderates Uberschreiten der ~200-Z-Richtlinie. Die Gesamtmenge
   an neuem Code (~270 Z in zwei Dateien) ist von einem 24GB-Modell in einem Durchlauf
   verarbeitbar (Kontext: SPEC_BRIEF_G1.md §G1-B ~75 Zeilen Spec + ~270 Zeilen Code).
4. **2 Reviewer-Domanen:** @game-designer (UI-Code) + @visual-artist (DOM/CSS).
   Das ist akzeptabel — die Domanen sind fachlich benachbart (visuelle UI).
   Kein Split-Grund bei atomarer Source-Datei.
5. **Feature-Count = 2:** Exakt am Limit fur „Erstmalig in Domain", aber erlaubt
   (GATE_PLAN bestatigt).

---

## 3. SPEC-REFERENZEN

| Spec | § | Relevanz |
|------|---|----------|
| SPEC_BRIEF_G1.md | §G1-B | Vollstandige Kurz-Spec fur diesen Subtask |
| GATE_PLAN_G1.md | §G1-B | Subtask-Definition, Exporte, Test-Szenarien |
| GOLDEN_ACTIONS_G1.md | A02, A04 | A02 = Titel+Untertitel (ANZEIGE), A04 = Platzhalter-Optionen (ANZEIGE) |
| INTERACTION_BRIEF_G1.md | §START-SCREEN UI-FLOW #2–#3, #5 | Titel/Untertitel, 5 deaktivierte Buttons |
| INTERACTION_BRIEF_G1.md | §DOM-ATTRIBUTE | `data-testid`, `data-screen`, `aria-disabled`, `data-read-only` |
| INTERACTION_BRIEF_G1.md | §I4/I5/I12 | Parchment-Canvas #d4c5a9 als Hintergrund |
| screen-flows.md | §1–§2 | 6 Buttons verbindlich: New Game, Army Builder, Load, Replay, AI Match, Options |
| visual-direction.md | §1 | Panels `#1a1a2e`, Text `#e0d5c0`, Grid `#c4b599`, Parchment `#d4c5a9` |
| visual-direction.md | §8 | Font: `Georgia, "Times New Roman", serif` |
| visual-semantics.md | §1 | Token `inactive` = gray; Placeholder-Buttons grau |
| visual-semantics.md | §2 | Placeholder = gray text "Coming Soon" |
| product-vision.md | §4 | Core Principles: Parchment+Ink, Dark panels |
| capability-states.md | §2 | `placeholder` = „Coming Soon", keine Interaktion |
| GAME_VISION.md | §4 START-SCREEN | Titel „ART DE LA GUERRE", Untertitel „ONLINE V2" |
| 05-lessons/ui-performance.md | §constraint #1 | KEIN `innerHTML`; DOM via `createElement` |
| 05-lessons/ui-performance.md | §constraint #2 | Max 4 Parameter (Options-Objekt wenn notig) |
| accessibility.md | §1.3 | Buttons fokussierbar; `role="button"`, `tabindex="0"` |
| ADR-005 | §§21–29 | Kein Phasen-Bypass; UI liest Manifest (nicht direkt relevant fur Rendering selbst, aber Kontext) |

---

## 4. BASELINE

### 4.1 ERWARTETE DATEIEN (exakte Liste)

| Datei | Typ | IST-Zeilen | SOLL-Zeilen | Limit (Constraint #5) |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/start-screen.ts` | NEU | 0 | ~150 | 200 (UI-Komponente) |
| `src/ui/__tests__/start-screen.test.ts` | NEU | 0 | ~120 | 200 (Test) |

> **Wichtig:** `src/ui/` existiert noch NICHT. Das Verzeichnis muss erstellt werden
> (`src/ui/start-screen.ts` + `src/ui/__tests__/start-screen.test.ts`).

### 4.2 ERWARTETE EXPORTE / SCHLUSSEL (verbindlich)

**A) `src/ui/start-screen.ts` — genau 2 Named Exports:**

| Export | Signatur | Zweck |
|--------|----------|-------|
| `renderStartScreen` | `function renderStartScreen(container: HTMLElement, state: AppState): void` | Baut den START-SCREEN-DOM im Container. Replace-Children-Pattern (leert Container, fugt START-SCREEN ein). |
| `createParchmentCanvas` | `function createParchmentCanvas(): HTMLCanvasElement` | Erzeugt Canvas-Element mit `#d4c5a9`-Full-fill fur I5. Canvas wird von `main.ts` (G1-C) hinter dem DOM platziert. |

**B) Import-Abhangigkeiten von `start-screen.ts`:**

```ts
import type { AppState } from '../domain/types';
// Nur Typ-Import — kein Runtime-Import aus State/Engine. UI liest State via Parameter.
```

**C) data-testid-Werte (I13 — jedes interaktive Element):**

| Element | data-testid |
|---------|------------|
| START-SCREEN Container | `start-screen` |
| „Neues Spiel" Button | `btn-new-game` |
| „Army Builder" Button | `btn-army-builder` |
| „Szenario laden" Button | `btn-load` |
| „Replay" Button | `btn-replay` |
| „AI Match" Button | `btn-ai-match` |
| „Optionen" Button | `btn-options` |

**D) Semantische Attribute:**

| Element | Attribut | Wert |
|---------|----------|------|
| START-SCREEN Container | `data-screen` | `"start"` |
| START-SCREEN Container | `data-read-only` | `"false"` |
| Deaktivierte Buttons (5x) | `aria-disabled` | `"true"` |
| „Neues Spiel" Button | `aria-disabled` | **NICHT gesetzt** (aktiv) |
| Alle Buttons | `role` | `"button"` |
| Alle Buttons | `tabindex` | `"0"` |
| Deaktivierte Buttons | `style.cursor` | `"not-allowed"` |
| Deaktivierte Buttons | `style.opacity` | `"0.5"` |

### 4.3 ERLAUBTE NEBENPRODUKTE

**Keine.** Es durfen KEINE weiteren Dateien erstellt werden. Nur die 2 Dateien
in §4.1. Kein CSS-Stylesheet, keine zusatzlichen Helper-Module, keine
README/Doku-Dateien.

### 4.4 ERWARTETE ANDERUNGEN (konkret)

#### A) `src/ui/start-screen.ts` — renderStartScreen Funktion

**UI-Struktur (DOM via createElement, KEIN innerHTML):**

```
div[data-testid="start-screen"][data-screen="start"][data-read-only="false"]
  style: backgroundColor=#1a1a2e; color=#e0d5c0; fontFamily=Georgia,"Times New Roman",serif;
         padding=32px; maxWidth=480px; margin="60px auto"; border="1px solid #c4b599"; borderRadius=6px;
  ├── h1
  │     textContent = "ART DE LA GUERRE"
  │     style: color=#e0d5c0; fontSize=2rem; textAlign=center; margin="0 0 8px";
  ├── div.subtitle (className="subtitle")
  │     textContent = "ONLINE V2"
  │     style: color=#c4b599; fontSize=1rem; textAlign=center; margin="0 0 32px";
  ├── button[data-testid="btn-new-game"]
  │     textContent = "Neues Spiel"
  │     style: display=block; width=100%; padding=12px; margin="8px 0";
  │            background=#2a2a4e; color=#e0d5c0; border="1px solid #c4b599";
  │            fontFamily=inherit; fontSize=1rem; cursor=pointer;
  │     KEIN aria-disabled
  │     role="button", tabindex="0"
  ├── button[data-testid="btn-army-builder"][aria-disabled="true"]
  │     textContent = "Army Builder"
  │     style: ...wie oben + opacity=0.5; cursor=not-allowed;
  │     role="button", tabindex="0"
  ├── button[data-testid="btn-load"][aria-disabled="true"]
  │     textContent = "Szenario laden"
  │     (gleiche Styles wie btn-army-builder)
  ├── button[data-testid="btn-replay"][aria-disabled="true"]
  │     textContent = "Replay"
  │     (gleiche Styles wie btn-army-builder)
  ├── button[data-testid="btn-ai-match"][aria-disabled="true"]
  │     textContent = "AI Match"
  │     (gleiche Styles wie btn-army-builder)
  └── button[data-testid="btn-options"][aria-disabled="true"]
        textContent = "Optionen"
        (gleiche Styles wie btn-army-builder)
```

**Button-Reihenfolge (screen-flows.md §2 — verbindlich):**
1. „Neues Spiel" (aktiv)
2. „Army Builder" (deaktiviert)
3. „Szenario laden" (deaktiviert)
4. „Replay" (deaktiviert)
5. „AI Match" (deaktiviert)
6. „Optionen" (deaktiviert)

**Container-Management:**
- `renderStartScreen` MUSS `container.replaceChildren()` aufrufen bevor neue
  Elemente angefugt werden (robust gegen Re-Render).
- `container` ist das `#app`-Element, ubergeben von `main.ts`.

#### B) `src/ui/start-screen.ts` — createParchmentCanvas Funktion

```ts
export function createParchmentCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.id = 'parchment-bg';
  // Styling erfolgt in main.ts (G1-C) — hier NUR Canvas-Element +
  // Full-fill mit #d4c5a9. Der Canvas wird von main.ts per
  // document.body.insertBefore() hinter dem DOM platziert.
  const ctx = canvas.getContext('2d');
  if (ctx) {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    ctx.fillStyle = '#d4c5a9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  return canvas;
}
```

**Hinweis:** Die Positionierung (z-index, fixed, full-viewport) macht `main.ts` in
G1-C. `createParchmentCanvas()` liefert NUR das gefullte Canvas-Element —
der Worker in G1-B setzt kein CSS-Styling auf den Canvas (das ist G1-C-Flie&szlig;arbeit).

#### C) `src/ui/__tests__/start-screen.test.ts` — Unit-Tests (jsdom)

**Test-Environment:** `@vitest-environment jsdom` (via Datei-Header-Kommentar)

**10 Test-Szenarien:**

| # | Test | Assertion |
|---|------|-----------|
| 1 | Container wird erstellt | `container.querySelector('[data-testid="start-screen"]')` nicht null |
| 2 | data-screen Attribut | `= "start"` |
| 3 | data-read-only Attribut | `= "false"` |
| 4 | h1 Text | `= "ART DE LA GUERRE"` |
| 5 | .subtitle Text | `= "ONLINE V2"` |
| 6 | btn-new-game existiert, KEIN aria-disabled | `querySelector('[data-testid="btn-new-game"]')` nicht null; `hasAttribute('aria-disabled')` = false |
| 7 | btn-army-builder hat aria-disabled | `getAttribute('aria-disabled')` = `"true"` |
| 8 | Alle 5 deaktivierten Buttons haben aria-disabled | `[data-testid="btn-army-builder"]`, `btn-load`, `btn-replay`, `btn-ai-match`, `btn-options` — je `aria-disabled="true"` |
| 9 | Exakt 6 button-Elemente | `container.querySelectorAll('button').length` = 6 |
| 10 | createParchmentCanvas() | Gibt `HTMLCanvasElement` zuruck; `width > 0`, `height > 0`; `id = "parchment-bg"` |

**Zusatzliche Qualitatsprufungen (optional, aber empfohlen):**
- Kein `innerHTML`-Assignment in `start-screen.ts` (Code-Review)
- Alle 5 deaktivierten Buttons haben `cursor: not-allowed` und `opacity: 0.5`
- `btn-new-game` hat `cursor: pointer` und KEIN `opacity`-Override

### 4.5 ALLOWLIST (exakte Pfade, die der Worker andern darf)

```
src/ui/start-screen.ts
src/ui/__tests__/start-screen.test.ts
```

**NUR diese zwei Dateien.** Keine weiteren Dateien erstellen, loschen oder andern.
Insbesondere:
- `src/state/game-state.ts` NICHT andern (G1-A-Ergebnis)
- `src/main.ts` NICHT andern (G1-C)
- `src/domain/types.ts` NICHT andern
- `src/__tests__/main.test.ts` NICHT andern
- `package.json`, `tsconfig.json`, `index.html` NICHT andern
- KEINE neuen Specs, Facts, Docs erstellen

---

## 5. VERBINDLICHE CONSTRAINTS

| # | Constraint | Prufung |
|---|-----------|---------|
| C1 | **KEIN `innerHTML`.** Alle Elemente via `document.createElement`, `textContent`, `appendChild`. Kein `innerHTML`-Assignment und kein `insertAdjacentHTML`. | code-reviewer (grep) |
| C2 | **Alle interaktiven Elemente haben `data-testid`.** 1 Container + 6 Buttons = 7 eindeutige Werte. | code-reviewer (I13) |
| C3 | **6 Buttons verbindlich (screen-flows.md §2).** Reihenfolge: New Game, Army Builder, Load, Replay, AI Match, Options. Nicht GAME_VISION's 3. | game-designer |
| C4 | **Design-Tokens exakt.** Panels `#1a1a2e`, Text `#e0d5c0`, Border `#c4b599`, Parchment `#d4c5a9`, Font `Georgia, "Times New Roman", serif`. | game-designer + visual-artist |
| C5 | **Container-Management.** `renderStartScreen` leert Container via `replaceChildren()` vor dem Rendern. | code-reviewer |
| C6 | **Kein State-Import.** `start-screen.ts` importiert NICHTS aus `src/state/`. Nur `AppState`-Typ aus `src/domain/types`. | code-reviewer |
| C7 | **Max 4 Parameter.** Beide Funktionen haben ≤2 Parameter (Optionen-Objekt wenn notig). | code-reviewer |
| C8 | **Semantische Attribute.** `data-screen`, `data-read-only`, `aria-disabled`, `role`, `tabindex` korrekt gesetzt. | visual-artist |
| C9 | **Accessibility.** Alle Buttons sind per `tabindex="0"` fokussierbar; Enter/Space-Handling erfolgt in G1-C. | visual-artist |
| C10 | **`npm test` = 100% grun.** Alle neuen Tests + alle bestehenden Tests mussen passen. | code-reviewer (I3) |

---

## 6. CHECKS (vor „done")

| # | Check | Befehl / Methode |
|---|-------|-----------------|
| ☐ 1 | TypeScript 0 Fehler | `npm run typecheck` |
| ☐ 2 | Alle Tests grun (100%) | `npm test` (vitest) |
| ☐ 3 | `start-screen.ts` ≤ 200 Zeilen | `Get-Content src/ui/start-screen.ts \| Measure-Object -Line` |
| ☐ 4 | `start-screen.test.ts` ≤ 200 Zeilen | `Get-Content src/ui/__tests__/start-screen.test.ts \| Measure-Object -Line` |
| ☐ 5 | Kein `innerHTML` in `start-screen.ts` | `Select-String -Path src/ui/start-screen.ts -Pattern 'innerHTML'` → muss 0 Matches liefern |
| ☐ 6 | Kein State-Import in UI | `Select-String -Path src/ui/start-screen.ts -Pattern "from.*state"` → muss 0 Matches liefern (ausser Typ-Import) |
| ☐ 7 | 6 Buttons exakt | `Select-String -Path src/ui/start-screen.ts -Pattern 'data-testid="btn-'` → 6 Matches |
| ☐ 8 | `replaceChildren` aufgerufen | `Select-String -Path src/ui/start-screen.ts -Pattern 'replaceChildren'` → ≥1 Match |
| ☐ 9 | git status NUR in ALLOWLIST (2 Dateien) | `git status --short` → nur `src/ui/start-screen.ts` + `src/ui/__tests__/start-screen.test.ts` |
| ☐ 10 | `@vitest-environment jsdom` gesetzt | `Select-String -Path src/ui/__tests__/start-screen.test.ts -Pattern '@vitest-environment jsdom'` → 1 Match |

---

## 7. DATEI-GROSSEN-LIMITS

| Datei | Kategorie | Max | Erwartet nach Subtask | Status |
|-------|-----------|:---:|:---:|:---:|
| `src/ui/start-screen.ts` | UI-Komponente | 200 | ~150 (75%) | ✅ |
| `src/ui/__tests__/start-screen.test.ts` | Test | 200 | ~120 (60%) | ✅ |

---

## 8. REVIEWER

| Reviewer | Aktiv? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ IMMER | tsc, Tests, Constraints C1–C10, Datei-Grossen, Imports, kein innerHTML, data-testid |
| **@rules-reviewer** | ❌ NEIN | Keine `@rule factId`-Referenzen im UI-Code |
| **@game-designer** | ✅ JA | UI-Code: gegen visual-direction.md §1,§8; visual-semantics.md §1–§2; screen-flows.md §2; product-vision.md §4; 6 Buttons verbindlich; Design-Tokens exakt |
| **@visual-artist** | ✅ JA | DOM/CSS-Code: data-* Attribute, aria-disabled, role, tabindex, Styling; Parchment-Canvas; kein innerHTML |

**Review-Reihenfolge:** @code-reviewer zuerst → @game-designer + @visual-artist parallel (unterschiedliche Domanen).

---

## 9. ABHANGIGKEITEN

- **Vorganger:** G1-A (State-Schicht) MUSS completed sein. `createInitialState()` MUSS
  `currentScreen: 'start'` + `readOnly: false` liefern; `CAPABILITY_MANIFEST.capabilities['start']` MUSS `'playable'` sein.
  Die `renderStartScreen`-Funktion erwartet ein `AppState`-Objekt mit diesen Werten,
  nutzt sie aber nur lesend (kein Dispatch).
- **Nachfolger:** G1-C (App-Verdrahtung) importiert `renderStartScreen` aus
  `./ui/start-screen` und `createParchmentCanvas` fur I5.
- **Keine parallele Ausfuhrbarkeit:** G1-B MUSS nach G1-A laufen (State-Schicht muss
  `start` als playable liefern). G1-B kann NICHT parallel zu G1-A laufen.

---

## 10. SENIOR-VALIDIERUNG

```
☐ Features: 2 — ≤2 (Erstmalig in Domain) ✅
☐ Output: ~270 Z (Source + Tests) — grenzwertig (~200-Richtlinie), aber 1 atomare Source-Datei (Constraint #11) verhindert Split ✅
☐ Per-File-Limits: 150 ≤ 200 (UI-Komponente), 120 ≤ 200 (Test) ✅
☐ Reviewer-Domanen: 2 (game-designer + visual-artist) — fachlich benachbart, akzeptabel ✅
☐ SPEC_BRIEF-Referenz: SPEC_BRIEF_G1.md §G1-B ✅
☐ Test-Szenarien: 10 Tests definiert ✅
☐ @profile: UI_PRODUCT (aus erlaubter Menge) ✅
☐ Trace-Scope: ZERO GAME_VISION-§2 (konsistent mit SPEC_TRACE-Profilmatrix UI_PRODUCT) ✅
☐ Kein FOUNDATION-Gate → FOUNDATION-Gameplay-Check N/A ✅
☐ Engine/State/UI atomar: 1 UI-Datei = 1 Task Card ✅
☐ Baseline komplett: ERWARTETE DATEIEN / EXPORTE / NEBENPRODUKTE / ANDERUNGEN / ALLOWLIST ✅
☐ A06-Test-only-Status: Keyboard-Handling NICHT in G1-B (kein Event-Handler) — erfolgt in G1-C ✅
☐ A07–A11 G2-Handoff: Keine Army-Selection/Mode-Selection/Roster-Logik in G1-B ✅
☐ G1 START-SCREEN-only Scope: NUR Titel, Untertitel, 6 Buttons, Canvas-Hintergrund ✅
```

**KEINE SPLITTUNG — Constraint #11 (1 Source-Datei = 1 Task Card) verhindert Split.**
Beide Exporte stammen aus `src/ui/start-screen.ts`. Per-File-Limits (200 Z) eingehalten.
~270 Z Output ist grenzwertig aber durch atomare Source-Datei gerechtfertigt.
