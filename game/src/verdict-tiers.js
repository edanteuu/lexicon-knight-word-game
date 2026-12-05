// Verdict tiers: every accepted word is named for how far it carries
// the knight. A 3-letter word is a STEP, 4 a STRIDE, 5 a CHARGE and
// 6 or more a QUEST STRIKE. Longer tiers multiply the damage, so the
// verdict line can shout the tier, the word and the damage in one
// glance — readable feedback on every single move.

export const VERDICT_TIERS = [
  { minLength: 6, name: 'QUEST STRIKE', icon: '♛', damageMultiplier: 2 },
  { minLength: 5, name: 'CHARGE', icon: '⚔', damageMultiplier: 1.5 },
  { minLength: 4, name: 'STRIDE', icon: '➤', damageMultiplier: 1.25 },
  { minLength: 3, name: 'STEP', icon: '•', damageMultiplier: 1 },
];

export function tierForWord(word) {
  const length = String(word || '').length;
  for (const tier of VERDICT_TIERS) {
    if (length >= tier.minLength) return tier;
  }
  return VERDICT_TIERS[VERDICT_TIERS.length - 1];
}

export function tierDamage(baseDamage, tier) {
  return Math.round(baseDamage * tier.damageMultiplier);
}

export function tierHeadline(tier, word, damage, weaknessHit) {
  const star = weaknessHit ? '★ ' : '';
  return `${star}${tier.icon} ${tier.name}! ${word} −${damage}`;
}
