# Feature Gates — Spec

> **Zweck:** Major/Minor-Gate-System. Major = Meilenstein (spielbar). Minor = Feature (testbar).
> **Quelle:** 4 Build-Runs + ADG Online Lessons Learned
> **Status:** V5

---

## 1. Gate-System

| Typ | Bedeutung | Beispiel | User-Gate? |
|-----|-----------|---------|:---:|
| **Major** | Spiel-Meilenstein. Nach diesem Gate ist ein neuer Teil des Spiels SPIELBAR. | G3 Movement | ✅ Ja |
| **Minor** | Einzelnes Feature. Testbar, aber kein neuer Spiel-Meilenstein. | M1 Advance | Nur bei Bedarf |

**Major Gates** sind die alten G1-G10 — aber feiner granuliert.
**Minor Gates** sind die echten Build-Schritte. Ein Minor Gate = 1-3 Subtasks.

---

## 2. Major Gates (Spiel-Meilensteine)

| Gate | Name | Was der Spieler kann | User-Gate |
|------|------|---------------------|:---:|
| **G0** | Bootstrap | Projekt laeuft, `npm run dev` startet | ✅ |
| **G1** | Foundation | Types, Engine-Core, RNG, State-Geruest | — |
| **G2** | Start + Army | Start-Screen, Army-Selection, Roster | ✅ |
| **G3** | Setup | S1-S16 durchlaufen, Initiative, Privacy | ✅ |
| **G4** | Movement | Einheiten auf Canvas bewegen, Ghost, ZOC | ✅ |
| **G5** | Charge | Charge deklarieren, Evade, Conformation | ✅ |
| **G6** | Shooting | Ziele waehlen, Modifier, simultane Anwendung | ✅ |
| **G7** | Melee | Faktoren, Support, Flank, Dice, Ergebnisse | ✅ |
| **G8** | Rout + Pursuit | Guided Sequence, Cohesion-Cascade, Army Cohesion | ✅ |
| **G9** | Full Loop | Multi-Turn, Victory-Check, Save/Load | ✅ |
| **G10** | Network + Replay | Multiplayer, Action-Log, Replay-Player | ✅ |
| **G11** | AI | CPU-Opponent, Headless-Mode | ✅ |
| **G12** | UI Polish | Tooltips, Ghost-Final, In-Game Menu | ✅ |
| **G13** | Release | Alles integriert, Build erfolgreich | ✅ |

---

## 3. Minor Gates (Feature-Schritte)

### G4 — Movement

| Minor | Feature | Subtasks |
|-------|---------|:-------:|
| **M1** | Advance | 2 (Engine + UI Verdrahtung) |
| **M2** | Wheel | 2 (Engine + UI) |
| **M3** | Slide | 1 |
| **M4** | Budget + CP | 2 (Movement-Budget, CP-Formula) |
| **M5** | Command-Range | 2 (Range-Check, UI-Overlay) |
| **M6** | ZOC Detection | 2 (Detection, UI-Overlay) |
| **M7** | ZOC Constraints | 2 (Blocked-Move, Exit-Restrictions) |
| **M8** | Ghost Preview | 2 (Gruen/Rot, Schritt-Anzeige) ⚠️ M8 MUSS NACH M7! Ghost braucht ZOC-Information fuer gruen/rot. |

### G2 — Start + Army

| Minor | Feature | Subtasks |
|-------|---------|:-------:|
| **A1** | Start-Screen | 2 (Layout, Buttons) |
| **A2** | Army-List Loader | 1 (4 Kataloge parsen) |
| **A3** | Army-Selection | 2 (Dropdown, Roster-Anzeige) |
| **A4** | New-Game Flow | 1 (Start → Army → Setup) |

### G3 — Setup

