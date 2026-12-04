// Lexicon Knight — game orchestration. Owns the quest state (chamber,
// grid, knight, Guardian health, moves, score), wires pointer and
// keyboard input to path spelling, resolves strikes, and drives the
// chamber-to-chamber flow from first word to quest complete.

import { chamberAt, CHAMBER_COUNT } from './chambers.js';
import { buildChamberGrid, refillConsumedTiles, makeSeededRandom, neighboursOf, tileKey, GRID_SIZE } from './grid-builder.js';
import { canExtendPath, wordFromPath, judgeSpelledWord, pathTileKeys } from './path-spelling.js';
import { createKnightState, walkKnightAlongPath, applyGuardianDamage, chamberOutcome } from './knight-movement.js';
import { createScoreState, awardWordScore, starsForChamber, chamberClearBonus, questRank } from './scoring.js';
import { drawBoard, tileAtPoint, tileOrigin, BOARD_PIXELS } from './board-renderer.js';
import { hudMarkup, updateHud, updateWordTray, showVerdict, showEndScreen, hideEndScreen, chamberClearHtml, chamberFailedHtml } from './hud-panels.js';
import { playTilePress, playWordAccepted, playWordRejected, playChamberClear, playChamberFailed, setMuted, isMuted } from './audio-synth.js';
import { readShotScene, stageShotScene } from './shot-scenes.js';
import { WORDS_BY_LENGTH } from './wordlist.js';

const state = {
  chamberIndex: 0,
  chamber: chamberAt(0),
  grid: [],
  start: { row: GRID_SIZE - 1, col: 0 },
  gate: { row: 0, col: GRID_SIZE - 1 },
  knight: createKnightState({ row: GRID_SIZE - 1, col: 0 }),
  guardianHealth: 0,
  movesLeft: 0,
  path: [],
  score: createScoreState(),
  chambersCleared: 0,
  rank: 'Apprentice Scribe',
  playing: true,
  hurtFlash: 0,
  popups: [],
  cursor: { row: GRID_SIZE - 1, col: 0 },
  seed: 1,
};

let canvas;
let ctx;
let dragging = false;

function findWordPath(word) {
  const target = String(word || '').toUpperCase();
  if (!target) return null;
  const visited = new Set();
  function dfs(row, col, index, path) {
    if (state.grid[row][col] !== target[index]) return null;
    const key = tileKey(row, col);
    if (visited.has(key)) return null;
    visited.add(key);
    path.push({ row, col });
    if (index === target.length - 1) return [...path];
    for (const next of neighboursOf(row, col)) {
      const found = dfs(next.row, next.col, index + 1, path);
      if (found) return found;
    }
    path.pop();
    visited.delete(key);
    return null;
  }
  for (let r = 0; r < GRID_SIZE; r += 1) {
    for (let c = 0; c < GRID_SIZE; c += 1) {
      const found = dfs(r, c, 0, []);
      if (found) return found;
    }
  }
  return null;
}

function findAnyWordPath() {
  for (const word of state.chamber.themeWords) {
    const path = findWordPath(word);
    if (path) return { word, path };
  }
  for (const length of [6, 5, 4, 3]) {
    for (const word of WORDS_BY_LENGTH[length] || []) {
      const path = findWordPath(word);
      if (path) return { word, path };
    }
  }
  return null;
}

function render() {
  drawBoard(ctx, {
    grid: state.grid,
    path: state.path,
    knight: state.knight,
    gate: state.gate,
    chamber: state.chamber,
    chamberIndex: state.chamberIndex,
    hurtFlash: state.hurtFlash,
    popups: state.popups,
  });
  if (state.hurtFlash > 0) state.hurtFlash -= 1;
  for (const popup of state.popups) popup.age += 1;
  state.popups = state.popups.filter((p) => p.age < 60);
  requestAnimationFrame(render);
}

