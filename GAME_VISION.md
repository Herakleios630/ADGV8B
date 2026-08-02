# GAME_VISION.md — Das Spiel aus Spieler-Sicht

> **Fuer @game-director.** Kein Code. Keine Regeln. Keine Architektur.
> Nur: "Wie spielt man das? Was sieht und tut der Spieler?"

---

## 1. Was ist ADG?

> **Quelle:** army-composition.md §structure, standard-200.md §project-default

Ein Tabletop-Kriegsspiel. Zwei Spieler. Jeder kommandiert eine Armee aus antiken
Einheiten. Man spielt auf einem Spielfeld (30x20 UD). Einheiten werden bewegt,
kaempfen, fliehen. Wer zuerst die Armee des Gegners zerschlaegt, gewinnt.

**Eine Einheit = eine Gruppe Soldaten auf einer Base (Rechteck).**
Jede Einheit hat: Typ (Schwertkaempfer, Bogenschuetzen, Kavallerie, Streitwagen...),
Qualitaet (Elite, Normal, Schlecht), Cohesion (frisch = mehrere Punkte, 0 = vernichtet).

---

## 2. Wie laeuft ein Spiel ab?

> **Quelle:** terrain-and-setup.md, phase-setup.md, sequence-of-play.md,
> command-and-cp.md, rout-and-pursuit.md, melee.md, shooting.md

### VOR dem Spiel (Setup)

```
1. BEIDE Spieler waehlen eine Armee
   -> Eine fertige Armee, 200 Punkte, 3 Corps (Abteilungen)

2. INITIATIVE berechnen & wuerfeln
   -> Initiative-Wert = floor(Summe Commander-Values / 2) + Strategist + Scouting
   -> Beide wuerfeln 1D6. Wer den hoeheren Initiative-Wert hat, addiert
      die Differenz (max +4) zu seinem Wuerfelergebnis.
   -> Gewinner waehlt: OB er Attacker ODER Defender sein will + die Region.

3. REGION waehlen (Attacker)
   -> Bestimmt das Compulsory Terrain und verfuegbare optionale Gelaendestuecke.

4. TERRAIN auswaehlen & platzieren
   -> Spieler waehlen 2-4 optionale Gelaendestuecke (Defender nimmt zusaetzlich
     das Compulsory Terrain).
   -> Platzierungs-Reihenfolge:
     a) Defender platziert Compulsory Terrain
     b) River/Coastal Zone (wer sie gewaehlt hat, muss 4+ wuerfeln)
     c) Village (Defender, muss 4+ wuerfeln)
     d) Abwechselnd alle uebrigen Terrain-Stuecke (Defender beginnt)
     e) Road IMMER zuletzt
     f) Terrain Adjustments (Attacker zuerst, dann Defender; optional)

5. CAMPS & FORTIFICATIONS platzieren
   -> Defender zuerst, dann Attacker. Jeder waehlt seine Camp-Position
      (an der eigenen Table-Edge oder neben River/Coastal; Fortified Camp
      ueberall in der eigenen Deployment-Zone).

6. BATTLE PLANS deklarieren (PRIVAT)
   -> Jeder Spieler legt fest: Welches Corps steht links/Mitte/rechts?
      Welches Corps macht Flank March? Welche Einheiten sind in Ambush?

7. AMBUSH MARKERS platzieren (PRIVAT)
   -> Defender zuerst, dann Attacker. Max 2 (3 mit Strategist).
      In legalem Terrain, max 5 UD von eigener Edge (7 UD fuer Light Troops).

8. EINHEITEN deployen
   -> Abwechselnd Corps-weise (Defender zuerst). Jedes Corps in seiner
      Deployment-Zone. Light troops duerfen bis 7 UD von der eigenen Table-Edge
      (andere bis 5 UD). Nicht-Light duerfen <4 UD von Flanken-Edge.
   -> Commander in Command Range (4/6/8 UD je nach Qualitaet).

9. DISMOUNTING-Entscheidungen
   -> Defender zuerst, dann Attacker. Irreversibel.

10. SPIEL STARTEN (Turn 1)
```

### JEDEN Zug (Turn)

> **Quelle:** sequence-of-play.md §game-turn, §corps-activation, §shooting-phase,
> §combat-phase, §rout-and-pursuit, §victory-check

