// === SETUP REDUCER (G3a-E) ===
import type { AppState, ArmyValidationStatus, GameSetupState, PrebuiltRoster } from '../domain/types';
import { CORPS_PER_ARMY, POINTS_PER_ARMY } from '../constants/standard-200';

// === SETUP ACTION TYPE ===
/**
 * Discriminated Union aller Setup-internen Actions.
 * G3a-E: nur SETUP_NOOP (Platzhalter). G3b+ erweitert diesen Type.
 * @rule operational.data-flow.core-sequence (F05)
 */
export type SetupAction =
  | { readonly type: 'SETUP_NOOP' };

// === TYPE GUARD ===
/**
 * Prüft ob eine Action eine Setup-Action ist.
 * G3a-E: nur SETUP_NOOP. G3b+ erweitert.
 * @rule operational.data-flow.core-sequence (F05)
 */
export function isSetupAction(action: { type: string }): action is SetupAction {
  return action.type === 'SETUP_NOOP';
}

// === INITIAL STATE FACTORY ===
/**
 * Erzeugt den initialen GameSetupState mit phase='initiative'.
 * Alle Sub-States leer/vorbereitet. KEINE UnitInstances (on-demand via Resolver).
 * @rule operational.setup.sequence-order (F48)
 * @rule operational.setup.end-condition (F54)
 * @rule operational.setup.hidden-info-transition (F55)
 */
export function createInitialSetupState(
  _p1Roster: PrebuiltRoster,
  _p2Roster: PrebuiltRoster,
): GameSetupState {
  return {
    phase: 'initiative',
    initiative: {
      initiativeP1: 0,
      initiativeP2: 0,
      diceRollP1: null,
      diceRollP2: null,
      winner: null,
      chosenRole: null,
      locked: false,
    },
    roles: {},
    region: null,
    terrainPieces: [],
    camps: {},
    battlePlans: {},
    ambushMarkers: [],
    deployment: { deployedCorps: [], boundingBox: null },
    dismounting: {},
    confirmed: {},
  };
}

// === SETUP REDUCER ===
/**
 * Immutable Reducer für Setup-interne Actions.
 * Identity: unbekannte Action → unveränderter State.
 * @rule operational.data-flow.immutable-state (F06)
 * @rule operational.data-flow.core-sequence (F05)
 * @rule operational.standard-200.setup-sequence (F25)
 */
export function reduceSetupState(
  state: GameSetupState,
  action: SetupAction,
): GameSetupState {
  switch (action.type) {
    case 'SETUP_NOOP':
      return state;
    default:
      // Exhaustiveness: zukünftige SetupAction-Varianten (G3b+) werden hier ergänzt
      return state;
  }
}

// === EXTRAHIERTE HILFSFUNKTIONEN (aus game-state.ts) ===

/**
 * Liefert den Player-Index für `playerId`: 0 für 'P1', 1 für 'P2', -1 für ungültig.
 * @rule operational.data-flow.core-sequence — Intent→Reducer
 */
export function getPlayerIndex(playerId: string): number {
  if (playerId === 'P1') return 0;
  if (playerId === 'P2') return 1;
  return -1;
}

/**
 * Validiert beide Armee-Auswahlen: gewählt, 200 Pkt, 3 Corps, genau 1 CiC.
 * Spiegelmatch (gleiche rosterId) erlaubt (Hotseat). Pure function.
 * @rule operational.data-flow.immutable-state (F06)
 * @source specs/01-regelwerk/army-composition.md §structure, §budget, §commander-in-chief
 * @source specs/01-regelwerk/standard-200.md §project-default
 */
export function validateSetupArmies(state: AppState): ArmyValidationStatus {
  const p1RosterId = state.ui.selectedRosterP1;
  const p2RosterId = state.ui.selectedRosterP2;
  const p1Roster = state.availableRosters.find(r => r.rosterId === p1RosterId);
  const p2Roster = state.availableRosters.find(r => r.rosterId === p2RosterId);
  const diagnostics: string[] = [];
  if (!p1RosterId || !p1Roster) {
    diagnostics.push('P1 hat keine gültige Armee gewählt');
  } else {
    if (p1Roster.points !== POINTS_PER_ARMY) diagnostics.push('P1-Armee hat nicht 200 Punkte');
    if (p1Roster.corps.length !== CORPS_PER_ARMY) diagnostics.push('P1-Armee hat nicht 3 Corps');
    const p1CicCount = p1Roster.corps.filter(c => c.commander.isCic).length;
    if (p1CicCount !== 1) diagnostics.push(`P1-Armee hat ${p1CicCount} CiC (erwartet: 1)`);
  }
  if (!p2RosterId || !p2Roster) {
    diagnostics.push('P2 hat keine gültige Armee gewählt');
  } else {
    if (p2Roster.points !== POINTS_PER_ARMY) diagnostics.push('P2-Armee hat nicht 200 Punkte');
    if (p2Roster.corps.length !== CORPS_PER_ARMY) diagnostics.push('P2-Armee hat nicht 3 Corps');
    const p2CicCount = p2Roster.corps.filter(c => c.commander.isCic).length;
    if (p2CicCount !== 1) diagnostics.push(`P2-Armee hat ${p2CicCount} CiC (erwartet: 1)`);
  }
  return {
    status: diagnostics.length === 0 ? 'valid' : 'invalid',
    diagnostics,
  };
}
