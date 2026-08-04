// === UI: ARMY-SELECTION (G2-V5-B) — Three-Level Period→SubPeriod→Roster; P2-Sequencing + aria-live Statuszeile.
// v3-Zweistufen (Year-basiert) ERSETZT durch v5-Dreistufen (Named Periods) — data-filter-period → data-selected-period.
// @source INTERACTION_BRIEF_G2.md §THREE-LEVEL | SPEC_BRIEF_G2.md §G2-V5-B
import type { AppState, PrebuiltRoster } from '../domain/types';
import { selectActivePlayer, selectArmyValidation, selectFilterPeriod, selectFilterSubPeriod, selectPeriods, selectRostersForSubPeriod, selectSubPeriods } from '../state/army-selection-state';
import type { PeriodName } from '../constants/period-model';
import { BUTTON_BG, BORDER_COLOR, GOLD_HIGHLIGHT, TEXT_COLOR, createDetailCard } from './army-detail-card';
export { optionRow } from './army-detail-card'; // Re-Export für Tests (T11-Detail-Assertions)

// === DESIGN-TOKENS (visual-semantics.md §1–§2) — Detail-Karten-Tokens via army-detail-card.ts ===
const PANEL_BG = '#1a1a2e';
const FONT_FAMILY = 'Georgia, "Times New Roman", serif';
const RED_INVALID = '#c0392b';
const GRAY_INACTIVE = '#7f8c8d';

/** Element-Factory: ausschliesslich createElement (keine String-HTML-API). */
function el<K extends keyof HTMLElementTagNameMap>(tag: K, s: { testid?: string; data?: Record<string, string>; text?: string; style?: Record<string, string> } = {}): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (s.testid) node.setAttribute('data-testid', s.testid);
  if (s.data) for (const [k, v] of Object.entries(s.data)) node.setAttribute(k, v);
  if (s.text !== undefined) node.textContent = s.text;
  if (s.style) for (const [k, v] of Object.entries(s.style)) (node.style as unknown as Record<string, string>)[k] = v;
  return node;
}
/** Button mit role/tabindex (Keyboard-Paritaet) + Dark-Theme-Style. */
function button(testid: string, label: string, extra: Record<string, string> = {}): HTMLButtonElement {
  const btn = el('button', { testid, text: label, style: { background: BUTTON_BG, color: TEXT_COLOR, border: `1px solid ${BORDER_COLOR}`, borderRadius: '4px', padding: '8px 12px', cursor: 'pointer', fontFamily: 'inherit', ...extra } });
  btn.setAttribute('role', 'button');
  btn.setAttribute('tabindex', '0');
  return btn;
}
/** Dropdown-Style-Objekt (Dark-Theme). */
const SELECT_STYLE: Record<string, string> = { background: BUTTON_BG, color: TEXT_COLOR, border: `1px solid ${BORDER_COLOR}`, borderRadius: '4px', padding: '6px 8px', fontFamily: 'inherit', width: '100%' };

/** Period-Dropdown: Named-Period-Optionen `"Ancient Period (6)"`; data-selected-period = Name oder leer; data-period-roster-count dynamisch.
 *  @source INTERACTION_BRIEF_G2.md §THREE-LEVEL DOM-ATTRIBUTE | §v4-DELTA */
function createPeriodDropdown(playerId: 'P1' | 'P2', state: AppState): HTMLSelectElement {
  const pLower = playerId.toLowerCase();
  const period = selectFilterPeriod(state, playerId);
  const periods = selectPeriods(state);
  const count = periods.find(p => p.name === period)?.count ?? 0;
  const select = el('select', { testid: `period-select-${pLower}`, data: { 'data-selected-period': period ?? '', 'data-period-roster-count': String(count), 'id': `period-select-${pLower}`, 'aria-label': `Periode ${playerId}` }, style: SELECT_STYLE });
  select.appendChild(el('option', { text: 'Periode wählen...', data: { value: '' } }));
  for (const p of periods) select.appendChild(el('option', { text: `${p.name} (${p.count})`, data: { value: p.name } }));
  select.value = period ?? '';
  return select;
}

/** SubPeriod-Dropdown: aktiv nur wenn Period gewählt; data-selected-subperiod + data-subperiod-roster-count dynamisch.
 *  @source INTERACTION_BRIEF_G2.md §THREE-LEVEL DOM-ATTRIBUTE */
