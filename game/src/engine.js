// Golden Letter — the game engine: state and rules, with no DOM in it.
//
// One game is one chain (see chains.js). The player sees the current word and a clue, and types
// the next word: it must change exactly one letter. Every verdict is specific — the game always
// says what was wrong (no change, too many changes, or a fair one-letter change that is not the
// clue's word) — and a correct word joins the ladder with its changed letter marked golden.

import { CHAINS, changedIndex, checkChain } from './chains.js';

export const POINTS_PER_LINK = 100;
export const WRONG_ATTEMPT_COST = 15;
export const HINT_POSITION_COST = 10;
export const HINT_LETTER_COST = 15;

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

/** A fresh game on the chain at `chainIndex`, at the title screen. */
export function createGame(chainIndex) {
  const chain = checkChain(CHAINS[chainIndex % CHAINS.length]);
  return {
    chain,
    screen: SCREEN_TITLE,
    // ladder[0] is the start word; every solved target is pushed with its golden index.
    ladder: [{ word: chain.start.word, golden: -1 }],
    stepIndex: 0, // which step of the chain is the current target
    guess: '',
    attempts: 0, // wrong submissions on the current target
    hintsUsed: 0, // hints taken on the current target (0, 1 = position, 2 = letter)
    score: 0,
    solvedCount: 0,
    totalAttempts: 0,
    totalHints: 0,
    streak: 0,
    bestStreak: 0,
    elapsedSeconds: 0,
    message: null, // { kind: 'info' | 'error' | 'good', text } — the last verdict, shown on screen
  };
}

/** The word the player is standing on: the last rung of the ladder. */
export function currentWord(game) {
  return game.ladder[game.ladder.length - 1].word;
}

/** The step the player is aiming at, or null when the ladder is complete. */
export function currentTarget(game) {
  return game.stepIndex < game.chain.steps.length ? game.chain.steps[game.stepIndex] : null;
}

/** Begin playing from the title screen. */
export function startGame(game) {
  game.screen = SCREEN_PLAY;
  game.message = { kind: 'info', text: `Change exactly one letter of ${currentWord(game)} to match the clue.` };
  return game;
}

/** Type one letter into the guess (A–Z only, up to the word's length). */
export function typeLetter(game, letter) {
  const target = currentTarget(game);
  if (game.screen !== SCREEN_PLAY || target === null) return game;
  const clean = String(letter).toUpperCase();
  if (/^[A-Z]$/.test(clean) && game.guess.length < target.word.length) game.guess += clean;
  return game;
}

/** Delete the last typed letter. */
export function eraseLetter(game) {
  game.guess = game.guess.slice(0, -1);
  return game;
}

/**
 * Take a hint on the current target. The first hint names the position that changes
 * ("letter 3 changes"); the second fills that letter in. Each costs points.
 */
export function takeHint(game) {
  const target = currentTarget(game);
  if (game.screen !== SCREEN_PLAY || target === null || game.hintsUsed >= 2) return game;
  const golden = changedIndex(currentWord(game), target.word);
  if (game.hintsUsed === 0) {
    game.score = Math.max(0, game.score - HINT_POSITION_COST);
    game.message = { kind: 'info', text: `Hint: letter ${golden + 1} is the one that changes. (-${HINT_POSITION_COST} points)` };
  } else {
    game.score = Math.max(0, game.score - HINT_LETTER_COST);
    // Fill the guess in up to and including the golden letter; the player types the rest.
    game.guess = target.word.slice(0, golden + 1);
    game.message = { kind: 'info', text: `Hint: letter ${golden + 1} becomes ${target.word[golden]} — type the rest. (-${HINT_LETTER_COST} points)` };
  }
  game.hintsUsed += 1;
  game.totalHints += 1;
  return game;
}

/**
 * Submit the typed guess and return the verdict. A correct word climbs the ladder: it scores,
 * its changed letter turns golden, and the next clue appears. Anything else costs points and
 * says exactly why it missed.
 */
export function submitGuess(game) {
  const target = currentTarget(game);
  if (game.screen !== SCREEN_PLAY || target === null) return game;
  const guess = game.guess;
  if (guess.length !== target.word.length) {
    game.message = { kind: 'error', text: `Type all ${target.word.length} letters first — you have ${guess.length}.` };
    return game;
  }
  const golden = changedIndex(currentWord(game), guess);
  if (guess === target.word) {
    game.score += POINTS_PER_LINK;
    game.solvedCount += 1;
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    game.ladder.push({ word: target.word, golden });
    game.stepIndex += 1;
    game.guess = '';
    game.attempts = 0;
    game.hintsUsed = 0;
    if (currentTarget(game) === null) {
      game.screen = SCREEN_END;
      game.message = { kind: 'good', text: 'Ladder complete!' };
    } else {
      game.message = { kind: 'good', text: `${target.word} — the ${ordinal(golden + 1)} letter turned gold. +${POINTS_PER_LINK} points!` };
    }
    return game;
  }
  game.attempts += 1;
  game.totalAttempts += 1;
  game.streak = 0;
  game.score = Math.max(0, game.score - WRONG_ATTEMPT_COST);
  game.guess = ''; // the tiles clear for the next try; the verdict below says why it missed
  if (golden === -1) {
    const differences = countDifferences(currentWord(game), guess);
    game.message = {
      kind: 'error',
      text: differences === 0
        ? `That is the same word — change exactly one letter. (-${WRONG_ATTEMPT_COST} points)`
        : `You changed ${differences} letters — change exactly one. (-${WRONG_ATTEMPT_COST} points)`,
    };
  } else {
    game.message = {
      kind: 'error',
      text: `${guess} changes exactly one letter — well spotted — but the clue points to a different word. (-${WRONG_ATTEMPT_COST} points)`,
    };
  }
  return game;
}

/** How many letter positions differ between two equal-length words. */
export function countDifferences(before, after) {
  let count = 0;
  for (let i = 0; i < before.length; i += 1) if (before[i] !== after[i]) count += 1;
  return count;
}

/** 1st, 2nd, 3rd, 4th… for messages that name the golden letter's position. */
export function ordinal(n) {
  if (n === 1) return '1st';
  if (n === 2) return '2nd';
  if (n === 3) return '3rd';
  return `${n}th`;
}

/** The title the end screen awards, by score out of the chain's maximum. */
export function rankTitle(game) {
  const max = game.chain.steps.length * POINTS_PER_LINK;
  const share = max === 0 ? 0 : game.score / max;
  if (share >= 0.95) return 'Golden Wordsmith';
  if (share >= 0.8) return 'Letter Turner';
  if (share >= 0.6) return 'Word Walker';
  return 'Apprentice of Letters';
}

/** Elapsed time as m:ss, for the clock on screen. */
export function formatClock(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
