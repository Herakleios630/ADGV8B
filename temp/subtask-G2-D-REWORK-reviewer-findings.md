# TASK CARD — G2-D-REWORK: Reviewer-Findings (@game-designer BLOCKER + @visual-artist)

@gate: G2
@subtask: G2-D-REWORK
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 ausschließlich Schritt 1 „BEIDE Spieler wählen eine Armee". Keine Initiative, Terrain, Region, Camps, Battle Plans, Ambush, Deployment, Dismounting, Battle oder separater Army Builder.
@rework-of: temp/subtask-G2-D-army-selection-ui.md

---

## REWORK-KONTEXT

@game-designer und @visual-artist haben nach G2-D-Review BLOCKER und Findings gemeldet.
Dieser Rework adressiert **6 Pflichtkorrekturen** an `src/ui/army-selection.ts` und `src/ui/__tests__/army-selection.test.ts`.
**KEINE anderen Dateien** werden geändert.

### Warum EINE Task Card statt Auto-Split?

AGENTS.md REWORK-AUTO-SPLIT-Regel verlangt Splitting bei ≥5 Findings + ≥3 Reviewer-Domänen.
Hier: 6 Findings, 3 Reviewer-Domänen (@code-reviewer, @game-designer, @visual-artist).

**Ausnahme begründet:** Alle 6 Findings betreffen ausschließlich dieselben 2 Dateien
(`army-selection.ts` + `army-selection.test.ts`). Ein Split würde zu seriellen
Merge-Konflikten führen — jeder Split-Subtask müsste die Ausgabe des vorherigen
modifizieren. Die 24GB-VRAM-Regel wird eingehalten (geschätzt <200 Zeilen Änderung
total). Alle 6 Findings sind eng gekoppelt (Datenstruktur → Rendering → Tests).

---

## FINDINGS (6 Pflichtkorrekturen)

### 🔴 F1 (@game-designer BLOCKER): Options-Trace verwendet falsche Felder

**Problem:** `optionRow()` in `army-selection.ts` Zeile 109–116 referenziert `option.source`
und `option.target` (optionale `string`-Felder). Die reale JSON-Datenstruktur in
`data/prebuilt-armies/*.200pt.json` verwendet jedoch **`sourceProfile` und `targetProfile`
als Objekte** mit `type`, `quality`, `points` — KEINE flachen `source`/`target`-Strings.

```json
// REAL (JSON):
"sourceProfile": { "type": "Heavy chariot impact", "quality": "ordinary", "points": 11 },
"targetProfile": { "type": "Heavy chariot impact", "quality": "elite", "points": 13 }
```

```ts
// FALSCH (aktuell):
`${option.source ?? ''} → ${option.target ?? ''}`
// Erzeugt leeren String, da source/target im JSON nicht existieren.
```

**Korrektur:** `optionRow()` MUSS `sourceProfile.type` / `targetProfile.type` rendern,
inkl. quality und points im lesbaren Format: `"Heavy chariot impact (ordinary, 11pts)"`.
Data-Attribute sind entsprechend anzupassen (`data-option-source-type`, `data-option-target-type`).

**Type-Status:** `RosterOption` in `src/domain/types.ts` ist durch G2-TYPES-REWORK schema-konform:
```ts
readonly sourceProfile?: { readonly type: string; readonly quality: string; readonly points: number };
readonly targetProfile?: { readonly type: string; readonly quality: string; readonly points: number };
readonly dateCondition?: DateCondition | null;  // DateCondition = { after?: number; from?: number }
```
Der UI-Code verwendet direkt `option.sourceProfile?.type` etc. — **KEIN** `as any`, **KEIN** Type-Assertion, **KEIN** lokales Interface. `tsc` muss 0 Fehler zeigen.

**Quellen:**
- `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` → `rosterOptions[0].sourceProfile`
- `data/prebuilt-armies/17-ancient-bedouin.200pt.json` → `rosterOptions[0].sourceProfile`
- `DATA_TRACE_G2.md` §3.1–3.7 (rosterOptions[]-Struktur)
- `DATA_RULES_G2.md` §§7–10 (Replacement/Option-Trace)

