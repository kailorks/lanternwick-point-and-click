// The title card and the ending: the same dock, before the lamp and after it, framed with text.
import { FONT, VIEW } from './config.js';
import { glow, roundRect } from './paint.js';
import { drawMoth } from './actors.js';

export function drawTitle(ctx, game, t, hasSave) {
  ctx.fillStyle = 'rgba(6,8,20,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // a soft dark pool behind the lettering so it reads over the busy dock
  const pool = ctx.createRadialGradient(640, 300, 40, 640, 300, 560);
  pool.addColorStop(0, 'rgba(6,8,20,0.6)'); pool.addColorStop(1, 'rgba(6,8,20,0)');
  ctx.fillStyle = pool;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // glow-moths circling the title, never across it
  for (let i = 0; i < 9; i += 1) {
    const a = t * 0.25 + (i / 9) * Math.PI * 2;
    drawMoth(ctx, 640 + Math.cos(a) * (500 + Math.sin(t + i) * 14), 300 + Math.sin(a) * (178 + Math.cos(t * 1.3 + i) * 10), t, i, 1);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = `bold 104px ${FONT.serif}`;
  ctx.shadowColor = 'rgba(255,170,80,0.8)'; ctx.shadowBlur = 30;
  ctx.fillText('Lanternwick', 640, 260);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#f3e2bd';
  ctx.font = `italic 30px ${FONT.serif}`;
  ctx.fillText('a point and click tale of the last ferry home', 640, 312);
  const buttons = titleButtons(hasSave);
  for (const b of buttons) {
    const hot = game.titleHover === b.id;
    roundRect(ctx, b.x, b.y, b.w, b.h, 26);
    ctx.fillStyle = hot ? '#ffd36a' : 'rgba(243,226,189,0.92)';
    ctx.fill();
    ctx.fillStyle = '#2b1a14';
    ctx.font = `bold 26px ${FONT.serif}`;
    ctx.fillText(b.label, b.x + b.w / 2, b.y + 35);
  }
  roundRect(ctx, 220, 628, 840, 36, 18);
  ctx.fillStyle = 'rgba(8,10,24,0.72)';
  ctx.fill();
  ctx.fillStyle = '#e9d6b0';
  ctx.font = `18px ${FONT.serif}`;
  ctx.fillText('Click to walk, talk and use  ·  right click to look  ·  Space: hotspots  ·  H: hint  ·  J: journal  ·  M: sound', 640, 652);
  ctx.textAlign = 'left';
}

export function titleButtons(hasSave) {
  const list = [{ id: 'new', label: 'Begin the night', x: 470, y: 370, w: 340, h: 52 }];
  if (hasSave) list.push({ id: 'continue', label: 'Continue', x: 470, y: 436, w: 340, h: 52 });
  return list;
}

/** The ending: the Margaret slides out under the lit lamp, lanterns rise along the canal. */
export function drawEnding(ctx, game, t, since) {
  const s = game.state;
  for (let i = 0; i < 26; i += 1) {
    const x = (i * 97 + since * 18 * (1 + (i % 3) * 0.3)) % (VIEW.width + 80) - 40;
    const y = 360 + (i % 5) * 22 + Math.sin(t * 1.5 + i) * 3;
    glow(ctx, x, y, 30, 'rgba(255,190,100,0.8)', 0.7);
    // a little paper boat with a candle in it
    ctx.fillStyle = '#e9dcc4';
    ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.lineTo(x + 11, y); ctx.lineTo(x + 7, y + 6); ctx.lineTo(x - 7, y + 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe7a6'; ctx.beginPath(); ctx.ellipse(x, y - 4, 2.5, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  const fade = Math.min(1, since / 2.5);
  ctx.globalAlpha = fade;
  // a parchment card on the left keeps the lit lamp and the sailing ferry in view
  roundRect(ctx, 34, 66, 520, 330, 22);
  ctx.fillStyle = 'rgba(243,226,189,0.95)';
  ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#c99a4a'; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7a2e2a';
  ctx.font = `bold 40px ${FONT.serif}`;
  ctx.fillText('The fog gives them back', 294, 122);
  ctx.fillStyle = '#3a2418';
  ctx.font = `italic 20px ${FONT.serif}`;
  ctx.fillText('The harbor lamp burns. The Margaret sails for home.', 294, 156);
  ctx.font = `19px ${FONT.serif}`;
  const memories = [];
  if (s.memory.ansel.includes('bitter')) memories.push('Ansel remembers the bitter tea you brought him');
  if (s.memory.ansel.includes('sweet')) memories.push('...and the honeyed cup he sent back.');
  if (s.memory.ansel.includes('bell')) memories.push('The whole town heard the bell you rang.');
  if (s.memory.mossy.includes('petted')) memories.push('Mossy remembers your chin scratches.');
  if (s.memory.brindle.includes('wood')) memories.push('Brindle’s stove remembers your driftwood.');
  memories.slice(0, 5).forEach((m, i) => ctx.fillText(m, 294, 196 + i * 29));
  ctx.fillStyle = '#7a2e2a';
  ctx.font = `bold 18px ${FONT.serif}`;
  ctx.fillText(`Walked ${Math.round(s.steps / 100)} lamp-lengths  ·  click for the title`, 294, 370);
  ctx.textAlign = 'left';
  ctx.globalAlpha = 1;
}
