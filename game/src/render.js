// Rendering: everything the player sees, drawn on one canvas — the night
// sky, the title and how-to-play screen, the falling letters, the basket,
// the word slots, the feedback banners and the game-over screen.

import { PLAY_WIDTH, PLAY_HEIGHT, BASKET_Y, BASKET_WIDTH, BASKET_HEIGHT, LETTER_SIZE } from './falling.js';
import { MAX_HEARTS } from './scoring.js';

export const START_BUTTON = { x: 490, y: 566, w: 300, h: 72 };
export const AGAIN_BUTTON = { x: 490, y: 578, w: 300, h: 72 };
export const MUTE_BUTTON = { x: 1210, y: 14, w: 56, h: 40 };

const INK = '#f4f1ff';
const DIM = '#b9b4e6';
const AMBER = '#ffc94d';
const PINK = '#ff7ab8';
const TEAL = '#4dd8c3';
const GREEN = '#6ee87a';
const RED = '#ff5d6c';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = 700, align = 'center') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawButton(ctx, rect, label, accent) {
  ctx.save();
  ctx.shadowColor = accent;
  ctx.shadowBlur = 18;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 16);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.restore();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, 30, '#241a00', 800);
}

function drawStars(ctx, stars, now) {
  for (const star of stars) {
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(now / 900 + star.phase));
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawBackground(ctx, stars, now) {
  const gradient = ctx.createLinearGradient(0, 0, 0, PLAY_HEIGHT);
  gradient.addColorStop(0, '#171d55');
  gradient.addColorStop(0.6, '#10143d');
  gradient.addColorStop(1, '#0b0e2a');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, PLAY_WIDTH, PLAY_HEIGHT);
  drawStars(ctx, stars, now);
  // A sleepy moon in the corner.
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(1120, 84, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2d67c';
  ctx.beginPath();
  ctx.arc(1110, 76, 7, 0, Math.PI * 2);
  ctx.arc(1132, 94, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawMuteButton(ctx, muted) {
  roundRect(ctx, MUTE_BUTTON.x, MUTE_BUTTON.y, MUTE_BUTTON.w, MUTE_BUTTON.h, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, muted ? '🔇' : '🔊', MUTE_BUTTON.x + MUTE_BUTTON.w / 2, MUTE_BUTTON.y + MUTE_BUTTON.h / 2 + 1, 20, INK);
}

function drawTitleScreen(ctx, state, now) {
  // Decorative falling letters drifting behind the title.
  for (const deco of state.titleLetters) {
    ctx.save();
    ctx.translate(deco.x, deco.y);
    ctx.rotate(Math.sin(now / 700 + deco.phase) * 0.12);
    ctx.globalAlpha = 0.9;
    roundRect(ctx, -30, -30, 60, 60, 12);
    ctx.fillStyle = deco.color;
    ctx.fill();
    text(ctx, deco.letter, 0, 2, 34, '#241a00', 800);
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  text(ctx, 'WORDFALL', PLAY_WIDTH / 2, 118, 104, AMBER, 900);
  text(ctx, 'Catch the letters. Spell the word.', PLAY_WIDTH / 2, 190, 30, INK, 600);

  // How-to-play panel: the rules, the controls and the twist, on screen.
  roundRect(ctx, 230, 228, 820, 320, 22);
  ctx.fillStyle = 'rgba(10, 13, 42, 0.82)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 201, 77, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'HOW TO PLAY', PLAY_WIDTH / 2, 262, 28, AMBER, 800);
  const steps = [
    ['1', 'READ THE CLUE', 'It tells you the word to spell.'],
    ['2', 'CATCH THE LETTERS IN ORDER', 'Move the basket under the falling letters. Only the next letter counts!'],
    ['3', 'WRONG LETTER = COMBO LOST', 'Out of time? You lose a heart — you have 3. Golden ★ stars are +250.'],
  ];
  steps.forEach(([num, head, tail], i) => {
    const y = 306 + i * 62;
    ctx.fillStyle = TEAL;
    ctx.beginPath();
    ctx.arc(272, y, 17, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, num, 272, y + 1, 20, '#0b0e2a', 800);
    text(ctx, head, 300, y, 23, INK, 800, 'left');
    text(ctx, tail, 300, y + 27, 19, DIM, 500, 'left');
  });
  text(ctx, 'Move: mouse or ← → arrows    •    Start: Enter    •    Sound: M', PLAY_WIDTH / 2, 522, 20, DIM, 600);

  drawButton(ctx, START_BUTTON, '▶  START', AMBER);
  if (state.score.bestScore > 0) {
    text(ctx, `Best score: ${state.score.bestScore}`, PLAY_WIDTH / 2, 668, 22, DIM, 600);
  }
}

function drawHearts(ctx, hearts) {
  for (let i = 0; i < MAX_HEARTS; i++) {
    const x = 1070 + i * 44;
    text(ctx, '♥', x, 34, 34, i < hearts ? PINK : 'rgba(255,255,255,0.18)');
  }
}

function drawWordSlots(ctx, word, filledCount) {
  const slot = 66;
  const gap = 10;
  const total = word.length * slot + (word.length - 1) * gap;
  let x = (PLAY_WIDTH - total) / 2;
  const y = 148;
  for (let i = 0; i < word.length; i++) {
    roundRect(ctx, x, y, slot, slot, 12);
    if (i < filledCount) {
      ctx.fillStyle = TEAL;
      ctx.fill();
      text(ctx, word[i], x + slot / 2, y + slot / 2 + 2, 40, '#0b2a24', 800);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();
      if (i === filledCount) {
        // The slot waiting for the next letter pulses.
        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(Date.now() / 250);
        ctx.strokeStyle = AMBER;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
    x += slot + gap;
  }
}

function drawTimerBar(ctx, timeLeft, timeTotal) {
  const w = 520;
  const x = (PLAY_WIDTH - w) / 2;
  const y = 228;
  const ratio = Math.max(0, timeLeft / timeTotal);
  roundRect(ctx, x, y, w, 12, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fill();
  if (ratio > 0) {
    roundRect(ctx, x, y, w * ratio, 12, 6);
    ctx.fillStyle = ratio > 0.35 ? TEAL : RED;
    ctx.fill();
  }
  text(ctx, `${Math.ceil(timeLeft)}s`, x + w + 44, y + 6, 20, DIM, 700, 'left');
}

function drawFallingLetter(ctx, letter) {
  ctx.save();
  ctx.translate(letter.x + Math.sin(letter.wobble) * 8, letter.y);
  ctx.rotate(Math.sin(letter.wobble) * 0.08);
  ctx.shadowColor = letter.golden ? '#ffd94d' : 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = letter.golden ? 22 : 10;
  roundRect(ctx, -LETTER_SIZE / 2, -LETTER_SIZE / 2, LETTER_SIZE, LETTER_SIZE, 13);
  ctx.fillStyle = letter.golden ? '#ffd94d' : '#fff3d6';
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(letter.x + Math.sin(letter.wobble) * 8, letter.y);
  text(ctx, letter.letter, 0, 2, letter.golden ? 30 : 34, letter.golden ? '#7a5200' : '#2a2350', 800);
  ctx.restore();
}

function drawBasket(ctx, basketX) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 12;
  // Basket body.
  roundRect(ctx, basketX - BASKET_WIDTH / 2, BASKET_Y, BASKET_WIDTH, BASKET_HEIGHT, 12);
  ctx.fillStyle = '#b06a2e';
  ctx.fill();
  ctx.restore();
  // Woven stripes.
  ctx.fillStyle = '#8a4f1d';
  ctx.fillRect(basketX - BASKET_WIDTH / 2 + 8, BASKET_Y + 14, BASKET_WIDTH - 16, 6);
  ctx.fillRect(basketX - BASKET_WIDTH / 2 + 8, BASKET_Y + 30, BASKET_WIDTH - 16, 6);
  // Rim.
  roundRect(ctx, basketX - BASKET_WIDTH / 2 - 8, BASKET_Y - 8, BASKET_WIDTH + 16, 16, 8);
  ctx.fillStyle = AMBER;
  ctx.fill();
}

function drawPopups(ctx, popups, now) {
  for (const popup of popups) {
    const age = 1 - (popup.until - now) / 900;
    ctx.globalAlpha = Math.max(0, 1 - age);
    text(ctx, popup.text, popup.x, popup.y - age * 46, 30, popup.color, 800);
  }
  ctx.globalAlpha = 1;
}

function drawBanner(ctx, banner, now) {
  if (!banner || now > banner.until) return;
  const age = now - banner.since;
  const pop = Math.min(1, age / 160);
  ctx.save();
  ctx.translate(PLAY_WIDTH / 2, 360);
  ctx.scale(0.8 + 0.2 * pop, 0.8 + 0.2 * pop);
  ctx.globalAlpha = Math.min(1, (banner.until - now) / 300);
  text(ctx, banner.text, 0, 0, 58, banner.color, 900);
  if (banner.sub) text(ctx, banner.sub, 0, 56, 28, INK, 700);
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawPlayScreen(ctx, state, now) {
  const { score } = state;
  text(ctx, `SCORE  ${score.score}`, 28, 34, 28, INK, 800, 'left');
  const comboLabel = score.combo > 1 ? `COMBO ×${score.combo}` : 'COMBO ×1';
  text(ctx, comboLabel, 330, 34, 24, score.combo > 1 ? AMBER : DIM, 800, 'left');
  text(ctx, `WORD ${state.wordIndex + 1} / ${state.words.length}`, PLAY_WIDTH / 2, 34, 24, DIM, 700);
  drawHearts(ctx, score.hearts);

  text(ctx, 'CLUE', PLAY_WIDTH / 2, 88, 20, TEAL, 800);
  text(ctx, state.word.clue, PLAY_WIDTH / 2, 118, 28, INK, 600);
  drawWordSlots(ctx, state.word.word, state.filledCount);
  drawTimerBar(ctx, state.timeLeft, state.timeTotal);

  for (const letter of state.falling.letters) drawFallingLetter(ctx, letter);
  drawBasket(ctx, state.falling.basketX);
  drawPopups(ctx, state.popups, now);
  drawBanner(ctx, state.banner, now);
}

function drawWordDoneScreen(ctx, state, now) {
  drawPlayScreen(ctx, state, now);
  ctx.fillStyle = 'rgba(8, 10, 34, 0.45)';
  ctx.fillRect(0, 0, PLAY_WIDTH, PLAY_HEIGHT);
  text(ctx, 'WORD COMPLETE!', PLAY_WIDTH / 2, 300, 64, GREEN, 900);
  text(ctx, state.word.word, PLAY_WIDTH / 2, 372, 44, AMBER, 800);
  text(ctx, state.wordClearText, PLAY_WIDTH / 2, 428, 30, INK, 700);
  text(ctx, 'Next word coming…', PLAY_WIDTH / 2, 478, 22, DIM, 600);
}

function drawGameOverScreen(ctx, state) {
  const { score } = state;
  const won = score.wordsSpelled.length === state.words.length;
  text(ctx, won ? 'YOU CAUGHT THEM ALL!' : 'GAME OVER', PLAY_WIDTH / 2, 150, 64, won ? GREEN : RED, 900);
  text(ctx, won ? 'Every word spelled — brilliant catching!' : 'The letters got away this time.', PLAY_WIDTH / 2, 210, 26, DIM, 600);

  text(ctx, 'FINAL SCORE', PLAY_WIDTH / 2, 288, 22, TEAL, 800);
  text(ctx, `${score.score}`, PLAY_WIDTH / 2, 344, 72, AMBER, 900);
  if (score.score >= score.bestScore && score.score > 0) {
    text(ctx, '★ NEW BEST SCORE! ★', PLAY_WIDTH / 2, 398, 26, PINK, 800);
  } else {
    text(ctx, `Best score: ${score.bestScore}`, PLAY_WIDTH / 2, 398, 22, DIM, 600);
  }

  const spelled = score.wordsSpelled;
  text(ctx, `Words spelled: ${spelled.length} of ${state.words.length}    •    Best combo: ×${score.bestCombo}`, PLAY_WIDTH / 2, 452, 24, INK, 700);
  const list = spelled.length > 0 ? spelled.join('   •   ') : '—';
  text(ctx, list, PLAY_WIDTH / 2, 492, 26, TEAL, 700);

  drawButton(ctx, AGAIN_BUTTON, '↻  PLAY AGAIN', AMBER);
  text(ctx, 'or press Enter', PLAY_WIDTH / 2, 668, 20, DIM, 600);
}

/** Draw one frame for the current screen. `now` is performance.now(). */
export function render(ctx, state, now) {
  ctx.save();
  if (state.shakeUntil > now) {
    const mag = 7 * ((state.shakeUntil - now) / 220);
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  drawBackground(ctx, state.stars, now);
  if (state.screen === 'title') drawTitleScreen(ctx, state, now);
  else if (state.screen === 'playing') drawPlayScreen(ctx, state, now);
  else if (state.screen === 'worddone') drawWordDoneScreen(ctx, state, now);
  else if (state.screen === 'over') drawGameOverScreen(ctx, state);
  drawMuteButton(ctx, state.muted);
  ctx.restore();
}
