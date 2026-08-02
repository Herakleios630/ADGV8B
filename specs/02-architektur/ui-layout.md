# UI-Layout – Bildschirm-Aufteilung und Programm-Flow

> **Definiert die verbindliche Bildschirm-Aufteilung, das Panel-System, den Startbildschirm**
> **und den Programm-Flow vom Programmstart bis zum Spielende.**

## Bildschirm-Aufteilung (Battlefield-Ansicht)

┌──────────────────────────────────────────────────────────┐
│ TOP BAR (immer sichtbar, ~48px)                           │
│ [☰ Menu] [Phase: Movement ⏺ Corps 2/3] [P1 🔵] [↩ Undo] │
├────────────┬──────────────────────────────┬──────────────┤
│ ◀────────▶ │                              │ ◀────────▶  │
│ LEFT       │      BATTLEFIELD             │ RIGHT       │
│ PANEL      │      (Canvas oder DOM)       │ PANEL       │
│ (350px)    │                              │ (300px)     │
│            │  ┌──────────────────┐       │            │
│ Aktionen:  │  │                  │       │ Info:      │
│            │  │   ⚔️ Units       │       │            │
│ [Advance]  │  │                  │       │ Einheit:   │
│ [Wheel]    │  │   🏕️ Terrain    │       │ Name/Stats │
│ [Slide]    │  │                  │       │            │
│ [Charge]   │  │   🔴 Overlays   │       │ CP: ●●○○○  │
│ [Stay]     │  │                  │       │ Status: OK │
│            │  │                  │       │            │
│ [Confirm]  │  │                  │       │ Phase:     │
│ [Cancel]   │  │                  │       │ Movement   │
│            │  │                  │       │ 2/3 done   │
├────────────┴──────────────────────────────┴──────────────┤
│ BOTTOM BAR (immer sichtbar, ~32px)                       │
│ [i] Unit 5: Advance 2.4 UD  |  Hotkeys: 1-5 Corps        │
└──────────────────────────────────────────────────────────┘

## Panel-Definitionen

### Top Bar
- **Immer sichtbar**, fixiert am oberen Rand
- **Inhalt** (von links nach rechts):
  - ☰ Menu-Button (öffnet Dropdown mit: Optionen, Szenario laden, Zurück zum Start)
  - Phasen-Anzeige: "Phase: Movement ⏺ Corps 2/3"
  - Spieler-Anzeige: "P1 🔵" oder "P2 🔴"
  - ↩ Undo-Button
- **Höhe**: 48px
- **Hintergrund**: neutral, abgesetzt vom Battlefield

### Left Panel
- **Standardmäßig sichtbar**, kann eingeklappt werden
- **Breite**: 350px (eingeklappt: 0px)
- **Toggle**: Pfeil-Button am rechten Rand des Panels (◀/▶)
- **Inhalt**: NUR die Aktionen der aktuellen Phase
  - Movement: Advance, Wheel, Slide, Charge, Stay → dann Confirm/Cancel
  - Shooting: Select Shooter → Select Target → Shoot → Confirm
  - Melee: Select Fight → Roll → OK
  - Setup: Terrain-Platzierung, Deployment-Schritte
- **Keine** Status-Infos, **keine** Einheiten-Details – das ist im Right Panel

### Right Panel
- **Standardmäßig sichtbar**, kann eingeklappt werden
- **Breite**: 300px (eingeklappt: 0px)
- **Toggle**: Pfeil-Button am linken Rand des Panels (▶/◀)
- **Inhalt**: NUR Kontext-Informationen (read-only)
  - Ausgewählte Einheit: Name, Typ, Bewegungswerte, Kampfwerte
  - CP-Status: Pips-Anzeige, verfügbare/ausgegebene CP
  - Commander-Info: Name, Qualität, Reichweite
  - Phasen-Fortschritt: welche Corps sind schon aktiv/finished
- **Keine** Aktionen, **keine** Buttons – das ist im Left Panel

### Bottom Bar
- **Immer sichtbar**, fixiert am unteren Rand
- **Höhe**: 32px
- **Inhalt**: Letzte Log-Meldung (links), Hotkey-Hinweise (rechts)
- **Stil**: dezent, kleine Schrift, unaufdringlich

