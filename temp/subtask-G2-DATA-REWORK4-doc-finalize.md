# G2-DATA-REWORK4 — Daten-/Doku-Finalisierung (Phoenician-Late + Profile-Choice)

@gate: G2
@subtask: G2-DATA-REWORK4
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT

> **REWORK-Task:** Ausschließlich Daten-/Dokumentationsarbeit. Kein UI/Planner/GATE_PLAN/State/Engine.
> **Vorgänger:** Cards A (canonical-trace), B (bedouin-migration), C (phoenician-rosters), D (assyrian-indus-options).

---

## 1. SPEC_BRIEF — Was ist zu tun?

### Feature 1: Phoenician-Late-Fensterbeschreibung + BC-Vergleichskorrekturen

**Problem 1a:** `GENERATED_SPECS.md` §Phoenician-Late-Roster Zeile 118–119 enthält die missverständliche Formulierung:
> "Late deckt das Fenster **550–353 BC** ab"

Das ist inkonsistent mit:
- `effectiveDate: -600` (600 BC)
- Sardinier/Spanier-Bedingung 800–550 BC (AL32 troops[8]/troops[9])
- Warriors replace-some after 680 BC

**KORREKTUR:** Die Formulierung muss das tatsächliche effektive Fenster des Late-Rosters beschreiben: **680–550 BC** (HCh aktiv ab 900 BC, Sardinier/Spanier 800–550 BC, Warriors after 680 BC, Griechen/Art NICHT aktiv weil vor 353/350 BC). Keine Quellenhistorie verlieren.

**Problem 1b:** `GENERATED_SPECS.md` §Roster-Contract Zeile 197 enthält eine mathematisch falsche Vergleichsnotation:
> `` `-935 > -550` → 935 BC früher ``

`-935 > -550` ist mathematisch FALSCH (−935 ist KLEINER als −550). Die Semantik "935 BC ist früher" ist korrekt, aber der Operator muss `-935 < -550` sein (je negativer = weiter in der Vergangenheit = früher).

**KORREKTUR:** `-935 > -550` → `-935 < -550` mit ergänzender Erläuterung zur Semantik.

**Betroffene Dateien:**
- `GENERATED_SPECS.md`: Zeile 118–119 (Fenster), Zeile 197 (Vergleich)
- `DATA_RULES_G2.md`: Prüfung ob §8.1 konsistent (derzeit korrekt, ggf. kleine Anpassung)
- `FACT_MISMATCH_LOG.md`: Neuer Eintrag dokumentiert die Korrektur

### Feature 2: Fehlende profile-choice-Trace-Einträge

**Problem 2a — Assyrian Javelinmen (AL09 troops[8]):**
Der Katalog `data/army-lists/09-assyrian-empire-sargonid.json` troops[8] hat zwei Profile:
- `Javelinmen` o7 (LMI)
- `Light infantry javelin` o4 (LI)
- sharedPool {0,2}

Im Roster ist 1× Javelinmen o7 gewählt (right wing, count 1). Es gibt **KEINEN** `rosterOptions[]`-Eintrag, der diese Profil-Auswahl dokumentiert.

**→ Neuer rosterOptions-Eintrag (profile-choice) mit allen Feldern.**

**Problem 2b — Assyrian Line infantry Verbleib (AL09 troops[5]):**
Der Katalog troops[5] hat 4 Profile (MS o6, HS o8, Mixed MS/Bowmen o8, Mixed HS/Bowmen o10), sharedPool {2,8}. Im Roster: 6× HS o8 + 2× MS o6 = 8 total (Pool-Max). Existierende Einträge:
- rosterOptions #12: MS→HS profile-choice, appliedCount 6 ✅
- rosterOptions #8: Mixed-unit profile-choice, appliedCount 0 ✅

Es fehlt die explizite Dokumentation, dass **2 Einheiten als MS verbleiben** (identity-choice: MS→MS, appliedCount 2).

