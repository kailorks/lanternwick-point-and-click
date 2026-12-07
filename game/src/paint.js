// Painterly helpers: soft gradients, lamp glows, wobbly hand-cut shapes and brush-stroke texture.
// Backdrops are painted once into an offscreen canvas with these, then reused every frame.

export function offscreen(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

export function verticalGradient(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** A soft radial light: the heart of every lamp, window and moth. */
export function glow(ctx, x, y, r, color, alpha = 1, mode = 'lighter') {
  ctx.save();
  ctx.globalCompositeOperation = mode;
  ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function blob(ctx, x, y, rx, ry, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** A polygon whose edges wobble a little, like paper cut by hand. */
export function wobblyShape(ctx, rng, points, amp = 2.5, fill, stroke) {
  ctx.beginPath();
  points.forEach(([px, py], i) => {
    const nx = px + rng.range(-amp, amp);
    const ny = py + rng.range(-amp, amp);
    if (i === 0) ctx.moveTo(nx, ny); else ctx.lineTo(nx, ny);
  });
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

/** Short translucent dabs laid over an area, tinted from a palette: the "painted" texture. */
export function brushStrokes(ctx, rng, x, y, w, h, colors, count, size = 18, alpha = 0.08) {
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i += 1) {
    const sx = x + rng() * w;
    const sy = y + rng() * h;
    const len = size * rng.range(0.5, 1.6);
    const ang = rng.range(-0.5, 0.5) + (rng() < 0.2 ? Math.PI / 2 : 0);
    ctx.globalAlpha = alpha * rng.range(0.4, 1.2);
    ctx.strokeStyle = rng.pick(colors);
    ctx.lineWidth = rng.range(2, size * 0.45);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + Math.cos(ang) * len * 0.5, sy + Math.sin(ang) * len * 0.5 + rng.range(-3, 3), sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Re-paints a finished backdrop with short strokes, each in the colour already under it, so flat
 * fills break up into visible brushwork. `keep` lists rectangles (lettering) left untouched.
 */
export function paintOver(ctx, rng, w, h, count = 7000, keep = []) {
  const data = ctx.getImageData(0, 0, w, h).data;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i += 1) {
    const x = rng() * w;
    const y = rng() * h;
    if (keep.some(([kx, ky, kw, kh]) => x > kx - 12 && x < kx + kw + 12 && y > ky - 12 && y < ky + kh + 12)) continue;
    const o = ((y | 0) * w + (x | 0)) * 4;
    const shade = rng.range(-14, 14);
    const r = Math.max(0, Math.min(255, data[o] + shade));
    const g = Math.max(0, Math.min(255, data[o + 1] + shade));
    const b = Math.max(0, Math.min(255, data[o + 2] + shade * 1.2));
    const len = rng.range(5, 16);
    const ang = rng.range(-0.35, 0.35);
    ctx.globalAlpha = rng.range(0.35, 0.7);
    ctx.strokeStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
    ctx.lineWidth = rng.range(2, 5);
    ctx.beginPath();
    ctx.moveTo(x - Math.cos(ang) * len / 2, y - Math.sin(ang) * len / 2);
    ctx.lineTo(x + Math.cos(ang) * len / 2, y + Math.sin(ang) * len / 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** Fine speckle so flat fills read as paper and pigment. */
export function grain(ctx, rng, w, h, count = 9000, alpha = 0.05) {
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    ctx.globalAlpha = alpha * rng();
    ctx.fillStyle = rng() < 0.5 ? '#000' : '#fff';
    ctx.fillRect(rng() * w, rng() * h, 1.5, 1.5);
  }
  ctx.restore();
}

export function vignette(ctx, w, h, strength = 0.55) {
  const g = ctx.createRadialGradient(w / 2, h * 0.45, h * 0.35, w / 2, h * 0.5, w * 0.72);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(4,6,14,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

/** Broken horizontal streaks under a light: its reflection on dark water. */
export function reflection(ctx, rng, x, y, width, depth, color, alpha = 0.5) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < depth / 5; i += 1) {
    const yy = y + i * 5 + rng.range(-1, 1);
    const fade = 1 - i / (depth / 5);
    const ww = width * rng.range(0.3, 1) * (0.6 + fade * 0.4);
    ctx.globalAlpha = alpha * fade * rng.range(0.4, 1);
    ctx.fillStyle = color;
    ctx.fillRect(x - ww / 2 + rng.range(-6, 6), yy, ww, rng.range(1.5, 3.5));
  }
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Words wrapped to a width; returns the lines. */
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}
