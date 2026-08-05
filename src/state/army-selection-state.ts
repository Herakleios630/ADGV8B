// === ARMY-SELECTION SELECTORS (G2-V3-A) ===
// Extrahiert aus src/state/game-state.ts (unverändert) + neue Period-Selectors.
// G2-V5-A2: Period/SubPeriod-Selectors auf Named-Periods (string) umgestellt,
// year-basierte Filter entfernt (BREAKING CHANGE zu v3).
// Pure functions — keine State-Mutation, kein DOM.
// @source specs/02-architektur/data-flow.md §1, §3 — dispatch → Reducer → State → UI
import type { AppState, ArmyValidationStatus, CapabilityState, PrebuiltRoster, ScreenId } from '../domain/types';
import { PERIODS, ROSTER_PERIOD_MAP, SUB_PERIODS, type PeriodName } from '../constants/period-model';

/** Aktueller Screen der UI. @rule operational.data-flow.core-sequence — UI liest State */
export function selectCurrentScreen(state: AppState): ScreenId {
  return state.ui.currentScreen;
}

/**
 * Aktiver Spieler der Armee-Auswahl: 'P1' bis P1 bestätigt hat, danach 'P2'.
 * Sind beide bestätigt, bleibt 'P1' aktiv (für eventuelle Änderungen).
 * @rule operational.data-flow.core-sequence — UI liest State
 */
export function selectActivePlayer(state: AppState): 'P1' | 'P2' {
  if (!state.ui.confirmedP1) return 'P1';
  if (!state.ui.confirmedP2) return 'P2';
  return 'P1';
}

/** Capability-Status einer Feature-Gate-ID; unbekannte IDs fallen auf `placeholder` zurück. */
export function selectCapabilityState(state: AppState, capabilityId: string): CapabilityState {
  return state.manifest.capabilities[capabilityId] ?? 'placeholder';
}

/** Read-only-Flag: true solange keine Capability playable ist. */
export function selectIsReadOnly(state: AppState): boolean {
  return state.ui.readOnly;
}

/** Transiente Nachricht (z.B. "Coming Soon") oder null. */
export function selectTransientMessage(state: AppState): string | null {
  return state.ui.transientMessage;
}

/** Verfügbare Prebuilt-Roster (nach LOAD_ROSTERS). @rule operational.data-flow.core-sequence */
export function selectAvailableRosters(state: AppState): readonly PrebuiltRoster[] {
  return state.availableRosters;
}

/** Validierungsstatus der Armee-Auswahl beider Spieler (Diagnostik für UI-Feedback). @rule operational.data-flow.core-sequence — UI liest State */
export function selectArmyValidation(state: AppState): ArmyValidationStatus {
  return state.ui.armyValidation;
}

/** true, wenn BEIDE Spieler bestätigt UND beide Auswahlen valide → Start-Setup-Button enable (G2-E-REWORK-B: confirmed-Pflicht). @rule operational.data-flow.core-sequence — UI liest State */
export function selectCanStartSetup(state: AppState): boolean {
  return state.ui.confirmedP1
    && state.ui.confirmedP2
    && state.ui.armyValidation.status === 'valid';
}

/** Alle 7 Perioden mit dynamischer Roster-Anzahl (via ROSTER_PERIOD_MAP).
 *  Ancient Period 6, übrige Perioden 0 (keine transkribierten Roster).
 *  @source INTERACTION_BRIEF_G2.md §v4-DELTA | §PERIOD- UND SUB-PERIOD-MODELL (v4) */
export function selectPeriods(state: AppState): readonly { name: PeriodName; count: number }[] {
  const counts = new Map<PeriodName, number>();
  for (const r of state.availableRosters) {
    const m = ROSTER_PERIOD_MAP[r.rosterId];
    if (m) counts.set(m.period, (counts.get(m.period) ?? 0) + 1);
  }
  return PERIODS.map(name => ({ name, count: counts.get(name) ?? 0 }));
}

/** SubPeriods einer Period mit dynamischer Roster-Anzahl (via ROSTER_PERIOD_MAP).
 *  Ancient Period: Sumer & Babylon(1), Ancient Egypt(0), Middle East(1), Early Europe(3), Early Asia(1).
 *  @source INTERACTION_BRIEF_G2.md §PERIOD- UND SUB-PERIOD-MODELL (v4) | §ECHTE ROSTER */
export function selectSubPeriods(state: AppState, period: PeriodName): readonly { name: string; count: number }[] {
  const subNames = SUB_PERIODS[period] ?? [];
  const counts = new Map<string, number>();
  for (const r of state.availableRosters) {
    const m = ROSTER_PERIOD_MAP[r.rosterId];
    if (m && m.period === period) counts.set(m.subPeriod, (counts.get(m.subPeriod) ?? 0) + 1);
  }
  return subNames.map(name => ({ name, count: counts.get(name) ?? 0 }));
}

/** Roster gefiltert nach Period + SubPeriod (dreifaches AND).
 *  @source INTERACTION_BRIEF_G2.md §ECHTE ROSTER | SPEC_BRIEF_G2.md §G2-V5-A2 */
export function selectRostersForSubPeriod(state: AppState, period: string, subPeriod: string): readonly PrebuiltRoster[] {
  return state.availableRosters.filter(r => {
    const m = ROSTER_PERIOD_MAP[r.rosterId];
    return m && m.period === period && m.subPeriod === subPeriod;
  });
}

/** Aktuell gewählte Filter-Period eines Spielers (Period-Name oder null).
 *  @source INTERACTION_BRIEF_G2.md §THREE-LEVEL HEADLESS-INTENTS (#2) */
export function selectFilterPeriod(state: AppState, playerId: 'P1' | 'P2'): string | null {
  return playerId === 'P1' ? state.ui.filterPeriodP1 : state.ui.filterPeriodP2;
}

/** Aktuell gewählte Filter-SubPeriod eines Spielers (SubPeriod-Name oder null).
 *  @source INTERACTION_BRIEF_G2.md §THREE-LEVEL HEADLESS-INTENTS (#3) */
export function selectFilterSubPeriod(state: AppState, playerId: 'P1' | 'P2'): string | null {
  return playerId === 'P1' ? state.ui.filterSubPeriodP1 : state.ui.filterSubPeriodP2;
}