function createSubPeriodDropdown(playerId: 'P1' | 'P2', period: string | null, state: AppState): HTMLSelectElement {
  const pLower = playerId.toLowerCase();
  const subPeriod = selectFilterSubPeriod(state, playerId);
  const subs = period !== null ? selectSubPeriods(state, period as PeriodName) : [];
  const count = period === null ? 0
    : subPeriod !== null ? selectRostersForSubPeriod(state, period, subPeriod).length
    : subs.reduce((sum, s) => sum + s.count, 0);
  const select = el('select', { testid: `subperiod-select-${pLower}`, data: { 'data-selected-subperiod': subPeriod ?? '', 'data-subperiod-roster-count': String(count), 'id': `subperiod-select-${pLower}`, 'aria-label': `Sub-Periode ${playerId}` }, style: SELECT_STYLE });
  select.appendChild(el('option', { text: 'Sub-Periode wählen...', data: { value: '' } }));
  for (const s of subs) select.appendChild(el('option', { text: `${s.name} (${s.count})`, data: { value: s.name } }));
  select.value = subPeriod ?? '';
  select.disabled = period === null;
  return select;
}

/** Roster-Dropdown: gefilterte Roster als `${armyName} (${dateRange})`; data-roster-count = Anzahl.
 *  @source INTERACTION_BRIEF_G2.md §THREE-LEVEL DOM-ATTRIBUTE */
function createRosterDropdown(playerId: 'P1' | 'P2', filteredRosters: readonly PrebuiltRoster[], state: AppState): HTMLSelectElement {
  const pLower = playerId.toLowerCase();
  const p1 = playerId === 'P1';
  const selectedId = p1 ? state.ui.selectedRosterP1 : state.ui.selectedRosterP2;
  const confirmed = p1 ? state.ui.confirmedP1 : state.ui.confirmedP2;
  const select = el('select', { testid: `army-roster-select-${pLower}`, data: { 'data-roster-count': String(filteredRosters.length), 'id': `army-roster-select-${pLower}`, 'aria-label': `Roster ${playerId}` }, style: SELECT_STYLE });
  select.appendChild(el('option', { text: 'Roster wählen...', data: { value: '' } }));
  for (const r of filteredRosters) select.appendChild(el('option', { text: `${r.armyName} (${r.dateRange})`, data: { value: r.rosterId } }));
  select.value = selectedId ?? '';
  select.disabled = confirmed;
  return select;
}

/** Leere-Zustands-Text je Spieler (v5: Period/SubPeriod/Leere-SubPeriod/Kein-Roster/No-Match/Change).
 *  Change wird via transientMessage-Signal erkannt.
 *  @source INTERACTION_BRIEF_G2.md §THREE-LEVEL ZUSTÄNDE | SPEC_BRIEF_G2.md §G2-V5-B */
function emptyStateReason(playerId: 'P1' | 'P2', state: AppState): string {
  const period = selectFilterPeriod(state, playerId);
  if (period === null) return 'Bitte zuerst eine Periode wählen.';
  const subPeriod = selectFilterSubPeriod(state, playerId);
  if (subPeriod === null) return 'Bitte zuerst eine Sub-Periode wählen.';
  const msg = state.ui.transientMessage;
  if (msg === 'Auswahl zurückgesetzt — Periode geändert.' || msg === 'Auswahl zurückgesetzt — Sub-Periode geändert.') {
    return 'Auswahl zurückgesetzt — Periode/Sub-Periode geändert.';
  }
  if (selectRostersForSubPeriod(state, period, subPeriod).length === 0) return 'Keine fertigen Roster für diese Sub-Periode.';
  return 'Kein Roster gewählt. Bitte Roster aus der Sub-Periode wählen.';
}

/** Empty-State-Zeile `[data-testid="army-empty-state"]`. @source INTERACTION_BRIEF_G2.md §THREE-LEVEL ZUSTÄNDE */
function createEmptyState(playerId: 'P1' | 'P2', reason: string): HTMLElement {
  return el('div', { testid: 'army-empty-state', data: { 'data-player': playerId }, text: reason, style: { color: GRAY_INACTIVE, fontSize: '0.9rem', marginTop: '8px', padding: '8px', border: `1px dashed ${BORDER_COLOR}`, borderRadius: '4px', background: '#14142a' } });
}

