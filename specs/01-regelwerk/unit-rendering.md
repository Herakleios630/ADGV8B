# Unit Rendering – Spec

> **Zweck:** Definiert das visuelle Erscheinungsbild der Einheiten auf dem Battlefield
> mit Canvas, NATO-Symbolen, Status-Balken und Cohesion-Anzeige.

## Source References

| Priorität | Quelle | Bereich |
|-----------|--------|---------|
| 1 | ADG Konzept (Nutzer) | Rendering-Design |
| 2 | `docs/spec/01-regelwerk/movement.md` | Status-Übergänge der Einheiten |
| 3 | `docs/source/pdf/Rules.pdf` | Base-Maße pro Truppentyp |

---

## 1. Rendering-Architektur

### 1.1 Multi-Canvas-System

Statt EINEM großen Canvas wird mit mehreren Canvases gearbeitet:

| Canvas | Anzahl | Beschreibung |
|--------|--------|-------------|
| **Hintergrund** | 1× | Battlefield-Grid + Basisfarbe (fest, nur bei Zoom/Pan neu) |
| **Terrain** | N× (0–10) | Pro Geländestück ein Canvas. Nach Setup-Phase mit Hintergrund verschmelzbar. |
| **Einheit** | 1× pro Unit | Jede Einheit hat eigenen Canvas = Base-Größe in Pixel. |
| **Commander** | 1× pro Cmd | Runde Base, überlappt Einheit. |
| **Overlay** | 1× | Selektion, ZOC, Messlinien, Gruppen-Rahmen, Debug (top-most). |

**Vorteil pro-Einheit-Canvas:**
- Rotation = CSS `transform: rotate(angle)` → Wheel/Quarter-Turn/Half-Turn ohne Neu-Rendern
- Bewegung = Canvas-Position ändern → kein Battlefield-Neuaufbau
- Gruppen-Wheel: Canvas-Inhalte in Gruppen-Canvas blitten, dann Gruppe rotieren
- Einfaches Drag & Drop

### 1.2 Zeichenreihenfolge (Z-Index)

```
Z 0: Hintergrund-Canvas (Grid + Basisfarbe)
Z 1: Terrain-Canvases (Hills, Woods, River, Coast, etc.)
Z 2: Einheiten-Canvases (Base + Symbol + Balken + Kreise)
Z 3: Commander-Canvases (runde Base, überlappt Einheit)
Z 4: Overlay-Canvas (Selektion, ZOC, Messlinien, Gruppen-Rahmen, Debug)
```

### 1.3 Gruppen-Canvas (optional, bei Gruppen-Bewegung)

Wenn eine Gruppe einen gemeinsamen Move (z.B. Group-Wheel) durchführt:
1. Einzel-Canvases der Mitglieder in Gruppen-Canvas blitten
2. Einzel-Canvases temporär ausblenden
3. Gruppen-Canvas rotieren/transformieren
4. Nach Move-Abschluss: Gruppen-Canvas auflösen, Einzel-Canvases wieder an neuen Positionen anzeigen

### 1.4 Skalierung

- **Default-Zoom**: 1 UD = 40px (Regelwerk: 40mm = 1 UD)
- **Zoom-Range**: 0.5× (20px/UD) bis 2.0× (80px/UD)
- **Bedienung**: Mausrad zoomt, Mittelklick+Drag verschiebt Viewport

---

## 2. Base-Maße (UD-basiert)

> 1 UD = 40 mm. Alle Einheiten rechteckig, 1 UD breit. Generäle rund Ø 1 UD.
> Cohesion aus dem Regelwerk (p.22 Unit Characteristics Table).

| Kategorie | Breite | Tiefe | Cohesion |
|-----------|--------|-------|----------|
| Heavy Infantry (HI) | 1.0 | 0.75 | 4 |
| Medium Infantry (MI) | 1.0 | 0.75 | 3–4 |
| Light Infantry (LI) | 1.0 | 0.5 | 2 |
| Heavy Cavalry (HC) | 1.0 | 1.0 | 4 |
| Light Cavalry (LC) | 1.0 | 1.0 | 3 |
| Elephants (EL) | 1.0 | 1.5 | 4 |
| Chariots (CH) | 1.0 | 1.5 | 4 |
| War Wagons (WW) | 1.0 | 1.5 | 4 |
| Artillery (ART) | 1.0 | 1.0 | 2 |
| Commander (CMD) | Ø 1.0 | – | – |
| Pikemen (PIKE) | 1.0 | 0.75 | 4 |
| Knights (KNI) | 1.0 | 1.0 | 5 |
| Levy (LEV) | 1.0 | 0.75 | 3 |

---

## 3. Farben

### 3.1 Spieler-Farben (Base-Füllung)

