// === CHANGE-HANDLER (G2-V5-C) — Extrahiert aus event-handlers.ts + SubPeriod-Integration ===
// Dreistufen-Dropdowns (Period → SubPeriod → Roster) dispatchen via 'change'-Event.
// Idempotent via Modul-Flag (Hot-Reload: keine Doppelregistrierung).
// KEINE Regel-Logik, KEINE State-Mutation.
// @source INTERACTION_BRIEF_G2.md §THREE-LEVEL UI-FLOW | SPEC_BRIEF_G2.md §G2-V5-C
import type { Action } from '../domain/types';
type DispatchFn = (action: Action) => void;
let attached = false;

function handleSelectChange(select: HTMLSelectElement, dispatch: DispatchFn): void {
  const testId = select.getAttribute('data-testid');
  if (!testId) return;
  if (testId === 'period-select-p1' || testId === 'period-select-p2') {
    const period = select.value;  // string — kein parseInt mehr (v5)
    if (period) dispatch({ type: 'SELECT_PERIOD', playerId: testId.includes('p1') ? 'P1' : 'P2', period });
    return;
  }
  if (testId === 'subperiod-select-p1' || testId === 'subperiod-select-p2') {
    const subPeriod = select.value;
    if (subPeriod) dispatch({ type: 'SELECT_SUBPERIOD', playerId: testId.includes('p1') ? 'P1' : 'P2', subPeriod });
    return;
  }
  if (testId === 'army-roster-select-p1' || testId === 'army-roster-select-p2') {
    const rosterId = select.value;
    if (rosterId) dispatch({ type: 'SELECT_ARMY', playerId: testId.includes('p1') ? 'P1' : 'P2', rosterId });
    return;
  }
}

export function attachChangeHandler(dispatch: DispatchFn): void {
  if (attached) return;
  document.addEventListener('change', (event) => {
    const select = event.target as HTMLSelectElement | null;
    if (select) handleSelectChange(select, dispatch);
  });
  attached = true;
}
