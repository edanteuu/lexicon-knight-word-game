// Lexicon Knight — game orchestration. Owns the quest state (chamber,
// grid, knight, Guardian health, moves, score), wires pointer and
// keyboard input to path spelling, resolves strikes, and drives the
// chamber-to-chamber flow from first word to quest complete.

import { chamberAt, CHAMBER_COUNT } from './chambers.js';
import { createOathState, judgeOathWord } from './oath-words.js';
import { createEmberChainState, judgeEmberChain, leaveEmbers, chainLabel } from './ember-chain.js';
import { createArmorShieldState, judgeArmorShields } from './armor-shields.js';
import { createCounterattackState, registerStrike, scrambleTiles } from './guardian-counterattack.js';
import { buildChamberGrid, refillConsumedTiles, makeSeededRandom, neighboursOf, tileKey, GRID_SIZE } from './grid-builder.js';
import { createKnightState, walkKnightAlongPath, applyGuardianDamage, chamberOutcome } from './knight-movement.js';
import { createScoreState, awardWordScore, starsForChamber, chamberClearBonus, questRank } from './scoring.js';
import { drawBoard, tileAtPoint, tileOrigin, BOARD_PIXELS } from './board-renderer.js';
import { playTilePress, playWordAccepted, playWordRejected, playChamberClear, playChamberFailed, setMuted, isMuted } from './audio-synth.js';
import { readShotScene, stageShotScene } from './shot-scenes.js';
import { hudMarkup, updateHud, updateWordTray, showVerdict, showVerdictChips, showEndScreen, hideEndScreen, chamberClearHtml, chamberFailedHtml } from './hud-panels.js';
import { canExtendPath, wordFromPath, judgeSpelledWord, pathTileKeys } from './path-spelling.js';
import { WORDS_BY_LENGTH, LEXICON_SIZE, wordContainsLetter } from './wordlist.js';

