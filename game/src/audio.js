// Sound: tiny synthesized bleeps through the Web Audio API. No audio files,
// so the game stays offline and self-contained.

let audioContext = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

/** Create the audio context on the first user gesture (browsers require it). */
export function unlockAudio() {
  if (!audioContext) {
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      audioContext = null;
    }
  }
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
}

function playTone(freq, duration, type = 'sine', volume = 0.12, delay = 0) {
  if (muted || !audioContext) return;
  const start = audioContext.currentTime + delay;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
}

/** A bright two-note chirp when a letter lands in the basket. */
export function playCatchSound() {
  playTone(660, 0.09, 'sine', 0.14);
  playTone(990, 0.12, 'sine', 0.12, 0.07);
}

/** A warm chime when a golden bonus letter is caught. */
export function playGoldenSound() {
  playTone(880, 0.1, 'triangle', 0.14);
  playTone(1174, 0.1, 'triangle', 0.14, 0.08);
  playTone(1568, 0.18, 'triangle', 0.12, 0.16);
}

/** A low buzz when the wrong letter is caught. */
export function playWrongSound() {
  playTone(160, 0.22, 'sawtooth', 0.1);
  playTone(110, 0.28, 'sawtooth', 0.08, 0.08);
}

/** A rising arpeggio when a whole word is spelled. */
export function playWordClearSound() {
  [523, 659, 784, 1046].forEach((freq, i) => playTone(freq, 0.14, 'triangle', 0.13, i * 0.09));
}

/** A soft click for buttons. */
export function playClickSound() {
  playTone(440, 0.05, 'square', 0.06);
}