---

### 🔴 F2 (@game-designer BLOCKER): `dateCondition` als `[object Object]`

**Problem:** `optionRow()` Zeile 112: `text += ' · ' + option.dateCondition;`
`dateCondition` ist im JSON entweder `null` ODER ein **Objekt** (`{ "after": -1000 }`,
`{ "from": -2500 }`), KEIN String. String-Konkatenation eines Objekts produziert
`[object Object]`.

**Korrektur:** `dateCondition` strukturiert formatieren:

| JSON-Wert | Anzeige |
|-----------|---------|
| `null` | keine Anzeige |
| `{ "after": -1000 }` | `"ab 999 BC"` (after = exklusiv → frühestes Folgejahr: Jahr − 1) |
| `{ "from": -2500 }` | `"ab 2500 BC"` (from = inklusiv) |

- `after`: Anzeige mit Jahr−1 (z.B. `-1000` → `999 BC`; `-900` → `899 BC`)
- `from`: Anzeige mit Jahr (z.B. `-2500` → `2500 BC`)
- `Math.abs()` für BC-Darstellung
- Separater `data-option-date`-Attributwert

**Quellen:**
- `data/prebuilt-armies/17-ancient-bedouin.200pt.json` → `rosterOptions[0].dateCondition: { "after": -1000 }`
- `data/prebuilt-armies/17-ancient-bedouin.200pt.json` → `rosterOptions[3].dateCondition: { "from": -2500 }`
- `DATA_RULES_G2.md` §10 (Option-Trace: dateCondition-Semantik)
- `SPEC_BRIEF_G2.md` §G2-D (rosterOptions[]-Rendering): "after -900 BC → ab 899 BC" (after = exklusiv → Jahr − 1)

---

### 🟡 F3 (@code-reviewer): Tests verwenden falsche RosterOption-Struktur

**Problem:** `army-selection.test.ts` Zeile 51–54 definiert `OPTION_ROSTER` mit
`source`/`target` als Strings und `dateCondition` als String:

```ts
{ mode: 'upgrade', source: 'Medium swordsmen', target: 'Heavy swordsmen', ..., dateCondition: 'after -900 BC', ... }
```

Diese Mock-Daten spiegeln NICHT die reale JSON-Struktur wider, die `sourceProfile`/`targetProfile`
als Objekte und `dateCondition` als Objekt (`{ "after": -1000 }`) oder `null` verwendet.
Tests wären grün, obwohl die UI reale Daten falsch rendert.

**Korrektur:** Test-Mock-Daten auf reale RosterOption-Struktur umstellen:
- `sourceProfile: { type: 'Medium swordsmen', quality: 'ordinary', points: 6 }`
- `targetProfile: { type: 'Heavy swordsmen', quality: 'ordinary', points: 8 }`
- `dateCondition: { after: -900 }` (NICHT String)
- Mindestens 2 Optionen mit unterschiedlichen `dateCondition`-Werten: `{ after: -900 }`, `{ from: -2500 }`, `null`

**Quellen:**
- `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` (14 reale Optionen)
- `data/prebuilt-armies/17-ancient-bedouin.200pt.json` (6 reale Optionen mit dateCondition-Objekten)

---

### 🟡 F4 (@game-designer): Kein sichtbarer Textmarker für Auswahl/Bestätigung

**Problem:** Selection-State wird NUR durch Farbe signalisiert:
- `selected` → `border: 2px solid ${GOLD_HIGHLIGHT}`
- `confirmed` → `opacity: 0.6; border-color: ${GRAY_INACTIVE}`
- `available` → normale Border

Dies verletzt `specs/04-product/accessibility.md` §1.1: **"No information ONLY via color"**
und `specs/04-product/visual-semantics.md` §1: `selection`-Token = Gold, aber braucht
alternatives Pattern/Symbol (vgl. §1.1 "Every status color has alternative pattern or symbol").

**Korrektur:** Pro Card einen **Textmarker** einfügen, der den Selection-State semantisch
anzeigt — unabhängig von der Farbe:

