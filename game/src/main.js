// Boots Lanternwick: builds the game object the story talks to, routes clicks and keys, walks Pip,
// and draws each frame (backdrop, actors, hotspot marks, top bar, speech, satchel, cursor).
import { SCENE_H, STRIP, VIEW } from './config.js';
import { offscreen, vignette } from './paint.js';
import { drawPip } from './actors.js';
import { clearSave, give, load, newState, onRemember, save, take } from './state.js';
import { createDialogue, advance, chooseOption, enqueue, isBusy, pump, tickDialogue } from './dialogue.js';
import { GOALS, TASKS, combineItems, hintFor, lookSpot, useItemOn, useSpot } from './story.js';
import { ITEMS, drawItemIcon } from './items.js';
import { playSfx, startAudio, toggleMute } from './audio.js';
import { bindInput } from './input.js';
import { clampToWalk, scaleAt, stepWalk } from './walk.js';
import { drawHud } from './ui/hud.js';
import { buttonAt, drawInventory, slotAt } from './ui/inventory.js';
import { choiceAt, drawDialogue } from './ui/dialogue-box.js';
import { drawCursor } from './ui/cursor.js';
import { drawGlints, drawHoverGlow, drawSpotTags } from './ui/hotspot-marks.js';
import { drawJournal } from './ui/journal.js';
import { drawNotice } from './ui/notice.js';
import { drawEnding, drawTitle, titleButtons } from './screens.js';
import { dock } from './scenes/dock.js';
import { teahouse } from './scenes/teahouse.js';
import { belltower } from './scenes/belltower.js';
import { setupShot } from './shots.js';

const SCENES = { dock, teahouse, belltower };
/** Where Pip appears when she walks into a scene from another. */
const ENTRANCES = {
  'teahouse>dock': { x: 1100, y: 612, facing: -1 },
  'belltower>dock': { x: 150, y: 612, facing: 1 },
  'dock>teahouse': { x: 210, y: 624, facing: 1 },
  'dock>belltower': { x: 1050, y: 628, facing: -1 },
};

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const backdrops = {};

function backdropOf(scene) {
  if (!backdrops[scene.id]) {
    const c = offscreen(VIEW.width, SCENE_H);
    scene.paintBackdrop(c.getContext('2d'));
    backdrops[scene.id] = c;
  }
  return backdrops[scene.id];
}

const game = {
  mode: 'title',
  state: newState(),
  scene: dock,
  dialogue: createDialogue(),
  t: 0,
  frozen: null,
  hover: null,
  hoverSlot: -1,
  titleHover: null,
  speaker: null,
  pending: null,
  reveal: false,
  fade: 0,
  endAt: 0,
  muted: false,
  mossyAwake: 0,
  bellSwing: 0,
  pointer: null,
  offer: null,
  journalOpen: false,
  notice: null,
  hoverButton: null,
  lastExit: null,

  run(steps) { enqueue(this.dialogue, steps); pump(this.dialogue, this); },
  onLine(step) { this.speaker = step.who; status.textContent = `${step.who}: ${step.text}`; },
  gain(item) { give(this.state, item); this.sfx('pickup'); save(this.state); },
  lose(item) { take(this.state, item); save(this.state); },
  setGoal(key) { this.state.flags.goal = key; save(this.state); },
  goalText() { return GOALS[this.state.flags.goal ?? 'start']; },
  tasksDone() { return TASKS.filter((f) => this.state.flags[f]).length; },
  sfx(name) { playSfx(name); },
  go(id) {
    const from = this.scene.id;
    this.fade = 1;
    this.sfx('door');
    this.scene = SCENES[id];
    this.state.scene = id;
    const at = ENTRANCES[`${from}>${id}`] ?? this.scene.start;
    Object.assign(this.state.pip, { x: at.x, y: at.y, tx: at.x, ty: at.y, walking: false, facing: at.facing ?? 1 });
    save(this.state);
  },
  finish() { this.mode = 'end'; this.endAt = this.t; save(this.state); },
};
window.lanternwick = game;
const MEMORY_NAMES = { ansel: 'Ansel', brindle: 'Brindle', mossy: 'Mossy' };
onRemember((who) => { game.notice = { text: `${MEMORY_NAMES[who]} will remember that.`, at: game.t }; game.sfx('shimmer'); });

