// The whole save: where Pip stands, what she carries, which puzzles are done, and what each
// townsfolk remembers of her. Saved to localStorage after every change, so a reload continues.
const SAVE_KEY = 'lanternwick-save-v1';

export function newState() {
  return {
    scene: 'dock',
    pip: { x: 640, y: 600, tx: 640, ty: 600, facing: 1, walking: false, step: 0 },
    inventory: [],
    selected: null,
    flags: {},
    /** What each character remembers: short facts their lines can bring up later. */
    memory: { ansel: [], brindle: [], mossy: [] },
    journal: [],
    steps: 0,
  };
}

export const has = (state, item) => state.inventory.includes(item);
export const flag = (state, name) => Boolean(state.flags[name]);

export function give(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}

export function take(state, item) {
  state.inventory = state.inventory.filter((i) => i !== item);
  if (state.selected === item) state.selected = null;
}

export function setFlag(state, name, value = true) {
  state.flags[name] = value;
}

let memoryListener = null;
/** Lets the game show a notice each time someone stores a new memory. */
export function onRemember(fn) { memoryListener = fn; }

/** Writes a fact into a character's memory once. */
export function remember(state, who, fact) {
  if (state.memory[who].includes(fact)) return;
  state.memory[who].push(fact);
  memoryListener?.(who, fact);
}

export const recalls = (state, who, fact) => state.memory[who].includes(fact);

export function save(state) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch { /* private mode: play on unsaved */ }
}

export function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? { ...newState(), ...JSON.parse(raw) } : null;
  } catch { return null; }
}

export function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* nothing saved */ }
}
