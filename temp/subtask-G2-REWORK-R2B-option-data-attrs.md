@gate: G2
@subtask: G2-REWORK-R2B
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: G2-REWORK-R2A (R2A extrahiert optionRow+createDetailCard nach army-detail-card.ts — R2B ändert DIESE Datei)
@reviewers: @code-reviewer, @game-designer

# Task Card: G2-REWORK-R2B — data-option-source / data-option-target mit echten Display-Strings

> **@game-designer Blocker:**
> INTERACTION_BRIEF_G2.md §DOM-ATTRIBUTE Z.211 verlangt: `data-option-source`, `data-option-target`
> (volle Display-Strings: `"Medium swordsmen (ordinary, 6pts)"`).
>
> Aktuell im Code: `data-option-source-type` / `data-option-target-type` (NUR Typ-String:
> `"Medium swordsmen"` — OHNE quality + points).
>
> → `data-option-source` und `data-option-target` MÜSSEN hinzugefügt werden mit den
> vollen `srcLabel`/`tgtLabel`-Strings aus `optionRow()`.
> `data-option-source-type` / `data-option-target-type` bleiben erhalten (Rückwärtskompatibilität).
>
> ⚠️ **R2A hat `optionRow()` nach `src/ui/army-detail-card.ts` ausgelagert.**
> R2B ändert `src/ui/army-detail-card.ts` (nicht mehr `army-selection.ts`).
> Kein main/state-Change. Reine DOM-Attribut-Ergänzung.

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/army-detail-card.ts` | AENDERN | ~75 (nach R2A) | 200 | **~78** |
| `src/ui/__tests__/army-selection.test.ts` | AENDERN | ~180 (nach R2A) | 200 | **~188** |

## ERWARTETE EXPORTE/SCHLUESSEL

### `src/ui/army-detail-card.ts` (~75→~78 Z, +3 Z)

**`optionRow()` — `data`-Objekt erweitern (nach R2A in army-detail-card.ts):**

Die `srcLabel`/`tgtLabel`-Variablen (bereits berechnet für Text-Rendering) werden als
`data-option-source` / `data-option-target` ins `data`-Attribut-Objekt aufgenommen.

```ts
/** rosterOptions[]-Trace. @source DATA_RULES_G2.md §10 | INTERACTION_BRIEF_G2.md §DOM-ATTRIBUTE Z.211 */
function optionRow(option: RosterOption): HTMLElement {
  const src = option.sourceProfile;
  const tgt = option.targetProfile;
  const srcLabel = src ? `${src.type} (${src.quality}${src.points != null ? `, ${src.points}pts` : ''})` : '';
  const tgtLabel = tgt ? `${tgt.type} (${tgt.quality}${tgt.points != null ? `, ${tgt.points}pts` : ''})` : '';
  // ... text-Berechnung unverändert ...
  const data: Record<string, string> = {
    'data-roster-option': '',
    'data-option-mode': option.mode,
    'data-option-source-type': src?.type ?? '',     // unverändert (Rückwärtskompatibilität)
    'data-option-target-type': tgt?.type ?? '',     // unverändert
    'data-option-source': srcLabel,                  // ← NEU: voller Display-String
    'data-option-target': tgtLabel,                  // ← NEU: voller Display-String
    'data-option-applied': String(option.appliedCount),
    'data-option-max': option.allowedMax != null ? String(option.allowedMax) : '',
    'data-option-delta': String(option.pointsDelta),
  };
  // ... Rest unverändert ...
}
```

> **Anker-Werte für Tests:**
> - `data-option-source`: `"Medium swordsmen (ordinary, 6pts)"`
> - `data-option-target`: `"Heavy swordsmen (ordinary, 8pts)"`
> - Bei `sourceProfile === undefined` → `data-option-source=""` (leerer String)
> - Bei `targetProfile === undefined` → `data-option-target=""` (leerer String)

### `src/ui/__tests__/army-selection.test.ts` (~180→~188 Z, +8 Z)

**T11 erweitern — neue data-option-source/target-Assertions (nach bestehenden Z.135–153):**

```ts
it('T11b: data-option-source / data-option-target zeigen volle Display-Strings', () => {
  const c = render(uiState({ filterPeriodP1: -745, selectedRosterP1: OPTION_ROSTER.rosterId,
    armyValidation: INVALID }, [OPTION_ROSTER]));
  const card = c.querySelector('[data-testid="selected-army-card-p1"]');
  const opts = card?.querySelectorAll('[data-roster-option]');
  expect(opts?.length).toBe(3);
  // Option 0: upgrade Medium swordsmen → Heavy swordsmen
  expect(opts?.[0]?.getAttribute('data-option-source')).toBe('Medium swordsmen (ordinary, 6pts)');
  expect(opts?.[0]?.getAttribute('data-option-target')).toBe('Heavy swordsmen (ordinary, 8pts)');
  // data-option-source-type bleibt unverändert erhalten
  expect(opts?.[0]?.getAttribute('data-option-source-type')).toBe('Medium swordsmen');
  expect(opts?.[0]?.getAttribute('data-option-target-type')).toBe('Heavy swordsmen');
  // Option 1: profile-choice Bowmen → Javelinmen (keine Punkte im Profil? pts=7)
  expect(opts?.[1]?.getAttribute('data-option-source')).toBe('Bowmen (ordinary, 7pts)');
  expect(opts?.[1]?.getAttribute('data-option-target')).toBe('Javelinmen (ordinary, 7pts)');
  // Option 2: downgrade Javelinmen ordinary → mediocre
  expect(opts?.[2]?.getAttribute('data-option-source')).toBe('Javelinmen (ordinary, 7pts)');
  expect(opts?.[2]?.getAttribute('data-option-target')).toBe('Javelinmen (mediocre, 5pts)');
});
```

## ERLAUBTE NEBENPRODUKTE

- Keine

## ERWARTETE AENDERUNGEN

1. **`data-option-source` / `data-option-target` hinzufügen**: In `optionRow()` (jetzt in `army-detail-card.ts`) werden zwei neue `data`-Einträge ergänzt: `'data-option-source': srcLabel` und `'data-option-target': tgtLabel`. Die bestehenden `data-option-source-type`/`data-option-target-type` bleiben erhalten.

2. **Unit-Test-Erweiterung**: T11b prüft die neuen Attribute mit exakten Display-Strings inkl. quality + points.

## ALLOWLIST

```
src/ui/army-detail-card.ts
src/ui/__tests__/army-selection.test.ts
```

## VERBINDLICHE DOM-ATTRIBUTE (I13 — neue Attribute)

**Detailkarte Options-Trace (NEU):**
- `data-option-source` — voller Display-String: `"{type} ({quality}, {points}pts)"` oder leer
- `data-option-target` — voller Display-String: `"{type} ({quality}, {points}pts)"` oder leer

**Detailkarte Options-Trace (unverändert):**
- `data-option-source-type` — nur Typ-String (Rückwärtskompatibilität)
- `data-option-target-type` — nur Typ-String (Rückwärtskompatibilität)
- `data-option-mode`, `data-option-applied`, `data-option-max`, `data-option-delta`, `data-option-date`

## SPEC_BRIEF-Referenzen

- `SPEC_BRIEF_G2.md` §G2-V3-B — DOM-ATTRIBUTE, Option-Trace
- `INTERACTION_BRIEF_G2.md` §DOM-ATTRIBUTE Z.211 — `data-option-source`, `data-option-target`
- `DATA_RULES_G2.md` §10 — RosterOption.sourceProfile/targetProfile Felder
- `DATA_TRACE_G2.md` §§3.1–3.7 — sourceProfile/targetProfile je Roster (Assyrian, Bedouin, Phoenician)

## TEST-SZENARIEN

- `npm run typecheck` clean
- `npm test` 100% grün
- T1–T10 (alle Varianten), T11 unverändert grün
- T11b: Drei Optionen mit korrekten `data-option-source`/`data-option-target` Werten
- `data-option-source-type` und `data-option-target-type` unverändert erhalten

## REVIEWER-BEGRUENDUNG

- **@code-reviewer**: tsc, tests, 200-Zeilen-Limit, I13 data-testid
- **@game-designer**: JA — gegen INTERACTION_BRIEF_G2.md §DOM-ATTRIBUTE Z.211; `data-option-source`/`data-option-target` Attribut-Namen + Display-String-Format (type, quality, points) prüfen
- **@visual-artist**: NEIN — kein CSS-Change (nur data-Attribute)
- **@rules-reviewer**: NEIN — keine neuen @rule factIds

## 24GB-VRAM-CHECK

- Kontext: ~5K Token (army-detail-card.ts §optionRow + INTERACTION_BRIEF §DOM-ATTRIBUTE lesen)
- Output: army-detail-card.ts +3 Z, test +8 Z = ~11 Z total ✅
- Features: 1 (data-option-source/target Attribute) ✅
- Kein Splitting nötig ✅
