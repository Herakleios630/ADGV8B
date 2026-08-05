@gate: G2
@subtask: G2-REWORK-REVIEWER-C
@version: 1
@generated: 2026-08-04
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee" — UI_PRODUCT, relevanter Scope aus GATE_PLAN_G2.md

# Rework C: Playwright-Test-Erwartungs-Migration (T3, T4, T5, T10)

## Problem

Vier Playwright-Tests in `army-selection.spec.ts` haben Erwartungen, die nicht mit der
v3-Produktions-UI übereinstimmen. **KEINE Produktions-Code-Änderungen.** Nur Test-Fixes.

| Test | Zeile | Problem | Ursache |
|------|:---:|------|-----|
| **T3** | 59–60 | `toContainText('Command Value')` + `toContainText('Assyrian Empire')` — Labels könnten nicht exakt mit v3-Detailkarte matchen | v2→v3-Migration: Detailkarte rendert andere Label-Struktur |
| **T4** | 68 | `card.locator('[data-commander-name]')` matched MEHRERE Elemente (3 Corps → 3 Commander-Divs). Playwright `toBeVisible()` erwartet GENAU 1 Element, sonst StrictModeViolation | `data-commander-name` ist auf JEDEM Corps-Commander-Div gesetzt (army-detail-card.ts:32, pro Corps ein Div) |
| **T5** | 82 | `toContainText('Spieler 1 waehlt')` — ASCII-Umlaut-Ersatz `ae` matcht nicht den echten Unicode-String `Spieler 1 wählt` in `main.ts:279` | Test verwendet ASCII-Ersatzschreibung statt Unicode |
| **T10** | 151 | `toContainText('Beide Armeen bestaetigt. Setup beginnt.')` — ASCII `ae` matcht nicht Unicode `bestätigt` in `main.ts:313` | Test verwendet ASCII-Ersatzschreibung statt Unicode |

## Loesung

Reine Test-Erwartungs-Migration. KEINE Änderung an `src/`.

### T3 — Labels an v3-Detailkarte anpassen

`army-detail-card.ts` rendert (Z.30–38): `armyName`, `dateRange | region | points · Corps`, Commander-Zeilen, Budget-Trace, effectiveDate.
Die Assertions müssen den GERENDERTEN Text prüfen:

```ts
// ALT (Z.59–60):
await expect(card).toContainText('Command Value');
await expect(card).toContainText('Assyrian Empire');

// NEU — Labels die die Karte WIRKLICH rendert (army-detail-card.ts Z.30–38):
await expect(card).toContainText('Assyrian Empire');          // armyName (Z.30)
await expect(card).toContainText('200 Pkt');                  // points + Corps (Z.31)
await expect(card).toContainText('3 Corps');                  // corps.length (Z.31)
await expect(card).toContainText('Effektiv ab: 745 BC');      // effectiveDate (Z.34)
// Commander-Info wird bereits in T4 geprüft → hier nicht doppeln
```

### T4 — Strict Locator: `.first()` für `data-commander-name`

```ts
// ALT (Z.68):
await expect(card.locator('[data-commander-name]')).toBeVisible();

// NEU — `.first()` vermeidet StrictModeViolation bei 3 Corps:
await expect(card.locator('[data-commander-name]').first()).toBeVisible();
await expect(card.locator('[data-commander-name]').first()).toContainText('★ CiC');
await expect(card.locator('[data-commander-command]').first()).toBeVisible();
// Budget-Trace + effectiveDate bleiben unverändert:
await expect(card.locator('[data-budget-trace]')).toContainText('197 + 3 + 0 = 200');
await expect(card.locator('[data-effective-date]')).toContainText('745 BC');
```

### T5 — Unicode `wählt` statt `waehlt`

```ts
// ALT (Z.82):
await expect(page.locator('[data-testid="transient-message"]')).toContainText('Spieler 1 waehlt');

// NEU — exakter Unicode-String aus main.ts:279 showToast(`${playerName} wählt ${armyName}`):
await expect(page.locator('[data-testid="transient-message"]')).toContainText('Spieler 1 wählt');
```

### T10 — Unicode `bestätigt` statt `bestaetigt`

```ts
// ALT (Z.151):
await expect(page.locator('[data-testid="transient-message"]')).toContainText('Beide Armeen bestaetigt. Setup beginnt.');

// NEU — exakter Unicode-String aus main.ts:313:
await expect(page.locator('[data-testid="transient-message"]')).toContainText('Beide Armeen bestätigt. Setup beginnt.');
```

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Operation | IST-Zeilen | Ziel-Zeilen | Limit |
|-------|:---:|:---:|:---:|:---:|
| `tests/visual/army-selection.spec.ts` | AENDERN | 200 | ~200 | 200 |

