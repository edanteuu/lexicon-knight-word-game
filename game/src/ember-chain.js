// Ember chain: every word the knight strikes leaves its tiles
// glowing with embers. Walk the next word through a glowing tile
// and the chain grows — ×1.5, ×2, ×2.5, ×3 — multiplying the
// damage. Spell a word that touches no ember and the chain cools
// back to ×1. The board itself shows the fire: ember tiles burn
// orange, and a CHAIN badge burns in the corner while the chain
// is alive, so the twist is readable in a single glance.

import { tileKey } from './grid-builder.js';

export const CHAIN_STEP_BONUS = 0.5;
export const CHAIN_MAX_LEVEL = 4;

export function createEmberChainState() {
  return { embers: new Set(), chainLevel: 0, bestChain: 0, chainedWords: 0 };
}

export function chainMultiplier(chain) {
  return 1 + CHAIN_STEP_BONUS * Math.min(chain.chainLevel, CHAIN_MAX_LEVEL);
}

export function chainLabel(chain) {
  const mult = chainMultiplier(chain);
  return mult === 1 ? '×1' : `×${mult % 1 === 0 ? mult.toFixed(0) : mult.toFixed(1)}`;
}

// Judge one accepted word against the embers left by the last word.
// Returns whether the word chained, the new multiplier to apply to
// its damage, and how many ember tiles it walked through.
export function judgeEmberChain(chain, path) {
  const touched = path.filter((tile) => chain.embers.has(tileKey(tile.row, tile.col))).length;
  const chained = touched > 0 && chain.embers.size > 0;
  if (chained) {
    chain.chainLevel = Math.min(chain.chainLevel + 1, CHAIN_MAX_LEVEL);
    chain.chainedWords += 1;
    chain.bestChain = Math.max(chain.bestChain, chain.chainLevel);
  } else {
    chain.chainLevel = 0;
  }
  return { chained, touched, multiplier: chainMultiplier(chain), label: chainLabel(chain) };
}

// After the struck tiles refill, the fresh tiles on the word's path
// glow: they are the embers the next word can chain through.
export function leaveEmbers(chain, path) {
  chain.embers = new Set(path.map((tile) => tileKey(tile.row, tile.col)));
  return chain.embers;
}

export function isEmberTile(chain, row, col) {
  return chain.embers.has(tileKey(row, col));
}

export function emberChainPillHtml(chain) {
  if (chain.chainLevel <= 0) {
    return `<span class="chain-pill chain-cold">🔥 EMBER CHAIN ×1 — walk your next word through a glowing tile to light it</span>`;
  }
  return `<span class="chain-pill chain-lit">🔥 EMBER CHAIN ${chainLabel(chain)} — keep walking through the fire!</span>`;
}