```
EIN GAME-TURN = ZWEI SPIELER-SEQUENZEN.

JEDE SPIELER-SEQUENZ:

  1. CORPS AKTIVIEREN (eines nach dem anderen)
     -> Commander wuerfelt CP: ceil((1D6 + Commander-Value) / 2)
     -> PLUS 1 freier CP pro Commander pro Turn.
     -> Pro Einheit im Corps: beliebig Move, Charge, Rally (max 3 Orders
        pro Einheit pro Turn) — solange CP reichen.
     -> In Command Range: normaler CP-Kosten. Ausserhalb: +1 CP extra.
        Command Range haengt von Commander-Qualitaet ab (4/6/8 UD).
     -> Spontaneous Charges und Uncontrolled Charges kosten 0 CP.

  2. SCHIESSEN
     -> Phasing Player schiesst ZUERST, dann Non-Phasing Player.
     -> ALLE Ergebnisse werden GLEICHZEITIG angewandt.
     -> Jeder Shooter wuerfelt 1D6. Target wuerfelt 1D6 + Protection.
     -> Shooter > Target -> Target verliert 1 Cohesion.

  3. NAHKAEMPFE
     -> ALLE Einheiten in Kontakt kaempfen.
     -> Phasing Player entscheidet die REIHENFOLGE der einzelnen Combats.
     -> ALLE Ergebnisse werden GLEICHZEITIG angewandt.
     -> Jede Seite: 1D6 + Combat Factor.
     -> Verlierer verliert Cohesion.
     -> Eine Einheit die bereits im Melee ist und am Flanke/Rear von einem
        neuen Feind attackiert wird, verliert sofort 1 Cohesion.
     -> Cohesion = 0 -> Einheit stirbt (Routed).

  4. FLUCHT + VERFOLGUNG
     -> Geroutete Einheiten entfernen.
     -> Nachbarn pruefen: <1 UD hinter Toter -> -1 Cohesion (Kaskade).
     -> NUR der Phasing Player verfolgt mit siegreichen Einheiten.
     -> Impetuous und Elefanten MUESSEN verfolgen (mit Ausnahmen).

  5. ARMY COHESION PRUEFEN
     -> Verlust-Punkte zaehlen:
        Disordered = 1, Gefluechtet = 1, Routed = 2,
        Commander verloren = 1 + Command-Value (0-3),
        Camp verloren = 4, Fortified/Sacred Camp = 6.
     -> Schwelle ueberschritten? -> Armee routet -> Spielende.

NAECHSTER SPIELER (oder naechster Game-Turn)
```

---

## 3. Was BRAUCHT der Spieler, um loslegen zu koennen?

> **Quelle:** standard-200.md §project-default, army-composition.md §structure

```
BEVOR ZUG 1 STARTET, MUSS EXISTIEREN:

  ✅ 2 FERTIGE Armeen (200 Pkt, 3 Corps, konkrete Einheiten)
     NICHT: Armee-Kataloge mit "waehlbar 8-32 Javelinmen ODER Swordsmen"
     SONDERN: 12 Heavy Swordsmen, 4 Chariots, 6 Bowmen — FEST.

  ✅ Einheiten HABEN:
     - Typ (String: "Heavy Swordsmen")
     - Kategorie (Enum: HI, Cv, LH, ...)
     - Base-Groesse (1.0 UD breit, 0.75/1.0/2.0 UD tief)
     - Position auf dem Spielfeld (xUd, yUd)
     - Facing (in welche Richtung schauen sie? 0deg=rechts, 90deg=unten)
     - Cohesion (wie viel hat sie noch?)
     - Corps-Zugehoerigkeit (welche Abteilung?)
     - Qualitaet (Elite/Normal/Schlecht)

  ✅ Spielfeld HAT:
     - Groesse (30x20 UD)
     - 1-3 Gelaendestuecke (Huegel, Feld, Wald)
```

---

## 4. Was SIEHT der Spieler?

> **Quelle:** ui-layout.md

