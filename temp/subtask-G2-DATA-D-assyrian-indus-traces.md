# G2 DATA-RESOLVE D — Assyrian + Indus Option-/Downgrade-Traces

@gate: G2
@subtask: G2-DATA-D
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@depends-on: G2-DATA-A (canonical-trace), G2-DATA-B (bedouin-migration)

> **Pipeline-Schritt:** [0.55] AUTO-RESOLVE — Option-/Downgrade-Trace für Assyrian + Indus
> **Auftrag:** Assyrian-Roster (AL09) + Indus-Valley-Roster (AL34) um strukturierte
> `effectiveDate`, `rosterOptions[]` ergänzen. Alle Optionen/Upgrades/Downgrades/Profile-Choices
> mit vollständigem Trace. Pattern aus Card B anwenden.
> **KEIN UI. KEIN Planner. KEIN GATE_PLAN. KEIN State/Engine-Code.**
> **REINE Roster-Daten + Dokumentationsarbeit.**

---

## SPEC_BRIEF-Referenz

@source `data/army-lists/09-assyrian-empire-sargonid.json` — autoritativer Katalog AL09 (Stufe 2)
@source `data/army-lists/34-indus-valley.json` — autoritativer Katalog AL34 (Stufe 2)
@source `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` — bestehendes Roster
@source `data/prebuilt-armies/34-indus-valley.200pt.json` — bestehendes Roster
@source `data/prebuilt-armies/17-ancient-bedouin.200pt.json` — Muster-Roster mit rosterOptions (nach Card B)
@source `schemas/prebuilt-roster.schema.json` — Schema (mit effectiveDate + rosterOptions aus Card A/B)
@source User-Vorgabe — Jede Option/Replacement/Downgrade: sourcePool/sourceProfile/targetProfile/appliedCount/allowedMax/pointsDelta/dateCondition/mode/exclusions/exactSource
@source User-Vorgabe — from/ab inklusive; after exklusiv; von-bis inklusive
@source `FACT_MISMATCH_LOG.md` G2-OPTIONS-REVIEW — F1–F9 TIER-2-Findings (abilities unstrukturiert, etc.)
@source `FACT_MISMATCH_LOG.md` G2-PREMADE-5-FULL-REVIEW — AL09 PASS ✅, AL34 PASS ✅
@source `DATA_RULES_G1.md` §3–§4 — Pool-/Punkte-Validierung Assyrian
@source `DATA_RULES_G2.md` §3–§4 — Pool-/Punkte-Validierung Indus Valley

---

## KONTEXT: Option/Upgrade/Downgrade-Typologie

### Assyrian (AL09) — Abilities-Inventar

| Entry | Ability | Typ | Max | ΔPkt |
|-------|---------|-----|:---:|:---:|
| Chariots with 4 horses | upgrade to elite +2 | upgrade | 4 (aus abilities-Text) | +2 |
| Horsemen | upgrade to elite (max 2) +2 | upgrade | 2 | +2 |
| Horsemen | Heavy cavalry bow max 4 (Profil-Note) | profile-max | 4 | — |
| Foot guardsmen | add support +1 | add-support | — | +1 |
| Line infantry | add support +1 | add-support | — | +1 |
| Line infantry | mixed-unit options | profile-choice | — | +2 (mixed) |
| Poor infantry | add support +1 | add-support | — | +1 |
| Egyptians and Kushites | downgrade to mediocre -2 | downgrade | — | -2 |

### Indus Valley (AL34) — Abilities-Inventar

| Entry | Ability | Typ | Max | ΔPkt |
|-------|---------|-----|:---:|:---:|
| Core infantry | downgrade to mediocre -2 | downgrade | — | -2 |
| Bowmen | downgrade to mediocre -2 | downgrade | — | -2 |
| Hill tribesmen | javelinmen downgrade to mediocre -2 | downgrade | — | -2 |

### IST-Zustand der Roster (implizite Entscheidungen)

