# Combat Breakdown – Spec

> **Zweck:** Definiert das Popup zur Anzeige der Kampf-Faktoren
> (Melee & Shooting) vor und nach dem Würfeln.
> Mouseover-Tooltips erklären jeden Modifikator.

## Source References

| Priorität | Quelle | Bereich |
|-----------|--------|---------|
| 1 | ADG Konzept (Nutzer) | UI-Design |
| 2 | `docs/spec/01-regelwerk/melee.md` | Melee-Faktoren |
| 3 | `docs/spec/01-regelwerk/melee-decision-matrix.md` | Entscheidungsmatrix |
| 4 | `docs/spec/01-regelwerk/shooting.md` | Shooting-Modifikatoren |

---

## 1. Allgemein

- **Popup** über dem Battlefield (nicht Sidebar)
- **Immer erscheinen** vor jedem Kampf (optional: Toggle in Einstellungen)
- **Zwei Phasen**: Faktoren-Berechnung → Würfeln → Ergebnis
- **Zwei Spalten**: Links Angreifer, Rechts Verteidiger
- **Mouseover-Tooltips** an jedem Modifikator (ℹ️-Icon)
- **Nicht anfechtbar** (Spiel-Logik ist autoritativ)
- **Gleiches UI für Melee und Shooting** (nur andere Faktoren)

---

## 2. Phase 1: Faktoren-Berechnung (vor Würfeln)

```
┌─────────────────────────────────────────────────────────┐
│                    ⚔️ COMBAT BREAKDOWN                   │
├──────────────────────────┬──────────────────────────────┤
│     ⚔️ ANGREIFER         │      🛡️ VERTEIDIGER          │
│     Heavy Spearmen       │      Medium Swordsmen        │
│     Elite                │      Ordinary                │
├──────────────────────────┼──────────────────────────────┤
│  Grundfaktor        2 ℹ️  │  Grundfaktor           0 ℹ️  │
│  + Support          1 ℹ️  │  + Support            1 ℹ️  │
│  + General          1 ℹ️  │  + General            1 ℹ️  │
│  + Flank Attack     2 ℹ️  │  - Disorder (Flank)  -1 ℹ️  │
│                          │  + Height Advantage   0 ℹ️  │
│                          │  + Rear Support       1 ℹ️  │
│  ─────────────────────   │  ─────────────────────      │
│  Elite Bonus       +1²   │  Mediocre Penalty    -1²    │
│  SUMME:             6    │  SUMME:               1     │
├──────────────────────────┴──────────────────────────────┤
│  Differenz: +5 für Angreifer                            │
│  Angreifer 1D6 + 6 vs. Verteidiger 1D6 + 1               │
│  Differenz ≥ Zielwert → Win / Draw / Loss                │
│                                                         │
│  🎲 WÜRFELN                         [JETZT WÜRFELN]     │
└─────────────────────────────────────────────────────────┘
```

### 2.1 Tooltip-Beispiele

| Modifikator | Tooltip-Text |
|-------------|-------------|
| `+ Support +1` | "Einheit X (HI Spearmen) steht in Support-Position links von dieser Einheit" |
| `+ Flank Attack +2` | "Angreifer kontaktiert die Flanke des Verteidigers" |
| `+ General +1` | "Commander im Command-Range (≤ 4 UD)" |
| `- Disorder -1` | "Einheit ist Disordered durch vorherigen Kampf" |
| `Elite Bonus +1²` | "Elite: +1 zum Würfelergebnis addiert (kein Re-Roll)" |

### 2.2 Benötigter Wurf

Die Differenz wird mit der Melee-Decision-Matrix verglichen:

| Differenz | Benötigt für Win | Benötigt für Draw |
|-----------|------------------|--------------------|
| +6+ | ≤ 9 | ≤ 12 |
| +5 | ≤ 8 | ≤ 11 |
| +4 | ≤ 7 | ≤ 10 |
| +3 | ≤ 6 | ≤ 9 |
| +2 | ≤ 5 | ≤ 8 |
| +1 | ≤ 4 | ≤ 7 |
| 0 | ≤ 3 | ≤ 6 |
| ... | ... | ... |

> @rule 300DPI: Jede Seite wirft 1D6 + Combat Factor. Die Differenz bestimmt das Ergebnis über die Melee-Decision-Matrix.

---

## 3. Phase 2: Würfeln & Ergebnis

```
┌─────────────────────────────────────────────────────────┐
│  🎲 WURF ANGREIFER:  3 + 4 = 7                          │
│  🎲 WURF VERTEIDIGER: 2 + 5 = 7                         │
│                                                         │
│  Angreifer Summe:   6 (Faktoren) + 7 (Wurf) + 1 (Elite) = 14  │
│  Verteidiger Summe: 1 (Faktoren) + 7 (Wurf) - 1 (Mediocre) = 7 │
│  Differenz: 7 → Angreifer WIN definitiv                 │
│                                                         │
│  Elite Bonus (Angreifer):    +1 zu Wurf addiert         │
│  Mediocre (Verteidiger):     -1 von Wurf subtrahiert    │
│  Armour Save (Verteidiger):  -1 Cohesion Schaden        │
│                                                         │
│  🏆 ERGEBNIS: Angreifer gewinnt um 7                    │
│  Verteidiger: -3 Cohesion, Disordered, 3 UD Push Back   │
└─────────────────────────────────────────────────────────┘
```