```
START-SCREEN:
  - "ART DE LA GUERRE" Titel
  - "ONLINE V2" Untertitel
  - Button: "Neues Spiel"
  - Button: "Szenario laden"
  - Button: "Optionen"
  - Letzte Szenarien (max 5, klickbar)

MODE-SELECT:
  - (Teil des "Neues Spiel"-Flows, nicht separater Screen)
  - Armee waehlen (P1) -> Armee waehlen (P2) -> Format waehlen

ARMY-SELECTION:
  - Liste verfuegbarer Armeen aus data/
  - Jede Armee zeigt: Name, Punkte (200), Einheiten-Uebersicht
  - Spieler 2: gleicher Screen
  - Button "Start Setup" -> aktiv wenn BEIDE gewaehlt
  - Skalierung: Die Auswahl muss auch bei 40+ Armeen nutzbar bleiben.
    Wie (Cards, Dropdown, Suche, Filter) entscheidet @game-designer.

SETUP:
  - Spielfeld (Canvas, 30x20 UD, mit Grid)
  - Schritt 1-4: Automatisch (Format + Armeen geladen)
  - Schritt 5: Initiative-Wurf -> Spieler sieht Ergebnis beider Seiten
    inkl. Werte, Differenz und Gewinner
  - Schritt 6: Gewinner waehlt: Attacker ODER Defender
  - Schritt 7: Region waehlen (Attacker)
  - Schritt 8: Terrain auswaehlen (beide Spieler)
  - Schritt 9-13: Terrain platzieren (Compulsory, River, Village,
    abwechselnd, Road zuletzt, Adjustments)
  - Schritt 14: Camps platzieren (jeder waehlt seine Position)
  - Schritt 15-17: Battle Plans, Ambush Markers, Flank March (PRIVAT)
  - Schritt 18: Einheiten deployen (auf Canvas platzieren)
  - Schritt 19: Dismounting
  - Schritt 20: "Start Battle" -> Spielfeld mit allen Einheiten

BATTLE-HUD:
  - Canvas mit allen Einheiten (Spieler visuell unterscheidbar, Facing klar erkennbar)
  - Immer sichtbar: aktuelle Phase, aktiver Spieler, CP-Anzeige
  - Befehlsbereich: Corps-Liste, verfuegbare Orders (Move, Charge, Rally)
  - Info-Bereich: Einheiten-Details, CP-Status, Commander-Info
  - Einheiten-Details auf Abruf (Typ, Cohesion, Status)
  - Ghost-Vorschau beim Bewegen (legal = gruen, blockiert = rot)

  ### Transiente Ereignisse (waehrend des Spiels)
  - Initiative-Ergebnis: Werte beider Seiten, Differenz, Gewinner
  - Kampfergebnis (Melee/Shooting): Wer gegen wen, Ergebnis, Cohesion-Verlust
  - Rout-Meldung: Welche Einheit, Kaskade?
  - CP-Verbrauch: Nach jeder Order
  - Phasen-Wechsel: Neue Phase + wer ist dran
  - Hotseat-Wechsel: Kurze Meldung bei Spieler-Wechsel
  - Wie diese Meldungen aussehen (Popup, Toast, Banner, Log) entscheidet @game-designer.

VICTORY-SCREEN:
  - "SPIELER 1 GEWINNT!" Banner
  - Verlust-Tabelle (Routed, Disordered, Commander, Camp, Fled)
  - Button: "Zurueck zum Hauptmenue"
```

---

## 5. FEHLER die ein Spieler SOFORT bemerkt

```
❌ "Ich hab Armee gewaehlt, klicke Setup — aber keine Einheiten auf dem Canvas"
   -> Armee war Katalog, nicht fertige Armee.

❌ "Ich klicke 'Initiative wuerfeln' — nichts passiert"
   -> Button tut nichts, weil Engine nicht verdrahtet ist.

❌ "Ich sehe Einheiten, aber kann keine anklicken"
   -> Canvas rendert, aber kein Hit-Testing.

❌ "Ich hab meine ganze Armee deployt, aber 'Start Battle' ist grau"
   -> Setup-Validator findet kein Camp oder fehlende Corps.

❌ "Ich klicke 'Advance' — Einheit bewegt sich, aber der Gegner blockiert mich nicht"
   -> ZOC-Regeln greifen nicht.

❌ "Ich hab CP uebrig, aber keine Order funktioniert"
   -> Order-Buttons zeigen sich, aber Engine validiert nicht.

❌ "Ich wuerfle Initiative — aber der Gewinner wird einfach Attacker"
   -> Der Gewinner MUSS waehlen koennen ob er Attacker ODER Defender ist.
```

---

## 6. DER GOLDENE PFAD (Happy Path)

> **Quelle:** phase-setup.md §setup-sequence, sequence-of-play.md

```
 1. Spiel starten -> START-SCREEN
 2. "Neues Spiel" -> ARMY-SELECTION
 3. P1 waehlt "Assyrian (200 Pts)" -> P2 waehlt "Bedouin (200 Pts)"
 4. "Start Setup" -> SETUP (Canvas oeffnet sich)
 5. Schritte 1-4: Automatisch (Armeen geladen, Format gesetzt)
 6. Schritt 5: Initiative-Wurf -> "P1 gewinnt Initiative (8 vs 5)"
 7. Schritt 6: P1 waehlt "Attacker"
 8. Schritt 7: P1 waehlt Region
 9. Schritt 8-13: Terrain-Platzierung (Defender platziert Compulsory,
    beide waehlen optional, platzieren abwechselnd, Road zuletzt)
10. Schritt 14: P2 (Defender) platziert Camp -> P1 (Attacker) platziert Camp
11. Schritt 15-17: PRIVAT — Battle Plans, Ambush, Flank March
12. Schritt 18: P2 deployt Corps 1 -> P1 deployt Corps 1 ->
    P2 Corps 2 -> P1 Corps 2 -> ...
13. Schritt 19: Dismounting
14. Schritt 20: "Start Battle" -> BATTLE-HUD
15. P1 aktiviert Corps 1 -> CP: 4
16. Klickt Heavy Swordsmen -> klickt "Advance 2 UD" -> Einheit bewegt sich
17. ... (spielen) ...
18. P2's Armee routet -> VICTORY-SCREEN "Spieler 1 gewinnt!"
```

(End of file)
