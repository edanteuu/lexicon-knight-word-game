// The Lexicon Knight dictionary: every word the knight may speak,
// with the points each letter pays. The raw word lists live in
// lexicon-words.js (grouped by length so hints can search the right
// size first); this module builds the lookup set and scores words.

import { WORDS_3, WORDS_4, WORDS_5, WORDS_6, WORDS_7, WORDS_8, WORDS_QUEST, WORDS_EXPANSION } from './lexicon-words.js';

export const LETTER_POINTS = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4,
  X: 8, Y: 4, Z: 10,
};

const WORDS_ALL = [...WORDS_3, ...WORDS_4, ...WORDS_5, ...WORDS_6, ...WORDS_7, ...WORDS_8, ...WORDS_QUEST, ...WORDS_EXPANSION];

export const LEXICON = new Set(WORDS_ALL);

export const WORDS_BY_LENGTH = {
  3: [...WORDS_3, ...WORDS_EXPANSION.filter((w) => w.length === 3)],
  4: [...WORDS_4, ...WORDS_EXPANSION.filter((w) => w.length === 4)],
  5: [...WORDS_5, ...WORDS_EXPANSION.filter((w) => w.length === 5)],
  6: [...WORDS_6, ...WORDS_EXPANSION.filter((w) => w.length === 6)],
  7: [...WORDS_7, ...WORDS_EXPANSION.filter((w) => w.length === 7)],
  8: [...WORDS_8, ...WORDS_EXPANSION.filter((w) => w.length === 8)],
};

export const LEXICON_SIZE = LEXICON.size;

export function isKnownWord(word) {
  return LEXICON.has(String(word || '').toUpperCase());
}

export function scoreWordLetters(word) {
  let total = 0;
  for (const ch of String(word || '').toUpperCase()) total += LETTER_POINTS[ch] || 0;
  return total;
}

export function wordContainsLetter(word, letter) {
  return String(word || '').toUpperCase().includes(String(letter || '').toUpperCase());
}
