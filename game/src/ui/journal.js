// Pip's journal (J): the night's tasks ticked off in order, and a page of what each of the
// townsfolk remembers about her so far, in their own words.
import { FONT, VIEW } from '../config.js';
import { roundRect } from '../paint.js';

const TASK_TEXT = {
  metAnsel: 'Ask Ansel why the ferry waits',
  gotDriftwood: 'Fish driftwood out of the canal',
  stoveLit: 'Light Brindle\'s cold stove',
  gaveTea: 'Bring Ansel tea, the way he takes it',
  gotMoths: 'Catch the glow-moths in a honeyed jar',
  lampLit: 'Light the harbor lamp',
};

const MEMORY_TEXT = {
  ansel: { promised: 'You promised to light my lamp.', cheeky: 'You asked why I don\'t light it myself. Cheeky.', sweet: 'You brought me honey. Honey!', bitter: 'You brought it bitter in the end.', bell: 'You rang the bell, just like your grandmother.' },
  brindle: { met: 'You came in out of the fog.', wood: 'You brought driftwood for my stove.', sentBack: 'He sent the honey back. I knew he would.', 'ansel-bitter': 'You knew how Ansel takes it.' },
  mossy: { petted: 'Chin scratches. Acceptable.' },
};

const NAMES = { ansel: 'Ansel', brindle: 'Brindle', mossy: 'Mossy' };

export function drawJournal(ctx, game, tasks) {
  const s = game.state;
  ctx.save();
  ctx.fillStyle = 'rgba(6,8,18,0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  roundRect(ctx, 150, 70, 980, 560, 24);
  ctx.fillStyle = '#f3e2bd'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#8a5a2e'; ctx.stroke();
  ctx.strokeStyle = 'rgba(122,46,42,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(640, 100); ctx.lineTo(640, 600); ctx.stroke();
  ctx.fillStyle = '#7a2e2a';
  ctx.font = `bold 34px ${FONT.serif}`;
  ctx.fillText('Tonight', 190, 126);
  ctx.fillText('They remember', 680, 126);
  ctx.font = `21px ${FONT.serif}`;
  tasks.forEach((task, i) => {
    const done = Boolean(s.flags[task]);
    const y = 180 + i * 62;
    ctx.strokeStyle = '#3a2418'; ctx.lineWidth = 2.5; ctx.strokeRect(192, y - 20, 24, 24);
    if (done) { ctx.strokeStyle = '#2f7a4a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(196, y - 8); ctx.lineTo(204, y); ctx.lineTo(220, y - 24); ctx.stroke(); }
    ctx.fillStyle = done ? '#7a6a5a' : '#2b1a14';
    ctx.fillText(TASK_TEXT[task], 232, y);
    if (done) { ctx.strokeStyle = 'rgba(60,40,30,0.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(232, y - 7); ctx.lineTo(232 + ctx.measureText(TASK_TEXT[task]).width, y - 7); ctx.stroke(); }
  });
  let y = 176;
  for (const who of ['ansel', 'brindle', 'mossy']) {
    const facts = s.memory[who].map((f) => MEMORY_TEXT[who][f]).filter(Boolean);
    ctx.fillStyle = '#7a2e2a'; ctx.font = `bold 22px ${FONT.serif}`;
    ctx.fillText(NAMES[who], 680, y);
    ctx.fillStyle = '#2b1a14'; ctx.font = `italic 19px ${FONT.serif}`;
    if (!facts.length) { ctx.fillText('Nothing yet.', 700, y + 28); y += 66; continue; }
    facts.slice(0, 4).forEach((f, i) => ctx.fillText(`“${f}”`, 700, y + 28 + i * 26));
    y += 40 + Math.min(4, facts.length) * 26;
  }
  ctx.fillStyle = '#8a5a2e'; ctx.font = `16px ${FONT.serif}`; ctx.textAlign = 'center';
  ctx.fillText('J or click to close', 640, 616);
  ctx.restore();
}
