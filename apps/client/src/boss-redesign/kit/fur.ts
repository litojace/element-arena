// Short fur over a lit solid: fine hairs laid along the way it grows, each
// the color of the coat under it, a little lighter or darker, and past the
// edge a soft fringe that catches the light.
import type { Ctx } from "./brush";
import { clamp, lerp, seeded, type Rgb } from "./color";
import { outlineOf, type Mass } from "./mass";
import { surfaceAt, type Material } from "./solid";
import { add, unit, vec, type Vec, type View } from "./view";

export interface Fur {
  /** Which way it lies at a point (made to follow the skin). */
  lies(p: Vec, n: Vec): Vec;
  /** A hair's length and width, and how far apart hairs are, in units. */
  long: number;
  thick: number;
  apart: number;
  /** How much it stands up off the skin: 0 flat, 1 straight out. */
  lift: number;
  /** How far a hair's tone strays from the coat's. */
  uneven: number;
  seed: number;
}
const css = (c: Rgb, k: number, a: number) =>
  `rgba(${c.map((v) => Math.round(clamp(v * k, 0, 255))).join(",")},${a})`;

/** Lay the fur over a solid already painted, inside `box` (its own units). */
export function paintFur(
  ctx: Ctx,
  masses: Mass[],
  view: View,
  coat: Material,
  { lies, long, thick, apart, lift, uneven, seed }: Fur,
  [left, top, right, bottom]: [number, number, number, number],
) {
  const shape = outlineOf(masses, view),
    own = ctx.getTransform(),
    within = (x: number, y: number) => {
      const at = own.transformPoint({ x, y });
      return ctx.isPointInPath(shape, at.x, at.y);
    };
  const rand = seeded(seed),
    hairs: {
      x: number;
      y: number;
      dx: number;
      dy: number;
      color: string;
      w: number;
    }[] = [];
  for (let y = top; y < bottom; y += apart)
    for (let x = left; x < right; x += apart) {
      const [px, py] = [x + rand() * apart, y + rand() * apart],
        [a, b, c] = [rand(), rand(), rand()];
      if (!within(px, py)) continue;
      const { p, n } = surfaceAt(masses, view, px, py);
      const way = lies(p, n),
        flat = add(way, n, -(way.x * n.x + way.y * n.y + way.z * n.z)),
        tip = view.turn(add(unit(flat), n, lift + (b - 0.5) * 0.3)),
        l = long * lerp(0.6, 1.25, a),
        seen = view.turn(n);
      hairs.push({
        x: px,
        y: py,
        dx: tip.x * l + (c - 0.5) * l * 0.35,
        dy: -tip.y * l,
        w: thick * lerp(0.6, 1.2, b),
        color: css(
          coat({ p, n, seen, light: view.light(n) }),
          1 + (a - 0.45) * uneven,
          lerp(0.5, 0.95, c),
        ),
      });
    }
  // What hangs lower lies under the hair above it.
  hairs.sort((a, b) => b.y - a.y);
  for (const { x, y, dx, dy, w, color } of hairs) {
    const l = Math.hypot(dx, dy) || 1,
      [nx, ny] = [(-dy / l) * w, (dx / l) * w];
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - nx, y - ny);
    ctx.quadraticCurveTo(
      x + dx * 0.55 - nx * 0.7,
      y + dy * 0.5 - ny * 0.7,
      x + dx,
      y + dy,
    );
    ctx.quadraticCurveTo(
      x + dx * 0.55 + nx * 0.7,
      y + dy * 0.5 + ny * 0.7,
      x + nx,
      y + ny,
    );
    ctx.fill();
  }
}
/** Straight down the body, as gravity lays it. */
export const DOWN = vec(0, -1, 0);