**Assyrian:**
- Chariots: 2× HCh o11 (NICHT elite) → upgrade NICHT gewählt
- Horsemen: 4× MCv bow o9 + 2× HCv bow o11 (HCv ≤ 4) — KEIN elite
- Foot guardsmen: count=0 → NICHT im Roster
- Line infantry: 6× HS o8 + 2× MS o6 — KEIN mixed, support NICHT explizit
- Poor infantry: count=0 → NICHT im Roster
- Egyptians: 2× Bowmen o7 (NICHT mediocre)
- Levi: 1× Levy o3 (keine abilities)

**Indus Valley:**
- Core infantry: 3× MS o6 + 3× MSp o7 (NICHT mediocre) — downgrade NICHT gewählt
- Bowmen: 9× o7 (NICHT mediocre) — downgrade NICHT gewählt
- Hill tribesmen: 2× Javelinmen o7 + 1× LI jav o4 — Javelinmen NICHT downgraded

Beide Roster haben KEINE `effectiveDate` und KEIN `rosterOptions[]`.

---

## AUFGABEN

### Aufgabe 1: `effectiveDate` in beiden Rostern setzen

#### 1a: Assyrian (AL09)

**Katalog-dateRange:** "745 - 609 BC"
**Enthaltene dated constraints:** KEINE. Alle Einheiten sind im gesamten Zeitraum verfügbar.
→ Kein Dated-Constraint, das ein bestimmtes Datum erzwingt.

**effectiveDate-Wahl (TIER 2):** Mitte des Katalog-Zeitraums: `-677` (≈677 BC, Mittelwert von 745 und 609).
Oder: `-745` (frühestmögliches Datum).

**Entscheidung des @senior-worker:** `-745` (745 BC) — das früheste Datum des Katalog-Zeitraums.
Da keine dated constraints existieren, ist jedes Datum innerhalb [609, 745] legal.
Das früheste Datum ist die konservativste Wahl (keine impliziten Annahmen über spätere Perioden).
@source: NONE (TIER 2 — diese Entscheidung selbst).

```json
"effectiveDate": {
  "year": -745,
  "month": null,
  "day": null
}
```

#### 1b: Indus Valley (AL34)

**Katalog-dateRange:** "2700 - 1500 BC"
**Enthaltene dated constraints:** KEINE. Alle Einheiten immer verfügbar.

**effectiveDate:** `-2700` (2700 BC) — frühestes Datum, konservativste Wahl.

```json
"effectiveDate": {
  "year": -2700,
  "month": null,
  "day": null
}
```

**Position:** Nach `"isReadOnly"` und vor `"camp"` (identisch mit Card B-Pattern).

---

### Aufgabe 2: `rosterOptions[]` für Assyrian erstellen

Erstelle im Assyrian-Roster (nach `"camp"`, vor `"corps"`) das `rosterOptions[]`-Array
mit MINDESTENS diesen 10 Einträgen:

#### Eintrag 1: Chariot elite upgrade (NICHT ANGEWANDT)

```json
{
  "mode": "upgrade",
  "sourceProfile": { "type": "Heavy chariot impact", "quality": "ordinary", "points": 11 },
  "targetProfile": { "type": "Heavy chariot impact", "quality": "elite", "points": 13 },
  "appliedCount": 0,
  "allowedMax": 4,
  "pointsDelta": 2,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/09-assyrian-empire-sargonid.json troops[0].abilities[0]"
}
```

#### Eintrag 2: Horsemen elite upgrade (NICHT ANGEWANDT)

```json
{
  "mode": "upgrade",
  "sourceProfile": { "type": "Medium cavalry bow", "quality": "ordinary", "points": 9 },
  "targetProfile": { "type": "Medium cavalry bow", "quality": "elite", "points": 11 },
  "appliedCount": 0,
  "allowedMax": 2,
  "pointsDelta": 2,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/09-assyrian-empire-sargonid.json troops[1].abilities[0]"
}
```

