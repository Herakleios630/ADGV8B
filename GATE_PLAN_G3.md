# GATE_PLAN — G3: SETUP (STATE_MACHINE) — AUTO-SPLIT AKTIV

@gate: G3 | @version: 2 | @generated: 2026-08-05 | @profile: STATE_MACHINE
@trace-scope: GAME_VISION.md §2 Schritte 2–10 (Initiative → Region → Terrain → Camps → Battle Plans → Ambush → Deployment → Dismounting → Setup-Exit). STATE_MACHINE: NUR konkrete relevante §2-Schritte, KEINE Vollbelegung.
@actions-active: 14 (A01–A11, A13–A15; A12 = PASS_2 G3-P2-05)
@auto-split: AKTIV — 14 ≥ 10 → HARTER SPLIT in 6 Sub-Gates G3a…G3f. Max 5 Aktionen + Max 5 Subtasks pro Sub-Gate.
@split-begruendung: [2.0]-AUTO-SPLIT vom 2026-08-05. Der ursprüngliche 4-Sub-Gate-Vorschlag hatte G3c-A (Initiative+Region) falsch unter „Battle Plans" platziert und G3b (Terrain+Camps) mit 5 Subtasks an der Belastungsgrenze. Der 6-Sub-Gate-Split folgt den User-Vorgaben (Terrain-Auswahl vs. Platzierung getrennt, Dice-Engine vor Verbrauchern, Battle-Plan+Ambush als private Struktur, Ambush-Inhalt PASS_2) und behebt den G3c-A-Fehler.

---

## AUTO-SPLIT-STRUKTUR (6 Sub-Gates)

```
G3a: CORE INFRASTRUCTURE                   → 5 Subtasks, 5 aktive Aktionen (Infra-Bündel + A01–A04-Skelett)
G3b: INITIATIVE + REGION                   → 2 Subtasks, 4 aktive Aktionen (A01, A02, A03, A04)
G3c: TERRAIN AUSWAHL                       → 2 Subtasks, 1 aktive Aktion   (A05)
G3d: TERRAIN PLATZIERUNG + ADJUSTMENT + CAMPS → 3 Subtasks, 3 aktive Aktionen (A06, A07, A08)
G3e: BATTLE PLANS + PRIVACY + AMBUSH       → 2 Subtasks, 3 aktive Aktionen (A09, A10, A11)
G3f: DEPLOYMENT + DISMOUNTING + ABSCHLUSS  → 4 Subtasks, 3 aktive Aktionen (A13, A14, A15)
────────────────────────────────────────────────────────────────────────────────────
GESAMT:                                      18 Subtasks, 14 aktive Aktionen

Pro Sub-Gate ≤5 Aktionen ✅ | Pro Sub-Gate ≤5 Subtasks ✅ | Kein PASS_2 ✅
```

## Sub-Gate-Abhängigkeiten (sequentiell)

```
G3a (Infra) ──┬──→ G3b (Initiative+Region)
              ├──→ G3c (Terrain-Auswahl) ──→ G3d (Terrain-Platzierung+Camps)
              ├──→ G3e (Battle-Plans+Ambush)
              └──→ G3f (Deployment+Abschluss)
                    ↑                        ↑
                    └── G3d (benötigt Canvas-Foundation)
```

**Parallelisierbar:** G3b, G3c, G3e können nach G3a parallel gebaut werden (keine gegenseitigen Abhängigkeiten). G3d benötigt G3c (Terrain-Engine). G3f benötigt G3d (Canvas-Foundation) und G3e (Battle-Plan/Ambush-Daten).

---

## Jedes Sub-Gate durchläuft die volle Pipeline

Jedes Sub-Gate erhält eigene `*_G3{x}.md`-Artefakte, eigenen 0.5–0.86-Durchlauf, eigenen User-Gate [4]. Die Reihenfolge ist strikt sequentiell innerhalb der Abhängigkeitskette; parallele Sub-Gates (G3b+G3c+G3e) können nach Manager-Entscheidung parallel delegiert werden.

