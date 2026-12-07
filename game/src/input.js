// Mouse, touch and keyboard: turns browser events into canvas coordinates and calls the game's handlers.
// "Look closer" is a right click, or Shift/Alt/Ctrl-click on a trackpad, or a long press on a touch screen.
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
  let lookedAt = -Infinity;
  const look = () => { lookedAt = performance.now(); handlers.secondary(pointer.x, pointer.y); };
  canvas.addEventListener('mousedown', (e) => {
    toCanvas(e);
    pointer.inside = true;
    if (e.button === 2 || (e.button === 0 && (e.shiftKey || e.altKey || e.ctrlKey))) look();
    else if (e.button === 0) handlers.primary(pointer.x, pointer.y);
  });
  // A long press on a touch screen arrives as a context menu with no right button before it.
  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (performance.now() - lookedAt < 400) return;
    toCanvas(e);
    look();
  });
  const held = new Set();
  window.addEventListener('keydown', (e) => {
    if (['Space', 'Tab'].includes(e.code)) e.preventDefault();
    held.add(e.code);
    handlers.key(e.code, e);
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));
  return { pointer, held };
}