| Minor | Feature | Subtasks |
|-------|---------|:-------:|
| **P1** | S1-S4: Format + Army + Privacy | 2 |
| **P2** | S5-S6: Initiative + Attacker/Defender | 2 |
| **P3** | S7-S9: Region + Terrain | 2 |
| **P4** | S10-S13: Camps + Plans + Ambush + Flank | 3 |
| **P5** | S14-S16: Deployment + Dismount + Confirm | 2 |

### G5 — Charge

| Minor | Feature | Subtasks |
|-------|---------|:-------:|
| **C1** | Target Selection | 2 (Candidate-List, UI-Highlight) |
| **C2** | Range Check | 1 (Closest-Point ≤ MA) |
| **C3** | Declaration + Direction | 2 (Charge-Intent, Direction-Lock) |
| **C4** | Charge Movement | 1 (Geradeaus bis Kontakt) |
| **C5** | Evade Eligibility | 2 (Wer darf, Wer muss) |
| **C6** | Evade Movement | 3 (Reorientierung, Adjusted-D6, Path) |
| **C7** | Catch Check | 1 |
| **C8** | Conformation | 3 (Front, Flank, Rear) |

### G6 — Shooting

| Minor | Feature | Subtasks |
|-------|---------|:-------:|
| **S1** | Target Eligibility | 2 (Wer darf schiessen, Priority) |
| **S2** | Range + LOS | 2 |
| **S3** | Modifiers | 1 (Cover, Disorder, Support) |
| **S4** | Resolution | 2 (Dice, Damage-Buffer) |
| **S5** | Simultane Anwendung | 1 (Buffer → Apply) |

### G7 — Melee

| Minor | Feature | Subtasks |
|-------|---------|:-------:|
| **L1** | Combat Factors Base | 2 (Base-Factor, Quality) |
| **L2** | Support | 2 (Simple, Melee-Support) |
| **L3** | Flank Attack | 1 |
| **L4** | Main Unit | 1 (Wer ist Main Unit in Multi-Contact) |
| **L5** | Terrain Modifiers | 1 |
| **L6** | Dice Resolution | 2 (Roll, Compare) |
| **L7** | Results + Cohesion | 1 |

### G8 — Rout + Pursuit

| Minor | Feature | Subtasks |
|-------|---------|:-------:|
| **R1** | Rout Removal | 1 |
| **R2** | Cohesion Cascade | 2 (Nachbar-Check, Kaskade) |
| **R3** | Pursuit | 2 (Pflicht, Optional) |
| **R4** | Army Cohesion | 2 (Verlust-Tracker, Rout-Schwelle) |

---

## 4. Gate-Abhaengigkeiten

```
G0 → G1 → G2 → G3 → G4 → G5 → G6 → G7 → G8 → G9 → G10 → G11 → G12 → G13
                  │     │     │     │     │     │
                  ▼     ▼     ▼     ▼     ▼     ▼
                M1-M8 C1-C8 S1-S5 L1-L7 R1-R4
```

Major Gates sequentiell. Minor Gates SEQUENTIELL innerhalb eines Majors. Kein "parallel bauen und spaeter integrieren".

---

## 5. Gate-Release-Prozess (aktualisiert)

```
Pro Minor Gate:
  1. DATA DISCOVERY (@worker-pro)
  2. INTERACTION_BRIEF (@game-designer, max 1 Seite)
  3. @planner → GATE_PLAN.md + SPEC_BRIEF.md (als DATEIEN)
  4. Planner SELBSTCHECK (factIds, Size, Cross-Ref)
  5. 4-Augen-Review (@worker-pro)
  6. @worker implementiert Subtask → @code-reviewer → @rules-reviewer → @game-designer
  7. VISUAL-CHECK: @server start → @game-tester (Playwright MCP + Headless) → @server stop
  8. USER-GATE (nur bei Major Gates ODER wenn User "testen" sagt)

Pro Major Gate:
  1-8 wie Minor
  9. ROADMAP.md aktualisieren
  10. Fact-Mismatches korrigieren
```