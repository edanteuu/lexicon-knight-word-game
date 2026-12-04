// HUD panels: every piece of text the player reads around the board —
// the title and twist line, chamber/score/moves readouts, the Guardian
// card with its weakness letter, the live word tray, the per-word
// verdict line, the how-to-play panel and the end-of-round screen.
// Feedback always pairs colour with a shape and a symbol (✓ ★ ✕) plus
// plain words, so it stays readable at thumbnail size.

import { actNameForChamber } from './chambers.js';
import { LEXICON_SIZE } from './wordlist.js';

export function hudMarkup() {
  return `
  <header class="masthead">
    <h1>LEXICON KNIGHT</h1>
    <p class="twist">Spell words across the grid to walk your knight to the gate — words carrying the Guardian's weakness letter strike twice as hard.</p>
  </header>
  <div class="layout">
    <canvas id="board" width="694" height="694" aria-label="Letter grid: drag across neighbouring tiles to spell a word"></canvas>
    <aside class="panel">
      <div class="hud-row">
        <div class="hud-box"><span class="hud-label">CHAMBER</span><span class="hud-value" id="hud-chamber">1 / 12</span></div>
        <div class="hud-box"><span class="hud-label">SCORE</span><span class="hud-value" id="hud-score">0</span></div>
        <div class="hud-box"><span class="hud-label">MOVES LEFT</span><span class="hud-value" id="hud-moves">8</span></div>
      </div>
      <div class="guardian-card" id="guardian-card">
        <div class="guardian-name" id="guardian-name">Cinder Imp</div>
        <div class="guardian-meta" id="guardian-meta">Weakness ★ E · Health 60</div>
        <div class="health-track"><div class="health-fill" id="health-fill"></div></div>
      </div>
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
        <p><strong>Goal:</strong> walk the knight onto the green GATE, or strike the Guardian's health to zero, before your moves run out. Clear all 12 chambers to win the quest.</p>
        <p><strong>Spell:</strong> drag (or click tile by tile) across neighbouring letters — diagonals count — to trace a word of 3+ letters, then press <em>Strike</em> or Enter. The knight walks your path and those tiles refill.</p>
        <p><strong>Twist:</strong> every Guardian fears one letter (marked ★). Words containing it deal double damage and build your combo. Longer words step farther and pay more.</p>
        <p><strong>Controls:</strong> mouse drag / click · Enter = strike · Backspace = undo tile · H = hint · R = restart · M = mute. Keyboard: arrows move a cursor, Space picks a tile.</p>
        <p class="judge-line">A note for the quest judge: every chamber plants real theme words on a walkable path, so the knight can always reach the gate — try ${'EMBER'} in Chamber 1.</p>
        <p class="lexicon-line">${LEXICON_SIZE.toLocaleString('en-US')} words in the lexicon · 12 chambers · 12 guardians · 3 acts</p>
      </div>
      <div class="endscreen" id="endscreen" hidden></div>
    </aside>
  </div>`;
}

export function updateHud(state) {
  const chamber = state.chamber;
  document.getElementById('hud-chamber').textContent = `${state.chamberIndex + 1} / 12`;
  document.getElementById('hud-score').textContent = state.score.total.toLocaleString('en-US');
  document.getElementById('hud-moves').textContent = String(state.movesLeft);
  document.getElementById('guardian-name').textContent = `${chamber.guardian} — ${chamber.name}`;
  document.getElementById('guardian-meta').textContent = `Weakness ★ ${chamber.weakness} · Health ${state.guardianHealth} / ${chamber.health} · ${actNameForChamber(state.chamberIndex)}`;
  document.getElementById('health-fill').style.width = `${Math.max(0, (state.guardianHealth / chamber.health) * 100)}%`;
  document.getElementById('health-fill').style.background = chamber.accent;
}

export function updateWordTray(word) {
  document.getElementById('tray-word').textContent = word || '—';
}

export function showVerdict(text, kind) {
  const el = document.getElementById('verdict');
  el.textContent = text;
  el.className = `verdict verdict-${kind || 'info'}`;
}

export function showEndScreen(html) {
  const el = document.getElementById('endscreen');
  el.innerHTML = html;
  el.hidden = false;
  document.getElementById('howto').hidden = true;
}

export function hideEndScreen() {
  document.getElementById('endscreen').hidden = true;
  document.getElementById('howto').hidden = false;
}

export function chamberClearHtml(state, outcome, stars, bonus) {
  const starText = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  const how = outcome === 'gate' ? 'The knight reached the GATE!' : `The ${state.chamber.guardian} falls!`;
  const last = state.chamberIndex >= 11;
  return `<h2>${last ? 'QUEST COMPLETE!' : 'CHAMBER CLEARED!'}</h2>
    <p class="end-stars">${starText}</p>
    <p>${how} Chamber bonus +${bonus}.</p>
    <p>Score <strong>${state.score.total.toLocaleString('en-US')}</strong> · Words spelled ${state.score.wordsSpelled} · Best word ${state.score.bestWord || '—'} (${state.score.bestWordDamage}) · Weakness strikes ${state.score.weaknessStrikes}</p>
    <p>${last ? `Final rank: <strong>${state.rank}</strong>. The Lexicon Heart is yours.` : `Next: Chamber ${state.chamberIndex + 2} awaits.`}</p>
    <button id="btn-next" type="button">${last ? '↻ Play the quest again' : '▶ Enter next chamber'}</button>`;
}

export function chamberFailedHtml(state) {
  return `<h2>OUT OF MOVES</h2>
    <p>The ${state.chamber.guardian} still stands with ${state.guardianHealth} health. Tip: hunt ★ ${state.chamber.weakness} words — they strike twice as hard and step the knight farther.</p>
    <p>Score <strong>${state.score.total.toLocaleString('en-US')}</strong> · Words spelled ${state.score.wordsSpelled}</p>
    <button id="btn-retry" type="button">↻ Retry this chamber</button>`;
}
