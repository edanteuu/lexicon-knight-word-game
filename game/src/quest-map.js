// Quest map: the twenty-four chambers drawn as a road of dots
// across four acts, so the player's progress through the whole
// quest is visible at a glance — chambers cleared burn green,
// the chamber being fought glows gold, and the road ahead waits
// dim. The end-of-round screen and the HUD both read from here.

import { CHAMBER_COUNT } from './chambers.js';

export const CHAMBERS_PER_ACT = 6;
export const ACT_COUNT = CHAMBER_COUNT / CHAMBERS_PER_ACT;
export const ACT_LABELS = ['I', 'II', 'III', 'IV'];

export function actIndexForChamber(index) {
  return Math.min(ACT_COUNT - 1, Math.floor(index / CHAMBERS_PER_ACT));
}

export function questMapHtml(chamberIndex, chambersCleared) {
  const acts = [];
  for (let act = 0; act < ACT_COUNT; act += 1) {
    const dots = [];
    for (let i = 0; i < CHAMBERS_PER_ACT; i += 1) {
      const chamber = act * CHAMBERS_PER_ACT + i;
      let cls = 'map-dot map-ahead';
      let mark = '';
      if (chamber < chambersCleared) { cls = 'map-dot map-cleared'; mark = '✓'; }
      if (chamber === chamberIndex) { cls = 'map-dot map-current'; mark = '⚔'; }
      dots.push(`<span class="${cls}" title="Chamber ${chamber + 1}">${mark}</span>`);
    }
    acts.push(`<span class="map-act"><span class="map-act-label">${ACT_LABELS[act]}</span>${dots.join('')}</span>`);
  }
  return `<span class="map-label">QUEST</span> ${acts.join('<span class="map-join">—</span>')}`;
}

export function questProgressText(chamberIndex, chambersCleared) {
  return `Chamber ${chamberIndex + 1} of ${CHAMBER_COUNT} · ${chambersCleared} cleared · Act ${ACT_LABELS[actIndexForChamber(chamberIndex)]} of ${ACT_COUNT}`;
}
