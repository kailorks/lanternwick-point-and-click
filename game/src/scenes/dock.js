// Lanternwick Dock: the canal at dusk, Ansel's ferry waiting in the fog, the dark harbor lamp,
// Brindle's teahouse glowing on the right and the tower steps on the left.
import { SCENE_H, VIEW } from '../config.js';
import { makeRng } from '../rng.js';
import { blob, brushStrokes, glow, grain, paintOver, reflection, verticalGradient, wobblyShape } from '../paint.js';
import { drawAnsel, drawMoth, drawMossy, drawPip } from '../actors.js';
import { flag, has } from '../state.js';

export const dock = {
  id: 'dock',
  name: 'Lanternwick Dock',
  walk: { x0: 70, x1: 1150, y0: 540, y1: 660, near: 1.22, far: 1.0 },
  start: { x: 300, y: 610 },

  paintBackdrop(ctx) {
    const rng = makeRng(41);
    const W = VIEW.width;
    // sky: indigo to violet to a low amber band where the sun went down
    verticalGradient(ctx, 0, 0, W, 360, [[0, '#0d1230'], [0.45, '#2a2d63'], [0.75, '#6a4a7a'], [0.92, '#c9786a'], [1, '#e8a066']]);
    brushStrokes(ctx, rng, 0, 0, W, 340, ['#3b3f80', '#4d3c74', '#1a2050', '#8a5a80'], 900, 40, 0.07);
    // the moon and its halo, the scene's cold light
    glow(ctx, 1196, 112, 230, 'rgba(190,210,255,0.6)', 0.85);
    blob(ctx, 1196, 112, 44, 44, '#f4efd8');
    blob(ctx, 1183, 102, 10, 8, '#ddd6bb', 0.7); blob(ctx, 1209, 124, 7, 6, '#ddd6bb', 0.6);
    for (let i = 0; i < 90; i += 1) blob(ctx, rng() * W, rng() * 220, 1.2, 1.2, '#fff8e0', rng.range(0.3, 0.9));
    // long violet clouds
    for (let i = 0; i < 7; i += 1) {
      const cy = rng.range(150, 260);
      const cx = rng.range(0, W);
      for (let j = 0; j < 9; j += 1) blob(ctx, cx + j * 26 - 110, cy + rng.range(-6, 6), rng.range(40, 80), rng.range(7, 14), rng.pick(['#7a5a8a', '#5a4a80', '#a06a7a']), 0.25);
    }
    // far town across the canal: narrow houses with warm windows
    let x = -20;
    const windows = [];
    while (x < W + 40) {
      const w = rng.range(58, 110);
      const h = rng.range(90, 175);
      const base = 352;
      const top = base - h;
      const tone = rng.pick(['#1c1f3d', '#221f42', '#19203a', '#262447']);
      wobblyShape(ctx, rng, [[x, base], [x, top + 22], [x + w / 2, top - rng.range(10, 34)], [x + w, top + 22], [x + w, base]], 1.5, tone);
      if (rng() < 0.6) { ctx.fillStyle = tone; ctx.fillRect(x + w * 0.7, top - 18, 10, 30); }
      for (let r = 0; r < 3; r += 1) for (let c = 0; c < 2; c += 1) {
        if (rng() < 0.55) {
          const wx = x + 14 + c * (w - 38);
          const wy = top + 34 + r * 34;
          if (wy > base - 18) continue;
          ctx.fillStyle = rng.pick(['#ffcf7a', '#ffb45a', '#ffe29a']);
          ctx.fillRect(wx, wy, 12, 16);
          windows.push([wx + 6, wy + 8]);
        }
      }
      x += w + rng.range(-6, 6);
    }
    for (const [wx, wy] of windows) glow(ctx, wx, wy, 26, 'rgba(255,190,100,0.55)', 0.5);
    // mist band over the water line
    verticalGradient(ctx, 0, 300, W, 80, [[0, 'rgba(160,150,190,0)'], [0.6, 'rgba(170,160,200,0.35)'], [1, 'rgba(120,130,170,0)']]);
    // the canal
    verticalGradient(ctx, 0, 352, W, 140, [[0, '#2a3460'], [0.4, '#1a2a4a'], [1, '#0e1a2e']]);
    for (const [wx] of windows) reflection(ctx, rng, wx, 360, 22, 90, '#ffc070', 0.35);
    reflection(ctx, rng, 900, 360, 90, 120, '#dfe6ff', 0.3);
    brushStrokes(ctx, rng, 0, 360, W, 130, ['#33477a', '#21365e', '#4a5f8f'], 500, 50, 0.08);
    dock.paintProcession(ctx);
    // left: the tower steps climbing out of frame
    ctx.fillStyle = '#2a2a3c';
    ctx.beginPath(); ctx.moveTo(0, 680); ctx.lineTo(0, 120); ctx.lineTo(120, 120); ctx.lineTo(132, 470); ctx.lineTo(150, 680); ctx.fill();
    brushStrokes(ctx, rng, 0, 120, 140, 560, ['#3d3c55', '#22223a', '#4a4560'], 160, 22, 0.25);
    for (let i = 0; i < 9; i += 1) { ctx.fillStyle = i % 2 ? '#4a4762' : '#3e3c58'; ctx.fillRect(10 + i * 2, 640 - i * 52, 120, 14); }
    ctx.fillStyle = '#ffcf7a'; ctx.fillRect(40, 170, 22, 32); glow(ctx, 51, 186, 60, 'rgba(255,190,100,0.6)', 0.6);
    // right: Brindle's teahouse, warm door and bay window
    ctx.fillStyle = '#3a2a32';
    wobblyShape(ctx, rng, [[1070, 680], [1068, 230], [1180, 170], [1290, 210], [1290, 680]], 2, '#40303a');
    brushStrokes(ctx, rng, 1065, 180, 220, 500, ['#5a3e48', '#2d2030', '#6a4a52'], 220, 24, 0.22);
    ctx.fillStyle = '#5b3a2a'; ctx.fillRect(1100, 400, 112, 200);
    const door = ctx.createLinearGradient(0, 410, 0, 600);
    door.addColorStop(0, '#ffd98a'); door.addColorStop(1, '#ff9a4a');
    ctx.fillStyle = door; ctx.fillRect(1112, 412, 88, 188);
    glow(ctx, 1156, 500, 190, 'rgba(255,170,80,0.65)', 0.75);
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(1100, 268, 120, 80);
    ctx.strokeStyle = '#3a2420'; ctx.lineWidth = 6; ctx.strokeRect(1100, 268, 120, 80); ctx.beginPath(); ctx.moveTo(1160, 268); ctx.lineTo(1160, 348); ctx.stroke();
    glow(ctx, 1160, 308, 120, 'rgba(255,190,90,0.5)', 0.6);
    // hanging sign
    ctx.strokeStyle = '#1c1416'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(1092, 362); ctx.lineTo(1030, 362); ctx.moveTo(1040, 362); ctx.lineTo(1040, 376); ctx.moveTo(1084, 362); ctx.lineTo(1084, 376); ctx.stroke();
    ctx.fillStyle = '#6a2f2a'; ctx.fillRect(1020, 376, 76, 40);
    ctx.fillStyle = '#ffe6b0'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center'; ctx.fillText('TEAS', 1058, 402); ctx.textAlign = 'left';
    // dock planks
    verticalGradient(ctx, 0, 470, W, 210, [[0, '#4a3a3a'], [1, '#2a1f24']]);
    for (let i = 0; i < 14; i += 1) {
      const py = 478 + i * 15 + i * i * 0.55;
      ctx.fillStyle = i % 2 ? 'rgba(0,0,0,0.18)' : 'rgba(255,220,180,0.05)';
      ctx.fillRect(0, py, W, 3 + i * 0.4);
    }
    brushStrokes(ctx, rng, 0, 470, W, 210, ['#6a5048', '#3a2a2c', '#7a5a4a'], 700, 34, 0.12);
    // warm wash from the teahouse door across the planks
    const wash = ctx.createRadialGradient(1150, 610, 10, 1150, 610, 420);
    wash.addColorStop(0, 'rgba(255,160,80,0.35)'); wash.addColorStop(1, 'rgba(255,160,80,0)');
    ctx.fillStyle = wash; ctx.fillRect(600, 470, 680, 210);
    // dock edge and pilings
    ctx.fillStyle = '#20171c'; ctx.fillRect(140, 466, 930, 10);
    for (let px = 170; px < 1060; px += 110) { ctx.fillStyle = '#2f2228'; ctx.fillRect(px, 440, 16, 40); blob(ctx, px + 8, 440, 9, 4, '#4a3a3e'); }
    // crates and barrels with the notice board
    ctx.fillStyle = '#6b4a34'; ctx.fillRect(210, 470, 110, 90);
    ctx.strokeStyle = '#3e2a1e'; ctx.lineWidth = 4; ctx.strokeRect(210, 470, 110, 90); ctx.beginPath(); ctx.moveTo(210, 470); ctx.lineTo(320, 560); ctx.moveTo(320, 470); ctx.lineTo(210, 560); ctx.stroke();
    ctx.fillStyle = '#5a3e2c'; ctx.beginPath(); ctx.ellipse(370, 528, 40, 50, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2e1f17'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(370, 505, 38, 6, 0, 0, Math.PI * 2); ctx.ellipse(370, 552, 38, 6, 0, 0, Math.PI * 2); ctx.stroke();
    blob(ctx, 370, 480, 38, 9, '#7a5a42');
    // notice board
    ctx.fillStyle = '#3a2a22'; ctx.fillRect(170, 330, 10, 140); ctx.fillRect(290, 330, 10, 140);
    ctx.fillStyle = '#6a4a34'; ctx.fillRect(160, 320, 150, 100);
    ctx.fillStyle = '#efe0bd'; ctx.fillRect(172, 332, 62, 76); ctx.fillStyle = '#e6d2a8'; ctx.fillRect(244, 338, 54, 58);
    ctx.fillStyle = '#4a3020'; ctx.font = '10px Georgia';
    ['NIGHT OF', 'RETURNING', '~', 'last ferry', 'sails when', 'the lamp', 'burns'].forEach((l, i) => ctx.fillText(l, 177, 346 + i * 10));
    ctx.fillStyle = '#b5493b'; ctx.beginPath(); ctx.arc(203, 334, 3, 0, Math.PI * 2); ctx.fill();
    // warm pools on the planks under the garland
    for (const [px, py, c] of [[300, 560, 'rgba(255,170,90,0.16)'], [470, 600, 'rgba(255,200,110,0.14)'], [760, 640, 'rgba(255,150,90,0.12)'], [980, 600, 'rgba(120,210,200,0.08)']]) {
      const pool = ctx.createRadialGradient(px, py, 0, px, py, 170);
      pool.addColorStop(0, c); pool.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = pool; ctx.beginPath(); ctx.ellipse(px, py, 170, 50, 0, 0, Math.PI * 2); ctx.fill();
    }
    // a coil of rope and a lobster pot by the bollards
    ctx.strokeStyle = '#a88a5a'; ctx.lineWidth = 5;
    for (let r = 8; r < 30; r += 6) { ctx.beginPath(); ctx.ellipse(470, 600, r * 1.6, r * 0.55, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.strokeStyle = '#6a4a34'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(990, 640); ctx.lineTo(990, 590); ctx.quadraticCurveTo(1030, 560, 1070, 590); ctx.lineTo(1070, 640); ctx.stroke();
    for (let x = 996; x < 1070; x += 12) { ctx.beginPath(); ctx.moveTo(x, 640); ctx.lineTo(x, 584 + Math.abs(x - 1030) * 0.4); ctx.stroke(); }
    // flower boxes under the teahouse window
    ctx.fillStyle = '#5a3424'; ctx.fillRect(1094, 348, 132, 16);
    for (let i = 0; i < 9; i += 1) blob(ctx, 1102 + i * 15, 344 - rng() * 6, 7, 7, rng.pick(['#e8584a', '#ffcf5a', '#f29ab0', '#6f9a52', '#6f9a52']));
    // an oar against the tower wall
    ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(150, 640); ctx.lineTo(118, 420); ctx.stroke();
    ctx.fillStyle = '#8a6a44'; ctx.beginPath(); ctx.ellipse(116, 404, 9, 28, -0.15, 0, Math.PI * 2); ctx.fill();
    paintOver(ctx, rng, W, SCENE_H, 9000, [[160, 320, 150, 100], [1020, 376, 76, 40]]);
    grain(ctx, rng, W, SCENE_H, 12000, 0.06);
  },

  /** Fog that drifts slowly over the canal and curls along the dock edge. */
  drawFog(ctx, t, thin) {
    ctx.save();
    for (let i = 0; i < 9; i += 1) {
      const x = ((i * 173 + t * (12 + i * 2)) % 1700) - 220;
      const y = 380 + (i % 3) * 34 + Math.sin(t * 0.4 + i) * 6;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 190);
      g.addColorStop(0, `rgba(190,190,225,${thin ? 0.08 : 0.16})`);
      g.addColorStop(1, 'rgba(190,190,225,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(x, y, 190, 40, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  },

  /** Townsfolk on the far quay, waiting with lanterns for whoever the ferry brings home. */
  paintProcession(ctx) {
    const t = 0;
    const lit = false;
    ctx.fillStyle = '#141428';
    ctx.fillRect(140, 346, 500, 8);
    const folk = [[168, 1, 0], [196, 0.85, 1], [222, 1.1, 2], [262, 0.95, 0], [300, 0.7, 1], [324, 1.05, 2], [380, 0.9, 0], [418, 1.15, 1], [470, 0.8, 2], [508, 1, 0], [552, 0.95, 1], [610, 1.1, 2]];
    folk.forEach(([x0, k, hat], i) => {
      const x = x0 + Math.sin(t * 0.3 + i) * 3;
      const y = 347;
      const h = 22 * k;
      ctx.fillStyle = '#0d0d1e';
      ctx.beginPath(); ctx.moveTo(x - 5 * k, y); ctx.lineTo(x - 3 * k, y - h); ctx.lineTo(x + 3 * k, y - h); ctx.lineTo(x + 5 * k, y); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y - h - 4 * k, 4 * k, 0, Math.PI * 2); ctx.fill();
      if (hat === 1) ctx.fillRect(x - 6 * k, y - h - 7 * k, 12 * k, 2.5);
      if (hat === 2) { ctx.beginPath(); ctx.moveTo(x - 4 * k, y - h - 6 * k); ctx.lineTo(x, y - h - 14 * k); ctx.lineTo(x + 4 * k, y - h - 6 * k); ctx.fill(); }
      if (i % 3 !== 1) {
        const lx = x + 7 * k;
        const ly = y - h * 0.55 + Math.sin(t * 2 + i) * 0.8;
        ctx.strokeStyle = '#0d0d1e'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + 3 * k, y - h * 0.8); ctx.lineTo(lx, ly - 4); ctx.stroke();
        glow(ctx, lx, ly, 22 + (lit ? 4 : 0), 'rgba(255,200,110,0.95)', 0.85);
        ctx.fillStyle = '#ffe3a0'; ctx.fillRect(lx - 3.5, ly - 4, 7, 8);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.3; ctx.fillStyle = '#ffc070';
        for (let r = 0; r < 4; r += 1) ctx.fillRect(lx - 4 + Math.sin(t * 1.7 + r + i) * 2, 362 + r * 9, 8, 2);
        ctx.restore();
      }
    });
  },

  /** A gull dozing on a piling, one eye open. */
  drawGull(ctx, t) {
    const x = 1050;
    const y = 440;
    ctx.fillStyle = '#e8e6ec';
    ctx.beginPath(); ctx.ellipse(x, y - 14, 18, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 14, y - 26, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a8090'; ctx.beginPath(); ctx.ellipse(x - 6, y - 16, 14, 6, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8b43a'; ctx.beginPath(); ctx.moveTo(x + 20, y - 27); ctx.lineTo(x + 32, y - 25 + Math.sin(t) * 0.5); ctx.lineTo(x + 20, y - 23); ctx.fill();
    ctx.fillStyle = '#111'; ctx.fillRect(x + 15, y - 29, 3, (t % 5) < 0.2 ? 1 : 3);
  },

  /** The festival garland: paper lanterns strung from the tower and the teahouse to the dark lamp. */
  drawGarland(ctx, t) {
    const strings = [[[132, 196], [360, 262], [588, 206]], [[600, 206], [840, 300], [1072, 236]]];
    const colors = ['#ff8a4a', '#ffcf5a', '#e8584a', '#7ad0c0', '#ffb04a'];
    strings.forEach(([a, m, b], si) => {
      ctx.strokeStyle = '#141018'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1] + 40, b[0], b[1]); ctx.stroke();
      for (let i = 1; i < 9; i += 1) {
        const k = i / 9;
        const x = (1 - k) * (1 - k) * a[0] + 2 * k * (1 - k) * m[0] + k * k * b[0];
        const y = (1 - k) * (1 - k) * a[1] + 2 * k * (1 - k) * (m[1] + 40) + k * k * b[1];
        const sway = Math.sin(t * 1.4 + i + si) * 2;
        const c = colors[(i + si * 2) % colors.length];
        glow(ctx, x + sway, y + 16, 34, c, 0.45);
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.ellipse(x + sway, y + 16, 9, 12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,245,210,0.75)'; ctx.fillRect(x + sway - 2, y + 9, 4, 14);
        ctx.fillStyle = '#141018'; ctx.fillRect(x + sway - 4, y + 2, 8, 3); ctx.fillRect(x + sway - 1, y + 2, 2, -4);
      }
    });
  },

  /** Ansel's ferry floats behind the dock edge, so it is drawn before Pip. */
  drawBack(ctx, game, t) {
    const s = game.state;
    const lit = flag(s, 'lampLit');
    dock.drawGarland(ctx, t);
    const aboard = game.mode === 'end';
    const sail = aboard ? -Math.min(120, (t - game.endAt) * 20) : 0;
    const bobY = Math.sin(t * 1.3) * 3;
    // ferry
    ctx.save(); ctx.translate(sail, bobY);
    ctx.fillStyle = '#3a2420';
    ctx.beginPath(); ctx.moveTo(640, 420); ctx.lineTo(1040, 420); ctx.quadraticCurveTo(1060, 420, 1080, 396); ctx.lineTo(1060, 452); ctx.lineTo(660, 452); ctx.quadraticCurveTo(640, 440, 640, 420); ctx.fill();
    ctx.fillStyle = '#8a3a2a'; ctx.fillRect(650, 416, 410, 7);
    ctx.fillStyle = '#e9d6b0'; ctx.font = 'italic bold 15px Georgia'; ctx.fillText('MARGARET', 676, 444);
    for (const lx of [700, 860, 1010]) {
      ctx.strokeStyle = '#1c1416'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(lx, 420); ctx.lineTo(lx, 360); ctx.stroke();
      ctx.fillStyle = lit ? '#ffd27a' : '#40465e'; ctx.fillRect(lx - 7, 346, 14, 16);
      if (lit) glow(ctx, lx, 354, 50, 'rgba(255,190,100,0.8)', 0.7);
    }
    if (aboard) {
      // Pip and Ansel on deck, Ansel poling them out into the fog
      drawPip(ctx, 790, 420, 0.72, 1, t, 0, false, false);
      drawAnsel(ctx, 930, 420, 0.66, t, false, true);
    }
    ctx.restore();
    dock.drawFog(ctx, t, lit);
    if (game.mode !== 'end') dock.drawGull(ctx, t);
    // the driftwood bobbing in the canal until it is fished out
    if (!flag(s, 'gotDriftwood')) {
      ctx.save(); ctx.translate(470, 446 + Math.sin(t * 1.7) * 3); ctx.rotate(-0.08 + Math.sin(t) * 0.04);
      ctx.fillStyle = '#9a7b5c'; ctx.beginPath(); ctx.ellipse(0, 0, 44, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c8a985'; ctx.beginPath(); ctx.ellipse(42, 0, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(200,220,255,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 7, 56, 5, 0, 0, Math.PI); ctx.stroke();
      ctx.restore();
    }
  },

  drawFront(ctx, game, t) {
    const s = game.state;
    const lit = flag(s, 'lampLit');
    // harbor lamp post: dark until relit, then the brightest thing on the canal
    ctx.fillStyle = '#16141c';
    ctx.fillRect(588, 236, 12, 330);
    ctx.fillRect(570, 556, 48, 14);
    ctx.beginPath(); ctx.moveTo(594, 300); ctx.quadraticCurveTo(630, 290, 640, 260); ctx.lineWidth = 4; ctx.strokeStyle = '#16141c'; ctx.stroke();
    ctx.fillStyle = '#22202c'; ctx.beginPath(); ctx.moveTo(566, 214); ctx.lineTo(622, 214); ctx.lineTo(612, 196); ctx.lineTo(576, 196); ctx.fill();
    ctx.fillStyle = lit ? '#ffe7a6' : (flag(s, 'hatchOpen') ? '#2b2a36' : '#3a4058');
    ctx.fillRect(574, 214, 40, 46);
    ctx.strokeStyle = '#16141c'; ctx.lineWidth = 3; ctx.strokeRect(574, 214, 40, 46); ctx.beginPath(); ctx.moveTo(594, 214); ctx.lineTo(594, 260); ctx.stroke();
    ctx.fillStyle = '#16141c'; ctx.beginPath(); ctx.moveTo(570, 260); ctx.lineTo(618, 260); ctx.lineTo(604, 274); ctx.lineTo(584, 274); ctx.fill();
    if (flag(s, 'hatchOpen') && !lit) { ctx.fillStyle = '#3a4058'; ctx.save(); ctx.translate(614, 214); ctx.rotate(0.9); ctx.fillRect(0, 0, 20, 46); ctx.restore(); }
    if (lit) {
      glow(ctx, 594, 236, 260, 'rgba(255,190,90,0.75)', 0.9);
      glow(ctx, 594, 236, 80, 'rgba(255,240,200,0.9)', 0.9);
      for (let i = 0; i < 5; i += 1) drawMoth(ctx, 594 + Math.cos(t * 1.3 + i * 1.3) * 34, 236 + Math.sin(t * 1.9 + i) * 26, t, i, 0.7);
    } else {
      ctx.fillStyle = 'rgba(200,215,255,0.35)'; ctx.fillRect(578, 218, 6, 36);
    }
    // Ansel's tea mug on the bollard
    ctx.fillStyle = '#2f2228'; ctx.fillRect(744, 520, 26, 46); blob(ctx, 757, 520, 15, 5, '#4a3a3e');
    ctx.fillStyle = '#e9dcc4'; ctx.fillRect(748, 498, 18, 22); ctx.strokeStyle = '#e9dcc4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(768, 508, 5, -1.2, 1.2); ctx.stroke();
    ctx.fillStyle = '#b5493b'; ctx.font = 'bold 7px Georgia'; ctx.fillText('NO', 751, 508); ctx.fillText('HONEY', 748, 516);
    // the boathook, leaning on the crates until Pip takes it
    if (!has(s, 'boathook') && !flag(s, 'gotHook')) {
      ctx.strokeStyle = '#7a5532'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(250, 570); ctx.lineTo(300, 410); ctx.stroke();
      ctx.strokeStyle = '#c9c4b8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(300, 410); ctx.lineTo(304, 398); ctx.arc(312, 400, 8, Math.PI, -0.2); ctx.stroke();
    }
    drawMossy(ctx, 370, 486, 1, t, game.mossyAwake > t);
    if (game.mode !== 'end') drawAnsel(ctx, 930, 596, 1.05, t, game.speaker === 'ansel', flag(s, 'gaveTea'));
    if (lit) for (let i = 0; i < 4; i += 1) reflectGlimmer(ctx, t, i);
  },

  hotspots: [
    { id: 'ansel', label: 'Ansel the ferryman', verb: 'talk', rect: [866, 240, 140, 360], stand: [800, 612], face: 1 },
    { id: 'lamp', label: 'the harbor lamp', action: 'Check', verb: 'use', rect: [560, 190, 70, 380], stand: [640, 600], face: -1 },
    { id: 'driftwood', label: 'driftwood in the canal', action: 'Reach for', verb: 'use', rect: [415, 425, 115, 42], stand: [470, 560], face: 1, when: (s) => !flag(s, 'gotDriftwood') },
    { id: 'boathook', label: 'Boathook', verb: 'take', rect: [236, 392, 84, 182], stand: [300, 600], face: -1, when: (s) => !flag(s, 'gotHook') },
    { id: 'mossy', label: 'Mossy the cat', action: 'Pet', verb: 'talk', rect: [322, 440, 100, 60], stand: [400, 590], face: -1 },
    { id: 'mug', label: 'Ansel\'s mug', verb: 'look', rect: [740, 492, 36, 76], stand: [720, 600], face: 1 },
    { id: 'notice', label: 'Notice board', verb: 'look', rect: [160, 320, 150, 100], stand: [230, 600], face: -1 },
    { id: 'folk', label: 'townsfolk on the far quay', verb: 'look', rect: [320, 296, 230, 58], stand: [330, 600], face: 1 },
    { id: 'ferry', label: 'the Margaret', verb: 'look', rect: [640, 340, 220, 116], stand: [700, 600], face: 1 },
    { id: 'garland', label: 'festival lanterns', verb: 'look', rect: [180, 214, 380, 70], stand: [360, 600], face: 1 },
    { id: 'gull', label: 'a dozing gull', verb: 'look', rect: [1026, 398, 64, 46], stand: [1000, 600], face: 1, when: (s) => !flag(s, 'lampLit') },
    { id: 'toTeahouse', label: 'Brindle\'s Teahouse', verb: 'exit', rect: [1100, 400, 112, 200], stand: [1140, 600], face: 1, to: 'teahouse' },
    { id: 'toTower', label: 'Tower steps', verb: 'exit', rect: [0, 150, 140, 460], stand: [110, 600], face: -1, to: 'belltower' },
  ],
};

function reflectGlimmer(ctx, t, i) {
  const y = 380 + i * 18;
  const w = 40 + Math.sin(t * 2 + i) * 18;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#ffc070';
  ctx.fillRect(594 - w / 2 + Math.sin(t + i) * 6, y, w, 3);
  ctx.restore();
}