### Battlefield – Canvas-Layer-Architektur

**Rendering**: 4 übereinanderliegende Canvas-Layer (NICHT ein Canvas pro Einheit!)

```
┌─────────────────────────────────────────┐
│ Canvas Layer 4: Overlays                 │ ← ZOC, Range, Ghosts, Charge-Korridor
│ (transparent, Maus-Events durchlassen)   │
├─────────────────────────────────────────┤
│ Canvas Layer 3: Units                    │ ← Einheiten-Tokens (NATO-Symbole)
│ (Hit-Testing für Klicks)                 │
├─────────────────────────────────────────┤
│ Canvas Layer 2: Terrain                  │ ← Gelände-Stücke, Camps, Roads
│ (statisch nach Setup)                    │
├─────────────────────────────────────────┤
│ Canvas Layer 1: Background               │ ← Grid, Battlefield-Hintergrund
│ (statisch, einmal gerendert)             │
└─────────────────────────────────────────┘
```

**Warum 4 Layer statt "ein Canvas pro Einheit"?**
- 200 Einheiten = 200 Canvas-Elemente = 200 `getContext('2d')` = teuer
- 4 Layer = konstante Komplexität unabhängig von Einheitenzahl
- Layer 1+2 sind statisch und werden nur bei Zoom/Pan neu gerendert
- Layer 3 wird selektiv aktualisiert (nur bewegte Einheiten, via Pub/Sub)
- Layer 4 wird bei jeder Mausbewegung (Preview) neu gerendert

### Layer-Details

| Layer | Render-Trigger | Update-Frequenz |
|-------|---------------|-----------------|
| **Background** | Initial, Zoom-Change, Pan | Selten |
| **Terrain** | Setup-Phase, Szenario-Load | Selten |
| **Units** | Pub/Sub (State-Change), Animation-Frame | Bei Bewegung, bis 60fps |
| **Overlays** | Mouse-Move (Preview), Toggle (ZOC/Range) | Bei Interaktion |

### Hit-Testing Strategie

```ts
// src/ui/battlefield.ts

// Klicks landen auf dem Units-Layer (Layer 3)
canvasUnits.addEventListener('click', (event) => {
  const worldPos = screenToWorld(event.offsetX, event.offsetY, viewport);
  const unitId = hitTestUnits(worldPos, units, spatialGrid);
  if (unitId) {
    dispatch({ type: 'SELECT_UNIT', unitId });
  }
});

// Right-Click = Deselect
canvasUnits.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  dispatch({ type: 'DESELECT_UNIT' });
});
```

### Spatial Grid für Hit-Testing

Das Spatial Grid aus Phase 1 wird auch für Hit-Testing verwendet:
- `grid.getUnitsNear(worldX, worldY, 0.5)` → nur Einheiten in der Nähe prüfen
- Exakter Hit-Test: `isPointInRotatedRectangle(point, unitPose, unitBase)`

### Canvas vs DOM (Entscheidung)

| Bereich | Technologie | Grund |
|---------|------------|-------|
| **Battlefield** | 4-Layer Canvas | Performance bei 200 Einheiten, Rotation/Transformation |
| **Left/Right Panel** | DOM | Formulare, Buttons, Accessibility |
| **Top/Bottom Bar** | DOM | Navigation, Status-Anzeige |
| **Dialogs/Modals** | DOM | Formulare, Tabellen (Combat Breakdown) |
| **Overlays (Debug)** | Canvas Layer 4 | Muss mit Battlefield-Koordinaten synchron sein |

### i18n-Infrastruktur

```ts
// src/ui/i18n/types.ts
type Locale = 'de' | 'en';
type TranslationKey = string; // z.B. 'phase.movement.title'

// src/ui/i18n/de.ts
export const de: Record<TranslationKey, string> = {
  'phase.movement.title': 'Bewegung',
  'phase.shooting.title': 'Fernkampf',
  'unit.advance.action': 'Vorrücken',
  // ...
};

// src/ui/i18n/index.ts
export function t(key: TranslationKey, locale: Locale = 'de'): string {
  return translations[locale][key] ?? key;
}
```

