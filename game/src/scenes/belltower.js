// The Bell Tower top: the old bronze bell, a swarm of glow-moths circling the cold lantern hook,
// a jar on the sill, and all of Lanternwick spread out below in the fog.
import { SCENE_H, VIEW } from '../config.js';
import { makeRng } from '../rng.js';
import { blob, brushStrokes, glow, grain, paintOver, reflection, verticalGradient } from '../paint.js';
import { drawMoth } from '../actors.js';
import { flag } from '../state.js';

export const belltower = {
  id: 'belltower',
  name: 'The Bell Tower',
  walk: { x0: 160, x1: 1120, y0: 570, y1: 660, near: 1.2, far: 1.06 },
  start: { x: 1060, y: 630 },

  paintBackdrop(ctx) {
    const rng = makeRng(913);
    const W = VIEW.width;
    verticalGradient(ctx, 0, 0, W, 520, [[0, '#070a1e'], [0.4, '#17204a'], [0.8, '#3a3a6e'], [1, '#6a5a86']]);
    brushStrokes(ctx, rng, 0, 0, W, 500, ['#24306a', '#1a2250', '#3a3a7a'], 900, 50, 0.07);
    for (let i = 0; i < 160; i += 1) blob(ctx, rng() * W, rng() * 360, rng.range(0.8, 1.8), rng.range(0.8, 1.8), '#fff8e0', rng.range(0.3, 1));
    glow(ctx, 260, 120, 160, 'rgba(190,210,255,0.5)', 0.7);
    blob(ctx, 260, 120, 34, 34, '#f4efd8');
    // the town far below: roofs, the canal ribbon, warm windows
    for (let row = 0; row < 3; row += 1) {
      let x = -10;
      while (x < W) {
        const w = rng.range(40, 80);
        const top = 360 + row * 40 + rng.range(-12, 12);
        ctx.fillStyle = ['#1a1c38', '#151730', '#101228'][row];
        ctx.beginPath(); ctx.moveTo(x, 520); ctx.lineTo(x, top + 10); ctx.lineTo(x + w / 2, top - 14); ctx.lineTo(x + w, top + 10); ctx.lineTo(x + w, 520); ctx.fill();
        if (rng() < 0.5) { ctx.fillStyle = '#ffc56a'; ctx.fillRect(x + w / 2 - 4, top + 18, 7, 8); glow(ctx, x + w / 2, top + 22, 16, 'rgba(255,190,100,0.6)', 0.5); }
        x += w;
      }
    }
    ctx.strokeStyle = '#3a4a7a'; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(0, 470); ctx.bezierCurveTo(400, 430, 800, 500, W, 450); ctx.stroke();
    reflection(ctx, rng, 640, 452, 60, 30, '#dfe6ff', 0.3);
    verticalGradient(ctx, 0, 400, W, 120, [[0, 'rgba(150,140,190,0)'], [1, 'rgba(150,140,190,0.45)']]);
    // tower arches framing the view
    ctx.fillStyle = '#2a2436';
    ctx.fillRect(0, 0, W, 40);
    for (const ax of [0, 420, 860]) {
      ctx.fillRect(ax, 0, 60, 540);
    }
    ctx.fillRect(1220, 0, 60, 540);
    ctx.fillStyle = '#2a2436';
    for (const [a, b] of [[60, 420], [480, 860], [920, 1220]]) {
      ctx.beginPath(); ctx.moveTo(a, 40); ctx.lineTo(a, 110); ctx.quadraticCurveTo((a + b) / 2, 10, b, 110); ctx.lineTo(b, 40); ctx.fill();
    }
    brushStrokes(ctx, rng, 0, 0, W, 540, ['#3a3248', '#1e1a2a'], 260, 30, 0.12);
    // parapet and stone floor
    ctx.fillStyle = '#3a3448'; ctx.fillRect(0, 500, W, 44);
    for (let x = 0; x < W; x += 80) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x, 500, 3, 44); }
    verticalGradient(ctx, 0, 544, W, SCENE_H - 544, [[0, '#4a4258'], [1, '#26222e']]);
    for (let i = 0; i < 8; i += 1) { ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(0, 556 + i * 16 + i * i * 0.6, W, 2); }
    brushStrokes(ctx, rng, 0, 544, W, 140, ['#5a5268', '#2e2a38'], 300, 36, 0.14);
    // moonlight through the left arch, pooling on the stones
    const pool = ctx.createRadialGradient(330, 610, 10, 330, 610, 300);
    pool.addColorStop(0, 'rgba(200,215,255,0.22)'); pool.addColorStop(1, 'rgba(200,215,255,0)');
    ctx.fillStyle = pool; ctx.beginPath(); ctx.ellipse(330, 610, 300, 70, 0, 0, Math.PI * 2); ctx.fill();
    // the bell's warm sheen on the floor beneath it
    const sheen = ctx.createRadialGradient(670, 600, 10, 670, 600, 240);
    sheen.addColorStop(0, 'rgba(255,190,110,0.18)'); sheen.addColorStop(1, 'rgba(255,190,110,0)');
    ctx.fillStyle = sheen; ctx.beginPath(); ctx.ellipse(670, 600, 240, 56, 0, 0, Math.PI * 2); ctx.fill();
    // trapdoor and stairs down on the right
    ctx.fillStyle = '#1a1620'; ctx.beginPath(); ctx.moveTo(1010, 640); ctx.lineTo(1180, 640); ctx.lineTo(1150, 600); ctx.lineTo(1040, 600); ctx.fill();
    ctx.fillStyle = '#5a3e2c'; ctx.save(); ctx.translate(1040, 600); ctx.rotate(-1.2); ctx.fillRect(0, -6, 60, 110); ctx.restore();
    // windowsill shelf in the left arch
    ctx.fillStyle = '#5a5068'; ctx.fillRect(110, 470, 200, 20);
    paintOver(ctx, rng, W, SCENE_H, 8000);
    grain(ctx, rng, W, SCENE_H, 10000, 0.06);
  },

  drawBack(ctx, game, t) {
    const s = game.state;
    // the bronze bell hangs under a beam in the middle arch
    ctx.fillStyle = '#2a1e18'; ctx.fillRect(470, 60, 400, 26);
    const swing = game.bellSwing > t ? Math.sin((game.bellSwing - t) * 12) * (game.bellSwing - t) * 0.12 : 0;
    ctx.save(); ctx.translate(670, 86); ctx.rotate(swing);
    ctx.strokeStyle = '#2a1e18'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 30); ctx.stroke();
    const g = ctx.createLinearGradient(-90, 0, 90, 0);
    g.addColorStop(0, '#5a3a1e'); g.addColorStop(0.35, '#c9883a'); g.addColorStop(0.55, '#f0c070'); g.addColorStop(1, '#4a2e18');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-40, 34); ctx.quadraticCurveTo(-46, 120, -96, 196); ctx.lineTo(96, 196); ctx.quadraticCurveTo(46, 120, 40, 34); ctx.quadraticCurveTo(0, 18, -40, 34); ctx.fill();
    ctx.fillStyle = '#3a2412'; ctx.fillRect(-98, 190, 196, 10);
    ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.arc(0 + swing * -60, 206, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,170,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-20, 60); ctx.quadraticCurveTo(-30, 130, -60, 180); ctx.stroke();
    ctx.restore();
    // the jar on the sill
    if (!flag(s, 'gotJar')) {
      ctx.fillStyle = 'rgba(190,225,225,0.35)'; ctx.strokeStyle = '#cfe6e3'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(196, 428, 40, 44, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#8f8a82'; ctx.fillRect(194, 420, 44, 10);
    }
    // the moth swarm circling the cold lantern hook, until they are caught
    if (!flag(s, 'gotMoths')) {
      ctx.strokeStyle = '#1a1620'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(1040, 40); ctx.lineTo(1040, 200); ctx.arc(1050, 200, 10, Math.PI, 0.3, true); ctx.stroke();
      glow(ctx, 1046, 240, 220, 'rgba(255,200,110,0.6)', 0.35);
      for (let i = 0; i < 12; i += 1) {
        const a = t * (0.8 + (i % 3) * 0.3) + i * 0.52;
        drawMoth(ctx, 1046 + Math.cos(a) * (50 + (i % 4) * 14), 230 + Math.sin(a * 1.3) * (40 + (i % 3) * 12), t, i, 0.9);
      }
    }
  },

  hotspots: [
    { id: 'bell', label: 'the old bell', action: 'Ring', verb: 'use', rect: [574, 86, 192, 210], stand: [670, 610], face: 1 },
    { id: 'moths', label: 'Glow-moths', action: 'Catch', verb: 'use', rect: [960, 150, 180, 170], stand: [960, 620], face: 1, when: (s) => !flag(s, 'gotMoths') },
    { id: 'jar', label: 'Jar on the sill', verb: 'take', rect: [186, 412, 60, 66], stand: [260, 610], face: -1, when: (s) => !flag(s, 'gotJar') },
    { id: 'view', label: 'View of Lanternwick', verb: 'look', rect: [480, 330, 380, 160], stand: [560, 610], face: 1 },
    { id: 'moon', label: 'the moon', verb: 'look', rect: [216, 76, 90, 90], stand: [300, 610], face: -1 },
    { id: 'toDockFromTower', label: 'Stairs down to the dock', verb: 'exit', rect: [1010, 560, 180, 90], stand: [1090, 630], face: 1, to: 'dock' },
  ],
};