#### Eintrag 3: Horsemen Heavy-Cav-Profil (profile-choice, ANGEWANDT)

```json
{
  "mode": "profile-choice",
  "sourceProfile": { "type": "Medium cavalry bow", "quality": "ordinary", "points": 9 },
  "targetProfile": { "type": "Heavy cavalry bow", "quality": "ordinary", "points": 11 },
  "appliedCount": 2,
  "allowedMax": 4,
  "pointsDelta": 2,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/09-assyrian-empire-sargonid.json troops[1].profiles[1].note"
}
```

**Hinweis:** Das Profil "Heavy cavalry bow" hat `"note": "max 4"` — dokumentiert das versteckte Maximum.
2× HCv bow gewählt (≤4 ✅), 4× MCv bow bleiben.

#### Eintrag 4: Foot guardsmen (NICHT IM ROSTER)

```json
{
  "mode": "profile-choice",
  "sourceProfile": { "type": "Medium swordsmen", "quality": "elite", "points": 8 },
  "targetProfile": { "type": "Medium swordsmen", "quality": "elite", "points": 8 },
  "appliedCount": 0,
  "allowedMax": 2,
  "pointsDelta": 0,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/09-assyrian-empire-sargonid.json troops[4]"
}
```

**Hinweis:** `appliedCount: 0` = Foot guardsmen wurden geprüft, aber nicht ins Roster aufgenommen.
`allowedMax: 2` aus sharedPool.

#### Eintrag 5: Foot guardsmen support (add-support, NICHT ANGEWANDT)

```json
{
  "mode": "add-support",
  "sourceProfile": { "type": "Medium swordsmen", "quality": "elite", "points": 8 },
  "targetProfile": { "type": "Medium swordsmen", "quality": "elite", "points": 9 },
  "appliedCount": 0,
  "allowedMax": null,
  "pointsDelta": 1,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/09-assyrian-empire-sargonid.json troops[4].abilities[0]"
}
```

#### Eintrag 6: Line infantry support (add-support, NICHT ANGEWANDT)

```json
{
  "mode": "add-support",
  "sourceProfile": { "type": "Heavy swordsmen", "quality": "ordinary", "points": 8 },
  "targetProfile": { "type": "Heavy swordsmen", "quality": "ordinary", "points": 9 },
  "appliedCount": 0,
  "allowedMax": null,
  "pointsDelta": 1,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/09-assyrian-empire-sargonid.json troops[5].abilities[0]"
}
```

⚠️ **TIER-2-Ambiguität (F6 aus FACT_MISMATCH_LOG):** "add support" — unklar ob Melee-Support
oder Missile-Support. Beide kosten +1 Pkt (T81M). targetProfile dokumentiert mit +1 Pkt,
der genaue Support-Typ wird im Builder-Gate aufgelöst.

#### Eintrag 7: Line infantry mixed-unit (profile-choice, NICHT ANGEWANDT)

```json
{
  "mode": "profile-choice",
  "sourceProfile": { "type": "Heavy swordsmen", "quality": "ordinary", "points": 8 },
  "targetProfile": { "type": "Mixed unit (1/2 Heavy swordsmen + 1/2 Bowmen)", "quality": "ordinary", "points": 10 },
  "appliedCount": 0,
  "allowedMax": null,
  "pointsDelta": 2,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/09-assyrian-empire-sargonid.json troops[5].profiles[2]+[3]"
}
```

#### Eintrag 8: Poor infantry (NICHT IM ROSTER)

```json
{
  "mode": "profile-choice",
  "sourceProfile": { "type": "Medium swordsmen", "quality": "mediocre", "points": 4 },
  "targetProfile": { "type": "Medium swordsmen", "quality": "mediocre", "points": 4 },
  "appliedCount": 0,
  "allowedMax": 4,
  "pointsDelta": 0,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/09-assyrian-empire-sargonid.json troops[6]"
}
```

