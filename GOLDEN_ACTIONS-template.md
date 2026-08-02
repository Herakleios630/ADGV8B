# GOLDEN_ACTIONS.md

> **Generiert von:** @game-director in Schritt 0.8
> **Bestätigt durch:** User in Schritt 0.85 (User-Gate VOR @planner)
> **Gesperrt nach:** Schritt 0.85 — @planner MUSS dieser Liste folgen
>
> **Zweck:** Strukturierte Feature-Liste PRO GATE.
> Ersetzt MINIMUM_PLAYABLE.md. Wird GENERIERT, nicht manuell geschrieben.

---

## GATE: [GATE_ID] — [GATE_NAME]

| # | Aktion | Beschreibung | MVP-Klasse | Quelle(n) |
|:--:|--------|-------------|:----------:|-----------|
| 1 | [Name] | [1 Satz] | VOLL | specs/01-regelwerk/XX.md §Y, data/tables/Table_Page_Z.json |
| 2 | [Name] | [1 Satz] | ANZEIGE | specs/01-regelwerk/XX.md §Y |

**MVP-Klassen (vom User in 0.85 bestätigt):**

| Klasse | Bedeutung | Worker-Verhalten |
|--------|----------|-----------------|
| **VOLL** | Vollständig implementiert | Resolver + Reducer + UI + Tests |
| **ANZEIGE** | Anzeige ohne Interaktion | UI-only, kein Resolver |
| **AUTO** | System macht es selbst | Resolver + Reducer, kein User-Input |
| **PASS_2** | Wird in späterem Gate nachgeholt | KEIN Code in diesem Gate |

**Sub-Gates (wenn ≥10 Aktionen → Auto-Split):**

| Sub-Gate | Aktionen | Beschreibung |
|----------|:--------:|-------------|
| [ID]a | 1-4 | [Thema] |
| [ID]b | 5-8 | [Thema] |
| [ID]c | 9-10 | [Thema] |

---

## GENERIERUNGS-REGELN (für @game-director)

1. JEDE Aktion braucht ID, Beschreibung, MVP-Klasse (Vorschlag), Quelle(n)
2. NIE Implementierungsdetails oder Subtask-Namen in die Aktion schreiben
3. Keine Aktion weglassen weil sie "zu komplex" ist — das entscheidet der User in 0.85
4. Quelle MUSS auf konkrete Spec-Sektion + Table verweisen
5. Max 2 Seiten pro Gate
6. Aktion benennen als VERB + OBJEKT (z.B. "Terrain AUSWAEHLEN", "Camp PLATZIEREN")

## INPUT-DATEIEN

- `GAME_VISION.md` — Index: WAS sind die Schritte?
- `specs/01-regelwerk/` — Regel-Details
- `specs/02-architektur/` — UI-Layout, Patterns
- `specs/05-lessons/` — V2-Fehlerwissen
- `data/tables/` — Verifizierte Tabellen
- `facts/` — Extrahierte Facts