function startNew() {
  clearSave();
  game.state = newState();
  game.scene = dock;
  game.mode = 'play';
  game.run([
    { who: 'narrator', text: 'The Night of Returning. Every lamp in Lanternwick is lit... all but one.' },
  ]);
}

function continueSaved() {
  const saved = load();
  if (!saved) return startNew();
  game.state = saved;
  game.scene = SCENES[saved.scene] ?? dock;
  game.mode = saved.flags.lampLit ? 'end' : 'play';
  game.endAt = game.t;
  return undefined;
}

function spotsOf(scene) {
  return scene.hotspots.filter((h) => !h.when || h.when(game.state));
}

function spotAt(x, y) {
  if (y >= SCENE_H) return null;
  const list = spotsOf(game.scene);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const [rx, ry, rw, rh] = list[i].rect;
    if (x >= rx && x <= rx + rw && y >= ry && y <= ry + rh) return list[i];
  }
  return null;
}

/** Walks to a hotspot, then does what the click asked for. */
function approach(spot, then) {
  const pip = game.state.pip;
  const p = clampToWalk(game.scene, spot.stand[0], spot.stand[1]);
  pip.tx = p.x; pip.ty = p.y; pip.walking = true;
  game.pending = () => { pip.facing = spot.face ?? pip.facing; then(); };
}

function primary(x, y) {
  startAudio();
  if (game.mode === 'title') {
    const hit = titleButtons(Boolean(load())).find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    if (hit?.id === 'continue') continueSaved(); else if (hit) startNew();
    return;
  }
  if (game.mode === 'end') {
    if (game.t - game.endAt > 2) { clearSave(); game.mode = 'title'; game.state = newState(); game.scene = dock; }
    return;
  }
  if (game.journalOpen) { game.journalOpen = false; return; }
  if (isBusy(game.dialogue)) {
    if (game.dialogue.choice) { const i = choiceAt(game, x, y); if (i >= 0) chooseOption(game.dialogue, game, i); } else advance(game.dialogue, game);
    if (!isBusy(game.dialogue)) game.speaker = null;
    return;
  }
  const s = game.state;
  if (y >= STRIP.y) {
    const button = buttonAt(x, y);
    if (button?.id === 'journal') { game.journalOpen = true; game.sfx('blip'); return; }
    if (button?.id === 'hint') { game.run([{ who: 'pip', text: hintFor(s) }]); return; }
    const i = slotAt(x, y);
    const item = s.inventory[i];
    if (!item) { s.selected = null; return; }
    if (s.selected && s.selected !== item) { const held = s.selected; s.selected = null; combineItems(game, held, item); return; }
    s.selected = s.selected === item ? null : item;
    game.sfx('blip');
    return;
  }
  const spot = spotAt(x, y);
  const held = s.selected;
  if (!spot) {
    if (held) { s.selected = null; return; }
    const p = clampToWalk(game.scene, x, y);
    Object.assign(s.pip, { tx: p.x, ty: p.y, walking: true });
    game.pending = null;
    return;
  }
  if (held) {
    s.selected = null;
    approach(spot, () => {
      if (spot.verb === 'talk') game.offer = { item: held, until: game.t + 2.2 };
      useItemOn(game, held, spot.id);
    });
    return;
  }
  if (spot.verb === 'exit') {
    const quick = game.lastExit && game.lastExit.id === spot.id && game.t - game.lastExit.at < 0.4;
    game.lastExit = { id: spot.id, at: game.t };
    if (quick) { game.pending = null; game.go(spot.to); return; }
    approach(spot, () => game.go(spot.to));
    return;
  }
  approach(spot, () => useSpot(game, spot.id));
}

function secondary(x, y) {
  startAudio();
  if (game.mode !== 'play') return;
  if (isBusy(game.dialogue)) { advance(game.dialogue, game); return; }
  const s = game.state;
  if (s.selected) { s.selected = null; return; }
  if (y >= STRIP.y) {
    const item = s.inventory[slotAt(x, y)];
    if (item) lookSpot(game, `item:${item}`);
    return;
  }
  const spot = spotAt(x, y);
  if (spot) { s.pip.facing = spot.rect[0] + spot.rect[2] / 2 > s.pip.x ? 1 : -1; lookSpot(game, spot.id); }
}

