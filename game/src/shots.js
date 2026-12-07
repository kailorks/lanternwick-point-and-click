// The screenshot scenes behind ?shot=cover|tea|tower|end: each sets up a real moment of the story
// (the same state a player reaches), shows the real line from the script, and freezes the clock so
// the frame is the same every time.
import { newState } from './state.js';
import { createDialogue } from './dialogue.js';

function stateAt(stage) {
  const s = newState();
  const f = s.flags;
  f.metAnsel = true; f.goal = 'warm'; f.gotHook = true;
  s.memory.ansel.push('promised');
  if (stage >= 1) { f.gotDriftwood = true; f.readMug = true; }
  if (stage >= 2) { f.stoveLit = true; s.memory.brindle.push('met', 'wood'); }
  if (stage >= 3) { f.gotCake = true; s.memory.ansel.push('sweet'); s.memory.brindle.push('sentBack'); s.memory.mossy.push('petted'); }
  if (stage >= 4) { f.gaveTea = true; f.goal = 'flame'; f.gotJar = true; s.memory.ansel.push('bitter', 'bell'); }
  if (stage >= 5) { f.gotMoths = true; f.hatchOpen = true; f.goal = 'light'; }
  if (stage >= 6) { f.lampLit = true; f.goal = 'done'; }
  return s;
}

function showLine(game, who, text) {
  game.dialogue = createDialogue();
  game.dialogue.line = { who, text };
  game.dialogue.shown = text.length;
  game.speaker = who;
}

export function setupShot(game, name, { SCENES }) {
  game.mode = 'play';
  game.frozen = 7.3;
  game.pointer.inside = true;
  if (name === 'cover') {
    // Pip hands Ansel the bitter tea she went back for; he remembers the honeyed cup.
    const s = stateAt(3);
    s.inventory = ['boathook', 'cake', 'jar'];
    game.offer = { item: 'tea', until: 99 };
    Object.assign(s.pip, { x: 790, y: 622, tx: 790, ty: 622, facing: 1 });
    game.state = s;
    game.scene = SCENES.dock;
    showLine(game, 'ansel', 'Bitter this time. I haven’t forgotten that honeyed cup you brought me, Pip. That counts twice.');
    game.notice = { text: 'Ansel will remember that.', at: 7.3 - 0.8 };
    Object.assign(game.pointer, { x: 606, y: 300 });
    game.hover = SCENES.dock.hotspots.find((h) => h.id === 'lamp');
    game.mossyAwake = 99;
  } else if (name === 'tea') {
    // The stove roars back to life; Brindle will remember who brought the wood.
    const s = stateAt(2);
    s.inventory = ['boathook', 'jar'];
    Object.assign(s.pip, { x: 500, y: 622, tx: 500, ty: 622, facing: -1 });
    game.state = s;
    game.scene = SCENES.teahouse;
    showLine(game, 'brindle', 'Oh, bless you, Pip! Driftwood burns sweetest of all.');
    game.notice = { text: 'Brindle will remember that.', at: 7.3 - 0.8 };
    Object.assign(game.pointer, { x: 1050, y: 392 });
    game.hover = SCENES.teahouse.hotspots.find((h) => h.id === 'cakes');
  } else if (name === 'tower') {
    const s = stateAt(4);
    s.inventory = ['boathook', 'key', 'bait'];
    s.selected = 'bait';
    Object.assign(s.pip, { x: 900, y: 626, tx: 900, ty: 626, facing: 1 });
    game.state = s;
    game.scene = SCENES.belltower;
    game.dialogue = createDialogue();
    game.reveal = true;
    Object.assign(game.pointer, { x: 1010, y: 250 });
    game.hover = SCENES.belltower.hotspots.find((h) => h.id === 'moths');
  } else if (name === 'intro') {
    game.state = newState();
    game.scene = SCENES.dock;
    showLine(game, 'narrator', 'The Night of Returning. Every lamp in Lanternwick is lit... all but one.');
    game.pointer.inside = false;
  } else if (name === 'title') {
    game.state = newState();
    game.scene = SCENES.dock;
    game.mode = 'title';
    Object.assign(game.pointer, { x: 700, y: 396 });
    game.titleHover = 'new';
  } else if (name === 'journal') {
    const s = stateAt(4);
    s.inventory = ['boathook', 'key', 'cake', 'jar'];
    game.state = s;
    game.scene = SCENES.belltower;
    game.journalOpen = true;
    game.pointer.inside = false;
  } else if (name === 'end') {
    const s = stateAt(6);
    s.inventory = ['boathook', 'key'];
    s.steps = 4180;
    Object.assign(s.pip, { x: 700, y: 620, tx: 700, ty: 620, facing: 1 });
    game.state = s;
    game.scene = SCENES.dock;
    game.mode = 'end';
    game.endAt = 0;
    game.pointer.inside = false;
    game.frozen = 9;
  }
}