| Spieler | Default | Hex |
|---------|---------|-----|
| **A** | Gedecktes Rot | `#CC4444` |
| **B** | Gedecktes Blau | `#4448CC` |

Im Setup (Options-Bildschirm) konfigurierbar.
Transparenz: Alpha = 0.7, Terrain-Grid scheint durch.

### 3.2 Front-Balken (Status-Farben)

| Status | Farbe | Hex | Bedeutung |
|--------|-------|-----|-----------|
| **Noch nicht bewegt** | Weiß | `#FFFFFF` | Keine Aktion diese Phase |
| **MUSS bewegen** | Rot | `#FF4444` | Impetuous in Charge-Reichweite |
| **Hat bewegt** | Gelb | `#FFCC00` | Move verbraucht |
| **Charge** | Dunkelrot | `#CC0000` | Charge deklariert |

### 3.3 Rear-Balken

- **Hintergrund**: Schwarz `#1A1A1A`
- **Text**: Weiß `#FFFFFF`, zentriert
- **Höhe**: ~0.2 UD
- **Breite**: Volle Base-Breite

### 3.4 Selektion & Gruppen

- **Selektion**: Gold `#FFD700`, 2px Rahmen, 2px Abstand
- **Gruppen-Rahmen**: Gestrichelt (5px/5px), Spieler-Farbe, 0.2 UD Abstand

---

## 4. NATO-Symbole (Canvas-Pfade)

### 4.1 Infanterie (HI, MI, LI)

Zwei dicke diagonale Linien, Ecke-zu-Ecke (X-Form):
- Pfad 1: `(0, frontBalkenBottom)` → `(width, rearBalkenTop)`
- Pfad 2: `(width, frontBalkenBottom)` → `(0, rearBalkenTop)`
- Farbe: Hellgrau/Weiß, Strichstärke: ~15-20% der Base-Breite

### 4.2 Kavallerie (HC, LC)

Ein dicker Querbalken von Ecke zu Ecke (/):
- Pfad: `(0, frontBalkenBottom)` → `(width, rearBalkenTop)`
- Farbe: Hellgrau/Weiß, Strichstärke: ~15-20% der Base-Breite

### 4.3 Artillerie (ART)

Gefüllter Kreis in der Mitte:
- Position: Zentrum der Einheit
- Durchmesser: ~40% der Base-Breite

### 4.4 Elefanten (EL)

Großes "E" in fetter, serifenloser Schrift, zentriert.

### 4.5 Chariots (CH)

Abgeflachtes Oval (NATO-Panzer-Symbol):
- Länglicher Kreis, zentriert

### 4.6 War Wagons (WW)

Quadrat im Zentrum:
- Seitenlänge: ~40% der Base-Breite
- Optional: Zwei kleine Kreise als Räder an den unteren Ecken

### 4.7 Commander (CMD)

Stern-Symbol (★) zentriert im runden Base-Kreis.

---

## 5. Cohesion-Kreise

- **Position**: Im Rear-Balken (rechts)
- **Sichtbar**: Nur wenn Cohesion < Max (mindestens 1 Verlust)
- **Größe**: ~0.08 UD pro Kreis
- **Abstand**: ~0.02 UD zwischen Kreisen

| Zustand | Darstellung |
|---------|-------------|
| **Voll (z.B. 4/4)** | Keine Kreise |
| **1 verloren (3/4)** | `● ● ● ○` |
| **2 verloren (2/4)** | `● ● ○ ○` |
| **3 verloren (1/4)** | `● ○ ○ ○` |
| **Gebrochen (0/4)** | `○ ○ ○ ○` + Einheit ausgegraut |

Gefüllte Kreise = Weiß, Leere Kreise = Dunkelgrau (semi-transparent).

---

## 6. Front-Balken

- **Höhe**: ~0.125 UD
- **Breite**: Volle Base-Breite
- **Keine Animation** (harter Farbwechsel)
- Position: Entlang der Front-Kante der Base

---

## 7. Rear-Balken (Infotext)

### 7.1 Format

```
[Typ-Kürzel] [Qualität] [Ausrüstung] [Cohesion-Kreise]
```

### 7.2 Typ-Kürzel

| Kategorie | Kürzel |
|-----------|--------|
| HI Spearmen | `Spear` |
| HI Swordsmen | `Sword` |
| MI | `MI` |
| LI | `LI` |
| HC | `HC` |
| LC | `LC` |
| EL | `EL` |
| CH | `CH` |
| WW | `WW` |
| ART | `ART` |
| Pikemen | `Pike` |
| Levy | `Levy` |
| Knight | `Knight` |
| Cataphract | `Cat` |

### 7.3 Qualität

