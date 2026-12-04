// The falling letters: spawning, falling, and the basket that catches them.
// The twist lives here: letters rain down, and only the NEXT letter of the
// word belongs in the basket — catching it in order spells the word.

export const PLAY_WIDTH = 1280;
export const PLAY_HEIGHT = 720;
export const BASKET_Y = 648;
export const BASKET_WIDTH = 150;
export const BASKET_HEIGHT = 46;
export const LETTER_SIZE = 58;

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Fall speed in pixels per second: faster with every word. */
export function fallSpeedForWord(wordIndex) {
  return 95 + wordIndex * 22;
}

/** Seconds between spawns: tighter with every word. */
export function spawnIntervalForWord(wordIndex) {
  return Math.max(0.42, 0.8 - wordIndex * 0.08);
}

export function createFallingState() {
  return {
    letters: [], // { letter, x, y, speed, golden, wobble }
    spawnTimer: 0,
    spawnCount: 0,
    basketX: PLAY_WIDTH / 2,
    mouseX: null,
    keys: { left: false, right: false },
  };
}

/** The next letter the player must catch to spell the word. */
export function nextNeededLetter(word, filledCount) {
  return word[filledCount];
}

/**
 * Spawn one falling letter. Every second spawn is the next needed letter
 * (so the player is never stuck waiting), the rest are decoys — never the
 * needed letter itself, and one in twelve is a golden bonus star.
 */
export function spawnLetter(state, word, filledCount, wordIndex, random) {
  const needed = nextNeededLetter(word, filledCount);
  let letter;
  let golden = false;
  if (state.spawnCount % 2 === 0) {
    letter = needed;
  } else if (random() < 0.08) {
    letter = '★';
    golden = true;
  } else {
    do {
      letter = ALPHABET[Math.floor(random() * ALPHABET.length)];
    } while (letter === needed);
  }
  state.spawnCount += 1;
  const speed = fallSpeedForWord(wordIndex) * (0.85 + random() * 0.35);
  state.letters.push({
    letter,
    x: 50 + random() * (PLAY_WIDTH - 100),
    y: -LETTER_SIZE,
    speed,
    golden,
    wobble: random() * Math.PI * 2,
  });
}

/**
 * Move the basket and the letters one frame. Returns the letters that hit
 * the basket line this frame, so the caller can judge them.
 */
export function updateFalling(state, wordIndex, dt) {
  // Basket: mouse leads, arrow keys nudge.
  if (state.mouseX !== null) {
    const target = Math.max(BASKET_WIDTH / 2, Math.min(PLAY_WIDTH - BASKET_WIDTH / 2, state.mouseX));
    state.basketX += (target - state.basketX) * Math.min(1, dt * 14);
  }
  if (state.keys.left) state.basketX -= 560 * dt;
  if (state.keys.right) state.basketX += 560 * dt;
  state.basketX = Math.max(BASKET_WIDTH / 2, Math.min(PLAY_WIDTH - BASKET_WIDTH / 2, state.basketX));

  const caught = [];
  const stillFalling = [];
  for (const letter of state.letters) {
    letter.y += letter.speed * dt;
    letter.wobble += dt * 2;
    if (letter.y >= BASKET_Y - 10 && letter.y <= BASKET_Y + BASKET_HEIGHT) {
      if (Math.abs(letter.x - state.basketX) <= BASKET_WIDTH / 2 + 12) {
        caught.push(letter);
        continue;
      }
    }
    if (letter.y < PLAY_HEIGHT + LETTER_SIZE) stillFalling.push(letter);
    // A needed letter that falls past the basket simply falls away and
    // respawns later — the player is never punished for missing it.
  }
  state.letters = stillFalling;
  return caught;
}
