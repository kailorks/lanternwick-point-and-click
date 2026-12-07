// The conversation runner: a queue of spoken lines, choices and small actions that plays in order.
// Lines type out letter by letter; a click or Enter finishes the line, then moves on.
import { TEXT_SPEED } from './config.js';

export const SPEAKERS = {
  pip: { name: 'Pip', color: '#ffd36a' },
  ansel: { name: 'Ansel', color: '#9fc4ff' },
  brindle: { name: 'Brindle', color: '#b6e27a' },
  mossy: { name: 'Mossy', color: '#c9d2e6' },
  narrator: { name: '', color: '#f3e2bd' },
};

export function createDialogue() {
  return { queue: [], line: null, shown: 0, choice: null, hover: -1 };
}

/** Adds steps to the end of the queue: { who, text } | { choices: [{ text, then }] } | { act }. */
export function enqueue(dlg, steps) {
  dlg.queue.push(...steps);
}

export const isBusy = (dlg) => Boolean(dlg.line || dlg.choice || dlg.queue.length);

/** Moves the queue forward: runs actions until a line or a choice needs the player. */
export function pump(dlg, game) {
  while (!dlg.line && !dlg.choice && dlg.queue.length) {
    const step = dlg.queue.shift();
    if (step.act) step.act(game);
    else if (step.choices) { dlg.choice = step; dlg.hover = -1; }
    else { dlg.line = step; dlg.shown = 0; game.onLine?.(step); }
  }
}

export function tickDialogue(dlg, dt) {
  if (dlg.line) dlg.shown = Math.min(dlg.line.text.length, dlg.shown + dt * TEXT_SPEED);
}

/** A click or key while talking: finish typing, or move on to the next step. */
export function advance(dlg, game) {
  if (dlg.line) {
    if (dlg.shown < dlg.line.text.length) dlg.shown = dlg.line.text.length;
    else { dlg.line = null; pump(dlg, game); }
  }
}

export function chooseOption(dlg, game, index) {
  const choice = dlg.choice;
  if (!choice || !choice.choices[index]) return;
  dlg.choice = null;
  const picked = choice.choices[index];
  const follow = typeof picked.then === 'function' ? picked.then(game) : picked.then;
  dlg.queue.unshift(...(follow ?? []));
  pump(dlg, game);
}
