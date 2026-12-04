// Golden Letter — the word chains.
//
// A chain is a ladder of words where every step changes exactly one letter of the word before
// it. Each word carries the clue the player sees when it is the target. All chains and clues
// here are written for this game. `changedIndex` is worked out by the engine (and checked when
// the game loads), never stored, so a chain can never disagree with itself.

/** One ladder: a start word with its clue, then the target words in order, each with a clue. */
export const CHAINS = [
  {
    name: 'The Long Way Down',
    start: { word: 'COLD', clue: 'Not hot at all — the start of the ladder.' },
    steps: [
      { word: 'CORD', clue: 'A rope or cable you plug things in with.' },
      { word: 'CARD', clue: 'You send one on a birthday.' },
      { word: 'HARD', clue: 'Not soft — and not easy, either.' },
      { word: 'HARM', clue: 'Damage or injury.' },
      { word: 'WARM', clue: 'Comfortably hot, like a bath.' },
      { word: 'WARD', clue: 'A room in a hospital.' },
      { word: 'WORD', clue: 'What this whole game is made of.' },
      { word: 'WOOD', clue: 'What trees are made of.' },
      { word: 'FOOD', clue: 'You eat it.' },
      { word: 'FOOL', clue: 'A silly person.' },
      { word: 'FOIL', clue: 'Thin metal sheet for wrapping food.' },
      { word: 'FAIL', clue: 'The opposite of pass.' },
    ],
  },
  {
    name: 'Small Words, Big Trip',
    start: { word: 'CAT', clue: 'A pet that purrs — the start of the ladder.' },
    steps: [
      { word: 'BAT', clue: 'It flies at night and sleeps upside down.' },
      { word: 'BAG', clue: 'You carry your shopping in one.' },
      { word: 'BUG', clue: 'A small insect.' },
      { word: 'BIG', clue: 'Not small.' },
      { word: 'PIG', clue: 'The farm animal that oinks.' },
      { word: 'PIE', clue: 'A baked dessert, often with apples.' },
      { word: 'LIE', clue: 'The opposite of the truth.' },
      { word: 'LIP', clue: 'The edge of your mouth.' },
      { word: 'LAP', clue: 'Where a cat sits when you are sitting down.' },
      { word: 'MAP', clue: 'It shows you the roads.' },
    ],
  },
  {
    name: 'From Garden to Lunch',
    start: { word: 'PLANT', clue: 'It grows in a garden — the start of the ladder.' },
    steps: [
      { word: 'PLANE', clue: 'It flies through the sky.' },
      { word: 'PLATE', clue: 'You eat your dinner off one.' },
      { word: 'PLACE', clue: 'A location; somewhere you can be.' },
      { word: 'PEACE', clue: 'The opposite of war.' },
      { word: 'PEACH', clue: 'A soft, fuzzy fruit.' },
      { word: 'BEACH', clue: 'The sandy shore beside the sea.' },
      { word: 'BENCH', clue: 'A long seat in a park.' },
      { word: 'BUNCH', clue: 'A group of bananas growing together.' },
      { word: 'LUNCH', clue: 'The meal in the middle of the day.' },
      { word: 'PUNCH', clue: 'A hit with a closed fist.' },
    ],
  },
];

/** The index of the one letter that changes between two equal-length words, or -1 when they
 *  differ in any other number of places (or in length). */
export function changedIndex(before, after) {
  if (before.length !== after.length) return -1;
  let found = -1;
  for (let i = 0; i < before.length; i += 1) {
    if (before[i] !== after[i]) {
      if (found !== -1) return -1;
      found = i;
    }
  }
  return found;
}

/** Check a chain when the game loads: every step must change exactly one letter of the word
 *  before it. Throws with the offending words when a chain is malformed. */
export function checkChain(chain) {
  let previous = chain.start.word;
  for (const step of chain.steps) {
    if (changedIndex(previous, step.word) === -1) {
      throw new Error(`chain "${chain.name}": ${previous} -> ${step.word} is not a one-letter change`);
    }
    previous = step.word;
  }
  return chain;
}
