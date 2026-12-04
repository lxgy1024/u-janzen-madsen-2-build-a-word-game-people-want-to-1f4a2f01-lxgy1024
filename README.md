# Golden Letter — the one-letter ladder game

[![make.fun bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/lxgy1024/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-lxgy1024/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/lxgy1024/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-lxgy1024/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Golden Letter is a word game about climbing a ladder of words. You stand on a word and read a
clue; the next word is the same length and changes **exactly one letter** — and the letter that
changes turns gold. Every verdict tells you precisely how a guess missed: no letter changed,
too many letters changed, or a fair one-letter change that is not the clue's word. Each word
you land scores 100 points; wrong guesses cost 15, and two levels of hint (which letter
changes, then the letter itself) cost 10 and 15. Three hand-built ladders ship with the game —
of 3, 4 and 5 letters — and the end screen awards a title, from Apprentice of Letters to
Golden Wordsmith.

## Play it

The game is plain static files under `game/` — no build step, no network. Serve the folder
and open it in a desktop browser:

```
node serve.ts
```

then open http://localhost:8080 (any static file server for `game/` works just as well).
Play with your keyboard or the on-screen letters: type a word, Enter submits, Backspace
erases, and the Hint button helps when you are stuck.

## How the entry is laid out

- `game/index.html` — the page; `game/style.css` — the look.
- `game/src/chains.js` — the word ladders and their clues, with the one-letter check.
- `game/src/engine.js` — the rules and scoring, with no DOM in it.
- `game/src/render.js` — the three screens (title with how-to-play, play, end).
- `game/src/shots.js` — the fixed scenes behind `?shot=start|play|end&seed=1`, used to take
  the screenshots in `screenshots/` (see `shots.json`).
- `game/src/main.js` — input, the clock and the bootstrap.
- `main.ts` — the hand-in program: it copies `game/` and `screenshots/` to the output
  directory and writes `dossier.json` with the vendored dossier library in `vendor/`.

Run the hand-in locally with:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
