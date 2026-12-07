// Fixed sizes, layout bands and the palette every painter shares.
export const VIEW = { width: 1280, height: 800 };
/** The painted scene fills the top; the inventory strip sits beneath it. */
export const SCENE_H = 680;
export const STRIP = { y: 680, height: 120, slot: 100, gap: 16, x0: 352 };
export const TOPBAR_H = 46;

export const WALK_SPEED = 330; // pixels a second at full scale
export const TEXT_SPEED = 90; // letters a second while a line types out

export const FONT = {
  serif: 'Georgia, "Palatino Linotype", "Book Antiqua", serif',
  hand: '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive',
};

export const PAL = {
  ink: '#0b0f1c',
  night: '#121a33',
  dusk: '#2b3561',
  teal: '#1f5a63',
  mist: '#8fb3b5',
  amber: '#ffb347',
  ember: '#ff7a3d',
  cream: '#fff1d0',
  paper: '#f3e2bd',
  red: '#d2443b',
  moss: '#6f9a52',
  plum: '#5b3a5e',
};
