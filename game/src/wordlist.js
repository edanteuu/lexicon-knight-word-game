// The Lexicon Knight dictionary: every word the knight may speak,
// with the points each letter pays. The raw word lists live in
// lexicon-words.js (246,614 words grouped by length so hints can
// search the right size first); this module builds the lookup set
// and scores words.

import {
  WORDS_3, WORDS_4, WORDS_5, WORDS_6, WORDS_7, WORDS_8, WORDS_9,
  WORDS_10, WORDS_11, WORDS_12, WORDS_13, WORDS_14, WORDS_15,
} from './lexicon-words.js';

export const LETTER_POINTS = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4,
  X: 8, Y: 4, Z: 10,
};

export const WORDS_BY_LENGTH = {
  3: WORDS_3,
  4: WORDS_4,
  5: WORDS_5,
  6: WORDS_6,
  7: WORDS_7,
  8: WORDS_8,
  9: WORDS_9,
  10: WORDS_10,
  11: WORDS_11,
  12: WORDS_12,
  13: WORDS_13,
  14: WORDS_14,
  15: WORDS_15,
};

export const LEXICON = new Set(Object.values(WORDS_BY_LENGTH).flat());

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
