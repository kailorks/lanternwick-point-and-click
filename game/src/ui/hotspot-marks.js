// Shows where the world answers back: a soft twinkle over every hotspot, and, while Space is held,
// a named tag on each one with the verb a click would use.
import { FONT } from '../config.js';
import { glow, roundRect } from '../paint.js';

const VERB_MARK = { talk: '💬', take: '✋', use: '⚙', look: '👁', exit: '➜' };

export function spotCenter(spot) {
  const [x, y, w, h] = spot.rect;
  return { x: x + w / 2, y: y + h / 2 };
}

export function drawGlints(ctx, spots, t) {
  spots.forEach((spot, i) => {
    if (spot.verb === 'exit') return;
    const c = spotCenter(spot);
    const p = (Math.sin(t * 2.2 + i * 1.9) + 1) / 2;
    const x = c.x + Math.sin(i * 7.1) * spot.rect[2] * 0.2;
    const y = spot.verb === 'talk' ? spot.rect[1] - 8 : spot.rect[1] + Math.min(30, spot.rect[3] * 0.25);
    glow(ctx, x, y, 20 + p * 12, 'rgba(255,240,190,0.9)', 0.45 + p * 0.4);
    ctx.save();
    ctx.translate(x, y); ctx.rotate(t * 0.8 + i);
    ctx.fillStyle = `rgba(255,250,220,${0.5 + p * 0.5})`;
    ctx.beginPath();
    for (let k = 0; k < 8; k += 1) { const a = (k / 8) * Math.PI * 2; const r = k % 2 ? 2.5 : 8 + p * 4; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  });
}

/** A warm wash over whatever the pointer rests on, so it lifts out of the painting. */
export function drawHoverGlow(ctx, spot, t) {
  if (!spot || !spot.rect) return;
  const c = spotCenter(spot);
  const r = Math.max(spot.rect[2], spot.rect[3]) * 0.62;
  glow(ctx, c.x, c.y, r, 'rgba(255,214,140,0.9)', 0.22 + Math.sin(t * 4) * 0.04);
}

export function drawSpotTags(ctx, spots) {
  ctx.save();
  ctx.font = `bold 17px ${FONT.serif}`;
  for (const spot of spots) {
    const c = spotCenter(spot);
    const name = spot.label[0].toUpperCase() + spot.label.slice(1);
    const text = `${VERB_MARK[spot.verb] ?? ''} ${name}`;
    const w = ctx.measureText(text).width + 22;
    const x = Math.max(8, Math.min(1272 - w, c.x - w / 2));
    const y = Math.max(54, Math.min(640, spot.rect[1] - 34));
    ctx.strokeStyle = 'rgba(255,220,140,0.55)'; ctx.setLineDash([5, 5]); ctx.lineWidth = 2;
    roundRect(ctx, spot.rect[0], spot.rect[1], spot.rect[2], spot.rect[3], 12); ctx.stroke();
    ctx.setLineDash([]);
    roundRect(ctx, x, y, w, 28, 14);
    ctx.fillStyle = 'rgba(243,226,189,0.94)'; ctx.fill();
    ctx.fillStyle = '#2b1a14';
    ctx.fillText(text, x + 11, y + 20);
  }
  ctx.restore();
}