function refreshHud() {
  updateHud(state);
  updateWordTray(wordFromPath(state.grid, state.path));
}

function setVerdict(text, kind) {
  showVerdict(text, kind);
}

function addPopup(text, color) {
  const origin = tileOrigin(state.knight.row, state.knight.col);
  state.popups.push({ text, color, x: origin.x + 52, y: origin.y, age: 0 });
}

function startChamber(index, seed) {
  state.chamberIndex = index;
  state.chamber = chamberAt(index);
  state.seed = seed || (index + 1) * 977 + 13;
  const built = buildChamberGrid(state.chamber, state.seed);
  state.grid = built.grid;
  state.start = built.start;
  state.gate = built.gate;
  state.knight = createKnightState(built.start);
  state.cursor = { ...built.start };
  state.guardianHealth = state.chamber.health;
  state.movesLeft = state.chamber.moves;
  state.path = [];
  state.playing = true;
  hideEndScreen();
  setVerdict(`Chamber ${index + 1}: ${state.chamber.name}. The ${state.chamber.guardian} fears ★ ${state.chamber.weakness}. Reach the GATE or strike it down in ${state.movesLeft} moves.`, 'info');
  refreshHud();
}

function traceWordPath(path) {
  if (!path) return;
  state.path = path.map((t) => ({ row: t.row, col: t.col }));
  refreshHud();
}

function finishChamber(outcome) {
  state.playing = false;
  const stars = starsForChamber(outcome, state.movesLeft, state.chamber.moves);
  const bonus = chamberClearBonus(outcome, state.movesLeft);
  if (outcome !== 'failed') {
    state.score.total += bonus;
    state.chambersCleared = Math.max(state.chambersCleared, state.chamberIndex + 1);
    state.rank = questRank(state.score.total, state.chambersCleared);
    playChamberClear();
    showEndScreen(chamberClearHtml(state, outcome, stars, bonus));
    const next = document.getElementById('btn-next');
    if (next) next.addEventListener('click', () => {
      if (state.chamberIndex >= CHAMBER_COUNT - 1) {
        state.score = createScoreState();
        state.chambersCleared = 0;
        startChamber(0);
      } else {
        startChamber(state.chamberIndex + 1);
      }
    });
  } else {
    playChamberFailed();
    showEndScreen(chamberFailedHtml(state));
    const retry = document.getElementById('btn-retry');
    if (retry) retry.addEventListener('click', () => startChamber(state.chamberIndex, state.seed + 1));
  }
  refreshHud();
}

function strikeCurrentPath() {
  if (!state.playing) return;
  const word = wordFromPath(state.grid, state.path);
  const judged = judgeSpelledWord(word, state.chamber);
  if (!judged.accepted) {
    playWordRejected();
    setVerdict(judged.verdict, 'bad');
    return;
  }
  const path = [...state.path];
  const { points, comboBonus } = awardWordScore(state.score, judged, word);
  walkKnightAlongPath(state.knight, path);
  state.guardianHealth = applyGuardianDamage(state.guardianHealth, judged.damage);
  state.movesLeft -= 1;
  state.hurtFlash = 18;
  playWordAccepted(judged.weaknessHit);
  addPopup(`+${points}${judged.weaknessHit ? ' ★' : ''}`, judged.weaknessHit ? '#ffd76a' : '#eafff1');
  const comboNote = comboBonus ? ` Combo +${comboBonus}.` : '';
  setVerdict(`${judged.verdict}${comboNote} Guardian health ${state.guardianHealth}. Moves left ${state.movesLeft}.`, judged.weaknessHit ? 'great' : 'good');
  const random = makeSeededRandom(state.seed * 31 + state.score.wordsSpelled * 7 + state.movesLeft);
  refillConsumedTiles(state.grid, pathTileKeys(path), random, state.chamber.weakness);
  state.path = [];
  const outcome = chamberOutcome({ knight: state.knight, gate: state.gate, guardianHealth: state.guardianHealth, movesLeft: state.movesLeft });
  refreshHud();
  if (outcome !== 'playing') finishChamber(outcome);
}

