// The speech panel under the top bar: a round portrait of whoever talks, their name in their own
// colour, the line typing out, and the reply choices when Pip has to decide.
import { FONT } from '../config.js';
import { SPEAKERS } from '../dialogue.js';
import { glow, roundRect, wrapText } from '../paint.js';
import { drawAnsel, drawBrindle, drawMossy, drawPip } from '../actors.js';
import { drawItemIcon } from '../items.js';

const BOX = { x: 150, y: 58, w: 980, h: 128 };

function drawPortrait(ctx, who, x, y, t) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, 54, 0, Math.PI * 2);
  ctx.fillStyle = who === 'brindle' ? '#6a3a2e' : who === 'ansel' ? '#1c2a4a' : '#2a3a5a';
  ctx.fill();
  glow(ctx, x - 14, y - 20, 60, 'rgba(255,200,120,0.4)', 0.6);
  ctx.clip();
  if (who === 'pip') drawPip(ctx, x - 8, y + 226, 1.5, 1, t, 0, false, true);
  if (who === 'ansel') drawAnsel(ctx, x - 34, y + 465, 1.55, t, true);
  if (who === 'brindle') drawBrindle(ctx, x, y + 150, 1.0, t, true);
  if (who === 'mossy') drawMossy(ctx, x + 22, y + 34, 1.4, t, true);
  if (who === 'narrator') drawItemIcon(ctx, 'moths', x, y + 4, 76, t);
  ctx.restore();
  ctx.lineWidth = 4; ctx.strokeStyle = SPEAKERS[who]?.color ?? '#fff';
  ctx.beginPath(); ctx.arc(x, y, 54, 0, Math.PI * 2); ctx.stroke();
}

export function drawDialogue(ctx, game, t) {
  const dlg = game.dialogue;
  if (!dlg.line && !dlg.choice) return;
  ctx.save();
  roundRect(ctx, BOX.x, BOX.y, BOX.w, BOX.h, 18);
  ctx.fillStyle = 'rgba(14,14,30,0.9)';
  ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255,210,140,0.65)'; ctx.stroke();
  if (dlg.line) {
    const who = dlg.line.who;
    const sp = SPEAKERS[who] ?? SPEAKERS.narrator;
    drawPortrait(ctx, who, BOX.x + 4, BOX.y + BOX.h / 2, t);
    ctx.fillStyle = sp.color;
    ctx.font = `bold 22px ${FONT.serif}`;
    ctx.fillText(sp.name, BOX.x + 74, BOX.y + 34);
    ctx.fillStyle = '#fbf1dc';
    ctx.font = `25px ${FONT.serif}`;
    const shown = dlg.line.text.slice(0, Math.floor(dlg.shown));
    const lines = wrapText(ctx, dlg.line.text, BOX.w - 110);
    let used = 0;
    lines.slice(0, 3).forEach((l, i) => {
      const part = shown.slice(used, used + l.length);
      used += l.length + 1;
      ctx.fillText(part, BOX.x + 74, BOX.y + 68 + i * 30);
    });
    if (dlg.shown >= dlg.line.text.length) {
      ctx.fillStyle = 'rgba(255,210,140,0.8)';
      const bob = Math.sin(t * 5) * 3;
      ctx.beginPath(); ctx.moveTo(BOX.x + BOX.w - 30, BOX.y + BOX.h - 24 + bob); ctx.lineTo(BOX.x + BOX.w - 18, BOX.y + BOX.h - 24 + bob); ctx.lineTo(BOX.x + BOX.w - 24, BOX.y + BOX.h - 16 + bob); ctx.fill();
    }
  } else if (dlg.choice) {
    drawPortrait(ctx, 'pip', BOX.x + 4, BOX.y + BOX.h / 2, t);
    ctx.fillStyle = SPEAKERS.pip.color;
    ctx.font = `bold 20px ${FONT.serif}`;
    ctx.fillText('Pip says...', BOX.x + 74, BOX.y + 30);
    dlg.choice.choices.forEach((c, i) => {
      const y = BOX.y + 46 + i * 38;
      const hot = dlg.hover === i;
      roundRect(ctx, BOX.x + 70, y, BOX.w - 100, 32, 10);
      ctx.fillStyle = hot ? 'rgba(255,200,110,0.3)' : 'rgba(255,255,255,0.06)';
      ctx.fill();
      ctx.fillStyle = hot ? '#ffe7a6' : '#fbf1dc';
      ctx.font = `22px ${FONT.serif}`;
      ctx.fillText(`${i + 1}. ${c.text}`, BOX.x + 86, y + 24);
    });
  }
  ctx.restore();
}

/** Which reply the pointer is over, or -1. */
export function choiceAt(game, x, y) {
  const dlg = game.dialogue;
  if (!dlg.choice) return -1;
  for (let i = 0; i < dlg.choice.choices.length; i += 1) {
    const top = BOX.y + 46 + i * 38;
    if (x >= BOX.x + 70 && x <= BOX.x + BOX.w - 30 && y >= top && y <= top + 32) return i;
  }
  return -1;
}