#### Eintrag 9: Egyptians downgrade (downgrade, NICHT ANGEWANDT)

```json
{
  "mode": "downgrade",
  "sourceProfile": { "type": "Bowmen", "quality": "ordinary", "points": 7 },
  "targetProfile": { "type": "Bowmen", "quality": "mediocre", "points": 5 },
  "appliedCount": 0,
  "allowedMax": null,
  "pointsDelta": -2,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/09-assyrian-empire-sargonid.json troops[7].abilities[0]"
}
```

#### Eintrag 10: Line infantry profile-choice HS+MS (ANGEWANDT)

```json
{
  "mode": "profile-choice",
  "sourceProfile": { "type": "Medium swordsmen", "quality": "ordinary", "points": 6 },
  "targetProfile": { "type": "Heavy swordsmen", "quality": "ordinary", "points": 8 },
  "appliedCount": 6,
  "allowedMax": null,
  "pointsDelta": 2,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/09-assyrian-empire-sargonid.json troops[5].profiles[0]+[1]"
}
```

**Hinweis:** 6× HS o8, 2× MS o6. Pool 2–8: 6+2=8 ✅.

---

### Aufgabe 3: `rosterOptions[]` für Indus Valley erstellen

Erstelle im Indus-Valley-Roster (nach `"camp"`, vor `"corps"`) das `rosterOptions[]`-Array
mit MINDESTENS diesen 5 Einträgen:

#### Eintrag 1: Core infantry downgrade (downgrade, NICHT ANGEWANDT)

```json
{
  "mode": "downgrade",
  "sourceProfile": { "type": "Medium swordsmen", "quality": "ordinary", "points": 6 },
  "targetProfile": { "type": "Medium swordsmen", "quality": "mediocre", "points": 4 },
  "appliedCount": 0,
  "allowedMax": null,
  "pointsDelta": -2,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/34-indus-valley.json troops[2].abilities[0]"
}
```

⚠️ **Hinweis:** Downgrade gilt für BEIDE Core-Infantry-Profile (MS o6 UND MSp o7).
Mspearmen m5 = T81M MI m5. ZWEI Einträge nötig (einer pro Profil).

#### Eintrag 2: Core infantry MSp downgrade (downgrade, NICHT ANGEWANDT)

```json
{
  "mode": "downgrade",
  "sourceProfile": { "type": "Medium spearmen", "quality": "ordinary", "points": 7 },
  "targetProfile": { "type": "Medium spearmen", "quality": "mediocre", "points": 5 },
  "appliedCount": 0,
  "allowedMax": null,
  "pointsDelta": -2,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/34-indus-valley.json troops[2].abilities[0]"
}
```

#### Eintrag 3: Bowmen downgrade (downgrade, NICHT ANGEWANDT)

```json
{
  "mode": "downgrade",
  "sourceProfile": { "type": "Bowmen", "quality": "ordinary", "points": 7 },
  "targetProfile": { "type": "Bowmen", "quality": "mediocre", "points": 5 },
  "appliedCount": 0,
  "allowedMax": null,
  "pointsDelta": -2,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/34-indus-valley.json troops[3].abilities[0]"
}
```

#### Eintrag 4: Hill tribesmen Javelinmen downgrade (downgrade, NICHT ANGEWANDT)

```json
{
  "mode": "downgrade",
  "sourceProfile": { "type": "Javelinmen", "quality": "ordinary", "points": 7 },
  "targetProfile": { "type": "Javelinmen", "quality": "mediocre", "points": 5 },
  "appliedCount": 0,
  "allowedMax": null,
  "pointsDelta": -2,
  "dateCondition": null,
  "exclusions": ["Light infantry javelin"],
  "exactSource": "data/army-lists/34-indus-valley.json troops[4].abilities[0]"
}
```

