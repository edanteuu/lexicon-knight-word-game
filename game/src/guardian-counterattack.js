// Guardian counterattacks: the Guardian is not a training dummy.
// After every third accepted word that carries no weakness letter,
// the Guardian strikes back and scrambles three tiles on the board.
// A weakness strike resets the count, so the pips under the Guardian
// card are a live clock: feed the weakness letter, or the board
// gets shaken.

import { GRID_SIZE, pickWeightedLetter, tileKey } from './grid-builder.js';

export const STRIKES_BEFORE_COUNTERATTACK = 3;
export const TILES_SCRAMBLED_PER_COUNTERATTACK = 3;

export function createCounterattackState() {
  return { plainStrikesSinceCounter: 0, counterattacks: 0 };
}

export function registerStrike(counter, weaknessHit) {
  if (weaknessHit) {
    counter.plainStrikesSinceCounter = 0;
    return { counterattacksNow: false, strikesUntilCounter: STRIKES_BEFORE_COUNTERATTACK };
  }
  counter.plainStrikesSinceCounter += 1;
  if (counter.plainStrikesSinceCounter >= STRIKES_BEFORE_COUNTERATTACK) {
    counter.plainStrikesSinceCounter = 0;
    counter.counterattacks += 1;
    return { counterattacksNow: true, strikesUntilCounter: STRIKES_BEFORE_COUNTERATTACK };
  }
  return {
    counterattacksNow: false,
    strikesUntilCounter: STRIKES_BEFORE_COUNTERATTACK - counter.plainStrikesSinceCounter,
  };
}

export function counterattackPipsHtml(counter) {
  const until = STRIKES_BEFORE_COUNTERATTACK - counter.plainStrikesSinceCounter;
  const pips = Array.from({ length: STRIKES_BEFORE_COUNTERATTACK }, (_, i) => (i < until ? '●' : '○')).join(' ');
  return `⚠ Guardian strikes back in ${until} plain word${until === 1 ? '' : 's'} <span class="counter-pips">${pips}</span> — a ★ weakness word resets it`;
}

export function scrambleTiles(grid, random, weaknessLetter, protectedKeys) {
  const candidates = [];
  for (let r = 0; r < GRID_SIZE; r += 1) {
    for (let c = 0; c < GRID_SIZE; c += 1) {
      if (!protectedKeys.has(tileKey(r, c))) candidates.push({ row: r, col: c });
    }
  }
  const scrambled = [];
  for (let i = 0; i < TILES_SCRAMBLED_PER_COUNTERATTACK && candidates.length; i += 1) {
    const pick = Math.floor(random() * candidates.length);
    const tile = candidates.splice(pick, 1)[0];
    grid[tile.row][tile.col] = pickWeightedLetter(random, weaknessLetter);
    scrambled.push(tile);
  }
  return scrambled;
}
