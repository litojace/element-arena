/**
 * The stone landing the Idol Causeway ends on (chapter 1's road ends on the
 * Coliseum's apron the same way): a broad paved terrace at the foot of the
 * idol's steps, wider toward the eye, one step down to the water at its
 * front.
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
} from "../../../../comic/scenery/paint/brush";
import { SHALLOWS } from "../../../../comic/scenery/paint/shallows-palette";
import { roadHalf } from "../trail-placement";
import { SHALLOWS_SHAPES } from "./shapes";

/** Rows of paving from the steps to the terrace's front. */
const ROWS = 6;
/** How deep each step of its front is, in painting units. */
const RISE = 9;

/** The paving's colour at `v` (0 back, 1 front), `u` (-1..1) across. */
function pavedAt(u: number, v: number, x: number, y: number) {
  // Rows deepen toward the eye, as the ground does.
  const row = Math.min(ROWS - 1, Math.floor(v ** 0.8 * ROWS));
  const top = (row / ROWS) ** 1.25,
    foot = ((row + 1) / ROWS) ** 1.25;
  const slabs = 9;
  const at = ((u + 1) / 2) * slabs + (row % 2) * 0.5;
  const n = Math.floor(at);
  const into = Math.min(at - n, n + 1 - at);
  let col = tone(
    SHALLOWS.ruin,
    0.14 +
      (hash01(n, row + 3) - 0.5) * 0.24 +
      (fbm(x / 13, y / 8, 772, 3) - 0.5) * 0.34,
  );
  col = mix(col, SHALLOWS.ruinLit, clamp01(0.7 - Math.abs(u) * 1.6) * 0.5);
  const weed = clamp01((Math.abs(u) - 0.6) * 2) * fbm(x / 14, y / 7, 773, 3);
  col = mix(col, SHALLOWS.weed, clamp01(weed * 2.4 - 0.5));
  if (into < 0.02 || (row > 0 && (v - top) / (foot - top) < 0.12))
    return mix(tone(SHALLOWS.ruinShade, -0.3), SHALLOWS.moss, 0.25);
  return col;
}

export function landing(
  c: Ctx,
  [x, y]: readonly [number, number],
  steps: { x: number; y: number; k: number },
) {
  const back = (SHALLOWS_SHAPES.idolSteps.w * steps.k) / 2 + 6;
  const front = back + 34;
  const y0 = steps.y - 10,
    y1 = y + roadHalf(y) + 4;
  // Its front, two steps down into the Lagoon, the lower one first.
  for (const [step, light] of [
    [2, -0.34],
    [1, -0.2],
  ] as const) {
    const out = front + (step - 1) * 14;
    trace(c, [
      [x - out, y1 + (step - 1) * RISE - 3],
      [x + out, y1 + (step - 1) * RISE - 3],
      [x + out - 2, y1 + step * RISE],
      [x - out + 2, y1 + step * RISE],
    ]);
    c.fillStyle = css(tone(SHALLOWS.ruinShade, light));
    c.fill();
    ink(c, 1.5, 0.55);
  }
  const shape = () =>
    trace(c, [
      [steps.x - back, y0],
      [steps.x + back, y0],
      [x + front, y1],
      [x - front, y1],
    ]);
  shape();
  c.fillStyle = css(SHALLOWS.ruin);
  c.fill();
  shape();
  grain(c, { x: x - front, y: y0, w: front * 2, h: y1 - y0 }, 1, (px, py) => {
    const v = clamp01((py - y0) / (y1 - y0));
    const u = (px - x) / (back + (front - back) * v);
    return [...pavedAt(u, v, px, py), 255] as [number, number, number, number];
  });
  shape();
  ink(c, 1.5, 0.6);
}