⚠️ **Profil-selektiv:** "javelinmen downgrade to mediocre" — NUR Javelinmen (LMI), NICHT LI javelin.
`exclusions: ["Light infantry javelin"]`.

#### Eintrag 5: Hill tribesmen profile-choice (ANGEWANDT)

```json
{
  "mode": "profile-choice",
  "sourceProfile": { "type": "Light infantry javelin", "quality": "ordinary", "points": 4 },
  "targetProfile": { "type": "Javelinmen", "quality": "ordinary", "points": 7 },
  "appliedCount": 2,
  "allowedMax": null,
  "pointsDelta": 3,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/34-indus-valley.json troops[4].profiles[0]+[1]"
}
```

**Hinweis:** 2× Javelinmen o7, 1× LI jav o4. Pool 0–4: 2+1=3 ✅.

---

### Aufgabe 4: Dokumentation aktualisieren

#### 4a: `DATA_RULES_G2.md` — §9 + §10 ergänzen

Nach §7 (Bedouin) und §8 (Phoenician) zwei neue Sektionen:

**§9: Option-Trace — AL09 Assyrian**
- effectiveDate -745 (Begründung)
- 10 rosterOptions-Einträge mit @source
- Keine dated constraints → keine Datums-Validierung nötig
- HCv-Max 4 dokumentiert (Profil-Note)
- "add support" Ambiguität dokumentiert (T81M: +1 Pkt, Typ unklar)

**§10: Option-Trace — AL34 Indus Valley**
- effectiveDate -2700 (Begründung)
- 5 rosterOptions-Einträge mit @source
- Profil-selektiver Downgrade ("javelinmen") dokumentiert
- Keine dated constraints

**Geschätzte Länge: ~50 Zeilen (2 × 25).**

#### 4b: `DATA_TRACE_G2.md` — §3 Assyrian + Indus aktualisieren

Bestehende Abschnitte um `effectiveDate`- und `rosterOptions`-Zeilen ergänzen.

#### 4c: `GENERATED_SPECS.md` — 2 neue Einträge

```markdown
## §Assyrian-Option-Trace — AL09 Upgrade/Downgrade-Entscheidungen

- **Typ:** Daten + Design-Entscheidung
- **Erstellt in:** Gate G2 (AUTO-RESOLVE G2-DATA-D)
- **Grund:** Upgrade-/Downgrade-/Profil-Entscheidungen im Assyrian-Roster waren nur implizit.
- **Erstellt:** `rosterOptions[]` im Assyrian-Roster (10 Einträge)
- **Design-Notizen:**
  - Keine dated constraints → effectiveDate -745 (Katalog-Start)
  - HCv-Max 4 ist ein Profil-Note-Constraint, kein sharedPool-Max
  - "add support" = +1 Pkt (T81M), Support-Typ im Builder aufzulösen
  - Foot guardsmen + Poor infantry count=0 (geprüft, nicht gewählt)

## §Indus-Valley-Option-Trace — AL34 Downgrade-Entscheidungen

- **Typ:** Daten + Design-Entscheidung
- **Erstellt in:** Gate G2 (AUTO-RESOLVE G2-DATA-D)
- **Grund:** Downgrade-Entscheidungen im Indus-Valley-Roster waren nur implizit.
- **Erstellt:** `rosterOptions[]` im Indus-Valley-Roster (5 Einträge)
- **Design-Notizen:**
  - Keine dated constraints → effectiveDate -2700 (Katalog-Start)
  - "javelinmen downgrade" = profil-selektiv (nur LMI, nicht LI)
  - Alle 3 Downgrades NICHT gewählt (appliedCount=0)
```

#### 4d: `FACT_MISMATCH_LOG.md` — neuer Eintrag

