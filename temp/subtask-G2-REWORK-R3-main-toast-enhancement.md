@gate: G2
@subtask: G2-REWORK-R3
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: Keine (unabhängige main.ts-Änderung, disjunkt zu R1 und R2)
@reviewers: @code-reviewer

# Task Card: G2-REWORK-R3 — Roster-Toast Enhancement (Name, 200 Punkte, 3 Corps, @sources)

> **Blocker #3-TeilB:**
> Roster-Auswahl-Toast MUSS enthalten: Army-Name, 200 Punkte, 3 Corps.
> Aktuell: `"Spieler 1 wählt Assyrian Empire and Sargonid"` → fehlen Punkte/Corps.
> @source-Dokumentation ergänzen.

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `src/main.ts` | AENDERN | 348 | 400 | **~353** |

## ERWARTETE EXPORTE/SCHLUESSEL

### `src/main.ts` (348→~353 Z, +5 Z)

**Aktuell (Z.273-278):**
```ts
case 'SELECT_ARMY': {
  const playerName = getAppState().players.find((p) => p.id === action.playerId)?.name ?? action.playerId;
  const armyName = getSelectedArmyName(action.playerId);
  if (armyName) showToast(`${playerName} wählt ${armyName}`);
  break;
}
```

**Nachher:**
```ts
/**
 * Roster-Auswahl-Toast: Spieler, Army-Name, Punkte, Corps.
 * @source INTERACTION_BRIEF_G2.md §TRANSIENT-EVENTS — „Roster ausgewählt: Spieler, Name, 200 Punkte, 3 Corps"
 * @source DATA_RULES_G2.md §1.1 — 200 Punkte, 3 Corps pro Armee
 */
case 'SELECT_ARMY': {
  const playerName = getAppState().players.find((p) => p.id === action.playerId)?.name ?? action.playerId;
  const player = getAppState().players.find((p) => p.id === action.playerId);
  if (!player || player.armyId === null) break;
  const roster = getAppState().availableRosters.find(r => r.rosterId === player.armyId);
  if (!roster) break;
  // @source INTERACTION_BRIEF_G2.md §TRANSIENT-EVENTS — HINWEIS: Spieler, Name, 200 Pkt, 3 Corps
  showToast(`${playerName} wählt ${roster.armyName} — ${roster.points} Punkte, ${roster.corps.length} Corps`);
  break;
}
```

> **Änderung:** Statt der bestehenden `getSelectedArmyName()`-Hilfsfunktion (die nur den Namen
> liefert) wird direkt `availableRosters` + `players[].armyId` verwendet, um Punkte und Corps
> aus dem echten Roster-Objekt zu lesen. Dynamisch, nicht hartcodiert 200/3.

**`getSelectedArmyName()`-Hilfsfunktion (Z.235-242):**
Bleibt erhalten (wird noch von `CONFIRM_ARMY` und `EDIT_ARMY` verwendet). Keine Änderung.

## ERLAUBTE NEBENPRODUKTE

- Keine

## ERWARTETE AENDERUNGEN

1. **Roster-Toast Enhancement**: `SELECT_ARMY` Toast enthält jetzt: `"Spieler 1 wählt Assyrian Empire and Sargonid — 200 Punkte, 3 Corps"`. Punkte und Corps werden dynamisch aus dem echten Roster-Objekt gelesen (nicht hartcodiert). @source-Dokumentation ergänzt.

## ALLOWLIST

```
src/main.ts
```

## SPEC_BRIEF-Referenzen

- `SPEC_BRIEF_G2.md` §G2-V3-C (Transient-Messages)
- `INTERACTION_BRIEF_G2.md` §TRANSIENT-EVENTS — „Roster ausgewählt: Spieler, Name, 200 Punkte, 3 Corps" (HINWEIS)
- `DATA_RULES_G2.md` §1.1 — 200 Punkte, 3 Corps Standard
- `INTERACTION_BRIEF_G2.md` §POPUP-ZUSTÄNDE #3 (Summary zeigt echte Werte — Toast als ergänzender Hinweis)

## TEST-SZENARIEN

- `npm run typecheck` clean
- `npm test` 100% grün
- Manuell: Roster wählen → Toast zeigt `"Spieler 1 wählt Assyrian Empire and Sargonid — 200 Punkte, 3 Corps"`
- Für alle 6 Roster: Punkte=200, Corps=3 (aktuell alle gleich, aber dynamisch gelesen)

## REVIEWER-BEGRUENDUNG

- **@code-reviewer**: tsc, tests, keine zirkulären Imports, Toast-Text korrekt formatiert
- **@game-designer**: NEIN — kein DOM/CSS/UI-Screen-Change (nur Toast-Text erweitert)
- **@visual-artist**: NEIN — kein DOM/CSS-Change
- **@rules-reviewer**: NEIN — keine neuen @rule factIds

## 24GB-VRAM-CHECK

- Kontext: ~3K Token (main.ts §handleTransient + INTERACTION_BRIEF §TRANSIENT-EVENTS lesen)
- Output: +5 Zeilen in main.ts ✅
- Features: 1 (Toast Enhancement) ✅
- Kein Splitting nötig ✅
