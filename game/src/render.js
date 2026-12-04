// Golden Letter — rendering: turns a game state into the page's HTML.
//
// Three screens, one per phase of a game: the title screen (which carries the how-to-play
// panel, so the rules, controls and the twist are on screen), the play screen (the ladder so
// far, the clue, the word you stand on, the guess tiles, the verdict and the keyboard), and
// the end screen (score, stats, the finished ladder and the title the player earned).
// Input handling lives in main.js; this file only draws.

import {
  SCREEN_END,
  SCREEN_PLAY,
  currentTarget,
  currentWord,
  formatClock,
  rankTitle,
} from './engine.js';
import { CHAINS } from './chains.js';

/** One letter tile. `golden` marks the letter that changed to reach this word. */
function tile(letter, golden, extraClass) {
  const classes = ['tile', golden ? 'golden' : '', extraClass || ''].join(' ').trim();
  return `<span class="${classes}">${letter}</span>`;
}

/** A word as a row of tiles, its golden letter (if any) lit. */
function wordTiles(word, goldenIndex, extraClass) {
  return `<div class="word ${extraClass || ''}">${[...word].map((letter, i) => tile(letter, i === goldenIndex, '')).join('')}</div>`;
}

/** The ladder so far as compact chips, each solved word with its golden letter lit. */
function ladderChips(game) {
  const chips = game.ladder.map((rung) => {
    const letters = [...rung.word].map((letter, i) => (i === rung.golden ? `<b>${letter}</b>` : letter)).join('');
    return `<span class="chip">${letters}</span>`;
  });
  return `<div class="ladder" aria-label="Your ladder so far">${chips.join('<span class="arrow">→</span>')}</div>`;
}

/** The on-screen keyboard (mouse and touch play); letters plus erase and enter keys. */
function keyboard() {
  const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
  const letterRow = (letters) => `<div class="keyrow">${[...letters].map((l) => `<button class="key" data-key="${l}">${l}</button>`).join('')}</div>`;
  return `<div class="keyboard">
    ${letterRow(rows[0])}
    ${letterRow(rows[1])}
    <div class="keyrow"><button class="key wide" data-key="Backspace">⌫ Erase</button>${[...rows[2]].map((l) => `<button class="key" data-key="${l}">${l}</button>`).join('')}<button class="key wide" data-key="Enter">Enter ↵</button></div>
  </div>`;
}

/** The how-to-play panel: the twist, the rules, the controls and the scoring, in the open. */
function howToPlay() {
  return `<section class="panel howto">
    <h2>How to play</h2>
    <p><strong>The twist:</strong> you are climbing a ladder of words. Every next word changes
    <em>exactly one letter</em> of the word you stand on — and the letter that changes turns
    <span class="goldword">gold</span>.</p>
    <ul>
      <li>Read the clue, then type the word it points to — same length, one letter different.</li>
      <li>Wrong guesses cost 15 points, and the game always tells you why: no letter changed,
      too many changed, or a fair change that is not the clue's word.</li>
      <li>Stuck? A hint names the letter that changes (−10), a second hint fills it in (−15).</li>
      <li>Each word you land scores 100. Climb the whole ladder to finish.</li>
    </ul>
    <p><strong>Controls:</strong> type on your keyboard or tap the on-screen letters.
    <strong>Enter</strong> submits a word, <strong>Backspace</strong> erases, and the
    <strong>Hint</strong> button helps when you are stuck.</p>
  </section>`;
}

function titleScreen(game) {
  const chain = game.chain;
  return `<main class="screen title-screen">
    <h1 class="logo">GOLDEN <span>LETTER</span></h1>
    <p class="tagline">Every word is one letter away from the next. Climb the ladder — and turn its letters gold.</p>
    ${howToPlay()}
    <p class="chainname">Today's ladder: <strong>${chain.name}</strong> — ${chain.steps.length} words from ${chain.start.word} to ${chain.steps[chain.steps.length - 1].word}.</p>
    <button class="bigbtn" data-action="start">Start climbing</button>
    <p class="foot">${CHAINS.length} ladders in the game · no timer pressure — the clock only keeps your time</p>
  </main>`;
}

function playScreen(game) {
  const target = currentTarget(game);
  const guessTiles = [...target.word].map((_, i) => {
    const letter = game.guess[i] || '';
    return tile(letter || '·', false, letter ? 'filled' : 'empty');
  }).join('');
  const message = game.message
    ? `<p class="message ${game.message.kind}" role="status">${game.message.text}</p>`
    : '<p class="message info" role="status"></p>';
  return `<main class="screen play-screen">
    <header class="hud">
      <span class="hud-item">Score <strong>${game.score}</strong></span>
      <span class="hud-item">Word <strong>${game.stepIndex + 1} of ${game.chain.steps.length}</strong></span>
      <span class="hud-item">Time <strong>${formatClock(game.elapsedSeconds)}</strong></span>
      <span class="hud-item">Streak <strong>${game.streak}</strong></span>
    </header>
    <h1 class="logo small">GOLDEN <span>LETTER</span></h1>
    ${ladderChips(game)}
    <section class="panel clue">
      <p class="clue-label">Clue — change exactly one letter of ${currentWord(game)}:</p>
      <p class="clue-text">“${target.clue}”</p>
    </section>
    <p class="standing-label">You stand on</p>
    ${wordTiles(currentWord(game), -1, 'standing')}
    <p class="standing-label">Your next word</p>
    <div class="word guess">${guessTiles}</div>
    ${message}
    ${keyboard()}
    <div class="actions">
      <button class="btn" data-action="hint">Hint</button>
      <button class="btn" data-action="erase">Erase (⌫)</button>
      <button class="btn primary" data-action="submit">Submit word (Enter)</button>
    </div>
  </main>`;
}

function endScreen(game) {
  const max = game.chain.steps.length * 100;
  return `<main class="screen end-screen">
    <h1 class="logo">LADDER <span>COMPLETE!</span></h1>
    <p class="rank">You earned the title <strong>${rankTitle(game)}</strong></p>
    <div class="stats">
      <div class="stat"><span class="stat-num">${game.score}</span><span class="stat-label">points of ${max}</span></div>
      <div class="stat"><span class="stat-num">${formatClock(game.elapsedSeconds)}</span><span class="stat-label">your time</span></div>
      <div class="stat"><span class="stat-num">${game.totalAttempts}</span><span class="stat-label">wrong guesses</span></div>
      <div class="stat"><span class="stat-num">${game.totalHints}</span><span class="stat-label">hints taken</span></div>
      <div class="stat"><span class="stat-num">${game.bestStreak}</span><span class="stat-label">best streak</span></div>
    </div>
    <p class="standing-label">The ladder you climbed</p>
    ${ladderChips(game)}
    <p class="foot">Every gold letter is a word you found by changing exactly one letter.</p>
    <button class="bigbtn" data-action="again">Climb another ladder</button>
  </main>`;
}

/** Draw the game's current screen into `root`. */
export function render(game, root) {
  if (game.screen === SCREEN_PLAY) root.innerHTML = playScreen(game);
  else if (game.screen === SCREEN_END) root.innerHTML = endScreen(game);
  else root.innerHTML = titleScreen(game);
}