const state = {
  chamberIndex: 0,
  chamber: chamberAt(0),
  grid: [],
  start: { row: GRID_SIZE - 1, col: 0 },
  gate: { row: 0, col: GRID_SIZE - 1 },
  knight: createKnightState({ row: GRID_SIZE - 1, col: 0 }),
  guardianHealth: 0,
  movesLeft: 0,
  oaths: createOathState(chamberAt(0)),
  armor: createArmorShieldState(chamberAt(0)),
  chain: createEmberChainState(),
  counter: createCounterattackState(),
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

function sampledWords(length, cap) {
  // A stride sample across the whole alphabet for one word length,
  // so bounded searches judge strong words from every letter, not
  // only the A-words at the head of an alphabetical dictionary.
  const list = WORDS_BY_LENGTH[length] || [];
  if (list.length <= cap) return list;
  const stride = Math.floor(list.length / cap);
  const sample = [];
  for (let i = 0; i < list.length; i += stride) sample.push(list[i]);
  return sample;
}

function findAnyWordPath() {
  // The hint: a theme word when one is walkable, else the hardest
  // hitting word a bounded dictionary sample finds on this board.
  for (const word of state.chamber.themeWords) {
    const path = findWordPath(word);
    if (path) return { word, path };
  }
  let best = null;
  for (const length of [6, 5, 4, 3, 7, 8, 9, 10]) {
    for (const word of sampledWords(length, 400)) {
      const path = findWordPath(word);
      if (!path) continue;
      const damage = judgeSpelledWord(word, state.chamber).damage;
      if (!best || damage > best.damage) best = { word, path, damage };
    }
    if (best && best.damage >= 40) break;
  }
  return best ? { word: best.word, path: best.path } : null;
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
    chain: state.chain,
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
  state.oaths = createOathState(state.chamber);
  state.armor = createArmorShieldState(state.chamber);
  state.chain = createEmberChainState();
  state.counter = createCounterattackState();
  state.path = [];
  state.playing = true;
  hideEndScreen();
  setVerdict(`<strong>Chamber ${index + 1}: ${state.chamber.name}.</strong> The ${state.chamber.guardian} is ★ WEAK TO ${state.chamber.weakness} and wears 🛡 shields ${state.armor.shields.map((sh) => sh.letter).join(' · ')}. Spell a word, walk it to the GATE or strike the Guardian down in ${state.movesLeft} moves — then chain through the embers it leaves.`, 'info');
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
  const oath = judgeOathWord(state.oaths, word);
  const chainResult = judgeEmberChain(state.chain, path);
  const chainedDamage = Math.round(judged.damage * chainResult.multiplier);
  const shield = judgeArmorShields(state.armor, word);
  const totalDamage = chainedDamage + oath.bonusDamage + shield.bonusDamage;
  const judgedWithBonuses = { ...judged, damage: totalDamage };
  const { points, comboBonus } = awardWordScore(state.score, judgedWithBonuses, word);
  if (oath.newlyKept) state.score.oathsKept += 1;
  if (judged.tier && judged.tier.name === 'QUEST STRIKE') state.score.questStrikes += 1;
  if (chainResult.chained) {
    state.score.chainedWords += 1;
    state.score.bestChainLevel = Math.max(state.score.bestChainLevel, state.chain.chainLevel);
  }
  if (shield.crackedLetter) state.score.shieldsCracked += 1;
  if (shield.exposedNow) state.score.guardiansExposed += 1;
  walkKnightAlongPath(state.knight, path);
  state.guardianHealth = applyGuardianDamage(state.guardianHealth, totalDamage);
  state.movesLeft -= 1;
  state.movesLeft += oath.movesRefunded;
  state.hurtFlash = 18;
  playWordAccepted(judged.weaknessHit);
  addPopup(`−${totalDamage}${judged.weaknessHit ? ' ★' : ''}${chainResult.chained ? ` 🔥${chainResult.label}` : ''}`, judged.weaknessHit ? '#ffd76a' : '#eafff1');
  const comboNote = comboBonus ? ` Combo +${comboBonus}.` : '';
  const counter = registerStrike(state.counter, judged.weaknessHit);
  let counterNote = '';
  const random = makeSeededRandom(state.seed * 31 + state.score.wordsSpelled * 7 + state.movesLeft);
  refillConsumedTiles(state.grid, pathTileKeys(path), random, state.chamber.weakness);
  leaveEmbers(state.chain, path);
  state.path = [];
  let outcome = chamberOutcome({ knight: state.knight, gate: state.gate, guardianHealth: state.guardianHealth, movesLeft: state.movesLeft });
  if (counter.counterattacksNow && outcome === 'playing') {
    state.score.counterattacksSurvived += 1;
    const protectedKeys = new Set([
      tileKey(state.knight.row, state.knight.col),
      tileKey(state.gate.row, state.gate.col),
      tileKey(state.start.row, state.start.col),
    ]);
    const scrambled = scrambleTiles(state.grid, random, state.chamber.weakness, protectedKeys);
    counterNote = ` <strong>⚠ The ${state.chamber.guardian} strikes back — ${scrambled.length} tiles scrambled!</strong>`;
    addPopup('⚠ STRIKES BACK', '#ff9d7a');
    state.hurtFlash = 18;
  }
  const chips = [
    { icon: judged.tier ? judged.tier.icon : '⚔', label: `${judged.tier ? judged.tier.name : 'STRIKE'} −${totalDamage}`, kind: 'damage' },
    { icon: '👣', label: `walks ${judged.steps}`, kind: 'steps' },
  ];
  if (judged.weaknessHit) chips.push({ icon: '★', label: `weakness ${state.chamber.weakness} ×2`, kind: 'weakness' });
  if (chainResult.chained) chips.push({ icon: '🔥', label: `CHAIN ${chainResult.label}`, kind: 'chain' });
  if (shield.crackedLetter) chips.push({ icon: '🛡', label: shield.exposedNow ? `EXPOSED! +${shield.bonusDamage}` : `shield ${shield.crackedLetter} cracked +${shield.bonusDamage}`, kind: 'shield' });
  if (oath.newlyKept) chips.push({ icon: '✓', label: `OATH +${oath.bonusDamage}, +${oath.movesRefunded} move`, kind: 'oath' });
  if (counter.counterattacksNow && outcome === 'playing') chips.push({ icon: '⚠', label: 'STRIKES BACK — 3 tiles scrambled', kind: 'counter' });
  const sentence = `<strong>${word}</strong> — Guardian health ${state.guardianHealth}. Moves left ${state.movesLeft}.${comboNote}${chainResult.chained ? ' The fire holds: chain again!' : ' The struck tiles glow — walk your next word through them.'}${counterNote}`;
  showVerdictChips(chips, sentence, counter.counterattacksNow && outcome === 'playing' ? 'bad' : (judged.weaknessHit || chainResult.chained ? 'great' : 'good'));
  outcome = chamberOutcome({ knight: state.knight, gate: state.gate, guardianHealth: state.guardianHealth, movesLeft: state.movesLeft });
  refreshHud();
  if (outcome !== 'playing') finishChamber(outcome);
}

function findChainedWordPath() {
  // A findable word whose path walks through at least one glowing
  // ember tile — used to stage the ember chain honestly in
  // screenshots and to prove the chain is reachable in tests.
  if (!state.chain.embers.size) return null;
  const touchesEmber = (path) => path.some((t) => state.chain.embers.has(t.row * GRID_SIZE + t.col));
  for (const word of state.chamber.themeWords) {
    const path = findWordPath(word);
    if (path && touchesEmber(path)) return { word, path };
  }
  for (const length of [6, 5, 4, 7, 3, 8, 9, 10]) {
    for (const word of WORDS_BY_LENGTH[length] || []) {
      const path = findWordPath(word);
      if (path && touchesEmber(path)) return { word, path };
    }
  }
  return null;
}

function findBestChainedWordPath() {
  // The hardest-hitting findable word through the embers, theme
  // words preferred — used to stage screenshots with a word worth
  // reading, never a three-letter scrap.
  if (!state.chain.embers.size) return null;
  const touchesEmber = (path) => path.some((t) => state.chain.embers.has(t.row * GRID_SIZE + t.col));
  let best = null;
  const consider = (word, themeBonus) => {
    const path = findWordPath(word);
    if (!path || !touchesEmber(path)) return;
    const judged = judgeSpelledWord(word, state.chamber);
    // Readability tie-break: distinct letters and varied vowels
    // read cleanly in the tray at a glance (AFIRE over HIREE).
    const distinctLetters = new Set(word).size === word.length ? 5 : 0;
    const distinctVowels = new Set([...word].filter((ch) => 'AEIOU'.includes(ch))).size * 3;
    const score = judged.damage + themeBonus + word.length * 3 + distinctLetters + distinctVowels;
    if (!best || score > best.score) best = { word, path, score };
  };
  for (const word of state.chamber.themeWords) consider(word, 120);
  for (const length of [6, 5, 4, 7]) {
    for (const word of sampledWords(length, 350)) {
      consider(word, 0);
      // Bounded sample: a strong chained word found early ends the
      // search, so staging stays fast on every board.
      if (best && best.score >= 130) break;
    }
    if (best && best.word.length >= 5) break;
  }
  if (!best) return findChainedWordPath();
  return { word: best.word, path: best.path };
}

function findPlainWordPath() {
  // A findable word with no weakness letter and no oath — used to
  // stage the Guardian counterattack honestly in screenshots.
  for (const length of [4, 5, 3, 6]) {
    for (const word of WORDS_BY_LENGTH[length] || []) {
      if (wordContainsLetter(word, state.chamber.weakness)) continue;
      if (state.oaths.words.includes(word)) continue;
      const path = findWordPath(word);
      if (path) return { word, path };
    }
  }
  return null;
}

function forceChamberClearForShot() {
  state.guardianHealth = 0;
  state.movesLeft = Math.max(state.movesLeft, Math.ceil(state.chamber.moves * 0.5));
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

function clearHurtFlash() {
  state.hurtFlash = 0;
}

const game = {
  state,
  startChamber,
  traceWordPath,
  strikeCurrentPath,
  findWordPath,
  findAnyWordPath,
  findPlainWordPath,
  findChainedWordPath,
  findBestChainedWordPath,
  setVerdict,
  addPopup,
  clearPopups,
  clearHurtFlash,
  forceChamberClearForShot,
};

function boot() {
  document.getElementById('app').innerHTML = hudMarkup(LEXICON_SIZE);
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
