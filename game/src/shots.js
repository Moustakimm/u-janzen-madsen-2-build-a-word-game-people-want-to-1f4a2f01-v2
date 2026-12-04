// Deterministic states for screenshots: ?shot=start|play|complete|end
// puts the game in a fixed, readable moment so the maker can capture it.
// These states are never used by real play — only the URL query triggers them.

import { createScoreState } from './scoring.js';
import { createFallingState, BASKET_Y } from './falling.js';
import { makeSeededRandom } from './rng.js';

function baseState(freshState, makeStars, makeTitleLetters) {
  const state = freshState();
  const random = makeSeededRandom(7);
  state.stars = makeStars(random);
  state.titleLetters = makeTitleLetters(random);
  return state;
}

/** A mid-word moment: OCEAN half spelled, letters raining, combo ×3. */
function playState(freshState, makeStars, makeTitleLetters) {
  const state = baseState(freshState, makeStars, makeTitleLetters);
  state.screen = 'playing';
  state.words = [
    { word: 'MOON', clue: 'It glows in the night sky' },
    { word: 'OCEAN', clue: 'Vast salty water, horizon to horizon' },
    { word: 'RAINBOW', clue: 'Colours arched across the sky' },
    { word: 'CASTLE', clue: 'A king lives behind its walls' },
    { word: 'VOLCANO', clue: 'A mountain that erupts with lava' },
  ];
  state.wordIndex = 1;
  state.word = state.words[1];
  state.filledCount = 2;
  state.timeTotal = 33;
  state.timeLeft = 21;
  state.score = createScoreState();
  state.score.score = 1250;
  state.score.combo = 3;
  state.score.bestCombo = 5;
  state.score.hearts = 3;
  state.score.wordsSpelled = ['MOON'];
  const falling = createFallingState();
  falling.basketX = 640;
  falling.letters = [
    { letter: 'E', x: 240, y: 300, speed: 120, golden: false, wobble: 0.4 },
    { letter: 'A', x: 520, y: 380, speed: 130, golden: false, wobble: 1.2 },
    { letter: '★', x: 760, y: 290, speed: 110, golden: true, wobble: 2.1 },
    { letter: 'N', x: 980, y: 430, speed: 125, golden: false, wobble: 0.9 },
    { letter: 'C', x: 430, y: 540, speed: 120, golden: false, wobble: 2.8 },
    { letter: 'T', x: 1080, y: 320, speed: 135, golden: false, wobble: 1.7 },
  ];
  state.falling = falling;
  // Popup lifetime is 900 ms from its creation; +700 ms puts it mid-rise
  // in the frozen frame instead of far off screen.
  state.popups = [{ x: 640, y: BASKET_Y - 90, text: '+300', color: '#6ee87a', until: performance.now() + 700 }];
  state.banner = { text: 'CATCH  E  NEXT!', sub: '', color: '#ffc94d', since: performance.now(), until: performance.now() + 60000 };
  return state;
}

/** The word-complete celebration: RAINBOW fully spelled. */
function completeState(freshState, makeStars, makeTitleLetters) {
  const state = playState(freshState, makeStars, makeTitleLetters);
  state.screen = 'worddone';
  state.wordIndex = 2;
  state.word = state.words[2];
  state.filledCount = 7;
  state.score.score = 2400;
  state.score.combo = 7;
  state.score.wordsSpelled = ['MOON', 'OCEAN'];
  state.wordClearText = 'Time bonus +280  •  Score 2400';
  state.falling.letters = [];
  state.popups = [];
  state.banner = null;
  return state;
}

/** The end of a game: four words spelled, a strong final score. */
function endState(freshState, makeStars, makeTitleLetters) {
  const state = baseState(freshState, makeStars, makeTitleLetters);
  state.screen = 'over';
  state.words = [
    { word: 'MOON', clue: 'It glows in the night sky' },
    { word: 'OCEAN', clue: 'Vast salty water, horizon to horizon' },
    { word: 'RAINBOW', clue: 'Colours arched across the sky' },
    { word: 'CASTLE', clue: 'A king lives behind its walls' },
    { word: 'VOLCANO', clue: 'A mountain that erupts with lava' },
  ];
  state.score = createScoreState();
  state.score.score = 4850;
  state.score.bestScore = 4850;
  state.score.bestCombo = 9;
  state.score.hearts = 1;
  state.score.wordsSpelled = ['MOON', 'OCEAN', 'RAINBOW', 'CASTLE'];
  return state;
}

export function applyScreenshotState(shot, _current, freshState, makeStars, makeTitleLetters) {
  if (shot === 'play') return playState(freshState, makeStars, makeTitleLetters);
  if (shot === 'complete') return completeState(freshState, makeStars, makeTitleLetters);
  if (shot === 'end') return endState(freshState, makeStars, makeTitleLetters);
  // 'start' and anything else: the title / how-to-play screen.
  return baseState(freshState, makeStars, makeTitleLetters);
}
