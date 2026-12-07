// The cursor says what will answer back: a speech bubble over someone to talk to, a hand over
// something to take, a cog over something to use, an eye for a look, an arrow for an exit, and the
// item itself when Pip holds one. A label beside it names the action in words.
import { FONT, VIEW } from '../config.js';
import { ITEMS, drawItemIcon } from '../items.js';
import { roundRect } from '../paint.js';

const VERB_WORD = { talk: 'Talk to', take: 'Take', use: 'Use', look: 'Look at', exit: 'Go to' };

function verbIcon(ctx, verb, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#1a1020';
  ctx.fillStyle = '#fff3d6';
  if (verb === 'talk') {
    ctx.beginPath(); ctx.ellipse(0, -4, 17, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, 7); ctx.lineTo(-12, 18); ctx.lineTo(2, 8); ctx.fill();
    ctx.fillStyle = '#1a1020'; for (const dx of [-7, 0, 7]) { ctx.beginPath(); ctx.arc(dx, -4, 2.2, 0, Math.PI * 2); ctx.fill(); }
  } else if (verb === 'take') {
    ctx.beginPath(); ctx.roundRect(-12, -6, 24, 22, 7); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 4; i += 1) { ctx.beginPath(); ctx.roundRect(-12 + i * 6.5, -20 + (i === 0 || i === 3 ? 5 : 0), 5.5, 18, 3); ctx.fill(); ctx.stroke(); }
  } else if (verb === 'use') {
    ctx.beginPath();
    for (let i = 0; i < 16; i += 1) { const a = (i / 16) * Math.PI * 2; const r = i % 2 ? 11 : 16; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1a1020'; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
  } else if (verb === 'look') {
    ctx.beginPath(); ctx.moveTo(-18, 0); ctx.quadraticCurveTo(0, -16, 18, 0); ctx.quadraticCurveTo(0, 16, -18, 0); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3a6a8a'; ctx.beginPath(); ctx.arc(0, 0, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a1020'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
  } else if (verb === 'exit') {
    ctx.beginPath(); ctx.moveTo(-14, -7); ctx.lineTo(2, -7); ctx.lineTo(2, -16); ctx.lineTo(18, 0); ctx.lineTo(2, 16); ctx.lineTo(2, 7); ctx.lineTo(-14, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    // walk: a small pointed arrow
    ctx.beginPath(); ctx.moveTo(-10, -14); ctx.lineTo(12, 4); ctx.lineTo(2, 5); ctx.lineTo(8, 16); ctx.lineTo(3, 18); ctx.lineTo(-3, 7); ctx.lineTo(-10, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

/** The words for what a click here would do. */
export function actionLabel(game, spot) {
  const held = game.state.selected;
  if (spot?.kind === 'slot') {
    if (held && held !== spot.item) return `Use ${ITEMS[held].name} with ${ITEMS[spot.item].name}`;
    return ITEMS[spot.item].name;
  }
  if (!spot) return held ? `Use ${ITEMS[held].name} with...` : '';
  if (held && spot.verb === 'talk') return `Give ${ITEMS[held].name} to ${spot.label}`;
  if (held) return `Use ${ITEMS[held].name} on ${spot.label}`;
  const text = `${spot.action ?? VERB_WORD[spot.verb] ?? ''} ${spot.label}`.trim();
  return text[0].toUpperCase() + text.slice(1);
}

export function drawCursor(ctx, game, x, y, t) {
  const held = game.state.selected;
  const spot = game.hover;
  if (held) {
    drawItemIcon(ctx, held, x + 6, y + 6, 48, t);
    ctx.fillStyle = '#ffd36a'; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
  } else {
    const verb = spot?.kind === 'slot' ? 'take' : spot?.verb;
    if (spot && verb) {
      ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#ffd36a'; ctx.beginPath(); ctx.arc(x, y, 26 + Math.sin(t * 6) * 2, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    verbIcon(ctx, verb, x, y);
  }
  const label = actionLabel(game, spot);
  if (!label) return;
  ctx.font = `bold 20px ${FONT.serif}`;
  const w = ctx.measureText(label).width + 28;
  let lx = x + 28;
  if (lx + w > VIEW.width - 10) lx = x - 28 - w;
  const ly = Math.max(60, y - 52);
  roundRect(ctx, lx, ly, w, 34, 17);
  ctx.fillStyle = 'rgba(20,14,30,0.88)';
  ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = held ? '#ffd36a' : '#f3e2bd'; ctx.stroke();
  ctx.fillStyle = held ? '#ffe7a6' : '#fbf1dc';
  ctx.fillText(label, lx + 14, ly + 24);
}
