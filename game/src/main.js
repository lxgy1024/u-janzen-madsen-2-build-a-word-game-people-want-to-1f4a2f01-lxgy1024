// Golden Letter — bootstrap: build the game, wire the input, run the clock.
//
// A plain visit plays the game: a random ladder, the keyboard and the on-screen keys both
// type, and the clock ticks while a ladder is being climbed. A visit with ?shot=start|play|end
// (and &seed=n) instead stages one fixed scene from shots.js and holds it still — that is how
// the entry's screenshots were taken, and it changes nothing about how the game plays.

import { CHAINS } from './chains.js';
import {
  SCREEN_PLAY,
  createGame,
  eraseLetter,
  startGame,
  submitGuess,
  takeHint,
  typeLetter,
} from './engine.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const root = document.getElementById('app');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

let chainIndex = Math.floor(Math.random() * CHAINS.length);
let game;

if (shot !== null) {
  game = stageShot(shot, Number(params.get('seed') || '1'));
  render(game, root);
} else {
  game = createGame(chainIndex);
  render(game, root);

  const redraw = () => render(game, root);

  document.addEventListener('keydown', (event) => {
    if (game.screen !== SCREEN_PLAY) return;
    if (/^[a-zA-Z]$/.test(event.key)) typeLetter(game, event.key);
    else if (event.key === 'Backspace') eraseLetter(game);
    else if (event.key === 'Enter') submitGuess(game);
    else return;
    event.preventDefault();
    redraw();
  });

  document.addEventListener('click', (event) => {
    const keyButton = event.target.closest('[data-key]');
    if (keyButton !== null && game.screen === SCREEN_PLAY) {
      const key = keyButton.getAttribute('data-key');
      if (key === 'Enter') submitGuess(game);
      else if (key === 'Backspace') eraseLetter(game);
      else typeLetter(game, key);
      redraw();
      return;
    }
    const actionButton = event.target.closest('[data-action]');
    if (actionButton === null) return;
    const action = actionButton.getAttribute('data-action');
    if (action === 'start') startGame(game);
    else if (action === 'submit') submitGuess(game);
    else if (action === 'erase') eraseLetter(game);
    else if (action === 'hint') takeHint(game);
    else if (action === 'again') {
      chainIndex = (chainIndex + 1) % CHAINS.length;
      game = createGame(chainIndex);
      startGame(game);
    } else return;
    redraw();
  });

  // The clock: one second at a time while a ladder is being climbed, updated in place —
  // the HUD's third figure is the time, so only it is rewritten rather than the whole screen.
  setInterval(() => {
    if (game.screen !== SCREEN_PLAY) return;
    game.elapsedSeconds += 1;
    const items = document.querySelectorAll('.hud-item strong');
    if (items.length >= 3) {
      const minutes = Math.floor(game.elapsedSeconds / 60);
      const seconds = Math.floor(game.elapsedSeconds % 60);
      items[2].textContent = `${minutes}:${String(seconds).padStart(2, '0')}`;
    }
  }, 1000);
}
