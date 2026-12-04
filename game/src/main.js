// Wordfall's brain: the screen state machine, keyboard and mouse input,
// the game loop, and judging every letter the basket catches.

import { pickGameWords, WORDS_PER_GAME } from './words.js';
import { makeSeededRandom, seedFromUrl } from './rng.js';
import {
  createScoreState, awardCatch, awardGolden, awardWordClear, loseHeart,
  resetCombo, recordSpelledWord, saveBestScore, pointsForCatch, timeForWord,
} from './scoring.js';
import {
  createFallingState, spawnLetter, updateFalling, spawnIntervalForWord, BASKET_Y,
} from './falling.js';
import { render, START_BUTTON, AGAIN_BUTTON, MUTE_BUTTON } from './render.js';
import {
  unlockAudio, playCatchSound, playGoldenSound, playWrongSound,
  playWordClearSound, playClickSound, toggleMute, isMuted,
} from './audio.js';
import { applyScreenshotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const random = makeSeededRandom(seedFromUrl());

function makeStars(randomFn) {
  const stars = [];
  for (let i = 0; i < 90; i++) {
    stars.push({
      x: randomFn() * 1280,
      y: randomFn() * 720,
      r: 0.8 + randomFn() * 1.8,
      phase: randomFn() * Math.PI * 2,
    });
  }
  return stars;
}

function makeTitleLetters(randomFn) {
  const letters = 'WORDFALL';
  const colors = ['#ffc94d', '#ff7ab8', '#4dd8c3', '#fff3d6', '#b9a7ff'];
  // Kept to the margins and corners, clear of the title and the panel.
  const spots = [
    [280, 55], [1000, 55], [100, 80], [1180, 90],
    [120, 340], [1160, 330], [105, 480], [1175, 480],
  ];
  return [...letters].map((letter, i) => ({
    letter,
    x: spots[i][0],
    y: spots[i][1],
    phase: randomFn() * Math.PI * 2,
    color: colors[i % colors.length],
  }));
}

function newGameState() {
  return {
    screen: 'title',
    score: createScoreState(),
    words: pickGameWords(random),
    wordIndex: 0,
    word: null,
    filledCount: 0,
    timeLeft: 0,
    timeTotal: 0,
    falling: createFallingState(),
    banner: null,
    popups: [],
    shakeUntil: 0,
    wordClearText: '',
    muted: isMuted(),
    stars: makeStars(random),
    titleLetters: makeTitleLetters(random),
  };
}

let state = newGameState();
let wordDoneUntil = 0;

function showBanner(text, sub, color, ms) {
  const now = performance.now();
  state.banner = { text, sub, color, since: now, until: now + ms };
}

function addPopup(x, y, text, color) {
  state.popups.push({ x, y, text, color, until: performance.now() + 900 });
}

function startWord() {
  state.word = state.words[state.wordIndex];
  state.filledCount = 0;
  state.timeTotal = timeForWord(state.word.word.length);
  state.timeLeft = state.timeTotal;
  state.falling = createFallingState();
  state.falling.spawnTimer = 0.4;
  state.banner = null;
  statusLine.textContent = `Word ${state.wordIndex + 1} of ${WORDS_PER_GAME}. Clue: ${state.word.clue}`;
}

function startGame() {
  state.score = createScoreState();
  state.words = pickGameWords(random);
  state.wordIndex = 0;
  state.screen = 'playing';
  startWord();
  showBanner('CATCH THE LETTERS!', 'Spell the word the clue describes', '#ffc94d', 1400);
}

function finishWord() {
  const bonus = awardWordClear(state.score, state.timeLeft);
  recordSpelledWord(state.score, state.word.word);
  playWordClearSound();
  state.wordClearText = `Time bonus +${bonus}  •  Score ${state.score.score}`;
  state.screen = 'worddone';
  wordDoneUntil = performance.now() + 1900;
  statusLine.textContent = `Word complete: ${state.word.word}. Bonus ${bonus} points.`;
}

function endGame() {
  saveBestScore(state.score);
  state.screen = 'over';
  statusLine.textContent = `Game over. Final score ${state.score.score}. You spelled ${state.score.wordsSpelled.length} of ${WORDS_PER_GAME} words.`;
}

function nextWordOrEnd() {
  state.wordIndex += 1;
  if (state.wordIndex >= state.words.length) endGame();
  else {
    state.screen = 'playing';
    startWord();
  }
}

function judgeCaughtLetter(letter) {
  const basketX = state.falling.basketX;
  if (letter.golden) {
    awardGolden(state.score);
    playGoldenSound();
    addPopup(basketX, BASKET_Y - 40, '+250 ★', '#ffd94d');
    return;
  }
  const needed = state.word.word[state.filledCount];
  if (letter.letter === needed) {
    const points = pointsForCatch(state.score.combo + 1);
    awardCatch(state.score, points);
    state.filledCount += 1;
    playCatchSound();
    addPopup(basketX, BASKET_Y - 40, `+${points}`, '#6ee87a');
    if (state.filledCount >= state.word.word.length) finishWord();
  } else {
    playWrongSound();
    addPopup(basketX, BASKET_Y - 40, `Not ${letter.letter}!`, '#ff5d6c');
    state.shakeUntil = performance.now() + 220;
    // A wrong catch stings the combo, not the heart: hearts are lost only
    // when the word's timer runs out, so one slip never ends the game.
    resetCombo(state.score);
    showBanner('WRONG LETTER!', `You needed ${needed} — combo lost`, '#ff5d6c', 1200);
  }
}

function updatePlaying(dt) {
  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    playWrongSound();
    const outOfHearts = loseHeart(state.score);
    if (outOfHearts) {
      endGame();
      return;
    }
    showBanner('OUT OF TIME!', `The word was ${state.word.word}`, '#ff5d6c', 1400);
    state.wordIndex += 1;
    if (state.wordIndex >= state.words.length) {
      endGame();
      return;
    }
    state.screen = 'playing';
    startWord();
    return;
  }
  state.falling.spawnTimer -= dt;
  if (state.falling.spawnTimer <= 0) {
    spawnLetter(state.falling, state.word.word, state.filledCount, state.wordIndex, random);
    state.falling.spawnTimer = spawnIntervalForWord(state.wordIndex);
  }
  const caught = updateFalling(state.falling, state.wordIndex, dt);
  for (const letter of caught) {
    judgeCaughtLetter(letter);
    if (state.screen !== 'playing') return;
  }
  state.popups = state.popups.filter((popup) => popup.until > performance.now());
}