/** aria-live=polite Statuszeile: meldet v5-Zustand des aktiven Spielers.
 *  @source INTERACTION_BRIEF_G2.md §THREE-LEVEL ZUSTÄNDE Z.270–271 | §DOM-ATTRIBUTE — aria-live="polite" */
function createStatusLine(state: AppState): HTMLElement {
  const line = el('div', { testid: 'army-selection-status', data: { 'aria-live': 'polite' },
    style: { color: BORDER_COLOR, fontSize: '0.9rem', marginTop: '12px', minHeight: '1.3em' } });
  const p1c = state.ui.confirmedP1;
  const p2c = state.ui.confirmedP2;
  if (p1c && p2c && state.ui.armyValidation.status === 'valid') {
    line.textContent = 'Beide Armeen bestätigt. Setup beginnt.';
    return line;
  }
  const msg = state.ui.transientMessage;
  if (msg === 'Auswahl zurückgesetzt — Periode geändert.' || msg === 'Auswahl zurückgesetzt — Sub-Periode geändert.') {
    line.textContent = 'Auswahl zurückgesetzt — Periode/Sub-Periode geändert.';
    return line;
  }
  const active: 'P1' | 'P2' = !p1c ? 'P1' : 'P2';
  const player = active === 'P1' ? 'Spieler 1' : 'Spieler 2';
  const period = selectFilterPeriod(state, active);
  const subPeriod = selectFilterSubPeriod(state, active);
  const selectedId = active === 'P1' ? state.ui.selectedRosterP1 : state.ui.selectedRosterP2;
  if (period === null) line.textContent = `${player}: Bitte zuerst eine Periode wählen.`;
  else if (subPeriod === null) line.textContent = `${player}: Bitte zuerst eine Sub-Periode wählen.`;
  else if (selectRostersForSubPeriod(state, period, subPeriod).length === 0) line.textContent = `${player}: Keine fertigen Roster für diese Sub-Periode.`;
  else if (selectedId === null) line.textContent = `${player}: Bitte Roster aus der Sub-Periode wählen.`;
  else line.textContent = `${player}: Roster gewählt — Bestätigen zum Fortfahren.`;
  return line;
}

/** Spieler-Spalte: Periode → Sub-Periode → Roster → Detailkarte/Empty → Confirm/Change direkt darunter.
 *  @source INTERACTION_BRIEF_G2.md §THREE-LEVEL — playerColumn-Schema */