| `data-selection-state` | Textmarker (Beispiel) |
|:---:|---|
| `"selected"` | `✓ Ausgewählt` (GOLD_HIGHLIGHT-Textfarbe, NICHT nur border) |
| `"confirmed"` | `✓ Bestätigt` (GRAY_INACTIVE-Textfarbe) |
| `"available"` | kein Marker |

- Marker als `<span data-testid="roster-selection-marker-{rosterId}" data-selection-marker="{state}">`
- Sichtbar IM Card-Inhalt (nicht nur border-Änderung)
- Kein Icon-only (✓ Icon + Text = WCAG AA konform)

**Quellen:**
- `specs/04-product/accessibility.md` §1.1 (No information ONLY via color)
- `specs/04-product/visual-semantics.md` §1 (selection-Token = Gold, §2 "Unit selected → Gold border, glow")
- `INTERACTION_BRIEF_G2.md` §DESIGN / ACCESSIBILITY Z. 103: "selection gold ... no information by color alone"

---

### 🔴 F5 (@visual-artist): Kontrast-Finding + Confirmed-Dimming

**Problem 5a — `#c0392b` (RED_INVALID) Kontrast:**
Die Farbe `#c0392b` auf `#1a1a2e`-Hintergrund hat ein Kontrastverhältnis von ~4.0:1
(berechnet: Rot #c0392b = relative Luminanz ~0.074, Hintergrund #1a1a2e = ~0.024,
Ratio ≈ 3.2:1). Dies unterschreitet WCAG AA für normalen Text (≥4.5:1).
Erfüllt jedoch **Large Text (≥18.66px bold)**: ≥3:1 ist ausreichend.