**→ Neuer rosterOptions-Eintrag (profile-choice) mit allen Feldern.**

**Problem 2c — Indus Guardsmen (AL34 troops[1]):**
Der Katalog `data/army-lists/34-indus-valley.json` troops[1] (Guardsmen) hat zwei Profile:
- `Medium swordsmen 2HW` e9
- `Medium spearmen` e9
- sharedPool {0,4}

Im Roster: 2× MS 2HW e9 + 2× MSp e9 = 4 total. Es gibt **KEINEN** `rosterOptions[]`-Eintrag, der diese Profil-Auswahl dokumentiert.

**→ Zwei neue rosterOptions-Einträge (profile-choice) mit allen Feldern (je einer pro gewähltem Profil).**

**Feld-Spezifikation für JEDEN neuen Eintrag:**
| Feld | Typ | Beschreibung |
|------|-----|-------------|
| `mode` | string | `"profile-choice"` |
| `sourcePool` | object | `{ "sourceId": "<katalog-pfad>", "entry": "troops[N]", "min": N, "max": N }` |
| `sourceProfile` | object | `{ "type": "<katalog-profil-typ>", "quality": "<q>", "points": N }` (das „Ursprungs"-Profil) |
| `targetProfile` | object | `{ "type": "<katalog-profil-typ>", "quality": "<q>", "points": N }` (das gewählte Profil; bei identity = sourceProfile) |
| `appliedCount` | integer | Anzahl der Einheiten, für die diese Wahl getroffen wurde |
| `allowedMax` | integer\|null | Obergrenze (sharedPool.max oder Profil-spezifisch); null wenn unbeschränkt |
| `pointsDelta` | integer | targetProfile.points − sourceProfile.points |
| `dateCondition` | string\|null | null (keine Dated-Constraints für diese Einträge) |
| `exclusions` | array | `[]` (keine Exklusionen) |
| `exactSource` | string | Exakter Pfad + Feld im Katalog (z.B. `"data/army-lists/09-assyrian-empire-sargonid.json troops[8].profiles[0]+[1]"`) |

**Wichtig:** Keine neuen Regelwerte. Nur tatsächlich im Roster belegte Auswahlentscheidungen dokumentieren.

---

## 2. ERWARTETE DATEIEN

| # | Datei | Status |
|:--:|-------|:---:|
| 1 | `GENERATED_SPECS.md` | MODIFIED (2 Stellen: Zeile 118–119, Zeile 197) |
| 2 | `DATA_RULES_G2.md` | MODIFIED (§8.1 prüfen/korrigieren, §9.2 um 2 neue rosterOptions-Zeilen ergänzen, §10.2 um 2 neue rosterOptions-Zeilen ergänzen) |
| 3 | `DATA_TRACE_G2.md` | MODIFIED (§3.1 rosterOptions-Zeile aktualisieren: 12→14, §3.4 rosterOptions-Zeile aktualisieren: 5→7) |
| 4 | `FACT_AUDIT_G2.md` | MODIFIED (Hinweis auf ergänzte profile-choice-Einträge in §2.7 oder neuem Abschnitt) |
| 5 | `FACT_MISMATCH_LOG.md` | MODIFIED (neuer Eintrag G2-DATA-REWORK4) |
| 6 | `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` | MODIFIED (rosterOptions[]: 2 neue Einträge anhängen, total 12→14) |
| 7 | `data/prebuilt-armies/34-indus-valley.200pt.json` | MODIFIED (rosterOptions[]: 2 neue Einträge anhängen, total 5→7) |

---

## 3. ERWARTETE EXPORTE/SCHLÜSSEL

- `GENERATED_SPECS.md`: §Phoenician-Late-Roster korrigierte Fensterbeschreibung; §Roster-Contract korrigierte Vergleichsnotation
- `DATA_RULES_G2.md` §9.2 rosterOptions-Tabelle: Zeilen 13+14 (Assyrian Javelinmen profile-choice + Line infantry MS identity)
- `DATA_RULES_G2.md` §10.2 rosterOptions-Tabelle: Zeilen 6+7 (Indus Guardsmen MS 2HW identity + MSp identity)
- `DATA_TRACE_G2.md` §3.1: rosterOptions-Zähler von "12" auf "14" korrigiert; §3.4: von "5" auf "7" korrigiert
- `FACT_MISMATCH_LOG.md`: neuer Abschnitt `## G2-DATA-REWORK4 | @rules-reviewer | 2026-08-03`
- Beide Roster-Dateien: `rosterOptions[]` Länge +2 je Datei; alle neuen Einträge haben `"mode": "profile-choice"`

---

## 4. ERLAUBTE NEBENPRODUKTE

- Keine neuen Dateien. Nur Modifikationen.
- `npm run typecheck` darf keine neuen Fehler produzieren (Roster-JSONs sind keine TypeScript-Dateien; Doku-Änderungen sind rein textuell).

---

## 5. ERWARTETE AENDERUNGEN (konkret)

### A. GENERATED_SPECS.md

**A1 — Zeile 118–119 (Fensterbeschreibung korrigieren):**
- ALT: `Late deckt das Fenster 550–353 BC ab: HCh (replace-all), MCv, Sardinier/Spanier`
- NEU: `Late deckt das effektive Fenster 680–550 BC ab (HCh nach 900 BC, Sardinier/Spanier 800–550 BC, Warriors nach 680 BC): KEINE Griechen (vor 353 BC), KEINE Art (vor 350 BC).`
- Die Folgezeile `(600 ∈ [800,550]) — KEINE Griechen (vor 353 BC).` muss entsprechend angepasst werden.

**A2 — Zeile 197 (BC-Vergleich korrigieren):**
- ALT: `` Maschinell vergleichbar (`-935 > -550` → 935 BC früher). ``
- NEU: `` Maschinell vergleichbar (`-935 < -550` → 935 BC früher; je negativer, desto weiter in der Vergangenheit). ``

### B. DATA_RULES_G2.md

**B1 — §8.1 (Phoenician Zeitfenster-Matrix prüfen):**
- Zeile 342–344: Prüfen ob die Late-Zeile konsistent mit der korrigierten Fenster-Formulierung ist.
- Aktuell: `Late | -600 (600 BC) | HCh 4 (replace-all) | 2+1=3 | 10+2=12 | 3 / 1 (600 ∈ [800,550] ✅) | — (vor 353) | — (vor 350)` — das ist korrekt, kein Änderungsbedarf.
- Ggf. kleine Klarstellung in der Tabellenüberschrift oder Fußnote.

**B2 — §9.2 (Assyrian rosterOptions-Tabelle):**
- Nach Zeile 416 (Eintrag #12) zwei neue Zeilen einfügen:

| # | mode | appliedCount | allowedMax | ΔPkt | @source | Anmerkung |
|:--:|------|:---:|:---:|:---:|---------|-----------|
| 13 | profile-choice (Javelinmen) | 1 | 2 | +3 | AL09 troops[8].profiles[0]+[1] | 1× Javelinmen o7 gewählt (LMI); LI javelin o4 nicht gewählt (implizit 0); Pool 0–2 → 1 ∈ [0,2] ✅ |
| 14 | profile-choice (Line infantry MS identity) | 2 | 8 | 0 | AL09 troops[5].profiles[0] | 2× MS o6 verbleiben (nicht zu HS konvertiert); Gesamt 6 HS + 2 MS = 8 ∈ [2,8] ✅ |

- Hinweis-Zeile aktualisieren: "12 Einträge" → "14 Einträge"

**B3 — §10.2 (Indus rosterOptions-Tabelle):**
- Nach Zeile 448 (Eintrag #5) zwei neue Zeilen einfügen:

| # | mode | appliedCount | allowedMax | ΔPkt | @source | Anmerkung |
|:--:|------|:---:|:---:|:---:|---------|-----------|
| 6 | profile-choice (Guardsmen MS 2HW) | 2 | 4 | 0 | AL34 troops[1].profiles[0] | 2× MS 2HW e9 gewählt; identity-choice |
| 7 | profile-choice (Guardsmen MSp) | 2 | 4 | 0 | AL34 troops[1].profiles[1] | 2× MSp e9 gewählt; identity-choice; Gesamt 2+2=4 ∈ [0,4] ✅ |

- Hinweis-Zeile aktualisieren: "5 Einträge" → "7 Einträge"

### C. DATA_TRACE_G2.md

**C1 — §3.1 Zeile 132 (Assyrian rosterOptions-Zähler):**
- ALT: `` `rosterOptions[]` \| array (NEU, optional) \| `12` Einträge: ... ``
- NEU: `` `rosterOptions[]` \| array (NEU, optional) \| `14` Einträge: ... ``
- Beschreibung ergänzen um ", 1 Javelinmen profile-choice 1×, 1 Line-infantry-MS-identity 2×"

**C2 — §3.4 Zeile 232 (Indus rosterOptions-Zähler):**
- ALT: `` `rosterOptions[]` \| array (NEU, optional) \| `5` Einträge: ... ``
- NEU: `` `rosterOptions[]` \| array (NEU, optional) \| `7` Einträge: ... ``
- Beschreibung ergänzen um ", 2 Guardsmen profile-choices 2×+2×"

### D. FACT_AUDIT_G2.md

**D1 — §2.7 (F43/F46):** Ergänzung dass die Roster jetzt vollständige profile-choice-Traces enthalten (14 Assyrian, 7 Indus).

### E. FACT_MISMATCH_LOG.md

**E1 — Neuer Abschnitt am Ende:**
```markdown
## G2-DATA-REWORK4 | @rules-reviewer | 2026-08-03

### Phoenician-Late-Fensterbeschreibung korrigiert
- **GENERATED_SPECS.md §Phoenician-Late-Roster Z. 118–119:** Falsche Fensterbeschreibung
  "550–353 BC" → korrigiert auf "680–550 BC" (effektives Fenster: HCh nach 900 BC,
  Sardinier/Spanier 800–550 BC, Warriors nach 680 BC; KEINE Griechen/Art).
  → @source: `data/prebuilt-armies/32-phoenicians-of-cyprus-late.200pt.json` effectiveDate -600
  → @source: `data/army-lists/32-phoenicians-of-cyprus.json` troops[6]/troops[8]/troops[9]/troops[10]

- **GENERATED_SPECS.md §Roster-Contract Z. 197:** Falscher BC-Vergleich `-935 > -550`
  → korrigiert zu `-935 < -550` (je negativer, desto weiter in der Vergangenheit).
  → @source: Mathematische Korrektheit (Zahlengerade)

### Fehlende profile-choice-Trace-Einträge ergänzt
- **Assyrian rosterOptions[] +2 (12→14):** Javelinmen profile-choice 1× (+3 Pkt,
  AL09 troops[8]) + Line infantry MS identity 2× (AL09 troops[5].profiles[0]).
- **Indus Valley rosterOptions[] +2 (5→7):** Guardsmen MS 2HW identity 2× +
  Guardsmen MSp identity 2× (AL34 troops[1]).
- Keine neuen Regelwerte — ausschließlich Dokumentation bereits getroffener Auswahlentscheidungen.
  → @source: `data/army-lists/09-assyrian-empire-sargonid.json` troops[8], troops[5]
  → @source: `data/army-lists/34-indus-valley.json` troops[1]
```

### F. Roster-Dateien (JSON)

**F1 — `09-assyrian-empire-sargonid.200pt.json`:**
- `rosterOptions[]` um 2 Einträge erweitern (nach bestehendem Eintrag #12)

**Eintrag #13 (Javelinmen profile-choice):**
```json
{
  "mode": "profile-choice",
  "sourcePool": {
    "sourceId": "data/army-lists/09-assyrian-empire-sargonid.json",
    "entry": "troops[8]",
    "min": 0,
    "max": 2
  },
  "sourceProfile": { "type": "Light infantry javelin", "quality": "ordinary", "points": 4 },
  "targetProfile": { "type": "Javelinmen", "quality": "ordinary", "points": 7 },
  "appliedCount": 1,
  "allowedMax": 2,
  "pointsDelta": 3,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/09-assyrian-empire-sargonid.json troops[8].profiles[0]+[1]"
}
```

**Eintrag #14 (Line infantry MS identity):**
```json
{
  "mode": "profile-choice",
  "sourcePool": {
    "sourceId": "data/army-lists/09-assyrian-empire-sargonid.json",
    "entry": "troops[5]",
    "min": 2,
    "max": 8
  },
  "sourceProfile": { "type": "Medium swordsmen", "quality": "ordinary", "points": 6 },
  "targetProfile": { "type": "Medium swordsmen", "quality": "ordinary", "points": 6 },
  "appliedCount": 2,
  "allowedMax": 8,
  "pointsDelta": 0,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/09-assyrian-empire-sargonid.json troops[5].profiles[0]"
}
```

**F2 — `34-indus-valley.200pt.json`:**
- `rosterOptions[]` um 2 Einträge erweitern (nach bestehendem Eintrag #5)

**Eintrag #6 (Guardsmen MS 2HW identity):**
```json
{
  "mode": "profile-choice",
  "sourcePool": {
    "sourceId": "data/army-lists/34-indus-valley.json",
    "entry": "troops[1]",
    "min": 0,
    "max": 4
  },
  "sourceProfile": { "type": "Medium swordsmen 2HW", "quality": "elite", "points": 9 },
  "targetProfile": { "type": "Medium swordsmen 2HW", "quality": "elite", "points": 9 },
  "appliedCount": 2,
  "allowedMax": 4,
  "pointsDelta": 0,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/34-indus-valley.json troops[1].profiles[0]"
}
```

**Eintrag #7 (Guardsmen MSp identity):**
```json
{
  "mode": "profile-choice",
  "sourcePool": {
    "sourceId": "data/army-lists/34-indus-valley.json",
    "entry": "troops[1]",
    "min": 0,
    "max": 4
  },
  "sourceProfile": { "type": "Medium spearmen", "quality": "elite", "points": 9 },
  "targetProfile": { "type": "Medium spearmen", "quality": "elite", "points": 9 },
  "appliedCount": 2,
  "allowedMax": 4,
  "pointsDelta": 0,
  "dateCondition": null,
  "exclusions": [],
  "exactSource": "data/army-lists/34-indus-valley.json troops[1].profiles[1]"
}
```

---

## 6. ALLOWLIST (exakte Pfade, die der Worker ändern darf)

- `GENERATED_SPECS.md`
- `DATA_RULES_G2.md`
- `DATA_TRACE_G2.md`
- `FACT_AUDIT_G2.md`
- `FACT_MISMATCH_LOG.md`
- `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json`
- `data/prebuilt-armies/34-indus-valley.200pt.json`

**NICHT anfassen:**
- `src/` (kein Code)
- `data/army-lists/` (Kataloge sind autoritativ, Stufe 2 — unverändert)
- `schemas/` (keine Schema-Änderung)
- `contracts/` (keine Contract-Änderung)
- `facts/` (keine Fact-Änderung; ggf. in [5] CLEANUP separat)
- `specs/` (keine Spec-Änderung)
- Alle anderen Roster-Dateien (Assyrian/Bedouin/Phoenician-Early/Late/Middle bleiben unverändert)
- `temp/` (keine Task-Card-Änderung)
- `GATE_PLAN_G2.md`, `SPEC_BRIEF_G2.md`, `GOLDEN_ACTIONS_G2.md`, `INTERACTION_BRIEF_G2.md`, `SPEC_TRACE_G2.md`

---

## 7. QUELLEN (die der Worker LESEN muss)

| Quelle | Pfad | Warum |
|--------|------|-------|
| Katalog Assyrian | `data/army-lists/09-assyrian-empire-sargonid.json` | troops[8] Javelinmen-Profile, troops[5] Line-infantry-Profile |
| Katalog Indus | `data/army-lists/34-indus-valley.json` | troops[1] Guardsmen-Profile |
| Katalog Phoenician | `data/army-lists/32-phoenicians-of-cyprus.json` | troops[6]/[8]/[9]/[10] Dated-Constraints (Fenster-Validierung) |
| Roster Assyrian | `data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json` | IST-Stand rosterOptions[], Corps-Einheiten-Counts |
| Roster Indus | `data/prebuilt-armies/34-indus-valley.200pt.json` | IST-Stand rosterOptions[], Corps-Einheiten-Counts |
| Roster Phoenician Late | `data/prebuilt-armies/32-phoenicians-of-cyprus-late.200pt.json` | effectiveDate -600, rosterOptions[] |
| GENERATED_SPECS | `GENERATED_SPECS.md` | Korrekturstellen |
| DATA_RULES_G2 | `DATA_RULES_G2.md` | §8.1, §9.2, §10.2 |
| DATA_TRACE_G2 | `DATA_TRACE_G2.md` | §3.1, §3.4 |
| FACT_AUDIT_G2 | `FACT_AUDIT_G2.md` | §2.7 |
| FACT_MISMATCH_LOG | `FACT_MISMATCH_LOG.md` | Referenz G2-OPTIONS-REVIEW, G2-PREMADE-5-FULL-REVIEW |

---

## 8. CHECKS (nach Durchführung)

1. `GENERATED_SPECS.md`: Kein "550–353 BC" mehr; `-935 < -550` (nicht `>`)
2. `DATA_RULES_G2.md` §9.2: Tabelle hat 14 Zeilen (nicht 12); neue Zeilen haben korrekte @source
3. `DATA_RULES_G2.md` §10.2: Tabelle hat 7 Zeilen (nicht 5); neue Zeilen haben korrekte @source
4. `DATA_TRACE_G2.md` §3.1: rosterOptions-Zeile zeigt "14" und erwähnt die zwei neuen Einträge
5. `DATA_TRACE_G2.md` §3.4: rosterOptions-Zeile zeigt "7" und erwähnt die zwei neuen Einträge
6. `FACT_MISMATCH_LOG.md`: Neuer Abschnitt G2-DATA-REWORK4 vorhanden, beide Korrekturen dokumentiert
7. Assyrian-Roster: `rosterOptions[]` Länge = 14; sourcePool-Feld in neuen Einträgen vorhanden
8. Indus-Roster: `rosterOptions[]` Länge = 7; sourcePool-Feld in neuen Einträgen vorhanden
9. `npm run typecheck` clean (keine neuen TypeScript-Fehler)
10. Beide Roster-JSONs valide (gültiges JSON, keine Syntaxfehler)

---

## 9. REVIEWER

| Reviewer | Grund |
|----------|-------|
| **@code-reviewer** | IMMER (I2, I3, I6) — typecheck, Tests, Dateigrößen, ALLOWLIST |
| **@rules-reviewer** | Neue @source-Verweise auf Katalog-Einträge (AL09 troops[8]/troops[5], AL34 troops[1]) — Quellen müssen gejagt werden |

Kein @game-designer (keine UI-Änderung), kein @visual-artist (keine DOM/CSS-Änderung).

---

## 10. 24GB-VRAM-CHECK

- Features: 2 ✅
- Geschätzter Output: ~120 Zeilen (Doku-Ergänzungen + JSON-Einträge) ✅
- Kontext: ~8K Token (7 Dateien lesen, aber alle kurz) ✅
- Reviewer-Domänen: 2 (code + rules) ✅
- **Ergebnis: Innerhalb 24GB-Limit. Kein Split nötig.**
