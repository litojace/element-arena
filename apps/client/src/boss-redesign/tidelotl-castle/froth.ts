// The bubbles a furious crab blows at the corners of its mouth: see-through,
// outside its lip, floating off and popping; two still ones where little moves.
import { dot, line, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";
import type { PieceSpec } from "../kit/atlas";
import { span } from "./timing";

export interface Froth {
  /** Which corner of its mouth, on screen. */
  out: -1 | 1;
  /** From that corner: away from its mouth, and up. */
  x: number;
  y: number;
  size: number;
  alpha: number;
}
/** How long one lives (s), and how far it gets. */
const LIVES = 2.1,
  AWAY = 15,
  UP = 30;
const FLOATS: { out: -1 | 1; late: number; size: number }[] = [
  { out: 1, late: 0, size: 1 },
  { out: -1, late: 0.36, size: 0.85 },
  { out: 1, late: 0.7, size: 0.7 },
];
const STILL: Froth[] = [
  { out: 1, x: 12, y: 1, size: 0.95, alpha: 1 },
  { out: -1, x: 11, y: 4, size: 0.75, alpha: 1 },
];
export const frothOf = (clock: number, full: boolean): Froth[] =>
  full
    ? FLOATS.map(({ out, late, size }) => {
        const u = (clock / LIVES + late) % 1;
        return {
          out,
          x: 11 + AWAY * u + 2 * Math.sin(u * 9),
          y: UP * u * u,
          // It is blown, and swells as it pops.
          size:
            size *
            (0.45 +
              0.55 * span(u, 0, 0.3, 2, 3) +
              0.3 * span(u, 0.88, 1, 2, 3)),
          alpha: span(u, 0, 0.12, 0.88, 1),
        };
      })
    : STILL;

const R = 6.4;
function paintBubble(ctx: Ctx) {
  const skin = new Path2D();
  skin.arc(0, 0, R, 0, Math.PI * 2);
  ctx.fillStyle = alpha("#dff9ff", 0.26);
  ctx.fill(skin);
  line(ctx, skin, alpha("#17647f", 0.8), 1.7);
  const film = new Path2D();
  film.arc(0, 0, R - 1.3, 0, Math.PI * 2);
  line(ctx, film, alpha("#e9fdff", 0.85), 1);
  dot(ctx, -R * 0.36, -R * 0.4, R * 0.24, R * 0.18, "#ffffff", -0.7);
}
export const FROTH_PIECE: PieceSpec = {
  name: "froth",
  box: [-9, -9, 9, 9],
  q: 1.6,
  paint: paintBubble,
};
