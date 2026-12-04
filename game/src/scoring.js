// Scoring: points, combo, hearts and the per-word timer. One job: turn
// what the player catches into a score, and decide when the game ends.

export const MAX_HEARTS = 3;
export const POINTS_PER_LETTER = 100;
export const GOLDEN_LETTER_POINTS = 250;
export const WORD_CLEAR_BASE_BONUS = 150;
export const TIME_BONUS_PER_SECOND = 10;

/** Seconds on the clock for a word of this length. */
export function timeForWord(wordLength) {
  return 18 + wordLength * 3;
}

export function createScoreState() {
  return {
    score: 0,
    combo: 0,
    bestCombo: 0,
    hearts: MAX_HEARTS,
    wordsSpelled: [],
    bestScore: Number(localStorage.getItem('wordfall-best') || 0),
  };
}

/** Points for catching the next letter of the word, at the current combo. */
export function pointsForCatch(combo) {
  return POINTS_PER_LETTER * Math.max(1, combo);
}

/** Points for finishing a word with this many seconds left on the clock. */
export function pointsForWordClear(secondsLeft) {
  return WORD_CLEAR_BASE_BONUS + Math.round(secondsLeft) * TIME_BONUS_PER_SECOND;
}

export function awardCatch(state, points) {
  state.score += points;
  state.combo += 1;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
}

export function awardGolden(state) {
  state.score += GOLDEN_LETTER_POINTS;
}

export function awardWordClear(state, secondsLeft) {
  const bonus = pointsForWordClear(secondsLeft);
  state.score += bonus;
  return bonus;
}

export function loseHeart(state) {
  state.hearts -= 1;
  state.combo = 0;
  return state.hearts <= 0;
}

export function resetCombo(state) {
  state.combo = 0;
}

export function recordSpelledWord(state, word) {
  state.wordsSpelled.push(word);
}

export function saveBestScore(state) {
  if (state.score > state.bestScore) {
    state.bestScore = state.score;
    localStorage.setItem('wordfall-best', String(state.bestScore));
  }
}
