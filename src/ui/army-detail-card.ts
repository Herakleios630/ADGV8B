// === UI: ARMY-DETAIL-CARD (G2-REWORK-R2A) — Detailkarten-Rendering, aus army-selection.ts extrahiert.
// createElement-DOM, ohne Action-Trigger (I12). @source INTERACTION_BRIEF_G2.md §DOM-ATTRIBUTE | SPEC_BRIEF_G2.md §G2-V3-B
import type { PrebuiltCorps, PrebuiltRoster, RosterOption } from '../domain/types';

// === DESIGN-TOKENS (visual-semantics.md §1–§2) — Shared-Konstanten, via army-selection.ts importiert ===
export const TEXT_COLOR = '#e0d5c0';
export const BORDER_COLOR = '#c4b599';
export const BUTTON_BG = '#2a2a4e';
export const GOLD_HIGHLIGHT = '#d4a017';
export const MONO_FONT = '"Courier New", Courier, monospace';

/** Element-Factory: ausschliesslich createElement (keine String-HTML-API). */
function el<K extends keyof HTMLElementTagNameMap>(tag: K, s: { testid?: string; data?: Record<string, string>; text?: string; style?: Record<string, string> } = {}): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (s.testid) node.setAttribute('data-testid', s.testid);
  if (s.data) for (const [k, v] of Object.entries(s.data)) node.setAttribute(k, v);
  if (s.text !== undefined) node.textContent = s.text;
  if (s.style) for (const [k, v] of Object.entries(s.style)) (node.style as unknown as Record<string, string>)[k] = v;
  return node;
}

/** "Centre: competent (★ CiC) — 3 Pkt". @source Table_Page_81_Top.json */
function commanderLine(name: string, quality: string, isCic: boolean, cost: number): string {
  return `${name}: ${quality}${isCic ? ' (★ CiC)' : ''} — ${cost} Pkt`;
}

/** Detailkarte (eine pro Spieler): ALLE I13-Attribute + Commander/Budget/Date/Options/Units.
 *  selectionState: 'selected' vor Confirm, 'confirmed' nach CONFIRM_ARMY.
 *  @source INTERACTION_BRIEF_G2.md §DOM-ATTRIBUTE Z.220 | §POPUP-ZUSTÄNDE #2/#3 */
export function createDetailCard(roster: PrebuiltRoster, selectionState: 'selected' | 'confirmed' = 'selected'): HTMLElement {
  const card = el('div', { data: { 'data-roster-id': roster.rosterId, 'data-points': String(roster.points), 'data-effective-year': roster.effectiveDate ? String(roster.effectiveDate.year) : 'N/A', 'data-region': roster.region, 'data-command-value': String(roster.commandValue), 'data-roster-options': String(roster.rosterOptions?.length ?? 0), 'data-selection-state': selectionState }, style: { background: BUTTON_BG, border: `1px solid ${BORDER_COLOR}`, borderRadius: '4px', padding: '12px', maxHeight: '300px', overflowY: 'auto' } });
  card.appendChild(el('strong', { text: roster.armyName, style: { fontSize: '1.05rem', display: 'block' } }));
  card.appendChild(el('div', { text: `${roster.dateRange} | ${roster.region} | ${roster.points} Pkt · ${roster.corps.length} Corps`, style: { color: BORDER_COLOR, fontSize: '0.85rem', margin: '4px 0' } }));
  for (const c of roster.corps) card.appendChild(el('div', { data: { 'data-commander-name': c.name, 'data-commander-command': String(c.commander.cost) }, text: commanderLine(c.name, c.commander.quality, c.commander.isCic, c.commander.cost), style: { fontSize: '0.9rem' } }));
  card.appendChild(el('div', { data: { 'data-budget-trace': '' }, text: `${roster.pointBreakdown.units} + ${roster.pointBreakdown.commanders} + ${roster.pointBreakdown.camp} = ${roster.pointBreakdown.total}`, style: { color: TEXT_COLOR, fontFamily: MONO_FONT, fontSize: '0.85rem' } }));
  if (roster.effectiveDate) card.appendChild(el('div', { data: { 'data-effective-date': '' }, text: `Effektiv ab: ${Math.abs(roster.effectiveDate.year)} BC`, style: { fontSize: '0.85rem' } }));
  if (roster.rosterOptions && roster.rosterOptions.length > 0) {
    const trace = el('div', { data: { 'data-roster-options-trace': '' } });
    for (const opt of roster.rosterOptions) trace.appendChild(optionRow(opt));
    card.appendChild(trace);
  }
  for (const corps of roster.corps) card.appendChild(unitTable(corps));
  return card;
}

