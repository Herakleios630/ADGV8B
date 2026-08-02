# Ghost Animation — Spec

> **Zweck:** Definiert die Ghost-Vorschau fuer Drag-and-Drop (Movement, Charge, Evade) mit schrittweiser Erklaerung als Lern-Tool.
> **Quelle:** Game-Flow Walkthrough 2026-07-20
> **Status:** V4 Draft

---

## 1. Grundprinzip

Ghost = visuelle Vorschau einer Bewegung VOR der Ausfuehrung.

- **Gruen:** Legale Position
- **Rot:** Illegale Position
- **Schrittweise:** Bei komplexen Bewegungen zeigt die Engine den Pfad mit Erklaerungstext
- **Lern-Tool:** Jeder Schritt hat eine kurze Begruendung (keine reine Visualisierung)

---

## 2. Ghost-Typen

### 2.1 Movement Ghost

Beim Ziehen einer Einheit:
- Ghost-Einheit (durchsichtig) am Mauszeiger
- Pfad-Linie von Start zu Ghost-Position
- Distanz-Anzeige: "3.2 / 4 UD"
- Bei Gruppen: Alle Einheiten als Ghost
- Gruen wenn: Innerhalb Movement Allowance, keine ZOC-Blockade, legales Terrain
- Rot wenn: Ausserhalb Range, ZOC-Blockade, illegales Terrain

### 2.2 Charge Ghost

- Ghost-Linie vom Charger zum Target
- Anzeige: "Charge: 4 UD (MA=4)"
- Target-Highlight: Blau wenn erreichbar, Grau wenn nicht
- Bei Evade: Ghost zeigt Evade-Pfad DES ZIELS (nicht des Chargers)

### 2.3 Evade Ghost (Schrittweise)

Komplexeste Ghost-Animation. Zeigt den kompletten Evade-Pfad Schritt fuer Schritt:

```
┌──────────────────────────────────────────────┐
│  EVADE-VORSCHAU                               │
│                                              │
│  1. Reorientierung (180°)         kostenlos   │
│     [Ghost dreht sich]                        │
│     "Front-Charge → Half-Turn, §4"            │
│                                              │
│  2. Direction Wheel               -0.3 UD     │
│     [Ghost wheelt]                            │
│     "Entlang Charge-Richtung, optional"       │
│                                              │
│  3. Adjusted Distance (D6=3)       4.0 UD     │
│     [Ghost faehrt geradeaus]                  │
│     "Normal Movement (D6 3-4)"                │
│                                              │
│  4. Slide um Hindernis            -0.5 UD     │
│     [Ghost slidet]                            │
│     "≤1 UD Slide, minimale Geometrie"         │
│                                              │
│  5. Catch-Check                               │
│     [Vergleich: Charger-Reichweite vs Evade]  │
│     "Charger: 4.5 UD > Evade: 3.2 UD → SAFE" │
│                                              │
│  Gesamt: 3.2 UD Evade-Distanz                 │
│  Catch: NEIN ✅                               │
│                                              │
│                        [Evade ausfuehren]      │
└──────────────────────────────────────────────┘
```

**Reihenfolge der Schritte (aus evade.md §3.1):**
1. Reorientierung (kostenlos) — blau
2. Direction Wheel (optional, Distanzabzug) — orange
3. Adjusted Distance (D6-Wurf) — gruen
4. Obstacle Avoidance (Slide/Wheel) — orange
5. Catch-Check — gruen/rot
6. Light Troops End-Half-Turn (kostenlos) — blau

Jeder Schritt hat:
- Farbe (blau=kostenlos, orange=optional mit Kosten, gruen=Pflicht)
- Kurze Begruendung als Tooltip
- Live-Distanz-Update

---

## 3. Technische Anforderungen

| # | Anforderung | Typ |
|---|-----------|-----|
| G1 | Ghost rendert auf dediziertem Canvas-Layer ueber Battlefield | MUSS |
| G2 | Gruen/Rot basierend auf Engine-Validierung (nicht UI-Logik) | MUSS |
| G3 | Schrittweise Evade-Anzeige mit Engine-berechneten Werten | MUSS |
| G4 | Jeder Schritt hat Tooltip mit Begruendung + @rule-Quelle | MUSS |
| G5 | Reduced Motion deaktiviert Ghost (sofortiger Snap) | MUSS |
| G6 | Distanz-Anzeige immer sichtbar (z.B. "3.2 / 4 UD") | SOLL |
| G7 | Ghost-Pfad als gestrichelte Linie | SOLL |

---

## 4. Reduced Motion

Options → Accessibility → Reduced Motion = ON:
- Ghost wird UEBERSPRUNGEN
- Einheit springt direkt zur Zielposition (Snap)
- Kein Schritt-fuer-Schritt, kein Pfad, keine Animation
- Tooltips weiterhin verfuegbar bei Rechtsklick

---

## 5. Product Facts (abzuleiten)

| # | factId | Inhalt |
|---|--------|--------|
| 1 | `product.ghost.movement` | Drag-Vorschau fuer normale Bewegung |
| 2 | `product.ghost.charge` | Charge-Pfad + Target-Highlight |
| 3 | `product.ghost.evade` | Schrittweise Evade-Vorschau mit Engine-berechneten Werten |
| 4 | `product.ghost.colors` | Gruen=legal, Rot=illegal, Blau=kostenlos, Orange=optional |
| 5 | `product.ghost.step-tooltips` | Jeder Schritt mit @rule-Begruendung |
| 6 | `product.ghost.reduced-motion` | Reduced Motion = Snap statt Ghost |
| 7 | `product.ghost.canvas-layer` | Dedizierter Canvas-Layer ueber Battlefield |
