# Options Screen — Spezifikation

**Status:** Draft | **Basis:** User-Vision + V2 ui-layout.md (minimal) + V3 options-overlay Card

---

## 1. Erreichbarkeit

```
START → [Options] → OPTIONS OVERLAY
                   → Einstellungen ändern → [Speichern] → START
                   → [Abbrechen] → START (ohne Speichern)
```

Overlay: Rendert ÜBER dem START-Screen, nicht als eigener Screen. Schließt mit Speichern/Abbrechen.

---

## 2. Bildschirm-Aufteilung

```
┌──────────────────────────────────────┐
│         ⚙️ OPTIONS                    │
│                                      │
│  PLAYER                               │
│  ┌──────────────────────────────────┐│
│  │ Player Name: [_______________]   ││
│  │ Player Color: [Rot 🔴 ▾]         ││
│  │   🔴 Rot  🔵 Blau  🟢 Grün       ││
│  │   🟡 Gelb  🟣 Lila  ⚪ Weiß      ││
│  └──────────────────────────────────┘│
│                                      │
│  DISPLAY                              │
│  ┌──────────────────────────────────┐│
│  │ [x] Grid anzeigen                ││
│  │ [x] Einheiten-Labels             ││
│  │ [ ] Vignette-Effekt              ││
│  │ Zoom-Stufe: [100% ▾]             ││
│  └──────────────────────────────────┘│
│                                      │
│  ACCESSIBILITY                        │
│  ┌──────────────────────────────────┐│
│  │ Color-Blind Mode: [None ▾]       ││
│  │   None / Protanopia / Deuteranopia│
│  │   / Tritanopia                    ││
│  │ [x] Reduced Motion               ││
│  │ [x] Keyboard Navigation          ││
│  │ [x] Screenreader Labels          ││
│  └──────────────────────────────────┘│
│                                      │
│  LANGUAGE                             │
│  ┌──────────────────────────────────┐│
│  │ Sprache: [English ▾]             ││
│  │   (Deutsch — i18n-Gerüst vorhanden)││
│  └──────────────────────────────────┘│
│                                      │
│  SOUND (v2)                           │
│  ┌──────────────────────────────────┐│
│  │ Master Volume: [▓▓▓▓▓░░░] 70%   ││
│  │ Music: [▓▓▓░░░░░] 30%           ││
│  │ SFX:   [▓▓▓▓▓▓░░] 80%           ││
│  └──────────────────────────────────┘│
│                                      │
│         [Speichern]  [Abbrechen]     │
└──────────────────────────────────────┘
```

---

## 3. Sektionen im Detail

### 3.1 PLAYER

| Feld | Typ | Default | Persistenz |
|------|-----|---------|------------|
| Player Name | Text (max 24 Zeichen) | "Player 1" | localStorage |
| Player Color | Radio-Buttons (6 Farben) | Rot (#c0392b) | localStorage |

**Farben (Player-Color-Palette):**
| Farbe | Hex | Name |
|-------|-----|------|
| Rot | #c0392b | Rot |
| Blau | #2980b9 | Blau |
| Grün | #27ae60 | Grün |
| Gelb | #d4a017 | Gelb |
| Lila | #8e44ad | Lila |
| Weiß | #ecf0f1 | Weiß |

Die gewählte Farbe wird als **Border-Color um die Unit-Base** verwendet.

### 3.2 DISPLAY

| Feld | Typ | Default | Persistenz |
|------|-----|---------|------------|
| Grid anzeigen | Checkbox | On | localStorage |
| Einheiten-Labels | Checkbox | On | localStorage |
| Vignette-Effekt | Checkbox | Off | localStorage |
| Zoom-Stufe | Dropdown (50%, 75%, 100%, 125%, 150%) | 100% | localStorage |

### 3.3 ACCESSIBILITY

| Feld | Typ | Default | Persistenz |
|------|-----|---------|------------|
| Color-Blind Mode | Dropdown | None | localStorage |
| Reduced Motion | Checkbox | Off | localStorage |
| Keyboard Navigation | Checkbox | On | localStorage |
| Screenreader Labels | Checkbox | On | localStorage |

**Reduced Motion**: Deaktiviert Ghost-Animationen. Einheiten springen (snap) statt zu sliden.

### 3.4 LANGUAGE

| Feld | Typ | Optionen | Default |
|------|-----|----------|---------|
| Sprache | Dropdown | English (aktiv), Deutsch (ausgegraut, i18n-Gerüst vorhanden – Übersetzung ausstehend) | English |

i18n-System bereits als Gerüst implementiert (siehe ui-layout.md §i18n). Nur `en.ts` befüllt. `de.ts` leer.

### 3.5 SOUND (v2, deferred für v1)

| Feld | Typ | Range |
|------|-----|-------|
| Master Volume | Slider | 0-100% |
| Music | Slider | 0-100% |
| SFX | Slider | 0-100% |

**V1-Entscheidung:** Sound-Sektion ausgegraut mit Tooltip "Coming in v2". Die Slider sind sichtbar aber nicht interaktiv.

---

## 4. Persistenz

Alle Einstellungen werden in `localStorage` gespeichert:

```typescript
interface GameSettings {
  playerName: string;
  playerColor: string;
  showGrid: boolean;
  showUnitLabels: boolean;
  showVignette: boolean;
  zoomLevel: number;
  colorBlindMode: 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia';
  reducedMotion: boolean;
  keyboardNav: boolean;
  screenreaderLabels: boolean;
  language: 'en';
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
}
```

- **Speichern**: Bei Klick auf [Speichern] → `localStorage.setItem('adg-v3-settings', JSON.stringify(settings))`
- **Laden**: Bei App-Start → `localStorage.getItem('adg-v3-settings')` → Defaults für nicht-gespeicherte Werte
- **Keine** Server-Persistenz (lokal only)

---

## 5. Product Facts (abzuleiten)

| # | factId | Inhalt |
|---|--------|--------|
| 1 | `product.options.layout` | Overlay-Aufteilung, Sektionen-Reihenfolge |
| 2 | `product.options.player` | Name, Farbe, Persistenz |
| 3 | `product.options.display` | Grid, Labels, Vignette, Zoom |
| 4 | `product.options.accessibility` | Color-Blind, Motion, Keyboard, Screenreader |
| 5 | `product.options.language` | EN aktiv, DE deferred, i18n-Gerüst |
| 6 | `product.options.persist` | localStorage Schema, Defaults |