```
## G2-DATA-D | @rules-reviewer | 2026-08-03
- **factId `operational.prebuilt-armies.roster-assyrian-200` (F43) + `roster-indus-valley-200` (F46)**:
  Beide Roster um effectiveDate + rosterOptions[] mit vollständigem Option-/Downgrade-Trace ergänzt.
  Assyrian: 10 Einträge (4 upgrades/downgrades/abilities, 2 profilspezifische Maxima, 4 profile-choices).
  Indus Valley: 5 Einträge (3 downgrades, 2 profile-choices).
  Alle appliedCount-Werte dokumentieren IST-Entscheidungen. 0 Blockers.
  → @source: AL09, AL34 (Stufe 2)
  → @source: `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json`
  → @source: `data/prebuilt-armies/34-indus-valley.200pt.json`
```

---

## ERWARTETE DATEIEN

| # | Datei | Aktion | Typ |
|:--:|-------|:---:|-----|
| 1 | `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` | ÄNDERN (add effectiveDate + rosterOptions) | Daten (JSON) |
| 2 | `data/prebuilt-armies/34-indus-valley.200pt.json` | ÄNDERN (add effectiveDate + rosterOptions) | Daten (JSON) |
| 3 | `DATA_RULES_G2.md` | ÄNDERN (add §9 + §10) | Dokumentation (MD) |
| 4 | `DATA_TRACE_G2.md` | ÄNDERN (Assyrian + Indus Abschnitte) | Dokumentation (MD) |
| 5 | `GENERATED_SPECS.md` | ÄNDERN (2 neue Einträge) | Dokumentation (MD) |
| 6 | `FACT_MISMATCH_LOG.md` | ÄNDERN (append) | Dokumentation (MD) |

---

## ERWARTETE EXPORTE / SCHLÜSSEL

### Assyrian-Roster (Datei #1):
- `effectiveDate: { "year": -745, "month": null, "day": null }`
- `rosterOptions[]`: ≥10 Einträge
- Einträge 1–2: upgrade (appliedCount=0)
- Eintrag 3: profile-choice HCv (appliedCount=2, allowedMax=4)
- Einträge 4–5: Foot guardsmen (appliedCount=0)
- Eintrag 6: add-support Line infantry (appliedCount=0)
- Eintrag 7: mixed-unit (appliedCount=0)
- Eintrag 8: Poor infantry (appliedCount=0)
- Eintrag 9: downgrade Egyptians (appliedCount=0)
- Eintrag 10: profile-choice HS+MS (appliedCount=6)
- Alle bestehenden Felder UNVERÄNDERT (`pointBreakdown.total === 200`)

### Indus-Valley-Roster (Datei #2):
- `effectiveDate: { "year": -2700, "month": null, "day": null }`
- `rosterOptions[]`: ≥5 Einträge
- Einträge 1–2: downgrade Core infantry MS+MSp (appliedCount=0)
- Eintrag 3: downgrade Bowmen (appliedCount=0)
- Eintrag 4: downgrade Javelinmen (appliedCount=0, exclusions=["Light infantry javelin"])
- Eintrag 5: profile-choice Javelinmen+LI jav (appliedCount=2)
- Alle bestehenden Felder UNVERÄNDERT (`pointBreakdown.total === 200`)

### Dokumentation:
- DATA_RULES_G2.md: §9 (Assyrian, ~25 Zeilen) + §10 (Indus, ~25 Zeilen)
- DATA_TRACE_G2.md: effectiveDate + rosterOptions Zeilen in beiden Abschnitten
- GENERATED_SPECS.md: 2 neue §-Einträge
- FACT_MISMATCH_LOG.md: neuer G2-DATA-D Block

---

## ERLAUBTE NEBENPRODUKTE

| Nebenprodukt | Erlaubt? | Begründung |
|-------------|:---:|-----------|
| Schema-Änderungen | ❌ NEIN | Schema bereits in Card A/B erweitert |
| Contract-Änderungen | ❌ NEIN | Contract in Card A erweitert |
| Neue Facts | ❌ NEIN | [5] CLEANUP |
| Andere Roster ändern | ❌ NEIN | Nur Assyrian + Indus in dieser Card |
| `data/army-lists/` Änderungen | ❌ NEIN | Stufe 2 |

