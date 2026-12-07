// Everything Pip can carry: its name, what she thinks of it, and how its icon is painted.
import { glow } from './paint.js';

export const ITEMS = {
  boathook: { name: 'Boathook', look: 'A long ash pole with an iron hook. Smells of canal.' },
  driftwood: { name: 'Driftwood', look: 'Dry on the inside. Good for a stove that has gone cold.' },
  tea: { name: 'Bitter Tea', look: 'Black as the canal, not a drop of honey. Just how Ansel likes it.' },
  sweettea: { name: 'Honey Tea', look: 'Sweet and golden. Somebody will like this... maybe.' },
  cake: { name: 'Honey Cake', look: 'Sticky, golden, still warm. Moths would cross a river for this.' },
  jar: { name: 'Empty Jar', look: 'A lamplighter\'s jar with a pierced tin lid.' },
  bait: { name: 'Honeyed Jar', look: 'A jar with honey cake crumbled in the bottom. Now to catch something.' },
  moths: { name: 'Moth Lantern', look: 'A jar full of glow-moths. They hum like a kettle about to sing.' },
  key: { name: 'Brass Key', look: 'Ansel\'s key to the harbor lamp. Warm from his pocket.' },
};

/** Paints one item's icon centred on (x, y), about `s` pixels across. */
export function drawItemIcon(ctx, id, x, y, s = 64, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  const k = s / 64;
  ctx.scale(k, k);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const painters = {
    boathook() {
      ctx.rotate(-0.7);
      ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(0, -22); ctx.stroke();
      ctx.strokeStyle = '#c9c4b8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, -30); ctx.arc(7, -30, 7, Math.PI, 0); ctx.stroke();
    },
    driftwood() {
      ctx.rotate(-0.25);
      ctx.fillStyle = '#9a7b5c';
      ctx.beginPath(); ctx.ellipse(0, 0, 28, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#5f4630'; ctx.lineWidth = 2;
      for (let i = -18; i < 20; i += 9) { ctx.beginPath(); ctx.moveTo(i, -6); ctx.quadraticCurveTo(i + 5, 0, i, 6); ctx.stroke(); }
      ctx.fillStyle = '#c8a985'; ctx.beginPath(); ctx.ellipse(26, 0, 4, 8, 0, 0, Math.PI * 2); ctx.fill();
    },
    tea() { mug('#2a1a12'); },
    sweettea() { mug('#c98a2a'); },
    cake() {
      ctx.fillStyle = '#d99a3e'; ctx.beginPath(); ctx.ellipse(0, 6, 24, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#efc069'; ctx.beginPath(); ctx.ellipse(0, -2, 24, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffdc7a'; ctx.beginPath(); ctx.moveTo(-14, -6); ctx.quadraticCurveTo(0, -18, 14, -6); ctx.quadraticCurveTo(10, 4, 4, 0); ctx.quadraticCurveTo(-4, 6, -14, -6); ctx.fill();
      ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(-6, -8, 2.5, 0, Math.PI * 2); ctx.fill();
    },
    jar() { jar(null); },
    bait() { jar('bait'); },
    moths() { jar('moths'); },
    key() {
      ctx.rotate(-0.6);
      ctx.strokeStyle = '#e0b24a'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, -16, 10, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 26); ctx.moveTo(0, 18); ctx.lineTo(9, 18); ctx.moveTo(0, 25); ctx.lineTo(7, 25); ctx.stroke();
      ctx.fillStyle = '#fff2b8'; ctx.beginPath(); ctx.arc(-4, -20, 2.5, 0, Math.PI * 2); ctx.fill();
    },
  };
  function mug(liquid) {
    ctx.fillStyle = '#e9dcc4'; ctx.beginPath(); ctx.moveTo(-16, -12); ctx.lineTo(16, -12); ctx.lineTo(13, 20); ctx.lineTo(-13, 20); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#e9dcc4'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(18, 3, 8, -1.2, 1.2); ctx.stroke();
    ctx.fillStyle = liquid; ctx.beginPath(); ctx.ellipse(0, -11, 15, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.5;
    for (let i = -1; i <= 1; i += 1) { ctx.beginPath(); ctx.moveTo(i * 7, -17); ctx.quadraticCurveTo(i * 7 + 5, -23 - Math.sin(t * 3 + i) * 2, i * 7, -30); ctx.stroke(); }
    ctx.fillStyle = '#b5493b'; ctx.fillRect(-8, 0, 16, 5);
  }
  function jar(contents) {
    if (contents === 'moths') glow(ctx, 0, 4, 46, 'rgba(255,214,120,0.9)', 0.9);
    ctx.fillStyle = 'rgba(190,225,225,0.35)'; ctx.strokeStyle = '#cfe6e3'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-15, -14); ctx.lineTo(15, -14); ctx.quadraticCurveTo(21, -10, 20, 2); ctx.lineTo(18, 22); ctx.quadraticCurveTo(0, 28, -18, 22); ctx.lineTo(-20, 2); ctx.quadraticCurveTo(-21, -10, -15, -14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8f8a82'; ctx.fillRect(-16, -22, 32, 8);
    ctx.fillStyle = '#3d3a36'; for (let i = -10; i <= 10; i += 6) ctx.fillRect(i, -20, 2, 2);
    if (contents === 'bait' || contents === 'moths') { ctx.fillStyle = '#e8a63a'; ctx.beginPath(); ctx.ellipse(0, 19, 15, 5, 0, 0, Math.PI * 2); ctx.fill(); }
    if (contents === 'moths') {
      for (let i = 0; i < 6; i += 1) {
        const a = t * 2.5 + i * 1.7;
        const mx = Math.cos(a) * 9;
        const my = Math.sin(a * 1.3) * 10;
        ctx.fillStyle = '#fff6cf'; ctx.beginPath(); ctx.ellipse(mx, my, 4, 2.5, a, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-12, -8); ctx.lineTo(-13, 12); ctx.stroke();
  }
  painters[id]?.();
  ctx.restore();
}
