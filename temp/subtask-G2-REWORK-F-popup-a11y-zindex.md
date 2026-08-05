@gate: G2
@subtask: G2-REWORK-F
@version: 1
@generated: 2026-08-04
@profile: UI_PRODUCT

# Subtask: Popup A11y-Fix (Message + z-index-Layer) + Tests

## SPEC_BRIEF
@source INTERACTION_BRIEF_G2.md §POPUP-ZUSTAENDE #3 (Summary-Message), §POPUP-GRUNDATTRIBUTE (aria-describedby verweist auf popup-message) | AGENTS.md I13 (data-testid) | src/main.ts Z.94 (Toast z-index: 1000 als Referenz fuer Layer-Konvention)

## ERWARTETE AENDERUNGEN

### 1. Summary `message` nicht leer (aria-describedby)
- **Datei:** `src/ui/popup-manager.ts`
- **Zeile 70:** `message: ''` → ersetzen durch kombinierte Text-Zusammenfassung beider Roster-Namen:
  ```ts
  message: `${p1Name} — 200 Punkte, 3 Corps | ${p2Name} — 200 Punkte, 3 Corps`,
  ```
- Grund: `aria-describedby="popup-message-{id}"` verweist auf ein `<p>`-Element, das aktuell leer ist. Screenreader erhalten keinen Summary-Inhalt. Die summaryP1/summaryP2-Divs sind zusaetzliche visuelle Elemente — `popup-message` ist der A11y-Text-Kanal.
- `army-validation-error` (Z.76–80): message bereits sinnvoll (Diagnostik-Text joined). KEINE Aenderung.
- `setup-handoff`-Popup wird NICHT in resolvePopupState erzeugt, sondern transient im event-handler (GATE_PLAN_G2.md Z.278–284). Message dort ist `'Armeen bestätigt. Setup beginnt.'` → bereits sinnvoll. KEINE Aenderung noetig.
- `army-selection-p1`/`army-selection-p2`: messages bereits sinnvoll. KEINE Aenderung.

### 2. Popup z-index ueber Toast-Schicht (Layer-Konvention)
- **Toast-Referenz:** `src/main.ts` Z.94 — Toast `.toast-hint` hat `z-index: 1000`.
- **Datei:** `src/ui/popup-manager.ts` Zeilen 30–33
- Aenderungen (nur Zahlen + @source-Kommentare):
  - `MODAL_WRAPPER_STYLE` (Z.30): `z-index:100` → `z-index:1100` (+ `@source src/main.ts Z.94 Toast z-index:1000 → Popup muss darueber liegen`)
  - `OVERLAY_STYLE` (Z.31): `z-index:99` → `z-index:1099` (+ `@source src/main.ts Z.94 → Overlay eine Schicht unter Wrapper/Panel`)
  - `PANEL_STYLE` (Z.33): `z-index:100` → `z-index:1100` (+ `@source INTERACTION_BRIEF_G2.md §POPUP-GRUNDATTRIBUTE → Panel auf gleicher Ebene wie Wrapper`)
- Layer-Konvention (dokumentiert im Code):
  - Toast: 1000
  - Popup-Overlay: 1099
  - Popup-Wrapper + Panel: 1100
- Zwei Aenderungen an bestehenden Test-Assertions (siehe unten).

## ERWARTETE DATEIEN

| Datei | Typ | Aenderung |
|-------|-----|-----------|
| `src/ui/popup-manager.ts` | AENDERN | message (Z.70) + z-index (Z.30–33) — insgesamt ~5 Zeilen geaendert/ersetzt |
| `src/ui/__tests__/popup-manager.test.ts` | AENDERN | Neue Tests + Update bestehender Tests mit message/z-index-Assertions |

## ERWARTETE EXPORTE/SCHLUESSEL

- `resolvePopupState` — `army-selection-summary`-Fall: `message` nun nicht-leer
- `showPopup` — z-index-Werte 1099/1100 statt 99/100
- Keine neuen Exports. Keine Signatur-Aenderungen.

## ERLAUBTE NEBENPRODUKTE

- Keine (keine neuen Dateien ausser Test-Ergaenzungen in bestehendem Test-File)

## ALLOWLIST (exakte Pfade)

- `src/ui/popup-manager.ts`
- `src/ui/__tests__/popup-manager.test.ts`

## TEST-SZENARIEN

### Neue Tests in `popup-manager.test.ts`
(a) `resolvePopupState` Summary-Fall: `config.message` ist nicht leer und enthaelt beide Roster-Namen + "200 Punkte, 3 Corps"
(b) Summary-Popup DOM: `popup-message`-Element enthaelt Text (nicht leer)
(c) Modal-Wrapper hat `style` mit `z-index: 1100` (nach showPopup)
(d) Overlay hat `style` mit `z-index: 1099` (nach showPopup)
(e) Panel hat `style` mit `z-index: 1100` (nach showPopup)

### Anzupassende bestehende Tests
- Test 8 (Z.96–104): `expect(config?.message).not.toBe('')` oder konkrete Text-Assertion hinzufuegen
- Test 11 (Z.120–128): `message: ''` im showPopup-Aufruf → `message: 'Assyrian Army — 200 Punkte, 3 Corps | Bedouin Army — 200 Punkte, 3 Corps'` (Sync mit resolvePopupState-Output)

## FEATURES (2)

1. **A11y-Fix: Summary-Message + z-index-Layer** — `resolvePopupState` setzt message auf zusammengesetzten Text beider Roster; z-index-Werte 1099/1100 dokumentiert nach Layer-Konvention (Toast=1000 Referenz)
2. **Tests ergaenzen** — Neue Test-Assertions fuer message + z-index; bestehende summary-Tests synchronisieren

## DATEIGROESSEN-PROGNOSE

| Datei | IST | Aenderung | Neu (Soll) | Limit | Status |
|-------|:---:|:---:|:---:|:---:|:---:|
| `src/ui/popup-manager.ts` | 189 | +5/−5 Z | **~194** | 200 | ✅ Unter Limit |
| `src/ui/__tests__/popup-manager.test.ts` | 149 | +30 Z | **~179** | 200 | ✅ Unter Limit |

## REVIEWER

- @code-reviewer (tsc, tests, 200-Z-Limit, data-testid/I13)
- @game-designer (gegen INTERACTION_BRIEF_G2.md §POPUP-ZUSTAENDE, §POPUP-GRUNDATTRIBUTE)
- @visual-artist (DOM/CSS — z-index-Layer, aria-describedby-Inhalt visuell korrekt)
- @rules-reviewer: NEIN (kein @rule factId)

## ABHAENGIGKEITEN

- Keine (eigenstaendiges Rework-Target; popup-manager.ts bereits vorhanden)
- Kann parallel zu G2-REWORK-G laufen (verschiedene Source-Dateien)
