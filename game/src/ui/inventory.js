// The inventory strip under the scene: Pip's satchel of items, the one in hand raised and ringed,
// and the controls written out beside it.
import { FONT, STRIP, VIEW } from '../config.js';
import { ITEMS, drawItemIcon } from '../items.js';
import { roundRect } from '../paint.js';

export const SLOTS = 6;

/** The two buttons at the right end of the strip. */
export const STRIP_BUTTONS = [
  { id: 'journal', label: 'Journal  (J)', x: 1074, y: 692, w: 186, h: 44 },
  { id: 'hint', label: 'Hint  (H)', x: 1074, y: 744, w: 186, h: 44 },
];

export function buttonAt(x, y) {
  return STRIP_BUTTONS.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) ?? null;
}

export function slotRect(i) {
  return { x: STRIP.x0 + i * (STRIP.slot + STRIP.gap), y: STRIP.y + 10, w: STRIP.slot, h: STRIP.slot };
}

export function slotAt(x, y) {
  for (let i = 0; i < SLOTS; i += 1) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

export function drawInventory(ctx, game, t) {
  const s = game.state;
  // leather satchel band
  const g = ctx.createLinearGradient(0, STRIP.y, 0, VIEW.height);
  g.addColorStop(0, '#3a2418'); g.addColorStop(1, '#1e120c');
  ctx.fillStyle = g;
  ctx.fillRect(0, STRIP.y, VIEW.width, STRIP.height);
  ctx.fillStyle = '#c99a4a'; ctx.fillRect(0, STRIP.y, VIEW.width, 3);
  ctx.strokeStyle = 'rgba(255,220,160,0.25)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 2;
  ctx.strokeRect(8, STRIP.y + 9, VIEW.width - 16, STRIP.height - 18); ctx.setLineDash([]);
  // controls
  ctx.fillStyle = '#ffd98a'; ctx.font = `bold 20px ${FONT.serif}`;
  ctx.fillText('SATCHEL', 28, STRIP.y + 38);
  ctx.fillStyle = '#e9d6b0'; ctx.font = `15px ${FONT.serif}`;
  ctx.fillText('Left click: walk, use, talk', 28, STRIP.y + 64);
  ctx.fillText('Right click: look closer', 28, STRIP.y + 84);
  ctx.fillText(game.muted ? 'Space: hotspots · M: sound off' : 'Space: hotspots · M: sound on', 28, STRIP.y + 104);
  for (let i = 0; i < SLOTS; i += 1) {
    const r = slotRect(i);
    const item = s.inventory[i];
    const selected = item && s.selected === item;
    const hover = item && game.hoverSlot === i;
    roundRect(ctx, r.x, r.y - (selected ? 6 : 0), r.w, r.h, 14);
    ctx.fillStyle = selected ? '#6a4a2a' : '#2a1a12';
    ctx.fill();
    ctx.lineWidth = selected ? 4 : 2;
    ctx.strokeStyle = selected ? '#ffd36a' : hover ? '#e9c088' : '#7a5a3a';
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, r.x + r.w / 2, r.y + r.h / 2 - 9 - (selected ? 6 : 0), 70, t);
      ctx.fillStyle = selected ? '#ffe7a6' : '#e9d6b0';
      ctx.font = `bold 13px ${FONT.serif}`;
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[item].name, r.x + r.w / 2, r.y + r.h - 7 - (selected ? 6 : 0));
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = 'rgba(255,220,160,0.08)';
      ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + r.h / 2, 16, 0, Math.PI * 2); ctx.fill();
    }
  }
  for (const b of STRIP_BUTTONS) {
    const hot = game.hoverButton === b.id;
    roundRect(ctx, b.x, b.y, b.w, b.h, 12);
    ctx.fillStyle = hot ? '#ffd36a' : '#e9d6b0';
    ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#7a5a3a'; ctx.stroke();
    ctx.fillStyle = '#2b1a14';
    ctx.font = `bold 18px ${FONT.serif}`;
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + 28);
    ctx.textAlign = 'left';
  }
}

