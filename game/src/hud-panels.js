// HUD panels: every piece of text the player reads around the board —
// the title and one-line twist, the quest map, chamber/score/moves
// readouts, the Guardian card with its weakness badge, armor shields
// and counterattack clock, the ember-chain pill, the oath-word
// chips, the live word tray, and the verdict banner. Every strike
// answers with big feedback chips — damage, steps, weakness, chain,
// shield, oath — plus one short sentence, so a move's result reads
// in a single glance at thumbnail size. Colour always pairs with a
// shape and a symbol plus plain words.

import { actNameForChamber, CHAMBER_COUNT } from './chambers.js';
import { LEXICON_SIZE } from './wordlist.js';
import { oathChipsHtml, oathsKeptCount } from './oath-words.js';
import { counterattackPipsHtml } from './guardian-counterattack.js';
import { armorShieldsHtml } from './armor-shields.js';
import { emberChainPillHtml } from './ember-chain.js';
import { questMapHtml } from './quest-map.js';

export function hudMarkup() {
  return `
  <header class="masthead">
    <h1>LEXICON KNIGHT</h1>
    <p class="twist"><strong>Spell a word. Your knight walks it — and leaves embers.</strong> Chain your next word through the fire to multiply damage, crack the Guardian's letter shields, and strike its ★ weakness letter for ×2.</p>
  </header>
  <div class="layout">
    <canvas id="board" width="694" height="694" aria-label="Letter grid: drag across neighbouring tiles to spell a word"></canvas>
    <aside class="panel">
      <div class="quest-map" id="quest-map"></div>
      <div class="hud-row">
        <div class="hud-box"><span class="hud-label">CHAMBER</span><span class="hud-value" id="hud-chamber">1 / ${CHAMBER_COUNT}</span></div>
        <div class="hud-box"><span class="hud-label">SCORE</span><span class="hud-value" id="hud-score">0</span></div>
        <div class="hud-box"><span class="hud-label">MOVES LEFT</span><span class="hud-value" id="hud-moves">8</span></div>
      </div>
      <div class="guardian-card" id="guardian-card">
        <div class="guardian-name" id="guardian-name">Cinder Imp</div>
        <div class="guardian-meta" id="guardian-meta">Health 60</div>
        <div class="health-track"><div class="health-fill" id="health-fill"></div></div>
        <div class="shield-row" id="shield-row"></div>
        <div class="counter-line" id="counter-line"></div>
      </div>
      <div class="chain-row" id="chain-row"></div>
      <div class="oath-row" id="oath-row"></div>
      <div class="word-tray"><span class="tray-label">YOUR WORD</span><span class="tray-word" id="tray-word">—</span></div>
      <div class="verdict" id="verdict" role="status">Trace a word of 3+ letters. Reach the GATE or strike the Guardian down.</div>
      <div class="controls">
        <button id="btn-submit" type="button">⚔ Strike (Enter)</button>
        <button id="btn-clear" type="button">Clear path</button>
        <button id="btn-hint" type="button">Hint word</button>
        <button id="btn-restart" type="button">Restart chamber</button>
      </div>
      <div class="howto" id="howto">
        <h2>HOW TO PLAY</h2>
        <p class="howto-step"><strong>① TRACE</strong> a word of 3+ letters across neighbouring tiles (diagonals count).</p>
        <p class="howto-step"><strong>② STRIKE</strong> — your knight <strong>walks that exact path</strong> and the word hits the Guardian. Reach the green <strong>GATE</strong>, or strike the Guardian to zero, before your moves run out.</p>
        <p class="howto-step"><strong>③ CHAIN THE FIRE</strong> — struck tiles stay glowing as <strong>embers</strong>. Walk your next word through a glowing tile: <strong>🔥 ×1.5, ×2, ×2.5, ×3</strong>. Miss the fire and the chain cools.</p>
        <p><strong>★ Weakness:</strong> every Guardian fears one letter (gold ★ badge). Words carrying it hit <strong>×2</strong>. <strong>🛡 Armor:</strong> spell a word with a shield letter to crack it (<strong>+15</strong>); crack all 3 and the Guardian is <strong>EXPOSED (+40)</strong>.</p>
        <p><strong>Oath words:</strong> spell a chamber's oath word (chips above) to keep the oath: <strong>+10 damage and your move back</strong>. <strong>Beware:</strong> every 3rd word with no ★ letter makes the Guardian <strong>strike back</strong> and scramble 3 tiles.</p>
        <p><strong>Longer hits harder:</strong> 3 letters = STEP · 4 = STRIDE ×1.25 · 5 = CHARGE ×1.5 · 6+ = ♛ QUEST STRIKE ×2.</p>
        <p><strong>Controls:</strong> drag / click tiles · Enter = strike · Backspace = undo · H = hint · R = restart · M = mute · arrows + Space play by keyboard.</p>
        <p class="judge-line">For the quest judge: trace EMBER in Chamber 1, strike it, then walk FLAME through the glowing embers and watch the 🔥 chain multiply the hit.</p>
        <p class="lexicon-line">${LEXICON_SIZE.toLocaleString('en-US')} words in the lexicon · ${CHAMBER_COUNT} chambers · ${CHAMBER_COUNT} guardians · 4 acts · ember chains · armor shields · oath words · guardian counterattacks</p>
      </div>
      <div class="endscreen" id="endscreen" hidden></div>
    </aside>
  </div>`;
}