function forceChamberClearForShot() {
  const found = findAnyWordPath();
  if (found) {
    traceWordPath(found.path);
    strikeCurrentPath();
  }
  state.guardianHealth = 0;
  state.movesLeft = Math.max(2, state.movesLeft);
  finishChamber('guardian');
}

function extendPathTo(tile) {
  if (!state.playing || !tile) return;
  const existing = state.path.findIndex((t) => t.row === tile.row && t.col === tile.col);
  if (existing >= 0) {
    state.path = state.path.slice(0, existing + 1);
    refreshHud();
    return;
  }
  if (canExtendPath(state.path, tile)) {
    state.path.push(tile);
    state.cursor = { ...tile };
    playTilePress(state.path.length);
    refreshHud();
  }
}

function pointerTile(event) {
  const rect = canvas.getBoundingClientRect();
  const px = ((event.clientX - rect.left) / rect.width) * BOARD_PIXELS;
  const py = ((event.clientY - rect.top) / rect.height) * BOARD_PIXELS;
  return tileAtPoint(px, py);
}

function wireInput() {
  canvas.addEventListener('pointerdown', (event) => {
    dragging = true;
    canvas.setPointerCapture(event.pointerId);
    extendPathTo(pointerTile(event));
  });
  canvas.addEventListener('pointermove', (event) => {
    if (dragging) extendPathTo(pointerTile(event));
  });
  canvas.addEventListener('pointerup', () => { dragging = false; });
  document.getElementById('btn-submit').addEventListener('click', strikeCurrentPath);
  document.getElementById('btn-clear').addEventListener('click', () => { state.path = []; refreshHud(); });
  document.getElementById('btn-hint').addEventListener('click', showHint);
  document.getElementById('btn-restart').addEventListener('click', () => startChamber(state.chamberIndex, state.seed + 1));
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') strikeCurrentPath();
    else if (event.key === 'Backspace') { state.path.pop(); refreshHud(); }
    else if (event.key === 'h' || event.key === 'H') showHint();
    else if (event.key === 'r' || event.key === 'R') startChamber(state.chamberIndex, state.seed + 1);
    else if (event.key === 'm' || event.key === 'M') setMuted(!isMuted());
    else if (event.key.startsWith('Arrow')) {
      const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key];
      state.cursor.row = Math.max(0, Math.min(GRID_SIZE - 1, state.cursor.row + d[0]));
      state.cursor.col = Math.max(0, Math.min(GRID_SIZE - 1, state.cursor.col + d[1]));
      event.preventDefault();
    } else if (event.key === ' ') {
      extendPathTo({ ...state.cursor });
      event.preventDefault();
    }
  });
}

function showHint() {
  const found = findAnyWordPath();
  if (found) {
    traceWordPath(found.path);
    setVerdict(`Hint: ${found.word} is traced for you — press Strike to walk it.`, 'info');
  } else {
    setVerdict('No word found on this board — restart the chamber for a fresh grid.', 'bad');
  }
}

function clearPopups() {
  state.popups = [];
}

const game = {
  startChamber,
  traceWordPath,
  strikeCurrentPath,
  findWordPath,
  findAnyWordPath,
  setVerdict,
  addPopup,
  clearPopups,
  forceChamberClearForShot,
};

function boot() {
  document.getElementById('app').innerHTML = hudMarkup();
  canvas = document.getElementById('board');
  canvas.width = BOARD_PIXELS;
  canvas.height = BOARD_PIXELS;
  ctx = canvas.getContext('2d');
  wireInput();
  startChamber(0);
  render();
  const scene = readShotScene();
  if (scene) stageShotScene(game, scene);
  window.__lexiconKnight = { state, game };
}

boot();
