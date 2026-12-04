// A tiny seeded random number generator (mulberry32) so the game can run
// the same way twice when a screenshot or a test asks for a fixed seed.

export function makeSeededRandom(seed) {
  let state = seed >>> 0;
  return function random() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Read the seed from the page URL (?seed=7), or fall back to the clock. */
export function seedFromUrl() {
  const seed = Number(new URLSearchParams(location.search).get('seed'));
  return Number.isFinite(seed) && seed > 0 ? Math.floor(seed) : (Date.now() % 2147483647);
}
