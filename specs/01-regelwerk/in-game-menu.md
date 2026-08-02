# In-Game Menu — Spec

> **Zweck:** Definiert das ESC-Menue waehrend BATTLE: Fortsetzen, Speichern, Laden, Optionen, Aufgeben, Hauptmenue.
> **Quelle:** Game-Flow Walkthrough 2026-07-20
> **Status:** V4 Draft

---

## 1. Erreichbarkeit

- **ESC** oeffnet Menue
- **ESC** (erneut) oder **[Fortsetzen]** schliesst Menue
- Spiel pausiert waehrend Menue offen:
  - Timer freeze
  - Kein Spielfeld-Input
  - Animationen pausiert

---

## 2. Menue-Aufbau

```
┌─────────────────────────────────────────┐
│  ╔═══════════════════════════════════╗   │
│  ║         IN-GAME MENU              ║   │
│  ╠═══════════════════════════════════╣   │
│  ║                                   ║   │
│  ║  [ Fortsetzen ]                   ║   │
│  ║  [ Speichern ]                    ║   │
│  ║  [ Laden ]                        ║   │
│  ║  [ Optionen ]                     ║   │
│  ║  [ Aufgeben / Neues Spiel ]       ║   │
│  ║  [ Zum Hauptmenue ]               ║   │
│  ║                                   ║   │
│  ╚═══════════════════════════════════╝   │
└─────────────────────────────────────────┘
```

---

## 3. Menue-Eintraege

### 3.1 Fortsetzen

- Schliesst Menue, Spiel laeuft weiter
- Hotkey: ESC

### 3.2 Speichern

- Speichert aktuellen `GameState` als JSON
- Inhalt: kompletter State (Einheiten, Commander, Turn, Phase, RNG-Seed)
- Speicherort: Datei-Dialog (Browser) oder localStorage (mit Dateiname-Vorschlag `adg_save_[datum].json`)
- Bestaetigung: "Spiel gespeichert." Toast

### 3.3 Laden

- Oeffnet Datei-Dialog zum Laden einer `.json`-Save-Datei
- Validiert Save-Datei (Schema-Check)
- Bei Erfolg: State geladen, Spiel fortgesetzt
- Bei Fehler: "Ungueltige Save-Datei." Meldung

### 3.4 Optionen

- Oeffnet Options-Overlay (siehe `V3.5-options-screen-spec.md`)
- Im Unterschied zum START-Options-Overlay: Kein [Speichern]/[Abbrechen], Aenderungen gelten sofort
- Enthaelt zusaetzlich: "Ghost-Anzeige ein/aus" Toggle
- Optionen werden in localStorage persistiert
- [Zurueck] schliesst Overlay, kehrt zum In-Game Menu zurueck

### 3.5 Aufgeben / Neues Spiel

- Bestaetigungs-Dialog: "Wirklich aufgeben? Das Spiel wird als Niederlage gewertet."
- [Ja, aufgeben] → Victory-Screen fuer Gegner, dann START
- [Abbrechen] → Zurueck zum In-Game Menu

### 3.6 Zum Hauptmenue

- Bestaetigungs-Dialog: "Zum Hauptmenue ohne zu speichern? Ungespeicherter Fortschritt geht verloren."
- [Ja, ohne Speichern] → START
- [Abbrechen] → Zurueck zum In-Game Menu
- Keine Victory-Wertung (kein Sieger)

---

## 4. Technische Anforderungen

| # | Anforderung | Typ |
|---|-----------|-----|
| M1 | ESC oeffnet/schliesst Menue (Toggle) | MUSS |
| M2 | Spiel-State friert ein waehrend Menue offen | MUSS |
| M3 | Save enthaelt kompletten GameState inkl. RNG-Seed | MUSS |
| M4 | Save-Datei wird vor Laden auf Schema-Konformitaet geprueft | MUSS |
| M5 | Aufgeben und Hauptmenue haben Bestaetigungs-Dialog | MUSS |
| M6 | Optionen gelten sofort (kein explizites Speichern) | MUSS |

---

## 5. Product Facts (abzuleiten)

| # | factId | Inhalt |
|---|--------|--------|
| 1 | `product.in-game-menu.trigger` | ESC Toggle, Spiel pausiert |
| 2 | `product.in-game-menu.layout` | 6 Eintraege in vertikaler Liste |
| 3 | `product.in-game-menu.save` | GameState JSON, RNG-Seed inkludiert |
| 4 | `product.in-game-menu.load` | Datei-Dialog, Schema-Validierung |
| 5 | `product.in-game-menu.options` | Options-Overlay, sofortige Anwendung |
| 6 | `product.in-game-menu.surrender` | Bestaetigungs-Dialog → Victory-Screen Gegner |
| 7 | `product.in-game-menu.main-menu` | Bestaetigungs-Dialog → START ohne Speichern |
