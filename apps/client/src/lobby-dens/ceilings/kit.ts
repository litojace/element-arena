/**
 * What the painted ceilings share (docs/lobby-dens.md, "The ceilings"): the
 * Treehouse roof's eye and pen (tree-roof/), a round pole in two directions,
 * a frame that crosses the room, and the shade that keeps it all quiet
 * under the top bar. The camera shows a ceiling when it stands back, for a
 * party or on a tall screen.
 */
import { X0, X1, Y0 } from "../kit";
import { band, css, mix, softShade, type Ctx, type RGB } from "../paint-kit";
import { at, EYE } from "../tree-roof/geometry";
import { DARK, inked, levelGrain, LIGHT, shape } from "../tree-roof/timber";
import { NEAR } from "./geometry";

const WIDTH = X1 - X0;
/** Lines that run toward us, one each `gap` across, out past both sides. */
export function across(gap: number, offset = 0) {
  const reach = (X1 - EYE.x) * 1.05,
    lines: number[] = [];
  for (let X = -Math.ceil(reach / gap) * gap + offset; X <= reach; X += gap)
    lines.push(X);
  return lines;
}

/** How a round pole takes the light, from its upper edge to its lower. */
const ROUND: readonly (readonly [number, number])[] = [
  [0, -0.62],
  [0.3, -0.16],
  [0.62, 0.2],
  [0.8, 0.02],
  [1, -0.5],
];
const lit = (tone: RGB, k: number) =>
  css(k < 0 ? mix(tone, DARK, -k) : mix(tone, LIGHT, k));

/** A round pole across the whole room, y0 to y1, with its own shade behind. */
export function crossPole(
  c: Ctx,
  y0: number,
  y1: number,
  tone: RGB,
  seed: number,
  grain: number,
) {
  softShade(c, (s) => s.fillRect(X0, y1 - 6, WIDTH, (y1 - y0) * 0.5), 0.5, 14);
  const g = c.createLinearGradient(0, y0, 0, y1);
  ROUND.forEach(([t, k]) => g.addColorStop(t, lit(tone, k)));
  c.fillStyle = g;
  c.fillRect(X0, y0, WIDTH, y1 - y0);
  // In lengths, so no line of grain runs the whole room.
  for (let x = X0, i = 0; grain && x < X1; x += 430, i++)
    levelGrain(c, x - 60, x + 500, y0 + 4, y1 - 3, seed + i, grain, 0.8);
  c.beginPath();
  for (const y of [y0, y1]) {
    c.moveTo(X0, y);
    c.lineTo(X1, y);
  }
  inked(c);
}

/** A round pole running toward us at (X, h), `r` thick to each side. */
export function longPole(
  c: Ctx,
  X: number,
  h: number,
  r: number,
  tone: RGB,
  far = 1,
) {
  const strips = 7;
  for (let i = 0; i < strips; i++) {
    const a = X - r + (2 * r * i) / strips,
      b = a + (2 * r) / strips + 0.4;
    shape(c, [at(a, h, far), at(b, h, far), at(b, h, NEAR), at(a, h, NEAR)]);
    // Lit along the side turned to the light, the upper left.
    const t = (i + 0.5) / strips;
    c.fillStyle = lit(tone, 0.26 - Math.abs(t - 0.34) * 1.05);
    c.fill();
  }
  shape(c, [
    at(X - r, h, far),
    at(X + r, h, far),
    at(X + r, h, NEAR),
    at(X - r, h, NEAR),
  ]);
  inked(c);
}

/** Soft shade each side of what hangs under the ceiling and runs toward us. */
export function longShade(
  c: Ctx,
  Xs: readonly number[],
  h: number,
  half: number,
  alpha = 0.45,
) {
  softShade(
    c,
    (s) => {
      for (const X of Xs) {
        shape(s, [
          at(X - half, h, 1.02),
          at(X + half, h, 1.02),
          at(X + half, h, NEAR),
          at(X - half, h, NEAR),
        ]);
        s.fill();
      }
    },
    alpha,
    12,
  );
}

/**
 * The room's own shade over a ceiling that meets the wall at `foot`: dark in
 * the corner over the wall and out to the sides, and darker and quieter the
 * nearer it comes, under the top bar's words.
 */
export function ceilingShade(c: Ctx, foot: number, near = 0.5) {
  const dark = (a: number) => css(DARK, a);
  band(c, X0, Y0, WIDTH, foot - Y0, 0, foot, 0, Y0, [
    [0, dark(0.42)],
    [0.08, dark(0.12)],
    [0.25, dark(near * 0.5)],
    [1, dark(near)],
  ]);
  for (const [from, to] of [
    [440, X0],
    [1160, X1],
  ])
    band(c, X0, Y0, WIDTH, foot - Y0, from, 0, to, 0, [
      [0, dark(0)],
      [1, dark(0.34)],
    ]);
}
