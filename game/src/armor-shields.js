// Armor shields: every Guardian wears three letter shields,
// shown as chips under its health bar. Spell a word carrying a
// shield's letter and that shield cracks for bonus damage; crack
// all three and the Guardian stands EXPOSED for a burst. The
// shields turn each move into a visible hunt: the player reads
// the letters, aims a word at one, and watches it break.

export const SHIELD_CRACK_DAMAGE = 15;
export const EXPOSED_BURST_DAMAGE = 40;
export const SHIELDS_PER_GUARDIAN = 3;

function shieldLettersForChamber(chamber) {
  const letters = [];
  const add = (letter) => {
    if (letter && !letters.includes(letter) && letters.length < SHIELDS_PER_GUARDIAN) letters.push(letter);
  };
  // First letters of the oath words: always crackable, because the
  // grid builder plants those very words on the board.
  for (const word of chamber.themeWords.slice(0, 3)) add(word[0]);
  for (const word of chamber.themeWords) {
    for (const letter of word) add(letter);
    if (letters.length >= SHIELDS_PER_GUARDIAN) break;
  }
  return letters;
}

export function createArmorShieldState(chamber) {
  return {
    shields: shieldLettersForChamber(chamber).map((letter) => ({ letter, cracked: false })),
    exposed: false,
    shieldsCracked: 0,
  };
}

// Judge one accepted word against the shields. A word can crack
// at most one shield per strike, so the hunt lasts.
export function judgeArmorShields(armor, word) {
  const upper = String(word || '').toUpperCase();
  const target = armor.shields.find((shield) => !shield.cracked && upper.includes(shield.letter));
  if (!target) {
    return { crackedLetter: '', bonusDamage: 0, exposedNow: false, shieldsLeft: armor.shields.filter((s) => !s.cracked).length };
  }
  target.cracked = true;
  armor.shieldsCracked += 1;
  const shieldsLeft = armor.shields.filter((s) => !s.cracked).length;
  const exposedNow = shieldsLeft === 0 && !armor.exposed;
  if (exposedNow) armor.exposed = true;
  return {
    crackedLetter: target.letter,
    bonusDamage: SHIELD_CRACK_DAMAGE + (exposedNow ? EXPOSED_BURST_DAMAGE : 0),
    exposedNow,
    shieldsLeft,
  };
}

export function armorShieldsHtml(armor) {
  const chips = armor.shields.map((shield) => (shield.cracked
    ? `<span class="shield-chip shield-cracked">✕ ${shield.letter}</span>`
    : `<span class="shield-chip">🛡 ${shield.letter}</span>`));
  const note = armor.exposed
    ? '<span class="shield-note shield-exposed">EXPOSED! All shields cracked</span>'
    : `<span class="shield-note">spell a word with a shield letter: +${SHIELD_CRACK_DAMAGE} dmg · crack all 3: +${EXPOSED_BURST_DAMAGE}</span>`;
  return `<span class="shield-label">ARMOR</span> ${chips.join(' ')} ${note}`;
}