- **KEINE** hartkodierten deutschen Strings in UI-Funktionen
- Engine-Funktionen geben `DiagnosticEntry.code` aus, UI mappt auf `t(code)`
- Sprachwechsel ohne Reload

## Panel-Verhalten

### Collapsible Panels
- Beide Panels (Left, Right) sind **unabhängig** ein- und ausklappbar
- Pfeil-Button am inneren Rand des jeweiligen Panels
- Animation: Slide (ca. 200ms)
- Panel-State wird in den Game-State gespeichert (serialisierbar)
- Wenn beide Panels eingeklappt sind → Battlefield nutzt den ganzen Bildschirm
- Mini-Status-Indikatoren in der Top Bar, wenn Panels eingeklappt sind:
  - Kleine CP-Pips (●○○○○)
  - Kleines Phasen-Icon (⏺)
  - Kleine Einheiten-Info (bei Selektion)

### Responsive Verhalten
- **Desktop-First** (Mindestbreite: 1024px)
- Kein Mobile-Support in Phase 1–8
- Mobile-Ansatz in später Phase (P16+): Panels über Battlefield als Overlay

## Startbildschirm

┌──────────────────────────────────────────┐
│                                          │
│           ART DE LA GUERRE               │
│              ONLINE V2                   │
│                                          │
│         [Neues Spiel]                    │
│         [Szenario laden]                 │
│         [Optionen]                       │
│                                          │
│         ─────────────────                │
│         Letzte Szenarien:                │
│         • Charge Drill (gestern)         │
│         • Melee Drill (vorgestern)       │
│                                          │
└──────────────────────────────────────────┘

### Startbildschirm-Elemente
- **Titel**: "Art de la Guerre" (groß, zentriert)
- **Buttons** (vertikal, zentriert):
  - "Neues Spiel" → Spiel-Setup (Armeen wählen, Format)
  - "Szenario laden" → Szenario-Builder-Ansicht
  - "Optionen" → Optionen-Bildschirm
- **Letzte Szenarien** (unter einer Trennlinie): Max. 5 Einträge
  - Name + Datum
  - Klickbar → direktes Laden

## Options-Bildschirm

┌──────────────────────────────────────────┐
│ Optionen                    [← Zurück]   │
│                                          │
│ Spieler 1 Farbe:  [Rot     ▾]           │
│ Spieler 2 Farbe:  [Blau    ▾]           │
│                                          │
│ Regel-Erklärungen:                       │
│ ○ Minimal (nur Ergebnis)                 │
│ ● Standard (Modifier-Liste)              │
│ ○ Vollständig (mit Regel-Zitaten)        │
│                                          │
│ Sprache: [Deutsch ▾]                     │
│                                          │
│ [Speichern]                              │
└──────────────────────────────────────────┘

### Optionen-Elemente
- **Player-Farben**: Dropdown (Rot, Blau, Grün, Gelb, etc.)
- **Regel-Erklärungen**: Radio-Buttons
  - Minimal: Zeigt nur das Ergebnis (z.B. "3 Treffer")
  - Standard: Zeigt Modifier-Liste (z.B. "Range +1, Cover -1 → 3 Treffer")
  - Vollständig: Mit Regel-Zitaten (z.B. "Range +1 (p.56 §RangeBonus)")
- **Sprache**: Dropdown (Deutsch, English)
- **Speichern**: Persistiert in localStorage

## Programm-Flow

### Vom Start zum Spiel

Startbildschirm
├── [Neues Spiel]
│   ├── Armee wählen (P1) → Armee-Liste aus data/
│   ├── Armee wählen (P2)
│   ├── Format wählen (Standard 200)
│   └── → Setup-Phase
├── [Szenario laden]
│   ├── Liste der gespeicherten Szenarien
│   └── → Direkt ins Spiel (vorkonfigurierte Einheiten)
└── [Optionen]
    ├── Spieler-Farben, Regel-Erklärungen, Sprache
    └── → Zurück zum Start

### Spiel-Phasen-Zyklus

Setup-Phase
├── Terrain-Platzierung (Spieler 1, dann Spieler 2)
├── Battle Plan (privat, per Spieler)
├── Deployment (Einheiten platzieren)
└── → Battle-Phase