export function updateHud(state) {
  const chamber = state.chamber;
  document.getElementById('quest-map').innerHTML = questMapHtml(state.chamberIndex, state.chambersCleared);
  document.getElementById('hud-chamber').textContent = `${state.chamberIndex + 1} / ${CHAMBER_COUNT}`;
  document.getElementById('hud-score').textContent = state.score.total.toLocaleString('en-US');
  document.getElementById('hud-moves').textContent = String(state.movesLeft);
  document.getElementById('guardian-name').innerHTML = `${chamber.guardian} — ${chamber.name} <span class="weakness-badge">★ WEAK TO ${chamber.weakness} · hits ×2</span>`;
  document.getElementById('guardian-meta').textContent = `Health ${state.guardianHealth} / ${chamber.health} · ${actNameForChamber(state.chamberIndex)}`;
  document.getElementById('health-fill').style.width = `${Math.max(0, (state.guardianHealth / chamber.health) * 100)}%`;
  document.getElementById('health-fill').style.background = chamber.accent;
  document.getElementById('shield-row').innerHTML = armorShieldsHtml(state.armor);
  document.getElementById('counter-line').innerHTML = counterattackPipsHtml(state.counter);
  document.getElementById('chain-row').innerHTML = emberChainPillHtml(state.chain);
  document.getElementById('oath-row').innerHTML = oathChipsHtml(state.oaths);
}

export function updateWordTray(word) {
  document.getElementById('tray-word').textContent = word || '—';
}

export function showVerdict(text, kind) {
  const el = document.getElementById('verdict');
  el.innerHTML = text;
  el.className = `verdict verdict-${kind || 'info'}`;
}

// The strike verdict: big chips first (readable at thumbnail size),
// then one short sentence with the numbers that remain.
export function showVerdictChips(chips, sentence, kind) {
  const chipHtml = chips.map((chip) => `<span class="verdict-chip chip-${chip.kind}">${chip.icon} ${chip.label}</span>`).join(' ');
  const el = document.getElementById('verdict');
  el.innerHTML = `<span class="verdict-chips">${chipHtml}</span><span class="verdict-sentence">${sentence}</span>`;
  el.className = `verdict verdict-${kind || 'info'}`;
}

export function showEndScreen(html) {
  const el = document.getElementById('endscreen');
  el.innerHTML = html;
  el.hidden = false;
  document.getElementById('howto').hidden = true;
  // The end screen takes the controls' place so the stars, stats
  // and next-chamber button sit on screen, not below the fold.
  document.querySelector('.controls').hidden = true;
  document.getElementById('chain-row').hidden = true;
  document.querySelector('.word-tray').hidden = true;
  document.getElementById('oath-row').hidden = true;
}

export function hideEndScreen() {
  document.getElementById('endscreen').hidden = true;
  document.getElementById('howto').hidden = false;
  document.querySelector('.controls').hidden = false;
  document.getElementById('chain-row').hidden = false;
  document.querySelector('.word-tray').hidden = false;
  document.getElementById('oath-row').hidden = false;
}

export function chamberClearHtml(state, outcome, stars, bonus) {
  const starText = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  const how = outcome === 'gate' ? 'The knight reached the GATE!' : `The ${state.chamber.guardian} falls!`;
  const last = state.chamberIndex >= CHAMBER_COUNT - 1;
  const bestChain = (1 + 0.5 * state.score.bestChainLevel).toFixed(1).replace('.0', '');
  return `<h2>${last ? 'QUEST COMPLETE!' : 'CHAMBER CLEARED!'}</h2>
    <p class="end-stars">${starText}</p>
    <p>${how} Chamber bonus +${bonus}. Oaths kept ${oathsKeptCount(state.oaths)} / ${state.oaths.words.length} · Shields cracked ${state.armor.shieldsCracked} / 3 · Best chain 🔥 ×${bestChain}.</p>
    <p>Score <strong>${state.score.total.toLocaleString('en-US')}</strong> · Words spelled ${state.score.wordsSpelled} · Best word ${state.score.bestWord || '—'} (${state.score.bestWordDamage}) · ★ strikes ${state.score.weaknessStrikes} · 🔥 chained words ${state.score.chainedWords} · ♛ quest strikes ${state.score.questStrikes}</p>
    <p>${last ? `Final rank: <strong>${state.rank}</strong>. The Lexicon Heart is yours.` : `Next: Chamber ${state.chamberIndex + 2} awaits — ${state.chambersCleared} of ${CHAMBER_COUNT} chambers cleared.`}</p>
    <button id="btn-next" type="button">${last ? '↻ Play the quest again' : '▶ Enter next chamber'}</button>`;
}

export function chamberFailedHtml(state) {
  return `<h2>OUT OF MOVES</h2>
    <p>The ${state.chamber.guardian} still stands with ${state.guardianHealth} health. Tip: chain words through the glowing embers (🔥 up to ×3), crack the 🛡 shield letters, and hunt ★ ${state.chamber.weakness} words — ★ words also stop the counterattack clock.</p>
    <p>Score <strong>${state.score.total.toLocaleString('en-US')}</strong> · Words spelled ${state.score.wordsSpelled} · Oaths kept ${oathsKeptCount(state.oaths)} / ${state.oaths.words.length} · Shields cracked ${state.armor.shieldsCracked} / 3</p>
    <button id="btn-retry" type="button">↻ Retry this chamber</button>`;
}
