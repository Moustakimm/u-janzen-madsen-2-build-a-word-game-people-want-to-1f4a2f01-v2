# Wordfall — Catch the letters, spell the word

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Moustakimm/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-v2/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Moustakimm/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-v2/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete word game that runs in desktop Chrome from static files, with no install and no network connection.

## The twist

Letters rain from the night sky — and only the **next** letter of the word belongs in your basket. Read the clue, then move the basket under the falling letters and catch them **in order** to spell the word. Catch the right letter and it locks into the word slots with a combo; catch a wrong one and you lose a heart. Golden ★ letters are worth +250 points. Five words per game, faster every round, three hearts.

## How to play

1. **Read the clue** — it tells you the word to spell.
2. **Catch the letters in order** — move the basket under the falling letters. Only the next letter counts!
3. **Wrong letter = combo lost** — run out of time and you lose a heart. You have 3 hearts. Finish all 5 words for the win screen.

## Controls

- **Mouse** or **← → arrow keys** — move the basket
- **Enter** — start / play again
- **M** — mute the sound

## Run it

Serve `game/` with any static server and open `index.html`:

```sh
node serve.ts
# then open http://localhost:8080
```

## Files

- `game/index.html` — the page shell
- `game/src/main.js` — state machine, input and the game loop
- `game/src/words.js` — the word bank with clues
- `game/src/falling.js` — spawning, falling and catching letters
- `game/src/scoring.js` — points, combo, hearts and the timer
- `game/src/render.js` — everything drawn on the canvas
- `game/src/audio.js` — synthesized Web Audio bleeps (no audio files)
- `game/src/rng.js` — seeded random numbers
- `game/src/shots.js` — deterministic states for the screenshots
- `main.ts` — the make.fun hand-in program

## License

MIT — see [LICENSE](LICENSE).
