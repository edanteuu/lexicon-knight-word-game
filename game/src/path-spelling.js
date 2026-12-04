// Path spelling: the player traces a path of neighbouring tiles and the
// letters along it become the word. This module owns path validity —
// adjacency, no tile reuse, minimum length — and turns a finished path
// into a judged word with a plain-words verdict the HUD can show.

import { isKnownWord, scoreWordLetters, wordContainsLetter } from './wordlist.js';
import { tileKey } from './grid-builder.js';

export const MIN_WORD_LENGTH = 3;

export function tilesAreNeighbours(a, b) {
  return Math.abs(a.row - b.row) <= 1 && Math.abs(a.col - b.col) <= 1 && !(a.row === b.row && a.col === b.col);
}

export function canExtendPath(path, tile) {
  if (!path.length) return true;
  const last = path[path.length - 1];
  if (!tilesAreNeighbours(last, tile)) return false;
  return !path.some((t) => t.row === tile.row && t.col === tile.col);
}

export function wordFromPath(grid, path) {
  return path.map((t) => grid[t.row][t.col]).join('');
}

export function judgeSpelledWord(word, chamber) {
  const upper = String(word || '').toUpperCase();
  if (upper.length < MIN_WORD_LENGTH) {
    return { accepted: false, symbol: '✕', verdict: `${upper || '—'} is too short — spell at least ${MIN_WORD_LENGTH} letters.` };
  }
  if (!isKnownWord(upper)) {
    return { accepted: false, symbol: '✕', verdict: `${upper} is not in the lexicon — trace a real word.` };
  }
  const base = scoreWordLetters(upper);
  const weaknessHit = wordContainsLetter(upper, chamber.weakness);
  const lengthBonus = Math.max(0, upper.length - 3) * 4;
  const damage = (base + lengthBonus) * (weaknessHit ? 2 : 1);
  const symbol = weaknessHit ? '★' : '✓';
  const verdict = weaknessHit
    ? `★ ${upper} +${damage} — weakness letter ${chamber.weakness} strikes twice as hard!`
    : `✓ ${upper} +${damage} — the knight advances ${upper.length} steps.`;
  return { accepted: true, symbol, verdict, damage, weaknessHit, steps: upper.length };
}

export function pathTileKeys(path) {
  return new Set(path.map((t) => tileKey(t.row, t.col)));
}
