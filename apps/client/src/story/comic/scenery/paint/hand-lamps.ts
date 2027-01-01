/**
 * A lamp the hunt carries (the finale, docs/story/finale.md section 2): a
 * small glass one on a crook, held up over somebody's head. The trail draws
 * them (world/trail/paint/roots); the comic's are modeled
 * (scripts/comic-blender/vale_night/lanterns.py).
 */
import { css, hash01, ink, pen, trace, type Ctx, type RGB } from "./brush";
import { lit } from "./shallows-light";

/** In the dark, as the crowd that holds them is. */
const WOOD: RGB = [48, 40, 58];
/** A crook's thickness, den units. */
const CROOK = 2.4;
const BRASS: RGB = [150, 112, 66];
const GLASS: RGB = [255, 214, 130];

/** One lamp: its glass at (x, y), `s` high, its crook down to `foot`. */
export function handLamp(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  foot: number,
) {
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