function key(code) {
  startAudio();
  if (code === 'KeyM') { game.muted = toggleMute(); return; }
  if (game.mode !== 'play') { if (code === 'Enter') primary(640, 395); return; }
  const dlg = game.dialogue;
  if (dlg.choice && /^Digit[1-9]$/.test(code)) { chooseOption(dlg, game, Number(code.slice(5)) - 1); return; }
  if (isBusy(dlg) && ['Enter', 'Space'].includes(code)) { advance(dlg, game); if (!isBusy(dlg)) game.speaker = null; return; }
  if (/^Digit[1-8]$/.test(code)) {
    const item = game.state.inventory[Number(code.slice(5)) - 1];
    game.state.selected = item && game.state.selected !== item ? item : null;
  }
  if (code === 'Escape') game.state.selected = null;
  if (code === 'KeyJ') { game.journalOpen = !game.journalOpen; return; }
  if (code === 'KeyH' && !isBusy(dlg)) game.run([{ who: 'pip', text: hintFor(game.state) }]);
}

const input = bindInput(canvas, { primary, secondary, key });
game.pointer = input.pointer;

function update(dt) {
  game.t += dt;
  if (game.fade > 0) game.fade = Math.max(0, game.fade - dt * 2.2);
  if (game.mode !== 'play') return;
  tickDialogue(game.dialogue, dt);
  const pip = game.state.pip;
  const wasWalking = pip.walking;
  if (stepWalk(pip, game.scene, dt, () => game.sfx('step'))) {
    const then = game.pending;
    game.pending = null;
    then?.();
  }
  if (wasWalking) game.state.steps += dt * 100;
  const p = game.pointer;
  game.reveal = input.held.has('Space') && !isBusy(game.dialogue);
  game.hoverSlot = p.y >= STRIP.y ? slotAt(p.x, p.y) : -1;
  game.hoverButton = p.y >= STRIP.y ? buttonAt(p.x, p.y)?.id ?? null : null;
  if (game.dialogue.choice) { game.dialogue.hover = choiceAt(game, p.x, p.y); game.hover = null; return; }
  const item = game.state.inventory[game.hoverSlot];
  game.hover = item ? { kind: 'slot', item } : isBusy(game.dialogue) ? null : spotAt(p.x, p.y);
}

function drawScene(t) {
  const scene = game.scene;
  ctx.drawImage(backdropOf(scene), 0, 0);
  scene.drawBack?.(ctx, game, t);
  const pip = game.state.pip;
  const pipBehind = pip.y < 590;
  const holding = game.offer && game.offer.until > t ? game.offer.item : null;
  const drawHer = () => drawPip(ctx, pip.x, pip.y, scaleAt(scene, pip.y), pip.facing, t, pip.step, pip.walking, game.speaker === 'pip' && Boolean(game.dialogue.line), holding, drawItemIcon);
  const onDock = game.mode !== 'end';
  if (pipBehind && onDock) drawHer();
  scene.drawFront?.(ctx, game, t);
  if (!pipBehind && onDock) drawHer();
  vignette(ctx, VIEW.width, SCENE_H, 0.38);
}

function draw() {
  const t = game.frozen ?? game.t;
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawScene(t);
  if (game.mode === 'title') {
    drawTitle(ctx, game, t, Boolean(load()));
  } else if (game.mode === 'end') {
    drawEnding(ctx, game, t, t - game.endAt);
  } else {
    const spots = spotsOf(game.scene);
    drawHoverGlow(ctx, game.hover, t);
    drawGlints(ctx, spots, t);
    if (game.reveal) drawSpotTags(ctx, spots);
    drawHud(ctx, game);
    drawDialogue(ctx, game, t);
  }
  if (game.mode === 'play') drawNotice(ctx, game.notice, t);
  if (game.journalOpen && game.mode === 'play') drawJournal(ctx, game, TASKS);
  drawInventory(ctx, game, t);
  if (game.fade > 0) { ctx.fillStyle = `rgba(4,5,12,${game.fade})`; ctx.fillRect(0, 0, VIEW.width, VIEW.height); }
  if (game.pointer.inside) drawCursor(ctx, game, game.pointer.x, game.pointer.y, t);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (game.frozen === null) update(dt);
  draw();
  requestAnimationFrame(frame);
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  setupShot(game, shot, { SCENES, ITEMS });
  draw();
  document.body.dataset.ready = '1';
}
requestAnimationFrame(frame);
