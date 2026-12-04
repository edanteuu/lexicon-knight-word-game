// Builds one chamber's letter grid. The builder first walks a winding
// solution path from the knight's start tile toward the gate and writes
// theme words along it, so a winning route always exists; the remaining
// tiles are filled with weighted letters biased toward the Guardian's
// weakness letter, which keeps weakness strikes findable on every board.

export const GRID_SIZE = 6;

const FILL_LETTERS = 'ETAOINSHRDLUCMFWYPVBGKQJXZ';
const FILL_WEIGHTS = [12, 9, 8, 8, 7, 7, 7, 6, 6, 5, 4, 4, 3, 3, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1];

export function makeSeededRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function pickWeightedLetter(random, weaknessLetter) {
  if (weaknessLetter && random() < 0.16) return weaknessLetter;
  let roll = random() * 100;
  for (let i = 0; i < FILL_LETTERS.length; i += 1) {
    roll -= FILL_WEIGHTS[i];
    if (roll <= 0) return FILL_LETTERS[i];
  }
  return 'E';
}

export function tileKey(row, col) {
  return row * GRID_SIZE + col;
}

export function neighboursOf(row, col) {
  const out = [];
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE) out.push({ row: r, col: c });
    }
  }
  return out;
}

export function buildChamberGrid(chamber, seed) {
  const random = makeSeededRandom(seed);
  const grid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(''));
  const start = { row: GRID_SIZE - 1, col: 0 };
  const gate = { row: 0, col: GRID_SIZE - 1 };
  const used = new Set([tileKey(start.row, start.col)]);
  const plantedTiles = new Set();
  let cursor = { ...start };
  const solutionWords = [];
  for (const word of chamber.themeWords) {
    let startTile = cursor;
    if (plantedTiles.has(tileKey(cursor.row, cursor.col))) {
      const free = neighboursOf(cursor.row, cursor.col).filter((t) => !plantedTiles.has(tileKey(t.row, t.col)) && !used.has(tileKey(t.row, t.col)));
      if (!free.length) continue;
      startTile = free[0];
      used.add(tileKey(startTile.row, startTile.col));
    }
    const path = [startTile];
    let spot = startTile;
    for (let i = 1; i < word.length; i += 1) {
      const options = neighboursOf(spot.row, spot.col).filter((t) => !used.has(tileKey(t.row, t.col)) && !plantedTiles.has(tileKey(t.row, t.col)));
      if (!options.length) break;
      options.sort((a, b) => (Math.abs(a.row - gate.row) + Math.abs(a.col - gate.col)) - (Math.abs(b.row - gate.row) + Math.abs(b.col - gate.col)));
      spot = options[Math.floor(random() * Math.min(2, options.length))];
      path.push(spot);
      used.add(tileKey(spot.row, spot.col));
    }
    if (path.length === word.length) {
      path.forEach((tile, i) => { grid[tile.row][tile.col] = word[i]; plantedTiles.add(tileKey(tile.row, tile.col)); });
      solutionWords.push(word);
      cursor = path[path.length - 1];
    } else {
      for (const tile of path.slice(1)) used.delete(tileKey(tile.row, tile.col));
    }
  }
  for (let r = 0; r < GRID_SIZE; r += 1) {
    for (let c = 0; c < GRID_SIZE; c += 1) {
      if (!grid[r][c]) grid[r][c] = pickWeightedLetter(random, chamber.weakness);
    }
  }
  return { grid, start, gate, solutionWords };
}

export function refillConsumedTiles(grid, consumedKeys, random, weaknessLetter) {
  for (let c = 0; c < GRID_SIZE; c += 1) {
    const column = [];
    for (let r = GRID_SIZE - 1; r >= 0; r -= 1) {
      if (!consumedKeys.has(tileKey(r, c))) column.push(grid[r][c]);
    }
    while (column.length < GRID_SIZE) column.push(pickWeightedLetter(random, weaknessLetter));
    for (let r = GRID_SIZE - 1, i = 0; r >= 0; r -= 1, i += 1) grid[r][c] = column[i];
  }
}