### ERWARTETE EXPORTE/SCHLUESSEL

Keine — reine Test-Datei, kein Export.

### ERLAUBTE NEBENPRODUKTE

- Keine. Nur die eine Test-Datei wird geändert.

### ERWARTETE AENDERUNGEN

1. **T3 (Z.47–61):** Assertions auf tatsächliche v3-Detailkarten-Labels umstellen:
   - `'Command Value'` → `'200 Pkt'` und `'3 Corps'` und `'Effektiv ab: 745 BC'`
   - `'Assyrian Empire'` bleibt (ist `armyName`)
   - Commander-Check entfällt in T3 (wird in T4 geprüft)

2. **T4 (Z.62–72):** `data-commander-name` Locator mit `.first()`:
   - `card.locator('[data-commander-name]')` → `card.locator('[data-commander-name]').first()`
   - `card.locator('[data-commander-command]')` → `card.locator('[data-commander-command]').first()`
   - Zusätzlich: `toContainText('★ CiC')` auf erstem Commander

3. **T5 (Z.73–83, Z.82):** `'Spieler 1 waehlt'` → `'Spieler 1 wählt'`

4. **T10 (Z.133–152, Z.151):** `'Beide Armeen bestaetigt. Setup beginnt.'` → `'Beide Armeen bestätigt. Setup beginnt.'`

### ALLOWLIST

```
tests/visual/army-selection.spec.ts
```

⚠️ **KEINE Änderungen an `src/`.** Dies ist eine reine Test-Erwartungs-Migration.
`git status` DARF NUR `tests/visual/army-selection.spec.ts` als modifiziert zeigen.

---

## VALIDIERUNG

- [x] ≤2 Features (1: Test-Erwartungs-Synchronisation — keine neuen Features, keine Produktionslogik)
- [x] ≤200 Zeilen Output (IST 200, Ziel ~200 — gleiche Zeilenzahl, nur Text-Austausch)
- [x] ≤1 Reviewer-Domäne (@code-reviewer — Playwright-Test-Qualität, I10/I11)
- [x] KEINE Produktions-Code-Änderung → keine Engine/State/UI-Atomaritäts-Prüfung nötig
- [x] @profile: UI_PRODUCT (konsistent mit GATE_PLAN_G2.md)
- [x] Trace-Scope: UI_PRODUCT — konsistent mit Profilmatrix
- [x] Baseline komplett (DATEIEN, EXPORTE, NEBENPRODUKTE, AENDERUNGEN, ALLOWLIST)

---

## SPEC_BRIEF-Referenz

- `INTERACTION_BRIEF_G2.md` §DOM-ATTRIBUTE — Detailkarten-Labels (data-roster-id, data-points, data-effective-year, data-commander-name)
- `INTERACTION_BRIEF_G2.md` §ONE-PAGE §DOM-ATTRIBUTE — exakte Attribut-Werte der Karte
- `src/main.ts:279` — Toast-String: `` `${playerName} wählt ${armyName}` `` (Unicode `ä`)
- `src/main.ts:313` — Toast-String: `'Beide Armeen bestätigt. Setup beginnt.'` (Unicode `ä`)
- `src/ui/army-detail-card.ts:30–38` — Tatsächlich gerenderte Labels in `createDetailCard()`

---

## Test-Szenarien

1. `npx playwright test tests/visual/army-selection.spec.ts` — T1–T12 + R2C-T13–T16 ALLE grün
2. T4: `.first()` auf `data-commander-name` — keine StrictModeViolation
3. T5: `'Spieler 1 wählt'` (Unicode) — matcht exakt gegen main.ts Toast
4. T10: `'Beide Armeen bestätigt. Setup beginnt.'` (Unicode) — matcht exakt gegen main.ts Toast
5. `npm run typecheck` clean (keine Produktions-Änderungen → automatisch clean)
6. `git diff` zeigt NUR `tests/visual/army-selection.spec.ts` (keine `src/`-Dateien)

---

## ⚠️ WICHTIG

- **KEINE** `src/`-Dateien anfassen. Dies ist eine reine Test-Expectation-Synchronisation.
- **KEINE** neuen Testfälle hinzufügen. Nur bestehende Assertions korrigieren.
- **KEINE** Änderung an Test-Struktur, Hilfsfunktionen oder Flow-Logik.
- Der `data-commander-name` Locator matched in der v3-Detailkarte 3 Elemente (je Corps ein Commander-Div).
  Playwright wirft bei `.toBeVisible()` ohne `.first()` eine `StrictModeViolation`.
  Die `.first()`-Lösung ist minimalinvasiv und testet weiterhin, dass Commander-Informationen gerendert werden.
