// Oath words: each chamber swears three oath words, shown as chips
// under the Guardian card. Spelling an oath word keeps the oath: it
// deals bonus damage and refunds the move, so hunting the chamber's
// own words is a visible goal on every board, not a hidden trick.

export const OATH_BONUS_DAMAGE = 10;
export const OATH_MOVES_REFUNDED = 1;
export const OATHS_PER_CHAMBER = 3;

export function createOathState(chamber) {
  return {
    words: chamber.themeWords.slice(0, OATHS_PER_CHAMBER),
    kept: new Set(),
  };
}

export function judgeOathWord(oaths, word) {
  const upper = String(word || '').toUpperCase();
  if (!oaths.words.includes(upper)) {
    return { isOath: false, newlyKept: false, bonusDamage: 0, movesRefunded: 0 };
  }
  const newlyKept = !oaths.kept.has(upper);
  if (newlyKept) oaths.kept.add(upper);
  return {
    isOath: true,
    newlyKept,
    bonusDamage: newlyKept ? OATH_BONUS_DAMAGE : 0,
    movesRefunded: newlyKept ? OATH_MOVES_REFUNDED : 0,
  };
}

export function oathChipsHtml(oaths) {
  const chips = oaths.words.map((word) => {
    const kept = oaths.kept.has(word);
    return `<span class="oath-chip${kept ? ' oath-kept' : ''}">${kept ? '✓ ' : ''}${word}</span>`;
  });
  return `<span class="oath-label">OATH WORDS</span> ${chips.join(' ')} <span class="oath-note">keep one: +${OATH_BONUS_DAMAGE} dmg, +${OATH_MOVES_REFUNDED} move</span>`;
}

export function oathsKeptCount(oaths) {
  return oaths.kept.size;
}
