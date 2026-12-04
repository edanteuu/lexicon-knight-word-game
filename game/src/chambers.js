// The twelve chambers of the Lexicon Knight's quest. Each chamber names
// its Guardian, the letter that Guardian fears (words carrying it strike
// twice as hard), the Guardian's health, the knight's move budget, and the
// theme words the grid builder plants so every chamber can always be won.

export const CHAMBERS = [
  { name: 'Ember Gate', guardian: 'Cinder Imp', weakness: 'E', health: 60, moves: 8, accent: '#ffb347', themeWords: ['EMBER', 'FLAME', 'SPARK', 'HEARTH', 'CINDER'] },
  { name: 'Frost Vault', guardian: 'Rime Warden', weakness: 'R', health: 80, moves: 8, accent: '#9fd8ff', themeWords: ['FROST', 'RIVER', 'WINTER', 'CRYSTAL', 'GLACIER'] },
  { name: 'Thorn Hollow', guardian: 'Briar Hag', weakness: 'A', health: 95, moves: 8, accent: '#a8e063', themeWords: ['THORN', 'BRIAR', 'GARDEN', 'HAWTHORN', 'BRAMBLE'] },
  { name: 'Tide Chapel', guardian: 'Drowned Bell', weakness: 'O', health: 110, moves: 9, accent: '#6fd3e7', themeWords: ['TIDE', 'OCEAN', 'CORAL', 'HARBOR', 'LAGOON'] },
  { name: 'Gilded Anvil', guardian: 'Forge Golem', weakness: 'I', health: 130, moves: 9, accent: '#ffd76a', themeWords: ['FORGE', 'ANVIL', 'IRON', 'HAMMER', 'INGOT'] },
  { name: 'Moth Library', guardian: 'Page Moth', weakness: 'S', health: 145, moves: 9, accent: '#e8d5ff', themeWords: ['SCROLL', 'STORY', 'VERSE', 'SONNET', 'CHAPTER'] },
  { name: 'Storm Spire', guardian: 'Tempest Roc', weakness: 'T', health: 165, moves: 10, accent: '#b8c6ff', themeWords: ['STORM', 'THUNDER', 'TEMPEST', 'LIGHTNING', 'GALE'] },
  { name: 'Bone Orchard', guardian: 'Grave Keeper', weakness: 'N', health: 185, moves: 10, accent: '#d8d8c8', themeWords: ['BONE', 'CRYPT', 'TOMB', 'LANTERN', 'MIDNIGHT'] },
  { name: 'Serpent Stair', guardian: 'Coil Matriarch', weakness: 'L', health: 205, moves: 10, accent: '#7fe0a8', themeWords: ['SERPENT', 'COIL', 'SCALE', 'SLITHER', 'VENOM'] },
  { name: 'Mirror Hall', guardian: 'Glass Double', weakness: 'M', health: 230, moves: 11, accent: '#ffc2e2', themeWords: ['MIRROR', 'GLASS', 'IMAGE', 'REFLECT', 'SHIMMER'] },
  { name: 'Ashen Throne', guardian: 'Crown Revenant', weakness: 'C', health: 260, moves: 11, accent: '#ff9d7a', themeWords: ['CROWN', 'THRONE', 'SCEPTRE', 'CASTLE', 'KNIGHT'] },
  { name: 'Lexicon Heart', guardian: 'The First Word', weakness: 'W', health: 300, moves: 12, accent: '#ffe9a8', themeWords: ['LEXICON', 'WORD', 'KNIGHT', 'WISDOM', 'ETERNAL'] },
];

export const CHAMBER_COUNT = CHAMBERS.length;

export function chamberAt(index) {
  return CHAMBERS[Math.max(0, Math.min(CHAMBERS.length - 1, index | 0))];
}

export function actNameForChamber(index) {
  if (index < 4) return 'Act I — The Outer Halls';
  if (index < 8) return 'Act II — The Deep Chambers';
  return 'Act III — The Lexicon Heart';
}
