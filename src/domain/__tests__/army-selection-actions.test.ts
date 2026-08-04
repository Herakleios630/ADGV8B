import { describe, expect, it } from 'vitest';
import type { Action } from '../types';

describe('Action EDIT_ARMY (G2-E-REWORK-A)', () => {
  it("EDIT_ARMY('P1') ist assignable zu Action", () => {
    const action: Action = { type: 'EDIT_ARMY', playerId: 'P1' };
    expect(action.type).toBe('EDIT_ARMY');
  });

  it("EDIT_ARMY('P2') ist assignable zu Action", () => {
    const action: Action = { type: 'EDIT_ARMY', playerId: 'P2' };
    expect(action.type).toBe('EDIT_ARMY');
  });

  it('EDIT_ARMY-Objekt hat korrekte Literal-Types', () => {
    const action: Action = { type: 'EDIT_ARMY', playerId: 'P1' };
    const { type, playerId } = action;
    expect(type).toBe('EDIT_ARMY');
    expect(playerId).toBe('P1');
  });
});
