// Mouse and keyboard: turns browser events into canvas coordinates and calls the game's handlers.
import { VIEW } from './config.js';

export function bindInput(canvas, handlers) {
  const pointer = { x: VIEW.width / 2, y: VIEW.height / 2, inside: false };
  const toCanvas = (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * VIEW.width;
    pointer.y = ((e.clientY - r.top) / r.height) * VIEW.height;
  };
  canvas.addEventListener('mousemove', (e) => { toCanvas(e); pointer.inside = true; });
  canvas.addEventListener('mouseleave', () => { pointer.inside = false; });
  canvas.addEventListener('mousedown', (e) => {
    toCanvas(e);
    pointer.inside = true;
    if (e.button === 2) handlers.secondary(pointer.x, pointer.y);
    else if (e.button === 0) handlers.primary(pointer.x, pointer.y);
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  const held = new Set();
  window.addEventListener('keydown', (e) => {
    if (['Space', 'Tab'].includes(e.code)) e.preventDefault();
    held.add(e.code);
    handlers.key(e.code, e);
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));
  return { pointer, held };
}