---

## @profile + Trace-Scope je Sub-Gate

| Sub-Gate | @profile | Trace-Scope (§2) |
|----------|----------|-------------------|
| G3a | STATE_MACHINE | Keine direkten §2-Schritte — Foundation für Setup-State-Machine (Types, Dice, Constants, Resolver, State-Init). Siehe GATE_PLAN_G3a.md. |
| G3b | STATE_MACHINE | §2 Schritte 2–3: Initiative berechnen & würfeln, Region wählen |
| G3c | STATE_MACHINE | §2 Schritt 4 Teil 1: Terrain-Auswahl (Mengen, Quota, Compulsory) |
| G3d | STATE_MACHINE | §2 Schritte 4–5: Terrain-Platzierung, Adjustment, Camps |
| G3e | STATE_MACHINE | §2 Schritte 6–7: Battle Plans (PRIVAT), Ambush-Marker (PRIVAT) |
| G3f | STATE_MACHINE | §2 Schritte 8–10: Deployment, Dismounting, Setup-Abschluss (Transition) |

---

## §Post-Gate Playable State (unverändert)

Nach G3 (alle Sub-Gates) kann der Spieler:
1. **Initiative berechnen lassen** (A01 AUTO)
2. **Initiative würfeln** (A02 VOLL)
3. **Rolle wählen** (A03 VOLL)
4. **Region wählen** (A04 VOLL)
5. **Terrain-Stücke auswählen** (A05 VOLL)
6. **Terrain platzieren** (A06 VOLL)
7. **Terrain anpassen** (A07 VOLL)
8. **Camp platzieren** (A08 VOLL)
9. **Battle Plan deklarieren** (A09 VOLL)
10. **Spielerwechsel privat schützen** (A10 VOLL)
11. **Ambush-Marker platzieren** (A11 VOLL)
12. **Corps deployen** (A13 VOLL)
13. **Dismounting entscheiden** (A14 VOLL)
14. **Setup abschließen** (A15 VOLL)

---

## §Bewusster Verzicht (unverändert)

Siehe GATE_PLAN_G3.md @version 1 §Bewusster Verzicht. PASS_2: G3-P2-01…07. Kein PASS_2 in den aktiven Sub-Gates.

---

## Sub-Gate-Detaildateien

| Sub-Gate | Datei | Subtasks | Aktionen |
|----------|-------|:---:|:---:|
| G3a | `GATE_PLAN_G3a.md` | 5 | 5 (Infra + A01–A04 Skelett) |
| G3b | `GATE_PLAN_G3b.md` | 2 | 4 (A01, A02, A03, A04) |
| G3c | `GATE_PLAN_G3c.md` | 2 | 1 (A05) |
| G3d | `GATE_PLAN_G3d.md` | 3 | 3 (A06, A07, A08) |
| G3e | `GATE_PLAN_G3e.md` | 2 | 3 (A09, A10, A11) |
| G3f | `GATE_PLAN_G3f.md` | 4 | 3 (A13, A14, A15) |

---

## Für @build-manager

- **G3a MUSS ZUERST** gebaut werden (alle anderen Sub-Gates hängen von Types/Dice/Constants/Resolver/State ab).
- **G3b, G3c, G3e** können nach G3a parallel delegiert werden.
- **G3d** benötigt G3c (Terrain-Engine).
- **G3f** benötigt G3d (Canvas-Foundation) + G3e (Battle-Plan/Ambush-State-Daten).
- Jedes Sub-Gate hat eigene `GATE_PLAN_G3{x}.md`, die die Subtask-Details, SPEC_BRIEF-Auszüge, INTERACTION_BRIEF-Referenzen und Abhängigkeiten enthalten.
- Task Cards werden vom @senior-worker in Schritt [3.1] pro Subtask erstellt.
