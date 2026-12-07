// Walking: Pip heads for a point inside the scene's walkable band, shrinking a little as she goes
// further back, and calls back once she arrives.
import { WALK_SPEED } from './config.js';

export function scaleAt(scene, y) {
  const w = scene.walk;
  const k = Math.max(0, Math.min(1, (y - w.y0) / (w.y1 - w.y0)));
  return w.far + (w.near - w.far) * k;
}

export function clampToWalk(scene, x, y) {
  const w = scene.walk;
  return { x: Math.max(w.x0, Math.min(w.x1, x)), y: Math.max(w.y0, Math.min(w.y1, y)) };
}

/** Steps Pip toward her target; returns true on the frame she arrives. */
export function stepWalk(pip, scene, dt, onStep) {
  if (!pip.walking) return false;
  const dx = pip.tx - pip.x;
  const dy = pip.ty - pip.y;
  const dist = Math.hypot(dx, dy);
  const speed = WALK_SPEED * scaleAt(scene, pip.y);
  if (dist <= speed * dt) {
    pip.x = pip.tx; pip.y = pip.ty; pip.walking = false;
    return true;
  }
  pip.x += (dx / dist) * speed * dt;
  pip.y += (dy / dist) * speed * dt;
  if (Math.abs(dx) > 2) pip.facing = dx > 0 ? 1 : -1;
  const before = Math.floor(pip.step / Math.PI);
  pip.step += dt * 10;
  if (Math.floor(pip.step / Math.PI) !== before) onStep?.();
  return false;
}
