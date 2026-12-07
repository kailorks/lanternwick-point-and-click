// Brindle's Teahouse: a warm room of jars and steam, a cold stove, the honey cakes under glass and
// a round window onto the dark canal.
import { SCENE_H, VIEW } from '../config.js';
import { makeRng } from '../rng.js';
import { blob, brushStrokes, glow, grain, paintOver, verticalGradient } from '../paint.js';
import { drawBrindle } from '../actors.js';
import { flag, has } from '../state.js';

export const teahouse = {
  id: 'teahouse',
  name: 'Brindle\'s Teahouse',
  walk: { x0: 120, x1: 1160, y0: 560, y1: 660, near: 1.2, far: 1.06 },
  start: { x: 200, y: 620 },

  paintBackdrop(ctx) {
    const rng = makeRng(77);
    const W = VIEW.width;
    // plaster walls in a deep warm ochre, wood wainscot below
    verticalGradient(ctx, 0, 0, W, 460, [[0, '#3a2228'], [0.5, '#6a3a2e'], [1, '#8a5232']]);
    brushStrokes(ctx, rng, 0, 0, W, 460, ['#7a4632', '#5a2e28', '#9a6040', '#4a2a2a'], 1400, 44, 0.08);
    verticalGradient(ctx, 0, 380, W, 160, [[0, '#4a2a1c'], [1, '#2e1a14']]);
    for (let x = 0; x < W; x += 64) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x, 380, 4, 160); }
    // ceiling beams
    for (let x = 60; x < W; x += 260) { ctx.fillStyle = '#2a1712'; ctx.fillRect(x, 0, 34, 60); }
    ctx.fillStyle = '#2a1712'; ctx.fillRect(0, 52, W, 22);
    // round window onto the night canal
    const wx = 640, wy = 190;
    ctx.save(); ctx.beginPath(); ctx.arc(wx, wy, 92, 0, Math.PI * 2); ctx.clip();
    verticalGradient(ctx, wx - 92, wy - 92, 184, 184, [[0, '#121a40'], [0.6, '#3a3570'], [1, '#1a2a4a']]);
    blob(ctx, wx + 34, wy - 40, 16, 16, '#f4efd8');
    for (let i = 0; i < 6; i += 1) { ctx.fillStyle = '#1a1a34'; ctx.fillRect(wx - 92 + i * 34, wy + 6 - rng() * 40, 30, 120); ctx.fillStyle = '#ffcf7a'; ctx.fillRect(wx - 80 + i * 34, wy + 26, 7, 9); }
    ctx.restore();
    ctx.strokeStyle = '#3a2216'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(wx, wy, 92, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(wx - 92, wy); ctx.lineTo(wx + 92, wy); ctx.moveTo(wx, wy - 92); ctx.lineTo(wx, wy + 92); ctx.stroke();
    // shelves full of tea jars
    for (const [sx, sy] of [[880, 150], [880, 260], [900, 370]]) {
      ctx.fillStyle = '#3a2216'; ctx.fillRect(sx, sy, 330, 12);
      for (let i = 0; i < 8; i += 1) {
        const jx = sx + 12 + i * 40;
        const h = rng.range(36, 56);
        ctx.fillStyle = rng.pick(['#c06a3a', '#5a8a6a', '#d9a84a', '#7a5a8a', '#3a6a8a']);
        ctx.fillRect(jx, sy - h, 28, h);
        ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(jx + 4, sy - h + 4, 5, h - 8);
        ctx.fillStyle = '#efe0bd'; ctx.fillRect(jx + 4, sy - h * 0.6, 20, 10);
      }
    }
    // the tea chart on the left wall
    ctx.fillStyle = '#efe0bd'; ctx.fillRect(330, 120, 170, 200);
    ctx.strokeStyle = '#3a2216'; ctx.lineWidth = 6; ctx.strokeRect(330, 120, 170, 200);
    ctx.fillStyle = '#4a2a1c'; ctx.font = 'bold 16px Georgia'; ctx.fillText('WHO TAKES WHAT', 340, 146);
    ctx.font = 'italic 14px Georgia';
    ['Mossy ...... cream', 'Postmistress ... mint', 'Ansel ....... ???', 'Pip ....... honey', 'Moths ...... honey!'].forEach((l, i) => ctx.fillText(l, 342, 176 + i * 28));
    // floor boards
    verticalGradient(ctx, 0, 540, W, SCENE_H - 540, [[0, '#5a3424'], [1, '#2e1a14']]);
    for (let i = 0; i < 9; i += 1) { ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(0, 548 + i * 15 + i * i * 0.5, W, 2); }
    brushStrokes(ctx, rng, 0, 540, W, 140, ['#6a4030', '#3a2218', '#7a4a34'], 400, 40, 0.12);
    // a round woven rug by the stove
    ctx.save();
    ctx.globalAlpha = 0.55;
    for (let r = 0; r < 4; r += 1) {
      ctx.fillStyle = ['#5a2420', '#8a5a2e', '#4a2e48', '#7a4a26'][r];
      ctx.beginPath(); ctx.ellipse(500, 626, 200 - r * 40, 40 - r * 8, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    // bunches of drying herbs along the beam
    for (let i = 0; i < 7; i += 1) {
      const hx = 120 + i * 70;
      ctx.strokeStyle = '#2a1712'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx, 74); ctx.lineTo(hx, 92); ctx.stroke();
      for (let k = 0; k < 6; k += 1) blob(ctx, hx + rng.range(-9, 9), 100 + k * 5, 6, 10, rng.pick(['#6f9a52', '#8aa860', '#a8b870', '#c9a050']));
    }
    // counter
    ctx.fillStyle = '#4a2a1c'; ctx.fillRect(700, 430, 420, 130);
    ctx.fillStyle = '#6a3e28'; ctx.fillRect(690, 420, 440, 18);
    brushStrokes(ctx, rng, 700, 438, 420, 120, ['#5a3424', '#3a2016'], 120, 30, 0.2);
    // door back to the dock on the left
    ctx.fillStyle = '#2a1712'; ctx.fillRect(40, 250, 140, 300);
    verticalGradient(ctx, 52, 262, 116, 288, [[0, '#1a2040'], [1, '#2a3460']]);
    blob(ctx, 140, 300, 8, 8, '#f4efd8', 0.8);
    ctx.fillStyle = '#c9a050'; ctx.beginPath(); ctx.arc(150, 420, 6, 0, Math.PI * 2); ctx.fill();
    paintOver(ctx, rng, W, SCENE_H, 8000, [[330, 120, 170, 200]]);
    grain(ctx, rng, W, SCENE_H, 10000, 0.05);
  },

  drawBack(ctx, game, t) {
    const s = game.state;
    const lit = flag(s, 'stoveLit');
    // the stove on the left with its kettle
    ctx.fillStyle = '#1e1a1e'; ctx.fillRect(220, 380, 170, 180);
    ctx.fillStyle = '#2e2a30'; ctx.fillRect(210, 370, 190, 18);
    ctx.fillStyle = '#1e1a1e'; ctx.fillRect(330, 60, 30, 312);
    ctx.fillStyle = lit ? '#ff8a3a' : '#2a2226'; ctx.fillRect(250, 440, 110, 70);
    if (lit) {
      glow(ctx, 305, 475, 170, 'rgba(255,130,50,0.8)', 0.9);
      for (let i = 0; i < 5; i += 1) {
        const fx = 262 + i * 22;
        const fh = 26 + Math.sin(t * 9 + i * 2) * 10;
        ctx.fillStyle = i % 2 ? '#ffd27a' : '#ff6a2a';
        ctx.beginPath(); ctx.moveTo(fx - 9, 506); ctx.quadraticCurveTo(fx, 506 - fh * 1.6, fx + 9, 506); ctx.fill();
      }
    } else {
      ctx.fillStyle = '#3a3036'; for (let i = 0; i < 4; i += 1) blob(ctx, 270 + i * 24, 500, 10, 5, '#3e3438');
    }
    ctx.strokeStyle = '#120e12'; ctx.lineWidth = 4; ctx.strokeRect(250, 440, 110, 70);
    // kettle
    ctx.fillStyle = '#b8502e'; ctx.beginPath(); ctx.ellipse(270, 340, 36, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a3a22'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(270, 316, 22, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#b8502e'; ctx.beginPath(); ctx.moveTo(300, 338); ctx.lineTo(330, 318); ctx.lineTo(334, 324); ctx.lineTo(304, 350); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; blob(ctx, 258, 330, 9, 12, '#fff', 0.3);
    if (lit) for (let i = 0; i < 4; i += 1) {
      const k = ((t * 0.6 + i * 0.25) % 1);
      blob(ctx, 336 + k * 30 + Math.sin(t * 2 + i) * 8, 312 - k * 110, 10 + k * 22, 8 + k * 16, '#fff', 0.35 * (1 - k));
    }
  },

  drawFront(ctx, game, t) {
    const s = game.state;
    drawBrindle(ctx, 900, 470, 1.3, t, game.speaker === 'brindle');
    // counter front drawn over her legs
    ctx.fillStyle = '#4a2a1c'; ctx.fillRect(700, 438, 420, 122);
    ctx.fillStyle = '#6a3e28'; ctx.fillRect(690, 420, 440, 18);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3;
    for (let x = 740; x < 1120; x += 70) { ctx.strokeRect(x, 456, 52, 84); }
    // honey cakes under a glass dome
    const cakeLeft = !flag(s, 'gotCake');
    ctx.fillStyle = '#c9a050'; ctx.fillRect(1010, 414, 90, 6);
    if (cakeLeft) for (let i = 0; i < 3; i += 1) {
      blob(ctx, 1035 + i * 20, 404 - (i === 1 ? 8 : 0), 14, 9, '#efc069');
      blob(ctx, 1035 + i * 20, 400 - (i === 1 ? 8 : 0), 10, 5, '#ffdc7a');
    }
    ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = '#cfe8ff';
    ctx.beginPath(); ctx.moveTo(1010, 414); ctx.quadraticCurveTo(1010, 352, 1055, 350); ctx.quadraticCurveTo(1100, 352, 1100, 414); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(1020, 404); ctx.quadraticCurveTo(1022, 370, 1040, 360); ctx.stroke();
    // teapot on the counter
    ctx.fillStyle = '#3a6a8a'; ctx.beginPath(); ctx.ellipse(770, 396, 30, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2e5674'; ctx.fillRect(758, 366, 24, 10);
    ctx.strokeStyle = '#3a6a8a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(798, 396); ctx.lineTo(820, 380); ctx.stroke();
    if (has(s, 'tea') || has(s, 'sweettea')) glow(ctx, 770, 380, 60, 'rgba(255,200,120,0.5)', 0.5);
    glow(ctx, 640, 0, 340, 'rgba(255,190,110,0.25)', 0.6);
    // hanging lamp
    ctx.strokeStyle = '#1a1010'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(900, 74); ctx.lineTo(900, 120); ctx.stroke();
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.moveTo(880, 120); ctx.lineTo(920, 120); ctx.lineTo(910, 146); ctx.lineTo(890, 146); ctx.fill();
    glow(ctx, 900, 136, 160, 'rgba(255,190,100,0.6)', 0.7);
  },

  hotspots: [
    { id: 'brindle', label: 'Brindle the tea-toad', verb: 'talk', rect: [820, 270, 170, 160], stand: [800, 610], face: 1 },
    { id: 'stove', label: 'the stove', action: 'Light', verb: 'use', rect: [210, 290, 190, 270], stand: [420, 610], face: -1 },
    { id: 'cakes', label: 'Honey cakes', verb: 'take', rect: [1006, 346, 98, 72], stand: [1060, 610], face: 1, when: (s) => !flag(s, 'gotCake') },
    { id: 'chart', label: 'Tea chart', verb: 'look', rect: [330, 120, 170, 200], stand: [470, 600], face: -1 },
    { id: 'window', label: 'Round window', verb: 'look', rect: [548, 98, 184, 184], stand: [640, 600], face: 1 },
    { id: 'shelves', label: 'tea jars', verb: 'look', rect: [880, 92, 340, 180], stand: [1000, 600], face: 1 },
    { id: 'teapot', label: 'the blue teapot', verb: 'look', rect: [736, 362, 90, 60], stand: [760, 610], face: 1 },
    { id: 'toDock', label: 'Back to the dock', verb: 'exit', rect: [40, 250, 140, 300], stand: [150, 620], face: -1, to: 'dock' },
  ],
};