/** dateCondition strukturiert: after exklusiv (Jahr−1), from inklusiv. @source DATA_RULES_G2.md §10 */
function formatDateCondition(dc: NonNullable<RosterOption['dateCondition']>): string {
  if (dc.from !== undefined && dc.to !== undefined) return `${Math.abs(dc.from)}–${Math.abs(dc.to)} BC`;
  return dc.after !== undefined ? `ab ${Math.abs(dc.after) - 1} BC` : dc.from !== undefined ? `ab ${Math.abs(dc.from)} BC` : '';
}

/** rosterOptions[]-Trace (appliedCount 0 → „geprüft, nicht gewählt"). @source DATA_RULES_G2.md §10 | INTERACTION_BRIEF_G2.md §DOM-ATTRIBUTE */
export function optionRow(option: RosterOption): HTMLElement {
  const src = option.sourceProfile;
  const tgt = option.targetProfile;
  const srcLabel = src ? `${src.type} (${src.quality}${src.points != null ? `, ${src.points}pts` : ''})` : '';
  const tgtLabel = tgt ? `${tgt.type} (${tgt.quality}${tgt.points != null ? `, ${tgt.points}pts` : ''})` : '';
  let text = option.appliedCount === 0 ? 'geprüft, nicht gewählt'
    : `${option.appliedCount}×: ${srcLabel} → ${tgtLabel} (${option.pointsDelta >= 0 ? '+' : '-'}${Math.abs(option.pointsDelta)} Pkt)`;
  const dcLabel = option.dateCondition != null ? formatDateCondition(option.dateCondition) : '';
  if (dcLabel) text += ` · ${dcLabel}`;
  if (option.allowedMax != null) text += ` · max ${option.allowedMax}`;
  if (option.exactSource) text += ` (exakt: ${option.exactSource})`;
  const data: Record<string, string> = {
    'data-roster-option': '',
    'data-option-mode': option.mode,
    'data-option-source-type': src?.type ?? '',     // nur Typ-String (Rückwärtskompatibilität)
    'data-option-target-type': tgt?.type ?? '',     // nur Typ-String (Rückwärtskompatibilität)
    'data-option-source': srcLabel,                  // voller Display-String (INTERACTION_BRIEF_G2.md §DOM-ATTRIBUTE Z.211)
    'data-option-target': tgtLabel,                  // voller Display-String (INTERACTION_BRIEF_G2.md §DOM-ATTRIBUTE Z.211)
    'data-option-applied': String(option.appliedCount),
    'data-option-max': option.allowedMax != null ? String(option.allowedMax) : '',
    'data-option-delta': String(option.pointsDelta),
  };
  if (dcLabel) data['data-option-date'] = dcLabel;
  return el('div', { data, text, style: { fontSize: '0.85rem' } });
}

/** Unit-Tabelle pro Corps (I13: data-corps-id / data-unit-profile / data-unit-count). */
function unitTable(corps: PrebuiltCorps): HTMLElement {
  const table = el('table', { data: { 'data-units-table': '' }, style: { width: '100%', borderCollapse: 'collapse', marginTop: '8px', fontSize: '0.85rem' } });
  const head = el('thead');
  head.appendChild(el('th', { data: { colspan: '7' }, text: commanderLine(corps.name, corps.commander.quality, corps.commander.isCic, corps.commander.cost) }));
  table.appendChild(head);
  const body = document.createElement('tbody');
  for (const unit of corps.units) {
    const row = el('tr', { data: { 'data-corps-id': corps.corpsId, 'data-unit-profile': unit.profileType, 'data-unit-count': String(unit.count) } });
    for (const cell of [unit.entryName, unit.profileType, unit.category, unit.quality, String(unit.points), String(unit.count), String(unit.points * unit.count)]) {
      const td = el('td', { text: cell, style: { border: `1px solid ${BORDER_COLOR}`, padding: '2px 6px' } });
      if (cell === String(unit.count)) td.setAttribute('data-unit-count', String(unit.count));
      row.appendChild(td);
    }
    body.appendChild(row);
  }
  table.appendChild(body);
  return table;
}
