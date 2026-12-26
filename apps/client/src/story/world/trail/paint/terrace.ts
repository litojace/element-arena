/**
 * The paved terrace a trail's road ends on, at the foot of the Keeper's
 * lair: wider toward the eye, in the place's own stone.
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "../../../comic/scenery/paint/brush";
import { roadHalf } from "./trail-placement";

/** What a terrace is paved in. */
export interface Paving {
  stone: RGB;
  /** Worn bright down the middle. */
  lit: RGB;
  joint: RGB;
  /** What grows at its sides. */
  growth: RGB;
  seed: number;
  /** Steps down at its front, `rise` each, darker the lower. */
  steps?: { colour: RGB; lights: readonly number[]; rise: number };
}

/** Rows of paving from the lair to the terrace's front. */
const ROWS = 6;

/** The paving's colour at `v` (0 back, 1 front), `u` (-1..1) across. */
function pavedAt(p: Paving, u: number, v: number, x: number, y: number) {
  // Rows deepen toward the eye, as the ground does.
  const row = Math.min(ROWS - 1, Math.floor(v ** 0.8 * ROWS));
  const top = (row / ROWS) ** 1.25,
    foot = ((row + 1) / ROWS) ** 1.25;
  const slabs = 9;
  const at = ((u + 1) / 2) * slabs + (row % 2) * 0.5;
  const n = Math.floor(at);
  const into = Math.min(at - n, n + 1 - at);
  let col = tone(
    p.stone,
    0.14 +
      (hash01(n, row + 3) - 0.5) * 0.24 +
      (fbm(x / 13, y / 8, p.seed, 3) - 0.5) * 0.34,
  );
  col = mix(col, p.lit, clamp01(0.7 - Math.abs(u) * 1.6) * 0.5);
  const weed =
    clamp01((Math.abs(u) - 0.6) * 2) * fbm(x / 14, y / 7, p.seed + 1, 3);
  col = mix(col, p.growth, clamp01(weed * 2.4 - 0.5));
  if (into < 0.02 || (row > 0 && (v - top) / (foot - top) < 0.12))
    return p.joint;
  return col;
}

/** At the last stop (x, y), from the foot of a lair `wide` across. */
export function terrace(
  c: Ctx,
  [x, y]: readonly [number, number],
  lair: { x: number; y: number; wide: number },
  paving: Paving,
) {
  const back = lair.wide / 2 + 6;
  const front = back + 34;
  const y0 = lair.y - 10,
    y1 = y + roadHalf(y) + 4;
  // Its front, the lowest step first.
  const { colour, lights, rise } = paving.steps ?? {
    colour: paving.stone,
    lights: [],
    rise: 0,
  };
  for (let step = lights.length; step > 0; step--) {
    const out = front + (step - 1) * 14;
    trace(c, [
      [x - out, y1 + (step - 1) * rise - 3],
      [x + out, y1 + (step - 1) * rise - 3],
      [x + out - 2, y1 + step * rise],
      [x - out + 2, y1 + step * rise],
    ]);
    c.fillStyle = css(tone(colour, lights[step - 1]));
    c.fill();
    ink(c, 1.5, 0.55);
  }
  const shape = () =>
    trace(c, [
      [lair.x - back, y0],
      [lair.x + back, y0],
      [x + front, y1],
      [x - front, y1],
    ]);
  shape();
  c.fillStyle = css(paving.stone);
  c.fill();
  shape();
  grain(c, { x: x - front, y: y0, w: front * 2, h: y1 - y0 }, 1, (px, py) => {
    const v = clamp01((py - y0) / (y1 - y0));
    const u = (px - x) / (back + (front - back) * v);
    return [...pavedAt(paving, u, v, px, py), 255] as [
      number,
      number,
      number,
      number,
    ];
  });
  shape();
  ink(c, 1.5, 0.6);
}
