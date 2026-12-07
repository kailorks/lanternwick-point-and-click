// The top bar: where Pip is, what she is trying to do, and how far the night has come.
import { FONT, TOPBAR_H, VIEW } from '../config.js';
import { roundRect } from '../paint.js';

export function drawHud(ctx, game) {
  const g = ctx.createLinearGradient(0, 0, 0, TOPBAR_H + 14);
  g.addColorStop(0, 'rgba(8,10,22,0.92)');
  g.addColorStop(1, 'rgba(8,10,22,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, TOPBAR_H + 14);
  ctx.textBaseline = 'middle';
  ctx.font = `bold 21px ${FONT.serif}`;
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(game.scene.name.toUpperCase(), 22, 24);
  // the goal, in a parchment tag
  const goal = game.goalText();
  ctx.font = `italic 19px ${FONT.serif}`;
  const w = ctx.measureText(goal).width + 96;
  const x = VIEW.width / 2 - w / 2;
  roundRect(ctx, x, 8, w, 32, 16);
  ctx.fillStyle = 'rgba(243,226,189,0.94)';
  ctx.fill();
  ctx.fillStyle = '#7a2e2a';
  ctx.font = `bold 13px ${FONT.serif}`;
  ctx.fillText('GOAL', x + 16, 25);
  ctx.fillStyle = '#2b1a14';
  ctx.font = `italic 19px ${FONT.serif}`;
  ctx.fillText(goal, x + 64, 25);
  // journal progress as six little lamps, lit as tasks are done
  const done = game.tasksDone();
  ctx.font = `bold 15px ${FONT.serif}`;
  ctx.fillStyle = '#f3e2bd';
  ctx.textAlign = 'right';
  ctx.fillText(`Night ${done}/6`, VIEW.width - 22 - 6 * 22, 25);
  ctx.textAlign = 'left';
  for (let i = 0; i < 6; i += 1) {
    const cx = VIEW.width - 22 - (5 - i) * 22 - 8;
    ctx.beginPath(); ctx.arc(cx, 24, 7, 0, Math.PI * 2);
    ctx.fillStyle = i < done ? '#ffc65a' : 'rgba(255,255,255,0.18)';
    ctx.fill();
    if (i < done) { ctx.fillStyle = 'rgba(255,200,100,0.35)'; ctx.beginPath(); ctx.arc(cx, 24, 11, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.textBaseline = 'alphabetic';
}
