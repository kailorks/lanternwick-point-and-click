// The cast, each painted from shapes so they read by silhouette alone: Pip (wide straw hat, red
// scarf), Ansel the heron ferryman (tall, long beak, punt pole), Brindle the toad (round, apron,
// spectacles) and Mossy the canal cat. Each draw takes the feet position, a scale and the time.
import { glow } from './paint.js';

export function drawShadow(ctx, x, y, w) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** Pip: feet at (x, y); `walk` is the stride phase, `talking` opens her mouth, `holding` is an
 * item she holds out in front of her (painted by `drawHeld`). */
export function drawPip(ctx, x, y, s, facing, t, walk = 0, moving = false, talking = false, holding = null, drawHeld = null) {
  drawShadow(ctx, x, y, 34 * s);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * facing, s);
  const bob = moving ? Math.abs(Math.sin(walk)) * 4 : Math.sin(t * 2) * 1.2;
  const legA = moving ? Math.sin(walk) * 12 : 0;
  ctx.lineCap = 'round';
  // legs and boots
  ctx.strokeStyle = '#2b2233'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-8, -48); ctx.lineTo(-8 + legA, -8); ctx.moveTo(8, -48); ctx.lineTo(8 - legA, -8); ctx.stroke();
  ctx.fillStyle = '#5a3424';
  ctx.beginPath(); ctx.ellipse(-6 + legA, -5, 11, 6, 0, 0, Math.PI * 2); ctx.ellipse(10 - legA, -5, 11, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.translate(0, -bob);
  // coat
  const coat = ctx.createLinearGradient(-30, -120, 30, -40);
  coat.addColorStop(0, '#3f8c8a'); coat.addColorStop(1, '#1f4f5a');
  ctx.fillStyle = coat;
  ctx.beginPath(); ctx.moveTo(-17, -112); ctx.quadraticCurveTo(-30, -70, -28, -42); ctx.lineTo(28, -42); ctx.quadraticCurveTo(30, -70, 17, -112); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e9c46a'; for (let i = 0; i < 3; i += 1) { ctx.beginPath(); ctx.arc(4, -98 + i * 17, 2.8, 0, Math.PI * 2); ctx.fill(); }
  // arm swinging
  const arm = holding ? -1.25 : moving ? -Math.sin(walk) * 0.5 : Math.sin(t * 1.5) * 0.06;
  ctx.save(); ctx.translate(-2, -104); ctx.rotate(arm);
  ctx.strokeStyle = '#2f7470'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(2, 40); ctx.stroke();
  ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(2, 44, 6, 0, Math.PI * 2); ctx.fill();
  if (holding && drawHeld) { ctx.translate(2, 52); ctx.rotate(-arm); drawHeld(ctx, holding, 4, -6, 40, t); }
  ctx.restore();
  // scarf: a long red tail that streams behind her
  const flutter = Math.sin(t * 6 + walk) * 5;
  ctx.fillStyle = '#d2443b';
  ctx.beginPath(); ctx.ellipse(0, -114, 19, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-12, -116); ctx.quadraticCurveTo(-40, -112 + flutter, -58, -96 + flutter * 1.5); ctx.lineTo(-52, -90 + flutter); ctx.quadraticCurveTo(-34, -102, -10, -106); ctx.fill();
  ctx.fillStyle = '#f1e3c8'; ctx.fillRect(-54, -97 + flutter * 1.4, 3, 6);
  // head
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(4, -134, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e88a7a'; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc(11, -128, 5, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  const blink = (t % 4) < 0.12;
  ctx.fillStyle = '#1b1420';
  if (blink) ctx.fillRect(9, -137, 7, 2); else { ctx.beginPath(); ctx.arc(12, -137, 2.8, 0, Math.PI * 2); ctx.fill(); }
  if (talking && Math.sin(t * 18) > 0) { ctx.beginPath(); ctx.ellipse(14, -126, 3, 2.5, 0, 0, Math.PI * 2); ctx.fill(); } else { ctx.fillRect(10, -127, 6, 1.6); }
  // dark bob of hair under the hat
  ctx.fillStyle = '#3a2418';
  ctx.beginPath(); ctx.moveTo(-15, -142); ctx.quadraticCurveTo(-20, -118, -10, -116); ctx.lineTo(-4, -140); ctx.closePath(); ctx.fill();
  // the wide straw hat: her silhouette
  ctx.fillStyle = '#d9b26a';
  ctx.beginPath(); ctx.ellipse(2, -150, 44, 10, -0.05, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c99c50';
  ctx.beginPath(); ctx.moveTo(-18, -150); ctx.quadraticCurveTo(-16, -172, 2, -173); ctx.quadraticCurveTo(20, -172, 22, -150); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d2443b'; ctx.fillRect(-18, -158, 40, 6);
  ctx.strokeStyle = 'rgba(120,80,30,0.5)'; ctx.lineWidth = 1.5;
  for (let i = -36; i < 40; i += 9) { ctx.beginPath(); ctx.moveTo(i, -148); ctx.lineTo(i * 0.55 + 2, -153); ctx.stroke(); }
  ctx.restore();
}

/** Ansel: an old heron in a navy greatcoat, leaning on his punt pole. */
export function drawAnsel(ctx, x, y, s, t, talking = false, cheered = false) {
  drawShadow(ctx, x, y, 40 * s);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const sway = Math.sin(t * 1.1) * 2;
  // the pole
  ctx.strokeStyle = '#5b4330'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-58, 4); ctx.lineTo(-44 + sway, -300); ctx.stroke();
  // thin legs
  ctx.strokeStyle = '#c99a4a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-10, -96); ctx.lineTo(-12, -2); ctx.lineTo(-24, 0); ctx.moveTo(10, -96); ctx.lineTo(12, -2); ctx.lineTo(24, 0); ctx.stroke();
  // greatcoat body
  const coat = ctx.createLinearGradient(0, -230, 0, -90);
  coat.addColorStop(0, '#34406e'); coat.addColorStop(1, '#1c2242');
  ctx.fillStyle = coat;
  ctx.beginPath(); ctx.moveTo(-22, -222); ctx.quadraticCurveTo(-52, -160, -40, -92); ctx.lineTo(40, -92); ctx.quadraticCurveTo(48, -170, 16, -226); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d4a24a'; for (let i = 0; i < 4; i += 1) { ctx.beginPath(); ctx.arc(0, -200 + i * 26, 3.2, 0, Math.PI * 2); ctx.fill(); }
  // lapels, a patch pocket with a pipe, and a mustard muffler at the throat
  ctx.fillStyle = '#46548a';
  ctx.beginPath(); ctx.moveTo(-18, -222); ctx.lineTo(-4, -170); ctx.lineTo(-26, -196); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(14, -224); ctx.lineTo(4, -170); ctx.lineTo(26, -198); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#28305a'; ctx.fillRect(12, -150, 22, 18);
  ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(20, -150); ctx.lineTo(22, -164); ctx.stroke();
  ctx.fillStyle = '#7a4a2a'; ctx.beginPath(); ctx.ellipse(24, -167, 5, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9a43a';
  ctx.beginPath(); ctx.ellipse(-1, -224, 20, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-14, -222); ctx.quadraticCurveTo(-24, -200 + sway, -20, -184 + sway); ctx.lineTo(-10, -186 + sway); ctx.quadraticCurveTo(-12, -204, -4, -220); ctx.fill();
  // wing-arm holding the pole
  ctx.fillStyle = '#28305a';
  ctx.beginPath(); ctx.moveTo(-18, -210); ctx.quadraticCurveTo(-60, -180, -50, -150); ctx.quadraticCurveTo(-36, -160, -12, -180); ctx.fill();
  // long S neck
  ctx.strokeStyle = '#b9c3cf'; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(0, -222); ctx.bezierCurveTo(22, -250, -18, -270, 6 + sway * 0.5, -296); ctx.stroke();
  // head and long beak
  ctx.save(); ctx.translate(8 + sway * 0.5, -300);
  ctx.fillStyle = '#d7dde5'; ctx.beginPath(); ctx.ellipse(0, 0, 17, 13, 0, 0, Math.PI * 2); ctx.fill();
  const open = talking && Math.sin(t * 16) > 0 ? 4 : 0;
  ctx.fillStyle = '#e8b43a';
  ctx.beginPath(); ctx.moveTo(12, -4); ctx.lineTo(70, -1 - open * 0.3); ctx.lineTo(12, 3); ctx.fill();
  ctx.beginPath(); ctx.moveTo(12, 4); ctx.lineTo(64, 3 + open); ctx.lineTo(12, 7); ctx.fill();
  // crest
  ctx.strokeStyle = '#2a2f40'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-10, -6); ctx.quadraticCurveTo(-30, -14, -40, -6 + Math.sin(t * 2) * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-10, -2); ctx.quadraticCurveTo(-26, -4, -36, 4); ctx.stroke();
  // eye: a little warmer once he is cheered
  ctx.fillStyle = cheered ? '#ffcf5a' : '#f4e7a1'; ctx.beginPath(); ctx.arc(5, -3, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(6, -3, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // a knitted cap
  ctx.fillStyle = '#7a2e2a';
  ctx.beginPath(); ctx.arc(8 + sway * 0.5, -310, 13, Math.PI, 0); ctx.fill();
  ctx.restore();
}

/** Brindle: a round toad who runs the teahouse; her kettle-arm lifts while she talks. */
export function drawBrindle(ctx, x, y, s, t, talking = false) {
  drawShadow(ctx, x, y, 52 * s);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const breathe = Math.sin(t * 2.2) * 2;
  // body
  const skin = ctx.createRadialGradient(-10, -90, 10, 0, -70, 80);
  skin.addColorStop(0, '#9cbf63'); skin.addColorStop(1, '#4f7a3a');
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.ellipse(0, -62, 56 + breathe * 0.5, 62 + breathe, 0, 0, Math.PI * 2); ctx.fill();
  // apron
  ctx.fillStyle = '#f0e2c2';
  ctx.beginPath(); ctx.moveTo(-34, -86); ctx.lineTo(34, -86); ctx.quadraticCurveTo(44, -20, 30, -8); ctx.lineTo(-30, -8); ctx.quadraticCurveTo(-44, -20, -34, -86); ctx.fill();
  ctx.fillStyle = '#d2443b'; for (let i = -24; i <= 24; i += 16) { ctx.beginPath(); ctx.arc(i, -50, 3, 0, Math.PI * 2); ctx.fill(); }
  // feet
  ctx.fillStyle = '#4f7a3a';
  ctx.beginPath(); ctx.ellipse(-30, -4, 22, 8, 0, 0, Math.PI * 2); ctx.ellipse(30, -4, 22, 8, 0, 0, Math.PI * 2); ctx.fill();
  // wide head on top
  ctx.fillStyle = '#86ad55';
  ctx.beginPath(); ctx.ellipse(0, -122, 48, 30, 0, 0, Math.PI * 2); ctx.fill();
  // headscarf knot
  ctx.fillStyle = '#5b3a5e';
  ctx.beginPath(); ctx.ellipse(0, -144, 40, 14, 0, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.ellipse(34, -146, 10, 6, 0.6, 0, Math.PI * 2); ctx.fill();
  // eyes bulge with spectacles
  for (const ex of [-20, 20]) {
    ctx.fillStyle = '#c3d97a'; ctx.beginPath(); ctx.arc(ex, -138, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8e2'; ctx.beginPath(); ctx.arc(ex, -136, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(ex + 2, -136, 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d4a24a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(ex, -136, 11, 0, Math.PI * 2); ctx.stroke();
  }
  // mouth
  ctx.strokeStyle = '#2f4a22'; ctx.lineWidth = 3;
  ctx.beginPath();
  if (talking && Math.sin(t * 15) > 0) ctx.ellipse(0, -112, 18, 6, 0, 0, Math.PI * 2);
  else { ctx.moveTo(-26, -114); ctx.quadraticCurveTo(0, -102, 26, -114); }
  ctx.stroke();
  // cheeks
  ctx.fillStyle = 'rgba(230,120,110,0.45)'; ctx.beginPath(); ctx.arc(-32, -116, 7, 0, Math.PI * 2); ctx.arc(32, -116, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** Mossy: a grey canal cat curled on whatever is warmest; `awake` lifts her head. */
export function drawMossy(ctx, x, y, s, t, awake = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#6f7b8f';
  ctx.beginPath(); ctx.ellipse(0, -16, 38, 18 + Math.sin(t * 1.6) * 1.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6f7b8f'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(34, -10); ctx.quadraticCurveTo(52, -6, 46, -26 + Math.sin(t * 2) * 4); ctx.stroke();
  const hy = awake ? -42 : -22;
  ctx.fillStyle = '#7c889c';
  ctx.beginPath(); ctx.arc(-30, hy, 15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-42, hy - 8); ctx.lineTo(-40, hy - 24); ctx.lineTo(-31, hy - 12); ctx.moveTo(-26, hy - 13); ctx.lineTo(-18, hy - 24); ctx.lineTo(-17, hy - 7); ctx.fill();
  ctx.strokeStyle = '#2a2f3a'; ctx.lineWidth = 2;
  if (awake) {
    ctx.fillStyle = '#d8f06a'; ctx.beginPath(); ctx.arc(-36, hy - 1, 3.2, 0, Math.PI * 2); ctx.arc(-24, hy - 1, 3.2, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(-36, hy, 3, 0.2, Math.PI - 0.2); ctx.moveTo(-21, hy); ctx.arc(-24, hy, 3, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.font = 'bold 18px Georgia';
    const z = (t * 0.7) % 1;
    ctx.globalAlpha = 1 - z; ctx.fillText('z', -10 + z * 16, hy - 20 - z * 26);
  }
  ctx.restore();
}

/** A glow-moth: a small warm light with fluttering wings. */
export function drawMoth(ctx, x, y, t, phase = 0, size = 1) {
  glow(ctx, x, y, 26 * size, 'rgba(255,210,120,0.9)', 0.55);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  const flap = Math.abs(Math.sin(t * 22 + phase));
  ctx.fillStyle = '#fff3c8';
  ctx.beginPath(); ctx.ellipse(-5, 0, 6, 3 + flap * 4, -0.5, 0, Math.PI * 2); ctx.ellipse(5, 0, 6, 3 + flap * 4, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffcf6a'; ctx.fillRect(-1.5, -4, 3, 8);
  ctx.restore();
}