**Korrektur 5a:** `RED_INVALID` (#c0392b) NUR verwenden auf:
- **Großem, fetten Text** (≥18.66px bold) — erfüllt WCAG AA Large-Text-Schwelle
- ODER **mit begleitendem Symbol** (⚠ bereits vorhanden, aber Textgröße erhöhen)
- Konkret: `validationFeedback()`-Text auf `fontSize: '18.66px'`, `fontWeight: 'bold'` setzen
  → erfüllt Large-Text-Kontrast ≥3:1 ✅

**Keine autoritativen Token erfinden.** Nur bestehende Token aus `visual-direction.md` +
`visual-semantics.md` verwenden:
- `#c0392b` = `illegal`-Token (visual-semantics.md §1)
- Kein `#e74c3c` oder ähnliches — nicht quellenbelegt.

**Problem 5b — Confirmed-Dimming:**
Zeile 64/112: `opacity: '0.6'` auf gesamter Card bei `data-selection-state="confirmed"`.
Globales `opacity` auf dem Card-Container reduziert ALLE Kind-Elemente (Text, Buttons,
Marker) auf 60% Deckkraft. Sekundärtext (`BORDER_COLOR` #c4b599, 0.85rem) hat bereits
grenzwertigen Kontrast (~3.4:1 auf #2a2a4e). Bei `opacity: 0.6` sinkt der effektive
Kontrast UNTER AA-Minimum 3:1.

**Korrektur 5b:** Kein globales `opacity` auf Card-Inhalt. Stattdessen:
- Card-Hintergrund abdunkeln: `background: '#1a1a3e'` (dunkler als `BUTTON_BG #2a2a4e`)
  ODER border/inneren Schatten für "disabled"-Look
- Textfarben auf VOLLER Deckkraft belassen (keine opacity-Propagation)
- Textmarker (§F4) als primäres Confirmed-Signal
- ZUSÄTZLICH: Innenabstand/Border-Style ändern (`borderStyle: 'dashed'`, `borderColor: GRAY_INACTIVE`)
  für non-color Indikator, dass Card gesperrt ist

**Quellen:**
- `specs/04-product/accessibility.md` §1.2 (WCAG AA: ≥4.5:1 Text, ≥3:1 Large Text)
- `specs/04-product/visual-semantics.md` §1 (illegal=red #c0392b, inactive=gray #7f8c8d)
- `specs/04-product/visual-direction.md` §1 (Dark panels #1a1a2e)

---

### ⚪ F6 (KEIN eigener Fix — Constraint): Keine Keyboard-Handler/dispatch ergänzen

**KEIN Code schreiben für:**
- `keydown`-Handler auf Cards/Buttons (Enter/Space → dispatch)
- `dispatch()`-Aufrufe im UI
- Event-Delegation für `SELECT_ARMY`, `CONFIRM_ARMY`, `START_SETUP`

**Grund:** Keyboard-Handler + dispatch-Verdrahtung sind explizit G2-E (`src/main.ts`
Screen-Routing). G2-D ist NUR Rendering (Replace-Children-Pattern, DOM via
createElement, State-Lesen). `tabindex`, `role`, `aria-disabled` bleiben im UI
(Zugänglichkeitsattribute sind Rendering, nicht Verhalten).

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | Status |
|-----------|------|-------|:------:|
| Kontext-Tokens (geschätzt) | ~10K | ~32K | ✅ |
| Output-Zeilen (Summe) | ~120 Z (UI) + ~120 Z (Tests) | ~200 Z je Datei | ✅ |
| Features | 2 (Daten-Korrektur + Visual-Fix) | ≤2 | ✅ |
| Source-Dateien (Logik) | 1 (army-selection.ts) | 1 | ✅ |
| Reviewer-Domänen | 3 (@code-reviewer, @game-designer, @visual-artist) | — | ✅ |

---

## QUELLEN (verbindlich)

| # | Quelle | Relevanz |
|---|--------|----------|
| 1 | `SPEC_BRIEF_G2.md` §G2-D (originale Kurz-Spec) | DOM-Vertrag, Design-Tokens, rosterOptions-Rendering |
| 2 | `GATE_PLAN_G2.md` §G2-D (originale Subtask-Definition) | Subtask-Umfang |
| 3 | `INTERACTION_BRIEF_G2.md` §ROSTER-LISTE, §P1-P2-FLOW, §DESIGN | UI-FLOW, DOM-ATTRIBUTE, Accessibility |
| 4 | `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` | Reale `sourceProfile`/`targetProfile`-Objekte, `dateCondition: null` |
| 5 | `data/prebuilt-armies/17-ancient-bedouin.200pt.json` | Reale `dateCondition: { "after": -1000 }`, `{ "from": -2500 }` |
| 6 | `data/prebuilt-armies/32-phoenicians-of-cyprus-*.200pt.json` | Reale RosterOption-Strukturen |
| 7 | `data/prebuilt-armies/34-indus-valley.200pt.json` | Reale RosterOption-Strukturen |
| 8 | `specs/04-product/accessibility.md` §1 | WCAG AA, kein Color-Only, Contrast ≥4.5:1/3:1 |
| 9 | `specs/04-product/visual-semantics.md` §1–§2 | Token-Farben: selection=gold, illegal=red, inactive=gray, State-Semantics |
| 10 | `specs/04-product/visual-direction.md` §1 | Dark panels #1a1a2e, Text #e0d5c0 |
| 11 | `DATA_RULES_G2.md` §§7–10 | Replacement/Option-Trace |
| 12 | `DATA_TRACE_G2.md` §3.1–3.7 | effectiveDate, rosterOptions[]-Struktur |
| 13 | `temp/subtask-G2-D-army-selection-ui.md` | Originale Task Card (BASELINE-Referenz) |

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Typ | Aktion | IST-Zeilen | SOLL-Zeilen | Δ |
|-------|-----|--------|:---:|:---:|:---:|
| `src/ui/army-selection.ts` | UI (Limit 200 Z) | ÄNDERN | 195 | ~210 | +15 |
| `src/ui/__tests__/army-selection.test.ts` | Test (Limit 200 Z) | ÄNDERN | 198 | ~200 | +2 |

> ⚠️ `army-selection.ts` KÖNNTE knapp über 200 Z landen. Falls >200 Z: `playerIndicator()`
> oder `unitTable()` in interne Hilfsfunktion auslagern (im selben Modul, kein neuer Export).
> `el()`-Factory NICHT duplizieren.

### ERWARTETE EXPORTE/SCHLUESSEL

**`src/ui/army-selection.ts` — unverändert EIN Export:**
- `renderArmySelection(container: HTMLElement, state: AppState): void`

**KEINE neuen Exporte.** Interne Hilfsfunktionen bleiben `function` (nicht `export`).

### ERLAUBTE NEBENPRODUKTE

| Datei | Begründung |
|-------|------------|
| `src/ui/__tests__/army-selection.test.ts` (ÄNDERN) | Test-Mock-Daten + neue/geänderte Test-Assertions |

**KEINE weiteren Dateien.**

### ERWARTETE ÄNDERUNGEN

#### `src/ui/army-selection.ts` (ÄNDERN, ~210 Z — 195→210):

**A. `optionRow()` — F1 + F2 (Zeilen 109–116):**

```ts
function optionRow(option: RosterOption): HTMLElement {
  const srcType = option.sourceProfile?.type ?? '';
  const srcQual = option.sourceProfile?.quality ?? '';
  const srcPts  = option.sourceProfile?.points;
  const tgtType = option.targetProfile?.type ?? '';
  const tgtQual = option.targetProfile?.quality ?? '';
  const tgtPts  = option.targetProfile?.points;

  const srcLabel = srcType ? `${srcType} (${srcQual}${srcPts != null ? `, ${srcPts}pts` : ''})` : '';
  const tgtLabel = tgtType ? `${tgtType} (${tgtQual}${tgtPts != null ? `, ${tgtPts}pts` : ''})` : '';

  let text = option.appliedCount === 0 ? 'geprüft, nicht gewählt'
    : `${option.appliedCount}×: ${srcLabel} → ${tgtLabel} (${option.pointsDelta >= 0 ? '+' : '-'}${Math.abs(option.pointsDelta)} Pkt)`;

  // dateCondition strukturiert formatieren (F2) — Typ: DateCondition = { after?: number; from?: number }
  if (option.dateCondition !== null && option.dateCondition !== undefined) {
    const dc = option.dateCondition; // echter Type, KEIN as-Assertion
    if (dc.after !== undefined) {
      text += ` · ab ${Math.abs(dc.after) - 1} BC`; // after = exklusiv → Jahr − 1
    } else if (dc.from !== undefined) {
      text += ` · ab ${Math.abs(dc.from)} BC`;       // from = inklusiv
    }
  }

  // ... restliche Logik (allowedMax, exactSource)
}
```

Data-Attribute anpassen:
```ts
data: {
  'data-roster-option': '',
  'data-option-mode': option.mode,
  'data-option-source-type': srcType,
  'data-option-target-type': tgtType,
  'data-option-applied': String(option.appliedCount),
  'data-option-max': option.allowedMax === null ? '' : String(option.allowedMax),
  'data-option-delta': String(option.pointsDelta),
  ...(option.dateCondition != null ? { 'data-option-date': formatDateCondition(option.dateCondition) } : {}),
}
```

**B. `rosterCard()` — F4 + F5b (Zeilen 55–91):**

- **Selection-Marker (F4):** Nach Card-Header (`<strong>`) einen Textmarker als `<span>` einfügen:
  ```ts
  const marker = el('span', {
    testid: `roster-selection-marker-${roster.rosterId}`,
    data: { 'data-selection-marker': sel },
    text: sel === 'selected' ? '✓ Ausgewählt' : sel === 'confirmed' ? '✓ Bestätigt' : '',
    style: {
      color: sel === 'selected' ? GOLD_HIGHLIGHT : GRAY_INACTIVE,
      fontWeight: 'bold',
      fontSize: '0.95rem',
      marginLeft: '8px',
      display: sel === 'available' ? 'none' : 'inline',
    },
  });
  card.appendChild(marker);
  ```

- **Confirmed-Dimming (F5b):** `opacity: sel === 'confirmed' ? '0.6' : '1'` ERSETZEN durch:
  ```ts
  style: {
    background: sel === 'confirmed' ? '#1a1a3e' : BUTTON_BG,
    border: sel === 'selected'
      ? `2px solid ${GOLD_HIGHLIGHT}`
      : sel === 'confirmed'
        ? `2px dashed ${GRAY_INACTIVE}`
        : `1px solid ${BORDER_COLOR}`,
    borderRadius: '4px',
    padding: '12px',
    margin: '8px',
    cursor: sel === 'confirmed' ? 'default' : 'pointer',
    // KEIN opacity — Text bleibt voll deckend
  }
  ```

**C. `validationFeedback()` — F5a (Zeilen 164–175):**

Textgröße auf Large-Text-Schwelle erhöhen:
```ts
const feedback = el('div', {
  testid: 'army-validation-feedback',
  style: {
    color: RED_INVALID,
    marginTop: '8px',
    fontSize: '18.66px',   // ≥18.66px = Large Text → ≥3:1 ratio reicht
    fontWeight: 'bold',     // bold = Large Text nach WCAG-Definition
  },
});
```

#### `src/ui/__tests__/army-selection.test.ts` (ÄNDERN, ~200 Z):

**D. Mock-Daten — F3 (Zeilen 51–54):**

`OPTION_ROSTER` ersetzen durch realitätsnahe Mock-Daten:
```ts
const OPTION_ROSTER = roster('opt', 'Option Army', [
  {
    mode: 'upgrade',
    sourceProfile: { type: 'Medium swordsmen', quality: 'ordinary', points: 6 },
    targetProfile: { type: 'Heavy swordsmen', quality: 'ordinary', points: 8 },
    appliedCount: 0,
    allowedMax: 4,
    pointsDelta: 2,
    dateCondition: { after: -900 },
    exactSource: 'data/army-lists/09.json troops[0]',
  },
  {
    mode: 'profile-choice',
    sourceProfile: { type: 'Bowmen', quality: 'ordinary', points: 7 },
    targetProfile: { type: 'Javelinmen', quality: 'ordinary', points: 7 },
    appliedCount: 4,
    allowedMax: null,
    pointsDelta: 0,
    dateCondition: { from: -2500 },
  },
  {
    mode: 'downgrade',
    sourceProfile: { type: 'Javelinmen', quality: 'ordinary', points: 7 },
    targetProfile: { type: 'Javelinmen', quality: 'mediocre', points: 5 },
    appliedCount: 2,
    allowedMax: 8,
    pointsDelta: -2,
    dateCondition: null,  // null = keine Datumsbedingung
  },
]);
```

**E. Test-Assertions aktualisieren für F1+F2+F4+F5:**

- Test 5 (`rosterOptions[]-Trace`): Assertions auf `sourceProfile.type`/`targetProfile.type`
  in gerendertem Text umstellen. Z.B. `expect(options[0].textContent).toContain('Medium swordsmen (ordinary, 6pts) → Heavy swordsmen (ordinary, 8pts)')`.
  `dateCondition`-Assertion auf formatierten Text `'ab 899 BC'` umstellen (after -900 → abs(900)−1 = 899).
  `dateCondition: null` → kein `ab`-Text im gerenderten Output.

- Test 6 (P1-Auswahl): Zusätzlich prüfen, dass `data-selection-marker="selected"` mit
  Text `✓ Ausgewählt` im DOM sichtbar ist.

- Test 7 (P1 bestätigt → confirmed): Prüfen dass `data-selection-marker="confirmed"`
  mit Text `✓ Bestätigt` sichtbar, `opacity` ist NICHT `0.6` (F5b Fix),
  `borderStyle` ist `dashed` ODER `data-selection-state="confirmed"` mit verändertem
  Hintergrund.

- Test 9 (Validation-Feedback): Prüfen dass Font-Size `18.66px` und `bold` gesetzt
  (Large-Text-Schwelle für #c0392b-Kontrast).

### ALLOWLIST (exakt)

```
src/ui/army-selection.ts
src/ui/__tests__/army-selection.test.ts
```

**KEINE weiteren Dateien.** Insbesondere NICHT:
- `src/domain/types.ts` (⚠️ MUSS separat aktualisiert werden — siehe Abhängigkeiten)
- `src/state/game-state.ts`
- `src/engine/army/roster-loader.ts`
- `src/main.ts` (G2-E)
- `tests/visual/` (G2-E)
- `package.json`, `tsconfig.json`, `vitest.config.ts`
- `data/`, `schemas/`, `contracts/`, `specs/`

---

## RELEVANTE CHECKS

| Check | Wer? | Kriterium |
|-------|------|-----------|
| `npm run typecheck` | @code-reviewer | 0 Fehler (I2). `RosterOption`-Type ist durch G2-TYPES-REWORK schema-konform — UI verwendet echten Type, keine Assertion. |
| `npm test` — army-selection.test.ts + alle bestehenden Tests weiterhin grün | @code-reviewer | 100% grün (I3) |
| Dateigrößen | @code-reviewer | army-selection.ts ≤200 Z (ggf. knapp — ggf. interne Hilfsfunktion auslagern), test ≤200 Z |
| I13 (data-testid) | @code-reviewer | Neuer `data-testid="roster-selection-marker-{id}"`, `data-selection-marker`, `data-option-source-type`, `data-option-target-type`, `data-option-date` |
| I6 (Keine toten Code-Pfade) | @code-reviewer | `dateCondition`-Pfade: null, `{after}`, `{from}` — alle erreichbar/gecover |
| Immutability | @code-reviewer | State-Parameter wird nur gelesen, DOM via `createElement` |
| Design: Textmarker (F4) | @game-designer | `data-selection-marker` mit Text `✓ Ausgewählt`/`✓ Bestätigt` bei selected/confirmed; `display:none` bei available |
| Design: Kein Color-Only | @game-designer | Gold/Red mit Text (+Icon); selection=Gold+Marker, confirmed=Gray+Marker+Dashed |
| Design: WCAG AA (F5) | @visual-artist | `#c0392b` NUR auf Large Text (≥18.66px bold) + ⚠ Icon; confirmed KEIN globales opacity |
| Design: DOM-Struktur vs INTERACTION_BRIEF | @game-designer | Alle bestehenden data-* Attribute erhalten; neue Marker korrekt positioniert |
| Design: Screen-Flow | @game-designer | P1→P2→Start Setup Flow unverändert (nur visuelle Fixes) |
| Bestehende Tests weiterhin grün | @code-reviewer | Keine Regression in G0/G1/G2-A/G2-B/G2-C/G2-D-Tests |
| F6-Constraint | @code-reviewer | KEIN `addEventListener('keydown', ...)`, KEIN `dispatch()`, KEIN `import { dispatch }` |

---

## REVIEWER-LISTE

| Reviewer | Erforderlich? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ | tsc, tests, 200-Z-Limit, I13 data-testid, Immutability, keine Regression, F6-Constraint |
| @rules-reviewer | ❌ | Keine `@rule factId`-Referenzen im Code |
| **@game-designer** | ✅ | F4 (Textmarker), F1 (Options-Trace-Felder — Datenintegrität), DOM-Struktur vs INTERACTION_BRIEF_G2.md |
| **@visual-artist** | ✅ | F5a (RED_INVALID Kontrast via Large Text), F5b (Confirmed-Dimming ohne opacity), Token-konforme Farben (#c0392b, #d4a017, #7f8c8d) |

---

## TEST-SZENARIEN (10 — aktualisiert, in army-selection.test.ts)

> Alle bestehenden 10 Tests bleiben erhalten. Folgende Tests werden **geändert** oder **erweitert**:

1. **6 Roster-Cards** — unverändert ✅

2. **Kurz-Ansicht** — unverändert ✅

3. **Details — Commander + Budget** — unverändert ✅

4. **Unit-Tabelle** — unverändert ✅

5. **rosterOptions[]-Trace (GEÄNDERT):**
   - `appliedCount: 0` → Text enthält "geprüft, nicht gewählt" (NICHT "0×")
   - `appliedCount: 4` → Text enthält `4×: Bowmen (ordinary, 7pts) → Javelinmen (ordinary, 7pts) (+0 Pkt)`
   - `dateCondition: { after: -900 }` → Text enthält `ab 899 BC`
   - `dateCondition: { from: -2500 }` → Text enthält `ab 2500 BC`
   - `dateCondition: null` → KEIN Datumstext im Output
   - `data-option-source-type` / `data-option-target-type` korrekt gesetzt

6. **P1-Auswahl (ERWEITERT):**
   - `data-selection-state="selected"` + Gold-Border
   - **NEU:** `data-selection-marker="selected"` mit Text `✓ Ausgewählt` sichtbar
   - **NEU:** Marker bei `available`-Card `display:none`

7. **P1 bestätigt (GEÄNDERT):**
   - `data-selection-state="confirmed"`
   - **GEÄNDERT:** Kein `opacity: 0.6` auf Card → prüfen dass `style.opacity !== '0.6'`
   - **NEU:** `borderStyle` enthält `dashed` ODER `data-selection-marker="confirmed"` mit Text `✓ Bestätigt`
   - **NEU:** Card-Hintergrund dunkler als `available`-Cards
   - btn-change-p1 weiter sichtbar

8. **Start-Setup** — unverändert ✅

9. **Validation-Feedback (ERWEITERT):**
   - ⚠-Diagnostik bei invalid
   - **NEU:** Text-Style: `fontSize === '18.66px'` und `fontWeight === 'bold'` (Large-Text-Schwelle)
   - Versteckt bei valid

10. **Back-Button** — unverändert ✅

---

## ABHÄNGIGKEITEN

- **Type-Status:** `RosterOption` in `src/domain/types.ts` ist durch G2-TYPES-REWORK schema-konform mit `sourceProfile`/`targetProfile`-Objekten und `dateCondition: DateCondition | null` (`DateCondition = { after?: number; from?: number }`). UI verwendet echten Type — KEINE Type-Assertion, KEIN lokales Interface. `npm run typecheck` MUSS 0 Fehler zeigen.
- **Benötigt:** G2-D Original-Task (abgeschlossen, IST-Code vorhanden)
- **Sequentiell NACH:** types.ts-Fix (falls nötig) → dieser Rework
- **Benötigt von:** G2-E (main.ts Screen-Routing, dispatch-Verdrahtung)

---

## DEFINITION OF DONE

- [ ] `npm run typecheck` = 0 Fehler
- [ ] `npm test` = 100% grün (alle 10 Tests + alle bestehenden)
- [ ] `src/ui/army-selection.ts` ≤ 200 Z (ggf. interne Hilfsfunktion auslagern falls >200)
- [ ] `src/ui/__tests__/army-selection.test.ts` ≤ 200 Z
- [ ] F1: `optionRow()` verwendet `sourceProfile`/`targetProfile` (nicht `source`/`target`)
- [ ] F1: Data-Attribute `data-option-source-type`, `data-option-target-type`, `data-option-date`
- [ ] F2: `dateCondition` nie `[object Object]` — formatiert als `ab 899 BC` / `ab 2500 BC` / kein Text bei null
- [ ] F3: Test-Mocks verwenden `sourceProfile`/`targetProfile`-Objekte und `dateCondition`-Objekte
- [ ] F4: Textmarker `data-selection-marker` = `✓ Ausgewählt` | `✓ Bestätigt` | `(versteckt)`
- [ ] F5a: `validationFeedback`-Text ≥18.66px bold für #c0392b-Kontrast
- [ ] F5b: Confirmed-Card KEIN globales `opacity` — stattdessen `dashed border` + dunklerer Hintergrund + Textmarker
- [ ] F6: KEIN `addEventListener('keydown')`, KEIN `dispatch()`, KEIN `import { dispatch }`
- [ ] Kein Import von `main.ts` oder `game-state.ts` (außer Types + Selectors wie im Original)
- [ ] Keine neuen Dateien außerhalb ALLOWLIST
- [ ] Keine Änderung an `src/domain/types.ts`, `src/state/`, `src/engine/`, `src/main.ts`
- [ ] Gold-Highlight auf selektierter Card erhalten (F4-Textmarker ergänzt, nicht ersetzt)
- [ ] WCAG AA: Red-Text Large+Bold+⚠, Textmarker = non-color Indikator, confirmed ohne opacity-Dimming
- [ ] Alle bestehenden `data-testid`-Attribute erhalten (kein Breaking Change)
- [ ] Bestehende Tests aus G0/G1/G2-A/G2-B/G2-C/G2-D weiterhin grün