---

## ALLOWLIST

| Pfad | Erstellen | Ändern | Löschen |
|------|:---:|:---:|:---:|
| `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` | — | ✅ | — |
| `data/prebuilt-armies/34-indus-valley.200pt.json` | — | ✅ | — |
| `DATA_RULES_G2.md` | — | ✅ (append §9+§10) | — |
| `DATA_TRACE_G2.md` | — | ✅ (2 Abschnitte) | — |
| `GENERATED_SPECS.md` | — | ✅ (2 neue Einträge) | — |
| `FACT_MISMATCH_LOG.md` | — | ✅ (append) | — |

**ALLE ANDEREN DATEIEN SIND GESPERRT.**

---

## QUELLENREFERENZEN (Lese-Pflicht)

| # | Datei | Zweck |
|:--:|-------|-------|
| 1 | `data/army-lists/09-assyrian-empire-sargonid.json` | Autoritativer Katalog AL09 |
| 2 | `data/army-lists/34-indus-valley.json` | Autoritativer Katalog AL34 |
| 3 | `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` | IST-Roster |
| 4 | `data/prebuilt-armies/34-indus-valley.200pt.json` | IST-Roster |
| 5 | `data/prebuilt-armies/17-ancient-bedouin.200pt.json` | Muster-Roster mit rosterOptions (nach Card B) |
| 6 | `schemas/prebuilt-roster.schema.json` | Schema (nach Card A/B) |
| 7 | `DATA_RULES_G1.md` §3–§4 | Pool-/Punkte-Validierung Assyrian |
| 8 | `DATA_RULES_G2.md` §3–§4 | Pool-/Punkte-Validierung Indus Valley |
| 9 | `FACT_MISMATCH_LOG.md` G2-OPTIONS-REVIEW | F1–F9 Findings |
| 10 | `GENERATED_SPECS.md` | Bestehende Einträge |
| 11 | `DATA_TRACE_G2.md` | Trace-Dokument (nach Card A) |

---

## SELBSTCHECKS

### Check 1: effectiveDate
- [ ] Assyrian: `"effectiveDate": { "year": -745, "month": null, "day": null }`
- [ ] Indus Valley: `"effectiveDate": { "year": -2700, "month": null, "day": null }`
- [ ] Position: nach `"isReadOnly"`, vor `"camp"`

### Check 2: Assyrian rosterOptions[]
- [ ] ≥10 Einträge
- [ ] Alle upgrades mit appliedCount=0, allowedMax, pointsDelta=+2
- [ ] HCv profile-choice: appliedCount=2, allowedMax=4
- [ ] HS+MS profile-choice: appliedCount=6 (HS), MS count=2 ebenfalls dokumentiert
- [ ] Foot guardsmen + Poor infantry: appliedCount=0 (nicht im Roster)
- [ ] "add support" mit pointsDelta=+1, Ambiguität in exactSource dokumentiert
- [ ] JEDER Eintrag hat `exactSource`

### Check 3: Indus Valley rosterOptions[]
- [ ] ≥5 Einträge
- [ ] Core infantry MS downgrade: appliedCount=0
- [ ] Core infantry MSp downgrade: appliedCount=0
- [ ] Bowmen downgrade: appliedCount=0
- [ ] Hill tribesmen Javelinmen downgrade: appliedCount=0, exclusions=["Light infantry javelin"]
- [ ] Hill tribesmen profile-choice: appliedCount=2 (Javelinmen), LI jav count=1 ebenfalls dokumentiert
- [ ] JEDER Eintrag hat `exactSource`

### Check 4: Roster-Integrität
- [ ] Beide Roster: alle bestehenden Felder UNVERÄNDERT
- [ ] Beide Roster: `pointBreakdown.total === 200`
- [ ] Beide Roster: valides JSON
- [ ] Beide Roster: validieren gegen Schema (rosterOptions ist jetzt im Schema)

