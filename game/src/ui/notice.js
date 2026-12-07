// The memory notice: when one of the townsfolk stores something Pip did, a small gold ribbon says
// so for a few seconds, so the player knows it will come up again.
import { FONT } from '../config.js';
import { roundRect } from '../paint.js';

const SHOW_FOR = 3.2;

export function drawNotice(ctx, notice, t) {
  if (!notice) return;
  const age = t - notice.at;
  if (age < 0 || age > SHOW_FOR) return;
  const alpha = Math.min(1, age * 4, (SHOW_FOR - age) * 2);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `bold 22px ${FONT.serif}`;
  const text = `✦  ${notice.text}`;
  const w = ctx.measureText(text).width + 36;
  const x = 24;
  const y = 198 + Math.max(0, 0.25 - age) * 40;
  roundRect(ctx, x, y, w, 42, 21);
  ctx.fillStyle = 'rgba(28,16,30,0.92)';
  ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd36a'; ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(text, x + 18, y + 29);
  ctx.restore();
}