| Qualität | Anzeige |
|----------|---------|
| Elite | `Elite` |
| Ordinary | (keine Anzeige) |
| Mediocre | `Med` |
| Levy | `Levy` |

### 7.4 Ausrüstung (Beispiele)

| Ausrüstung | Anzeige |
|------------|---------|
| Armour | `Arm` |
| Bow | `Bow` |
| Longbow | `LBow` |
| Crossbow | `Xbow` |
| Javelin | `Jav` |
| Impact | `Imp` |
| 2HW | `2HW` |
| Polearm | `Pole` |
| Pavise | `Pav` |
| Stakes | `Stk` |
| Support | `Sup` |

### 7.5 Beispiele

```
┌──────────────────────┐
│ Spear Elite Arm ●●○○  │  ← HI Spearmen Elite Armour (2/4 Cohesion)
└──────────────────────┘

┌──────────────────────┐
│ LC Bow Med            │  ← LC Bow Mediocre (volle Cohesion → keine Kreise)
└──────────────────────┘
```

### 7.6 Zoom-Verhalten

- **Zoom ≥ 1.0×**: Voller Text
- **Zoom < 0.75×**: Kein Text, nur Cohesion-Kreise (wenn vorhanden)
- **Zoom < 0.5×**: Nur Farb-Fleck, kein Text, keine Kreise

---

## 8. Zoom-System

| Stufe | Zoom-Faktor | 1 UD in px | Sichtbar |
|-------|-------------|------------|----------|
| **Min** | 0.5× | 20px | Einheiten als farbige Rechtecke, keine Details |
| **Default** | 1.0× | 40px | Symbole vollständig, Text lesbar |
| **Max** | 2.0× | 80px | Alle Details, später PNG-Overlays |

**Bedienung**:
- Mausrad: Zoom in/out (gestuft in 0.1× Schritten)
- Mittelklick + Drag: Viewport verschieben
- Double-Click auf Einheit: Zentrieren + Zoom auf 1.5×

---

## 9. Sonderfälle

| Fall | Darstellung |
|------|-------------|
| **Gruppe (Line)** | Gestrichelter Rahmen um gesamte Front |
| **Gruppe (Column)** | Schmaler, tiefer Rahmen |
| **Commander attached** | Commander-Kreis überlappt Einheit, Stern sichtbar |
| **Disordered** | Symbol leicht rotiert (5-10°) + Lila Front-Balken |
| **Routing** | Einheit ausgegraut (α reduziert), Schwarz Front-Balken |
| **Versteckt (Ambush)** | Nur grauer Raute-Marker `◆` (1 UD × 1 UD), keine Einheiten-Base |
| **Selektiert** | Goldener Rahmen, 2px |

---

## 10. Gelände-Rendering (Kurz-Konzept)

| Gelände | Darstellung |
|---------|-------------|
| **Brush** | Grüne Fläche mit Textur |
| **Woods** | Dunkelgrüne Fläche mit Baum-Symbolen |
| **Marsh** | Blau-grüne Fläche mit Sumpf-Symbolen |
| **Hills** | Höhenlinien (2–3 Linien), zentraler höchster Punkt markiert |
| **River** | Blaues Band, 1–2 UD breit, von Spieler platziert |
| **Coastal Zone** | Blaue Fläche an einer Spielfeldkante, 4 UD breit |
| **Road** | Braunes Band, 0.5 UD breit |
| **Village** | Kleine Rechteck-Häuser auf hellbrauner Fläche |
| **Gully** | Graue gestrichelte Linien (Senke) |

> Gelände wird in Phase 12 detailliert. Vorher nur abstrakte Platzhalter.

---

## 11. Zukünftige Erweiterungen

- **PNG-Overlays**: Optionales Skin-System, das NATO-Symbole durch PNG-Artworks ersetzt
- **Animationen**: Smooth-Transitions für Movement (später)
- **Figuren-Marker**: Statt Cohesion-Kreise → kleine Figuren-Icons (optional)

---

## 12. Engine Invariants

| # | Invariante |
|---|-----------|
| UR1 | Rendering ist rein visuell – keine Regel-Logik in Rendering-Dateien |
| UR2 | Alle Farben kommen aus Config (Spieler-Farben, Status-Farben) |
| UR3 | Base-Maße sind Konstanten, nicht konfigurierbar |
| UR4 | Canvas-Operationen sind stateless pro Frame |
| UR5 | NATO-Symbole sind Canvas-Pfade, kein Text (außer EL "E" und CMD "★") |
| UR6 | Pro Einheit ein Canvas. Kein globales Battlefield-Canvas für Einheiten. |

---

> **Status dieser Datei:** Autoritativer Implementierungsauftrag. Rendering wird in Phase 1 (Core Geometry) vorbereitet und in Phase 3 (Movement) vollständig implementiert.
