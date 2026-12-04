// Golden Letter — the screenshot scenes behind ?shot=start|play|end&seed=1.
//
// Each scene is a real game played forward through the engine's own functions — the same
// calls a player's keystrokes make — so a screenshot shows the game exactly as it plays, and
// the same seed always stages the same scene.

import { createGame, startGame, submitGuess, takeHint, typeLetter } from './engine.js';

/** Type a whole word into the guess, letter by letter, as a player would. */
function typeWord(game, word) {
  for (const letter of word) typeLetter(game, letter);
  return game;
}

/** Guess a word: type it and submit it. */
function guess(game, word) {
  typeWord(game, word);
  submitGuess(game);
  return game;
}

/**
 * Stage the named scene on the chain the seed picks (seed 1 is the first chain) and return
 * the game in that state, ready to render.
 */
export function stageShot(name, seed) {
  const game = createGame(Math.max(0, (seed || 1) - 1));
  if (name !== 'play' && name !== 'end') return game; // the title screen, how-to panel and all
  startGame(game);
  if (name === 'play') {
    // Four rungs climbed, one fair-but-wrong guess at the fifth, and the next try half typed.
    guess(game, 'CORD');
    guess(game, 'CARD');
    guess(game, 'HARD');
    guess(game, 'HARM');
    guess(game, 'HARP'); // one letter changed, but not the clue's word: the verdict stays on screen
    typeWord(game, 'WA');
    game.elapsedSeconds = 74;
    return game;
  }
  // The end scene: the whole ladder climbed, with two wrong guesses and one hint on the way.
  guess(game, 'CORD');
  guess(game, 'CURD'); // a one-letter change, but the clue wanted CARD
  guess(game, 'CARD');
  guess(game, 'HARD');
  guess(game, 'HARM');
  guess(game, 'WARM');
  guess(game, 'WARD');
  guess(game, 'WORD');
  guess(game, 'WORK'); // one letter again — but the clue wanted WOOD
  guess(game, 'WOOD');
  takeHint(game); // a hint on FOOD: letter 1 changes
  guess(game, 'FOOD');
  guess(game, 'FOOL');
  guess(game, 'FOIL');
  guess(game, 'FAIL');
  game.elapsedSeconds = 192;
  return game;
}