### Check 5: Dokumentation
- [ ] DATA_RULES_G2.md: §9 + §10 vorhanden
- [ ] DATA_TRACE_G2.md: Assyrian + Indus Abschnitte aktualisiert
- [ ] GENERATED_SPECS.md: 2 neue §-Einträge
- [ ] FACT_MISMATCH_LOG.md: G2-DATA-D Block appended

### Check 6: ALLOWLIST
- [ ] `git status` zeigt NUR Änderungen in den 6 ALLOWLIST-Pfaden
- [ ] Keine Änderungen an anderen Roster-JSONs
- [ ] Keine Änderungen an Schema/Contract/Facts

### Check 7: Datei-Größen
- [ ] Assyrian-Roster: ≤ 130 Zeilen (~60 + ~10 rosterOptions + ~5 effDate)
- [ ] Indus-Valley-Roster: ≤ 120 Zeilen (~65 + ~8 rosterOptions + ~5 effDate)
- [ ] DATA_RULES_G2.md: ≤ 420 Zeilen (~370 + ~50)

---

## REVIEWER

| Reviewer | Grund | Pflicht? |
|----------|-------|:---:|
| **@code-reviewer** | Immer — JSON-Validität, Schema, ALLOWLIST | ✅ |
| **@rules-reviewer** | Enthält @rule factIds + Option-Traces gegen AL09/AL34 (Stufe 2). Prüft: Upgrade/Downgrade-ΔPkt korrekt? Profil-selektive Exclusions korrekt? effectiveDate-Begründung valide? | ✅ |
| @game-designer | Keine UI | ❌ |
| @visual-artist | Keine DOM/CSS | ❌ |

---

## 24GB-VRAM-PRÜFUNG

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 2 (Assyrian Trace + Indus Trace) | ≤2 | ✅ |
| Geschätzte Output-Zeilen | ~15 (effDates) + ~130 (2× rosterOptions) + ~50 (Doku) + ~30 (GEN_SPECS) + ~10 (Trace) = ~235 | Daten/Doku = beliebig | ✅ |
| Source-Code | 0 Zeilen | ≤200 | ✅ |
| Reviewer-Domänen | 2 (@code-reviewer + @rules-reviewer) | ✅ |
| Spec-Lesen | ~11 Dateien, ~1800 Zeilen | ~32K Token | ✅ |

---

## ABHÄNGIGKEITEN

- **VOR dieser Task:** Card A (effectiveDate Schema), Card B (rosterOptions-Pattern) completed
- **NACH dieser Task:** ALLE 4 Cards completed → @rules-reviewer validiert → @game-director VISION-DATA-ABGLEICH → [0.55] APPROVED → @planner [1]
- Card D kann parallel zu Card C nach Card B starten

---

## BASELINE-VOLLSTÄNDIGKEIT

| Baseline-Element | Vorhanden? |
|------------------|:---:|
| ERWARTETE DATEIEN | ✅ (6 Dateien) |
| ERWARTETE EXPORTE/SCHLUESSEL | ✅ (effDate, rosterOptions-Struktur, 10+5 Einträge) |
| ERLAUBTE NEBENPRODUKTE | ✅ (5 verneint) |
| ERWARTETE AENDERUNGEN | ✅ (6 Blöcke) |
| ALLOWLIST | ✅ (6 Pfade) |
| Quellenreferenzen | ✅ (11 Dateien) |
| Selbstchecks | ✅ (7 Checks, 30+ Prüfpunkte) |
| Reviewer-Liste | ✅ (2 Reviewer) |
| 24GB-Prüfung | ✅ |
| @profile | ✅ (UI_PRODUCT) |
| User-Semantik eingehalten | ✅ (jede Option mit allen Pflichtfeldern, exclusions bei profil-selektiven downgrades) |
