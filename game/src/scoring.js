// Scoring: word damage becomes score, consecutive weakness strikes build
// a combo multiplier, and leftover moves convert into stars when a
// chamber falls. The end-of-round screen reads its numbers from here.

export function createScoreState() {
  return { total: 0, combo: 0, bestWord: '', bestWordDamage: 0, wordsSpelled: 0, weaknessStrikes: 0, oathsKept: 0, questStrikes: 0, counterattacksSurvived: 0, chainedWords: 0, bestChainLevel: 0, shieldsCracked: 0, guardiansExposed: 0 };
}

export function awardWordScore(score, judged, word) {
  score.wordsSpelled += 1;
  if (judged.weaknessHit) {
    score.combo += 1;
    score.weaknessStrikes += 1;
  } else {
    score.combo = 0;
  }
  const comboBonus = judged.weaknessHit ? score.combo * 5 : 0;
  const points = judged.damage + comboBonus;
  score.total += points;
  if (judged.damage > score.bestWordDamage) {
    score.bestWordDamage = judged.damage;
    score.bestWord = word;
  }
  return { points, comboBonus };
}

export function starsForChamber(outcome, movesLeft, movesBudget) {
  if (outcome === 'failed') return 0;
  const spare = movesBudget > 0 ? movesLeft / movesBudget : 0;
  if (spare >= 0.4) return 3;
  if (spare >= 0.2) return 2;
  return 1;
}

export function chamberClearBonus(outcome, movesLeft) {
  if (outcome === 'failed') return 0;
  return 100 + movesLeft * 25;
}

export function questRank(totalScore, chambersCleared) {
  if (chambersCleared >= 24 && totalScore >= 9000) return 'Lexicon Legend';
  if (chambersCleared >= 24) return 'Word Knight';
  if (chambersCleared >= 18) return 'Chamber Champion';
  if (chambersCleared >= 12) return 'Ember Walker';
  if (chambersCleared >= 6) return 'Path Speller';
  return 'Apprentice Scribe';
}
