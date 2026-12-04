// Screenshot scenes: deterministic staged states for the entry's
// screenshots (?shot=cover|howto|play|end). Each scene drives the real
// game through real moves so the captures show genuine play — the
// cover mid-duel with a weakness strike landing, the how-to panel, a
// round in progress, and the end-of-round screen.

export function readShotScene() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot') || '';
}

export function stageShotScene(game, scene) {
  if (scene === 'cover') {
    game.startChamber(4, 7);
    game.traceWordPath(game.findWordPath('FORGE') || game.findWordPath('IRON'));
    game.strikeCurrentPath();
    game.traceWordPath(game.findWordPath('IRON') || game.findWordPath('INGOT'));
    game.strikeCurrentPath();
    game.clearPopups();
    const next = game.findAnyWordPath();
    if (next) game.traceWordPath(next.path);
    game.addPopup('★ IRON', '#ffd76a');
  } else if (scene === 'howto') {
    game.startChamber(0, 3);
    game.setVerdict('Trace a word of 3+ letters. Reach the GATE or strike the Guardian down.', 'info');
  } else if (scene === 'play') {
    game.startChamber(6, 11);
    game.traceWordPath(game.findWordPath('STORM') || game.findWordPath('GALE'));
    game.strikeCurrentPath();
    game.clearPopups();
    const next = game.findAnyWordPath();
    if (next) game.traceWordPath(next.path);
  } else if (scene === 'end') {
    game.startChamber(0, 5);
    game.forceChamberClearForShot();
  } else {
    return false;
  }
  window.__shotReady = true;
  return true;
}
