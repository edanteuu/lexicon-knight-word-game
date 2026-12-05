// The twenty-four chambers of the Lexicon Knight's quest, six per act
// across four acts, from the Ember Gate to the Lexicon Heart.
// Each chamber names its Guardian, the letter that Guardian fears (words
// carrying it strike twice as hard), the Guardian's health, the knight's
// move budget, and the theme words the grid builder plants so every
// chamber can always be won. The first three theme words are the
// chamber's oath words (see oath-words.js).

export const CHAMBERS = [
  { name: 'Ember Gate', guardian: 'Cinder Imp', weakness: 'E', health: 90, moves: 8, accent: '#ffb347', themeWords: ['EMBER', 'FLAME', 'SPARK', 'HEARTH', 'CINDER'] },
  { name: 'Frost Vault', guardian: 'Rime Warden', weakness: 'R', health: 115, moves: 8, accent: '#9fd8ff', themeWords: ['FROST', 'RIVER', 'WINTER', 'CRYSTAL', 'GLACIER'] },
  { name: 'Thorn Hollow', guardian: 'Briar Hag', weakness: 'A', health: 135, moves: 8, accent: '#a8e063', themeWords: ['THORN', 'BRIAR', 'GARDEN', 'HAWTHORN', 'BRAMBLE'] },
  { name: 'Tide Chapel', guardian: 'Drowned Bell', weakness: 'O', health: 155, moves: 9, accent: '#6fd3e7', themeWords: ['TIDE', 'OCEAN', 'CORAL', 'HARBOR', 'LAGOON'] },
  { name: 'Quarry Steps', guardian: 'Stone Warden', weakness: 'G', health: 175, moves: 9, accent: '#d9c39a', themeWords: ['GRAVEL', 'GORGE', 'LEDGE', 'STONE', 'QUARRY'] },
  { name: 'Inkwood', guardian: 'Blot Raven', weakness: 'L', health: 195, moves: 9, accent: '#b8a6ff', themeWords: ['QUILL', 'BLOT', 'RAVEN', 'FEATHER', 'INK'] },
  { name: 'Gilded Anvil', guardian: 'Forge Golem', weakness: 'I', health: 215, moves: 9, accent: '#ffd76a', themeWords: ['FORGE', 'ANVIL', 'IRON', 'HAMMER', 'INGOT'] },
  { name: 'Moth Library', guardian: 'Page Moth', weakness: 'S', health: 240, moves: 10, accent: '#e8d5ff', themeWords: ['SCROLL', 'STORY', 'VERSE', 'SONNET', 'CHAPTER'] },
  { name: 'Storm Spire', guardian: 'Tempest Roc', weakness: 'T', health: 265, moves: 10, accent: '#b8c6ff', themeWords: ['STORM', 'THUNDER', 'TEMPEST', 'LIGHTNING', 'GALE'] },
  { name: 'Bone Orchard', guardian: 'Grave Keeper', weakness: 'N', health: 290, moves: 10, accent: '#d8d8c8', themeWords: ['BONE', 'CRYPT', 'TOMB', 'LANTERN', 'MIDNIGHT'] },
  { name: 'Saltmarsh', guardian: 'Brine Widow', weakness: 'W', health: 300, moves: 11, accent: '#7fe0c8', themeWords: ['BRINE', 'MARSH', 'WILLOW', 'TIDEWAY', 'SALT'] },
  { name: 'Clocktower', guardian: 'Hour Hand', weakness: 'H', health: 350, moves: 11, accent: '#ffc98a', themeWords: ['CLOCK', 'HOUR', 'CHIME', 'GEAR', 'MIDNIGHT'] },
  { name: 'Serpent Stair', guardian: 'Coil Matriarch', weakness: 'L', health: 380, moves: 11, accent: '#7fe0a8', themeWords: ['SERPENT', 'COIL', 'SCALE', 'SLITHER', 'VENOM'] },
  { name: 'Mirror Hall', guardian: 'Glass Double', weakness: 'M', health: 420, moves: 11, accent: '#ffc2e2', themeWords: ['MIRROR', 'GLASS', 'IMAGE', 'REFLECT', 'SHIMMER'] },
  { name: 'Ashen Throne', guardian: 'Crown Revenant', weakness: 'C', health: 460, moves: 12, accent: '#ff9d7a', themeWords: ['CROWN', 'THRONE', 'SCEPTRE', 'CASTLE', 'KNIGHT'] },
  { name: 'Velvet Labyrinth', guardian: 'Maze Widow', weakness: 'V', health: 470, moves: 12, accent: '#c39aff', themeWords: ['VELVET', 'MAZE', 'THREAD', 'VINE', 'LABYRINTH'] },
  { name: 'Iron Orchard', guardian: 'Rust Harvester', weakness: 'U', health: 495, moves: 12, accent: '#ffb36a', themeWords: ['ORCHARD', 'HARVEST', 'FRUIT', 'APPLE', 'RUST'] },
  { name: 'Glass Reef', guardian: 'Prism Leviathan', weakness: 'P', health: 520, moves: 12, accent: '#8affd1', themeWords: ['PRISM', 'PEARL', 'REEF', 'SHELL', 'ABYSS'] },
  { name: 'Cinder Court', guardian: 'Ashen Judge', weakness: 'A', health: 545, moves: 13, accent: '#ff9d7a', themeWords: ['ASHEN', 'BLAZE', 'JUDGE', 'COURT', 'CHAR'] },
  { name: 'Moonlit Archive', guardian: 'Lunar Librarian', weakness: 'N', health: 570, moves: 13, accent: '#b8c6ff', themeWords: ['LUNAR', 'MOON', 'INDEX', 'TOME', 'NIGHT'] },
  { name: 'Word Forge', guardian: 'The Wordsmith', weakness: 'F', health: 600, moves: 13, accent: '#ffd76a', themeWords: ['FORGE', 'CRAFT', 'SMITH', 'WORDSMITH', 'ARCHIVE'] },
  { name: 'Star Observatory', guardian: 'Comet Herald', weakness: 'O', health: 630, moves: 13, accent: '#a8c8ff', themeWords: ['ORBIT', 'COMET', 'COSMOS', 'MOON', 'STAR'] },
  { name: 'Dragon Hoard', guardian: 'Hoard Wyrm', weakness: 'D', health: 700, moves: 13, accent: '#ffb36a', themeWords: ['DRAGON', 'GOLD', 'HOARD', 'WYRM', 'JEWEL'] },
  { name: 'Lexicon Heart', guardian: 'The First Word', weakness: 'W', health: 780, moves: 14, accent: '#ffe9a8', themeWords: ['LEXICON', 'WORD', 'KNIGHT', 'WISDOM', 'ETERNAL'] },
];

export const CHAMBER_COUNT = CHAMBERS.length;

export function chamberAt(index) {
  return CHAMBERS[Math.max(0, Math.min(CHAMBERS.length - 1, index | 0))];
}

export function actNameForChamber(index) {
  if (index < 6) return 'Act I — The Outer Halls';
  if (index < 12) return 'Act II — The Deep Chambers';
  if (index < 18) return 'Act III — The Serpent Court';
  return 'Act IV — The First Word';
}
