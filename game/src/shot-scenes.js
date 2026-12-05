// Screenshot scenes: deterministic staged states for the entry's
// screenshots (?shot=cover|howto|play|end). Each scene drives the
// real game through real moves so the captures show genuine play —
// the cover mid-duel with the ember chain lit, a shield cracked
// and an oath kept; the how-to scene with a chained word traced
// through glowing embers; a round where the Guardian has just
// struck back; and the chamber-cleared end screen with the quest
// map showing progress.

export function readShotScene() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot') || '';
}

function strikeWord(game, word) {
  const path = game.findWordPath(word);
  if (!path) return false;
  game.traceWordPath(path);
  game.strikeCurrentPath();
  return true;
}

function strikeChainedWord(game) {
  const chained = game.findBestChainedWordPath();
  if (!chained) return false;
  game.traceWordPath(chained.path);
  game.strikeCurrentPath();
  return true;
}

export function stageShotScene(game, scene) {
  if (scene === 'cover') {
    // Gilded Anvil (chamber 7): keep the FORGE oath (cracking the
    // F shield), chain a second word through the embers FORGE
    // leaves, then trace the next chained word so the cover shows
    // the glowing ember tiles, the 🔥 CHAIN badge, the verdict
    // chips and the quest map mid-quest.
    // Try seeds until the chained strike and the traced word are
    // both worth reading on the cover (5+ letters where possible).
    let staged = false;
    for (const seed of [7, 11, 19, 23, 31, 42, 57, 71, 88, 101, 137, 163]) {
      game.startChamber(6, seed);
      if (!strikeWord(game, 'FORGE')) continue;
      const chained = game.findBestChainedWordPath();
      if (!chained || chained.word.length < 5) continue;
      game.traceWordPath(chained.path);
      game.strikeCurrentPath();
      // The cover is a duel in progress, never a cleared chamber.
      if (game.state.guardianHealth <= 40 || !game.state.playing) continue;
      const next = game.findBestChainedWordPath();
      if (!next || next.word.length < 4) continue;
      game.clearPopups();
      game.clearHurtFlash();
      game.traceWordPath(next.path);
      staged = true;
      break;
    }
    if (!staged) {
      game.startChamber(6, 7);
      strikeWord(game, 'FORGE');
      strikeChainedWord(game);
      game.clearPopups();
      game.clearHurtFlash();
      const next = game.findBestChainedWordPath() || game.findAnyWordPath();
      if (next) game.traceWordPath(next.path);
    }
    game.addPopup('🔥 CHAIN', '#ffb36a');
  } else if (scene === 'howto') {
    // Chamber 1: strike EMBER (oath + ★ weakness + E shield), then
    // trace a word through the glowing embers so the numbered
    // path, the ember tiles and the verdict teach the whole game.
    let stagedHowto = false;
    for (const seed of [3, 5, 9, 14, 21, 30, 44, 63]) {
      game.startChamber(0, seed);
      if (!strikeWord(game, 'EMBER')) continue;
      const chained = game.findBestChainedWordPath();
      if (!chained || chained.word.length < 5) continue;
      game.clearPopups();
      game.clearHurtFlash();
      game.traceWordPath(chained.path);
      stagedHowto = true;
      break;
    }
    if (!stagedHowto) {
      game.startChamber(0, 3);
      strikeWord(game, 'EMBER');
      game.clearPopups();
      game.clearHurtFlash();
      const chained = game.findBestChainedWordPath();
      if (chained) game.traceWordPath(chained.path);
    }
    game.setVerdict('<strong>① EMBER struck: ★ ×2, oath kept, 🛡 E shield cracked!</strong> The struck tiles glow as <strong>embers</strong>. <strong>② Trace through the fire</strong> and press Strike — the 🔥 chain multiplies the hit (×1.5, ×2, ×2.5, ×3).', 'great');
  } else if (scene === 'play') {
    // Serpent Stair (chamber 13, seed 163): three plain words
    // provoke a real Guardian counterattack, a chained word
    // answers it, then the oath word SCALE is traced.
    game.startChamber(12, 163);
    const plainCandidates = ['CANOE', 'STORM', 'VERSE', 'STONE', 'RIVER', 'GARDEN', 'BRIDGE', 'MARKET', 'SHADOW', 'COPPER', 'WINTER', 'HARBOR'];
    let struck = 0;
    for (const word of plainCandidates) {
      if (struck >= 3) break;
      if (strikeWord(game, word)) struck += 1;
    }
    while (struck < 3) {
      const plain = game.findPlainWordPath();
      if (!plain) break;
      game.traceWordPath(plain.path);
      game.strikeCurrentPath();
      struck += 1;
    }
    strikeChainedWord(game);
    game.clearPopups();
    game.clearHurtFlash();
    const oathNext = game.findWordPath('SCALE') || game.findWordPath('SERPENT') || game.findWordPath('COIL') || game.findWordPath('SLITHER') || game.findWordPath('VENOM');
    if (oathNext) game.traceWordPath(oathNext);
    else {
      const next = game.findBestChainedWordPath() || game.findAnyWordPath();
      if (next) game.traceWordPath(next.path);
    }
    game.addPopup('⚠ STRIKES BACK', '#ff9d7a');
  } else if (scene === 'end') {
    // Chamber 1 cleared with a chain lit and oaths kept, for the
    // end screen and quest map.
    game.startChamber(0, 5);
    strikeWord(game, 'EMBER');
    strikeChainedWord(game);
    strikeWord(game, 'SPARK');
    game.clearPopups();
    game.clearHurtFlash();
    game.forceChamberClearForShot();
  } else {
    return false;
  }
  window.__shotReady = true;
  return true;
}
