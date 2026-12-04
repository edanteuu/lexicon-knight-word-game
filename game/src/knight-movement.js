// Knight movement and chamber outcomes. Every accepted word walks the
// knight along the spelled path; landing on the gate tile or striking
// the Guardian down clears the chamber, and running out of moves fails
// it. This module keeps those rules in one place so the renderer and
// the HUD never disagree about where the knight stands.

export function createKnightState(start) {
  return { row: start.row, col: start.col, facing: 1, trail: [] };
}

export function walkKnightAlongPath(knight, path) {
  const steps = [];
  for (const tile of path) {
    if (tile.col !== knight.col) knight.facing = tile.col > knight.col ? 1 : -1;
    knight.row = tile.row;
    knight.col = tile.col;
    knight.trail.push({ row: tile.row, col: tile.col });
    steps.push({ row: tile.row, col: tile.col });
  }
  return steps;
}

export function knightReachedGate(knight, gate) {
  return knight.row === gate.row && knight.col === gate.col;
}

export function applyGuardianDamage(guardianHealth, damage) {
  return Math.max(0, guardianHealth - damage);
}

export function chamberOutcome({ knight, gate, guardianHealth, movesLeft }) {
  if (knightReachedGate(knight, gate)) return 'gate';
  if (guardianHealth <= 0) return 'guardian';
  if (movesLeft <= 0) return 'failed';
  return 'playing';
}