function playerColumn(playerId: 'P1' | 'P2', label: string, state: AppState): HTMLElement {
  const p1 = playerId === 'P1';
  const confirmed = p1 ? state.ui.confirmedP1 : state.ui.confirmedP2;
  const selectedId = p1 ? state.ui.selectedRosterP1 : state.ui.selectedRosterP2;
  const period = selectFilterPeriod(state, playerId);
  const subPeriod = selectFilterSubPeriod(state, playerId);
  const filtered = period !== null && subPeriod !== null ? selectRostersForSubPeriod(state, period, subPeriod) : [];
  // P2-Controls disabled bis P1 confirmed; P1-Controls disabled nach eigener Confirmation
  const p2BlockedByP1 = playerId === 'P2' && !state.ui.confirmedP1;
  const active = selectActivePlayer(state) === playerId;
  const col = el('div', { data: { 'data-player': playerId, 'data-active-player': String(active), 'aria-disabled': String(p2BlockedByP1) }, style: { flex: '1', minWidth: '0', border: active ? `2px solid ${GOLD_HIGHLIGHT}` : `1px solid ${BORDER_COLOR}`, borderRadius: '4px', padding: '12px', background: PANEL_BG } });
  col.appendChild(el('div', { text: label, style: { fontWeight: 'bold', color: GOLD_HIGHLIGHT, marginBottom: '8px' } }));
  col.appendChild(el('label', { text: 'Periode:', data: { 'for': `period-select-${playerId.toLowerCase()}` }, style: { fontSize: '0.85rem', display: 'block', marginTop: '8px' } }));
  col.appendChild(createPeriodDropdown(playerId, state)).disabled = confirmed || p2BlockedByP1;
  col.appendChild(el('label', { text: 'Sub-Periode:', data: { 'for': `subperiod-select-${playerId.toLowerCase()}` }, style: { fontSize: '0.85rem', display: 'block', marginTop: '8px' } }));
  col.appendChild(createSubPeriodDropdown(playerId, period, state)).disabled = confirmed || p2BlockedByP1 || period === null;
  col.appendChild(el('label', { text: 'Roster:', data: { 'for': `army-roster-select-${playerId.toLowerCase()}` }, style: { fontSize: '0.85rem', display: 'block', marginTop: '8px' } }));
  col.appendChild(createRosterDropdown(playerId, filtered, state)).disabled = confirmed || p2BlockedByP1 || period === null || subPeriod === null;
  const selRoster = selectedId !== null ? state.availableRosters.find(r => r.rosterId === selectedId) ?? null : null;
  if (selRoster) {
    // data-selection-state: 'selected' vor Confirm, 'confirmed' nach CONFIRM_ARMY. @source INTERACTION_BRIEF_G2.md §DOM-ATTRIBUTE Z.220
    const selectionState: 'selected' | 'confirmed' = confirmed ? 'confirmed' : 'selected';
    const card = createDetailCard(selRoster, selectionState);
    card.setAttribute('data-testid', `selected-army-card-${playerId.toLowerCase()}`);
    col.appendChild(card);
  } else col.appendChild(createEmptyState(playerId, emptyStateReason(playerId, state)));
  const confirmBtn = button(`btn-confirm-${playerId.toLowerCase()}`, 'Bestätigen');
  col.appendChild(confirmBtn).disabled = selectedId === null;
  confirmBtn.style.display = confirmed ? 'none' : 'block';
  const changeBtn = button(`btn-change-roster-${playerId.toLowerCase()}`, 'Armee ändern');
  col.appendChild(changeBtn).disabled = !confirmed;
  changeBtn.style.display = confirmed ? 'block' : 'none';
  return col;
}

/** One-Page-Screen: Zwei-Spalten, kein Page-Scroll ab 1024px (max-height + overflow hidden). @source specs/02-architektur/ui-layout.md §Army-Selection */
function renderOnePageLayout(container: HTMLElement, state: AppState): void {
  container.replaceChildren();
  const screen = el('div', { testid: 'screen-army-selection', data: { 'data-screen': 'army-selection', 'data-selection-layout': 'one-page-period-roster' }, style: { backgroundColor: PANEL_BG, color: TEXT_COLOR, fontFamily: FONT_FAMILY, maxHeight: 'calc(100vh - 80px)', overflow: 'hidden', maxWidth: '1200px', margin: '24px auto', padding: '20px 24px', border: `1px solid ${BORDER_COLOR}`, borderRadius: '6px' } });
  screen.appendChild(el('h1', { text: 'ART DE LA GUERRE — Armee-Auswahl', style: { fontSize: '1.5rem', textAlign: 'center', margin: '0 0 12px' } }));
  const columns = el('div', { style: { display: 'flex', gap: '24px' } });
  columns.append(playerColumn('P1', 'Spieler 1', state), playerColumn('P2', 'Spieler 2', state));
  screen.appendChild(columns);
  screen.appendChild(createStatusLine(state));
  const validation = selectArmyValidation(state);
  const feedback = el('div', { testid: 'army-validation-feedback', style: { color: RED_INVALID, marginTop: '8px', fontSize: '18.66px', fontWeight: 'bold' } });
  if (validation.status === 'invalid' && validation.diagnostics.length > 0) {
    for (const d of validation.diagnostics) feedback.appendChild(el('li', { text: `⚠ ${d}` }));
  } else feedback.style.display = 'none';
  screen.appendChild(feedback);
  const start = button('btn-start-setup', 'Setup starten', { opacity: '0.5', cursor: 'not-allowed' });
  start.setAttribute('data-validation-status', validation.status);
  start.setAttribute('disabled', '');
  start.setAttribute('aria-disabled', 'true');
  screen.appendChild(start);
  screen.appendChild(button('btn-back-army-selection', '← Zurück zum Start'));
  container.appendChild(screen);
}

/** Export-Signatur unverändert (main.ts + G2-V3-E-Tests). */
export function renderArmySelection(container: HTMLElement, state: AppState): void {
  renderOnePageLayout(container, state);
}
