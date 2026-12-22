/**
 * The lamps the hunt carries (the finale, docs/story/finale.md section 2):
 * each a small glass one on a crook, held up over somebody's head. A
 * picture of its own, behind the crowd, so their shapes stand out against
 * its light and a panel can dim it (backdrops/vale.ts).
 */
import { FRAME, HORIZON } from "../vale-frame";
import { css, hash01, ink, pen, trace, type Ctx, type RGB } from "./brush";
import { lit } from "./shallows-light";

/** In the dark, as the crowd that holds them is. */
const WOOD: RGB = [48, 40, 58];
/** A crook's thickness, den units. */
const CROOK = 2.4;
const BRASS: RGB = [150, 112, 66];
const GLASS: RGB = [255, 214, 130];

/** One lamp: its glass at (x, y), `s` high, its crook down to `foot`. */
function handLamp(c: Ctx, x: number, y: number, s: number, foot: number) {
  const way = hash01(Math.round(x), 61) > 0.5 ? 1 : -1;
  const pole = x + way * s * 0.55;
  // Its light first: the crook, the glass and its cap stand out against it.
  lit(c, x, y, s * 0.62);
  c.beginPath();
  c.moveTo(pole + way * s * 0.12, foot);
  c.lineTo(pole, y - s * 0.7);
  c.quadraticCurveTo(pole - way * s * 0.1, y - s * 1.15, x, y - s * 0.85);
  c.lineTo(x, y - s * 0.55);
  c.strokeStyle = css(WOOD);
  c.lineWidth = pen(CROOK);
  c.lineCap = "round";
  c.stroke();
  trace(c, [
    [x - s * 0.24, y - s * 0.34],
    [x + s * 0.24, y - s * 0.34],
    [x + s * 0.32, y + s * 0.34],
    [x - s * 0.32, y + s * 0.34],
  ]);
  c.fillStyle = css(GLASS);
  c.fill();
  ink(c, 1.8, 0.7);
  for (const [top, wide] of [
    [-0.52, 0.26],
    [0.34, 0.36],
  ] as const) {
    trace(c, [
      [x - s * wide, y + s * top],
      [x + s * wide, y + s * top],
      [x + s * wide, y + s * (top + 0.18)],
      [x - s * wide, y + s * (top + 0.18)],
    ]);
    c.fillStyle = css(BRASS);
    c.fill();
    ink(c, 1.8, 0.7);
  }
}

/** One to hold in a paw: its light, its crook to the ground. */
export const HAND_LAMP_SIZE = { w: 150, h: 260 } as const;
export const paintHandLamp = (c: Ctx) => handLamp(c, 75, 75, 64, 256);

/** Where they are held up: across (a part of the frame), up, and how big. */
const LAMPS: readonly (readonly [number, number, number])[] = [
  [0.158, 0.47, 30],
  [0.198, 0.43, 32],
  [0.243, 0.48, 34],
  [0.284, 0.43, 30],
  [0.322, 0.47, 34],
  [0.368, 0.45, 30],
];

/** All of them, their crooks standing where the crowd does. */
export function crowdLamps(c: Ctx) {
  const foot = FRAME.h * (HORIZON + 0.18);
  for (const [x, y, s] of LAMPS) handLamp(c, x * FRAME.w, y * FRAME.h, s, foot);
}