### 3.1 Elite/Mediocre Mechanik

- **Kein Re-Roll**
- **Elite**: +1 zum gewürfelten Ergebnis des Angreifers addiert
- **Mediocre**: -1 vom gewürfelten Ergebnis subtrahiert
- **Beide Modifikatoren** werden NACH dem Würfeln angewandt und im Ergebnis-Block angezeigt

---

## 4. Shooting-Variante

Gleiches Layout, andere Faktoren:

| Angreifer (Shooter) | Verteidiger (Target) |
|----------------------|----------------------|
| Shooting Factor | – |
| - Range Penalty | + Cover Bonus |
| - Target in Cover | + Armour Save |
| + Large Target | |
| — | — |
| **Summe** | **Summe** |

**Benötigter Treffer:** 1D6 + Shooting-Faktor vs. Protection + Cover für Hit.

---

## 5. UI-Elemente

### 5.1 Buttons

| Button | Aktion |
|--------|--------|
| **JETZT WÜRFELN** | Führt Würfe aus, zeigt Phase 2 |
| **SCHLIESSEN** | Schließt Popup (nur in Phase 1) |
| **OK / WEITER** | Schließt Popup nach Ergebnis |

### 5.2 Toggle in Einstellungen

```
☑ Combat Breakdown vor jedem Kampf anzeigen
☐ Nur bei Mouseover/Klick anzeigen
```

### 5.3 Tastatur

| Taste | Aktion |
|-------|--------|
| **Enter / Leertaste** | Würfeln |
| **Esc** | Schließen (nur Phase 1) |

---

## 6. Engine Invariants

| # | Invariante |
|---|-----------|
| CB1 | Combat Breakdown IST KEINE Regel-Logik – es visualisiert nur, was die Engine berechnet hat |
| CB2 | Alle Faktoren kommen aus Engine-Funktionen, nicht aus UI |
| CB3 | Tooltip-Texte werden aus den Faktor-Objekten generiert (nicht hardgecoded) |
| CB4 | Würfel-Ergebnisse kommen aus determiniertem RNG (Seed-basiert) |
| CB5 | Melee Matrix-Daten kommen aus `melee-decision-matrix.md` als structured data |

---

> **Status dieser Datei:** Autoritativer Implementierungsauftrag. Wird in Phase 9 (Shooting) und Phase 10 (Melee) implementiert.

---

## V4-Ergaenzungen (Game-Flow Walkthrough 2026-07-20)

### Simultane Schadensanwendung (Shooting + Melee)

- **Shooting:** Phasing Player schiesst zuerst, Non-Phasing danach.
  - ALLE Shooting-Ergebnisse werden zwischengespeichert (Damage-Buffer).
  - Nach BEIDEN Spielern: Ergebnisse simultan anwenden (Cohesion, Unit Removal).
  - KEINE Einheit wird vor Abschluss aller Shots entfernt.
- **Melee:** Phasing Player bestimmt Reihenfolge der Melee-Aufloesung.
  - ALLE Melee-Ergebnisse pro Phase zwischengespeichert.
  - Nach ALLEN Melees: Ergebnisse simultan anwenden.
- **Engine-Invariante:** `applyDamage()` wird NUR am Ende jeder Sub-Phase aufgerufen, nie waehrend.

### Rout Guided Sequence

Nach Combat-Phase: Engine-gesteuerte Schritt-fuer-Schritt-Anzeige:

1. **Rout-Erkennung:** Engine identifiziert alle routenden Einheiten
2. **Pro Einheit:** CPU zeigt EINE routende Einheit, erklaert Effekt:
   - "Javelinmen routen, fliehen 2 UD [OK]"
3. **Kollateralschaden:** Wenn Friendly Unit <1 UD hinter Router:
   - "Friendly Unit X wird ueberrannt → -1 Cohesion [OK]"
4. **Cascade:** Neue Rout durch Kollateralschaden → wiederholt Schritt 2-3
5. **Pursuit:** Pro Pursuer:
   - Impetuous = Pflicht-Pursuit (kein Button)
   - Non-Impetuous = Button [Pursue] / [Stay]
6. **Army Cohesion Update:** Nach allen Routs + Pursuits

**UI-Prinzip:** Engine-gesteuert mit Spieler-Bestaetigung (wie Movement-Phase, aber KI zeigt was passiert). Fuehlt sich an wie eine gefuehrte Tour.

**Army Cohesion (Victory-Berechnung):**

| Verlust | Punkte |
|---------|:------:|
| Disordered | 1 pt |
| Vom Tisch geflohen | 1 pt |
| Routed | 2 pts |
| Commander verloren | 1 pt + Value |
| Camp verloren | 4 pts |
| Fortified/Sacred Camp | 6 pts |

Army routet wenn: Verlust-Punkte ≥ Anzahl aktiver Einheiten.