Battle-Phase (pro Spieler-Sequenz)
├── Pro Corps (Movement, Charge, Rally)
├── Shooting (beide Spieler)
├── Melee (alle Kontakte)
├── Rout + Pursuit
├── Nächste Sequenz
└── → Ergebnis

Ergebnis
├── Sieg/Niederlage/Unentschieden
├── Armee-Kohäsion, Verluste
└── → Zurück zum Start

## UI-Regeln (unumstößlich)

1. **Kein UI-Element entscheidet über Spielregeln.** Jede Anzeige von "legal/illegal" kommt aus der Engine.
2. **Panel-Inhalte sind phasen-abhängig.** Die Left Panel zeigt NUR die Aktionen der aktuellen Phase.
3. **Battlefield-Overlays sind temporär.** ZOC, Range, Ghosts – immer von Engine-Daten gesteuert, nie selbst berechnet.
4. **Alle UI-Texte sind in einer zentralen Datei** (`src/ui/i18n/de.js`), nicht hartkodiert.

---

## V4-Ergaenzungen (Game-Flow Walkthrough 2026-07-20)

### Ghost-Anzeige (Drag-Vorschau)

Bei Drag-and-Drop (Movement, Charge, Evade) wird eine Ghost-Einheit gerendert:

- **Gruen**: Legale Position
- **Rot**: Illegale Position (ZOC-Blockade, Hindernis, ausserhalb Range)
- **Schrittweise**: Bei komplexen Bewegungen (Evade) zeigt die Engine den Pfad schrittweise als Ghost mit Erklaehrungstext:
  - "Reorientierung (180°): kostenlos (§4)"
  - "Direction Wheel: -0.3 UD (optional)"
  - "Adjusted Distance: D6=3 → 4 UD"
  - "Slide um Hindernis: -0.5 UD"
- Render-Layer: Über Battlefield, unter UI-Panels
- Toggle: Optionen → "Reduced Motion" deaktiviert Ghost (sofortiger Snap)

### In-Game Menu (ESC)

Bei ESC waehrend BATTLE:

```
┌─────────────────────────────────────────┐
│  ╔═══════════════════════════════════╗   │
│  ║         IN-GAME MENU              ║   │
│  ╠═══════════════════════════════════╣   │
│  ║  [Fortsetzen]                     ║   │
│  ║  [Speichern]                      ║   │
│  ║  [Laden]                          ║   │
│  ║  [Optionen]                       ║   │
│  ║  [Aufgeben / Neues Spiel]         ║   │
│  ║  [Zum Hauptmenue]                 ║   │
│  ╚═══════════════════════════════════╝   │
└─────────────────────────────────────────┘
```

- Spiel pausiert waehrend Menue offen (Timer freeze, kein Input)
- Save = kompletter GameState als JSON (inkl. RNG-Seed)
- "Aufgeben" und "Zum Hauptmenue" mit Bestaetigungs-Dialog
- ESC schliesst Menue (= Fortsetzen)

Detaillierte Spec: `specs/03-game-flow/in-game-menu.md`

### Rechtsklick-Tooltips

Rechtsklick auf Einheit oder UI-Element → Popup mit Fact-Statement:

```
Rechtsklick auf [Rally]-Button:
┌──────────────────────────────────────────┐
│  Rally — command-and-cp.md §3.1          │
│                                          │
│  "Rally tests are made by rolling 1D6.  │
│   If successful, the unit regains        │
│   one cohesion point."                   │
│                                          │
│  Target: 3+ (>4 UD vom Feind)            │
│          4+ (≤4 UD)                       │
│          5+ (Commander engaged)           │
│                                          │
│  300DPI Z.3236-3240                      │
└──────────────────────────────────────────┘
```

- Rechtsklick auf eigene Einheit → Profil (Typ, Qualitaet, Cohesion, Bewegung)
- Rechtsklick auf gegnerische Einheit → oeffentliche Infos (Typ, Status)
- Feature-Gate: ab G4 (Movement) — Tooltips benötigen Units auf dem Canvas

Detaillierte Spec: `specs/03-game-flow/tooltips.md`