# MINIMUM_PLAYABLE.md — HISTORISCH / NICHT AUTORITATIV

> **ERSETZT DURCH:** `GOLDEN_ACTIONS_{GATE}.md` — die ALLEINIGE autoritative MVP-Quelle.
> **Diese Datei wird NICHT mehr gelesen, NICHT mehr gepflegt, NICHT mehr referenziert.**
> Sie bleibt ausschliesslich als HISTORISCHE Referenz (Gate-Ideen G2-G10) erhalten.
>
> Autoritative MVP-Quelle pro Gate: `GOLDEN_ACTIONS_{GATE}.md`
> - Generiert von @game-director in Schritt [0.8] aus GAME_VISION.md + Specs + Tables
> - MVP-Klassen (VOLL/ANZEIGE/AUTO/PASS_2) werden vom User in Schritt [0.85] bestaetigt → GESPERRT
> - @planner MUSS `GOLDEN_ACTIONS_{GATE}.md` folgen. Kein anderes Dokument entscheidet ueber MVP.
>
> ⚠️ Wer diese Datei als Quelle nutzt, baut nach einer toten Quelle. NUR `GOLDEN_ACTIONS_{GATE}.md` zaehlt.

---

# MINIMUM_PLAYABLE.md — Template

> **VOM MANAGER PRO GATE AUSZUFUELLEN.**
> Dies ist ein Template. Der Manager entscheidet WAS "Minimum" bedeutet.
> Die Datei dient als Korrektiv: "Baut der Plan das, was der Spieler nach diesem Gate TUN kann?"

---

## Pass 1 — MVP (Golden Thread)

```
ZIEL: Hotseat einmal von START bis VICTORY durchspielen.
      Jedes Gate prueft: Funktioniert das SPIEL?

G[N]: [Name]
  Spieler kann: [1 Satz — was der Spieler NACH diesem Gate TUN kann]
  Test-Szenario: [Konkrete Schritte fuer User-Gate: "Oeffne localhost → klicke X → erwarte Y"]
  MVP-Entscheidungen: [Was wurde bewusst weggelassen? Warum?]
```

**Regel:** Ein Gate ist erst bestanden, wenn der Spieler eine SPIELERISCHE HANDLUNG mit SICHTBAREM EFFEKT ausfuehren kann. "Naechster Schritt"-Buttons zaehlen nicht.

---

## Pass 2 — Complete (Nach Golden Thread)

```
ZIEL: Alle uebersprungenen Features nachholen.
      Gate fuer Gate: Was wurde in Pass 1 weggelassen? Rein damit.

## Pass 2 — was noch fehlt
- [Feature] (uebersprungen in G[X]) → wird in Pass 2 gebaut
```

Kein Feature wird vergessen. Keine Ausrede. Pass 2 startet VOR G9 (Full Loop).

---

## Template pro Gate (vom Manager auszufuellen)

```markdown
## G2: Start + Army
- Spieler kann: P1+P2 waehlen Armeen aus [N] Rostern. "Weiter" startet Setup.
- MVP-Entscheidungen: Nur 2 feste Roster (keine 4 Army-Listen-Dropdowns). Privacy-Screens uebersprungen (Hotseat).
- Kommt in Pass 2: 4 Army-Listen, Privacy-Screens

## G3: Setup
- Spieler kann: Initiative wuerfeln (echter D6, Gewinner waehlt Attacker/Defender). 
  2 Terrain-Stuecke auf Canvas platzieren (Defender zuerst). 
  6 Units deployen (abwechselnd pro Corps). Confirm startet Battle.
- MVP-Entscheidungen: Keine Battle Plans, kein Ambush, kein Flank March. 
  Nur Standard Camp. Keine Dismount-Option.
- Kommt in Pass 2: Battle Plans, Ambush, Flank March, Sacred/Fortified Camp, Dismounting

## G4: Movement
- Spieler kann: Unit anklicken → selektiert. Advance, Wheel, Slide, Turn (pro Einheit). 
  KEINE Gruppen (Extension, Contraction).
- MVP-Entscheidungen: Einzel-Einheiten nur. ZOC kommt spaeter. Ghost-Preview kommt spaeter.
- Kommt in Pass 2: Gruppen, ZOC, Ghost-Preview

## G5: Charge + Evade
- Spieler kann: Charge deklarieren → Target waehlen → Range-Check.
  Evade: Reorientierung → D6-Adjusted-Distance → Bewegung → Catch.
  Conformation nach Kontakt (Front, Flank, Rear).
- MVP-Entscheidungen: Nur Commanded Charge. Kein Spontaneous/Uncontrolled.
- Kommt in Pass 2: Spontaneous Charge, Uncontrolled Charge, Continuing Charge

## G6: Shooting
- Spieler kann: Mehrere Shooter → Ziele waehlen → Range/LOS pruefen.
  Modifier berechnen (Cover, Disorder). 1D6 + Mod vs 1D6 + Prot. 
  Ergebnisse simultan anwenden (Damage-Buffer).
- MVP-Entscheidungen: Kein Overhead-Shooting. Keine Artillery-Zone.
- Kommt in Pass 2: Overhead Shooting, Artillery Extended Zone

## G7: Melee
- Spieler kann: Contacts identifizieren. Main Unit bestimmen. Support Units zuweisen.
  Flank Attack (instant Cohesion Loss). Combat Factors (Base+Support+Flank).
  1D6+Factor vs 1D6+Factor. Ergebnisse simultan anwenden.
- MVP-Entscheidungen: Kein Height Advantage. Kein Furious Charge. Keine Terrain-Modifier (nur Open).
- Kommt in Pass 2: Height Advantage, Furious Charge, Terrain Modifiers, 2HW Tie-Breaker

## G8: Rout + Pursuit
- Spieler kann: Geroutete Einheiten entfernen. Cohesion-Cascade (Nachbarn pruefen).
  Pursuit (Impetuous=Pflicht, Non-Impetuous=Wahl). Army-Cohesion-Update.
  Victory-Check (Rout-Schwelle).
- MVP-Entscheidungen: —
- Kommt in Pass 2: —

## G9: Full Loop
- Spieler kann: Multi-Turn (5+ Turns stabil). Save/Load. Victory-Screen mit Loss-Table.
  🎉 GOLDEN THREAD COMPLETE — Hotseat von START bis VICTORY spielbar!

## G10-G13: Network, AI, UI, Release
- (vom Manager auszufuellen)
```
