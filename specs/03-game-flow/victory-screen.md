# Victory Screen — Spec

> **Zweck:** Definiert den Victory-Screen nach Spielende: Verlust-Tabelle, Sieger, Statistiken, Save-Replay-Option.
> **Quelle:** Game-Flow Walkthrough 2026-07-20, 300DPI-korrigiert
> **Status:** V4 Draft

---

## 1. Ausloeser

Victory Screen erscheint wenn **eine Armee die Rout-Schwelle ueberschreitet**:

```
Verlust-Punkte ≥ Anzahl aktiver Einheiten → Armee routet → Gegner gewinnt
```

**Ergebnis-Typen:**
- **Sieg:** Gegnerische Armee ueberschreitet Rout-Schwelle
- **Niederlage:** Eigene Armee ueberschreitet Rout-Schwelle
- **Draw:** Beide Armeen ueberschreiten gleichzeitig (seltener Fall)

Keine "Decisive/Marginal"-Unterscheidung in V1.

---

## 2. Bildschirm-Aufbau

```
┌──────────────────────────────────────────────────┐
│                                                  │
│              ⚔️  SIEG!  ⚔️                       │
│                                                  │
│     Assyrian Empire besiegt Bedouin Nomads       │
│                                                  │
│  ┌────────────────────────────────────────────┐  │
│  │  VERLUST-TABELLE                           │  │
│  │                                            │  │
│  │              Assyrian       Bedouin        │  │
│  │  ─────────────────────────────────────      │  │
│  │  Routed         3             8  🔴        │  │
│  │  Disordered     2             4            │  │
│  │  Commander      0             2            │  │
│  │  Camp           0             1            │  │
│  │  Geflohen       0             1            │  │
│  │  ─────────────────────────────────────      │  │
│  │  GESAMT          8 pts        44 pts       │  │
│  │  Schwelle        18           16  ❌        │  │
│  │                                            │  │
│  └────────────────────────────────────────────┘  │
│                                                  │
│  Turns: 5    Dauer: 42:18                         │
│                                                  │
│  [ Save Replay ]    [ Back to Main Menu ]        │
│                                                  │
└──────────────────────────────────────────────────┘
```

---

## 3. Verlust-Punkte (300DPI-verifiziert)

| Verlust-Typ | Punkte |
|-------------|:------:|
| Disordered | 1 pt |
| Vom Tisch geflohen (Table Exit) | 1 pt |
| Routed | 2 pts |
| Commander verloren | 1 pt + CV |
| Camp verloren (Standard) | 4 pts |
| Camp verloren (Fortified) | 6 pts |
| Camp verloren (Sacred) | 6 pts |

**Rout-Schwelle:** +1 wenn Fortified oder Sacred Camp vorhanden (300DPI rout-and-pursuit.md Z.357).

**Rout-Schwelle = Anzahl aktiver Einheiten (Commander zaehlen NICHT als Einheiten — 300DPI rout-and-pursuit.md Z.227)**

---

## 4. Buttons

### 4.1 Save Replay

- Speichert Action-Log + Initial-State + RNG-Seed als Replay-Datei
- Dateiname-Vorschlag: `replay_[sieger]_vs_[verlierer]_[datum].json`
- Replay kann ueber START → [Replay] geladen werden
- Format: Replay-Schema aus `replay-schema.md`

### 4.2 Back to Main Menu

- Kehrt zu START zurueck
- Kein Bestaetigungs-Dialog (Spiel ist vorbei)

---

## 5. Sonderfaelle

### Draw
- Beide Armeen ueberschreiten Rout-Schwelle gleichzeitig
- Anzeige: "⚔️ DRAW ⚔️" (kein Sieger)
- Beide Verlust-Tabellen nebeneinander

### Aufgegeben (via In-Game Menu)
- Aufgebender Spieler = Verlierer
- Verlust-Tabelle zeigt: Alle verbleibenden Einheiten als "Routed" gewertet
- Sieger bekommt vollen Sieg

---

## 6. Product Facts (abzuleiten)

| # | factId | Inhalt |
|---|--------|--------|
| 1 | `product.victory.trigger` | Rout-Schwelle ueberschritten = Sieg/Niederlage/Draw |
| 2 | `product.victory.layout` | Verlust-Tabelle, Turn-Anzahl, Dauer, Buttons |
| 3 | `product.victory.loss-points` | Punkte-Tabelle (Disordered=1, Routed=2, etc.) |
| 4 | `product.victory.rout-threshold` | Schwelle = Anzahl aktiver Einheiten |
| 5 | `product.victory.save-replay` | Action-Log + State + Seed als Replay-Datei |
| 6 | `product.victory.draw` | Draw-Anzeige mit beiden Tabellen |
| 7 | `product.victory.surrender` | Aufgeben = alle verbleibenden Einheiten als Routed |