let lastTime = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (state.screen === 'playing') updatePlaying(dt);
  else if (state.screen === 'worddone' && now >= wordDoneUntil) nextWordOrEnd();
  render(ctx, state, now);
  requestAnimationFrame(frame);
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

canvas.addEventListener('pointermove', (event) => {
  const point = canvasPoint(event);
  state.falling.mouseX = point.x;
});

canvas.addEventListener('pointerdown', (event) => {
  unlockAudio();
  const point = canvasPoint(event);
  if (inside(point, MUTE_BUTTON)) {
    state.muted = toggleMute();
    return;
  }
  if (state.screen === 'title' && inside(point, START_BUTTON)) {
    playClickSound();
    startGame();
  } else if (state.screen === 'over' && inside(point, AGAIN_BUTTON)) {
    playClickSound();
    startGame();
  }
});

window.addEventListener('keydown', (event) => {
  unlockAudio();
  if (event.key === 'ArrowLeft') state.falling.keys.left = true;
  if (event.key === 'ArrowRight') state.falling.keys.right = true;
  if (event.key === 'm' || event.key === 'M') state.muted = toggleMute();
  if (event.key === 'Enter') {
    if (state.screen === 'title' || state.screen === 'over') {
      playClickSound();
      startGame();
    }
  }
});

window.addEventListener('keyup', (event) => {
  if (event.key === 'ArrowLeft') state.falling.keys.left = false;
  if (event.key === 'ArrowRight') state.falling.keys.right = false;
});

// Debug hook for automated play-testing: lets a test read the live state
// (screen, word, filled letters, falling letters, score, hearts).
window.__wordfall = { getState: () => state };

// Deterministic screenshot states (?shot=start|play|complete|end&seed=1).
// In shot mode the game renders ONE frozen frame and never runs its loop,
// so the staged moment cannot change while the capture is taken.
const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  state = applyScreenshotState(shot, state, newGameState, makeStars, makeTitleLetters);
  state.muted = true;
  render(ctx, state, performance.now());
} else {
  requestAnimationFrame(frame);
}
