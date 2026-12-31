import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { WATER } from "../../fx-bits/water";
import { fxFor, type Fx } from "../../fx-engine";
import { TAU, hash, type G } from "../../fx-kits";
import { hold, type Moment } from "../../ultimate-fx/held";
import type { Pt } from "../../ultimate-fx/solids";
import type { LastingFx, MoveFx } from "../move";
import { lather, splat } from "./splat";

/**
 * Tide Double: "Leave a double that blocks one shot." Water stands up out of
 * a puddle in his shape, gills and all, and its skin runs down off the
 * double inside. A quiet puddle stays under its feet as long as it stands,
 * fainter than the double, so it gives the trick away no sooner. Popped or over, the shape turns back to water
 * and drops into the puddle, which dries.
 */
/** The scene draws the double at this share of his size, its feet here. */
const SIZE = 0.35,
  FEET = 15;
/** Seconds to fall back and dry. */
const GOES = 0.7;
/** Half the puddle's width. */
const PUDDLE = 28;

/** His outline from the top of his head round to a foot: [out, up], art px. */
const HALF_SHAPE = [
  [0, 113],
  [24, 112],
  [42, 100],
  [58, 116],
  [74, 118],
  [76, 106],
  [46, 92],
  [66, 100],
  [88, 96],
  [84, 84],
  [46, 80],
  [70, 82],
  [80, 70],
  [68, 62],
  [40, 68],
  [24, 56],
  [32, 40],
  [36, 14],
  [24, 0],
] as const;
const SHAPE = smoothed([
  ...HALF_SHAPE,
  ...HALF_SHAPE.slice(1)
    .reverse()
    .map(([out, up]) => [-out, up] as const),
]);
const TALL = HALF_SHAPE[0][1];

/** A closed outline with its corners rounded: water has none. */
function smoothed(pts: (readonly [number, number])[]) {
  const mid = (i: number) => {
    const [a, b] = [pts[i % pts.length], pts[(i + 1) % pts.length]];
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const;
  };
  return pts.flatMap((_, i) => {
    const from = mid(i),
      to = mid(i + 1),
      by = pts[(i + 1) % pts.length];
    return [0, 0.34, 0.67].map(
      (t) =>
        [0, 1].map(
          (d) =>
            (1 - t) ** 2 * from[d] + 2 * t * (1 - t) * by[d] + t * t * to[d],
        ) as [number, number],
    );
  });
}

/**
 * His shape in water, standing at `level` of its height: it sinks as a body
 * of water does, all of it at once, spreading at the foot.
 */
function figure(
  g: G,
  at: Pt,
  level: number,
  color: number,
  alpha: number,
  time: number,
) {
  if (level <= 0.03 || alpha <= 0) return;
  const melt = 1 - level,
    shape = SHAPE.map(([out, up]) => {
      const high = up / TALL;
      return {
        x:
          at.x +
          out * SIZE * (1 + melt * (0.9 * (1 - high) - 0.35 * high)) +
          1.6 * melt * Math.sin(high * 9 + time * 12),
        y: at.y - up * SIZE * level,
      };
    }),
    top = at.y - TALL * SIZE * level,
    inner = (share: number, dx: number, dy: number) =>
      shape.map((p) => ({
        x: at.x + (p.x - at.x) * share + dx,
        y: top + (p.y - top) * share + dy,
      }));
  g.lineStyle(3.2, WATER.ink, alpha).strokePoints(shape, true, true);
  g.fillStyle(mixColour(color, WATER.deep, 0.3), alpha).fillPoints(shape, true);
  g.fillStyle(mixColour(color, WATER.glass, 0.45), alpha).fillPoints(
    inner(0.8, -1.5, 1.5),
    true,
  );
  // The light on the crown of its head.
  g.fillStyle(WATER.foam, 0.9 * alpha).fillEllipse(
    at.x - 6,
    top + 9 * level,
    15,
    7 * level,
    16,
  );
}

/** The puddle's outline at `share` of its size: uneven, never a ring. */
export const pool = (at: Pt, half: number, share: number) =>
  Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * TAU,
      r =
        half *
        share *
        (1 + 0.09 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 5 + at.x));
    return { x: at.x + Math.cos(a) * r, y: at.y + Math.sin(a) * r * 0.36 };
  });

function puddle(
  fx: Fx,
  at: Pt,
  size: number,
  color: number,
  alpha: number,
  age: number,
) {
  if (size <= 0.02 || alpha <= 0) return;
  const g = fx.ground,
    half = PUDDLE * size;
  g.lineStyle(3, WATER.ink, 0.3 * alpha).strokePoints(
    pool(at, half, 1),
    true,
    true,
  );
  g.fillStyle(mixColour(color, WATER.deep, 0.6), 0.34 * alpha).fillPoints(
    pool(at, half, 1),
    true,
  );
  g.fillStyle(mixColour(color, WATER.deep, 0.3), 0.3 * alpha).fillPoints(
    pool({ x: at.x - 1, y: at.y - 1 }, half, 0.78),
    true,
  );
  // The sky in it, on the side the light comes from.
  g.lineStyle(1.6, WATER.foam, 0.5 * alpha).strokePoints(
    pool(at, half, 0.84).slice(15, 20),
    false,
  );
  if (fx.reduced) return;
  // Drips off the double: a ripple runs out every second or so.
  const k = (age / 1.2) % 1;
  g.lineStyle(
    1.8 * (1 - k),
    WATER.foam,
    0.4 * alpha * smoothstep(0, 0.15, k) * (1 - k),
  ).strokePoints(pool(at, half, 0.3 + 0.5 * k), true, true);
}

interface Double {
  at: Pt;
  color: number;
}
function drawDouble(fx: Fx, { held, age, gone }: Moment<Double>) {
  const { at, color } = held,
    dries = smoothstep(0.45, 1, gone);
  puddle(
    fx,
    at,
    smoothstep(0, 0.25, age) *
      (1 - 0.35 * dries) *
      (1 + 0.2 * Math.min(1, gone * 3)),
    color,
    1 - dries,
    age,
  );
  if (!gone) return;
  // Back to water where it stood, and down.
  const falls = Math.min(1, gone / 0.45),
    level = 1 - falls ** 2.2;
  figure(
    fx.stand(at.y),
    at,
    level,
    color,
    smoothstep(0.12, 0.4, level),
    fx.reduced ? 0 : fx.time / 1000,
  );
  const thrown = (gone - 0.3) * GOES;
  if (thrown > 0 && !fx.reduced) {
    const g = fx.stand(at.y + 6);
    splat(g, at.x, at.y - 2, 20, color, thrown, 0.42, at.x);
    lather(g, at.x, at.y - 2, 20, thrown, at.x);
  }
}

const lasting: LastingFx = (scene, { id, other, color }) => {
  if (!other) return;
  hold<Double>(
    scene,
    `tide-double:${id}`,
    { at: { x: other.x, y: other.y + FEET }, color },
    GOES,
    drawDouble,
  );
};

/** It stands up in water, and the water runs down off it. */
const cast: MoveFx["cast"] = (scene, _a, x, y, _angle, color, shot) => {
  const fx = fxFor(scene),
    at = { x, y: y + FEET };
  fx.burst({
    x,
    y: at.y,
    z: 26,
    count: 9,
    kind: "drop",
    color: [color, WATER.foam],
    speed: [30, 120],
    up: [120, 240],
    life: [0.4, 0.6],
    size: [1.4, 2.6],
    grav: 1100,
  });
  shot(fx.reduced ? 260 : 520, (k) => {
    const up = smoothstep(-0.12, 0.12, k),
      down = smoothstep(0.24, 0.95, k);
    figure(
      // Behind him while he is still in it: his face stays clear.
      fx.stand(at.y - 6),
      at,
      up * (1 - down),
      color,
      smoothstep(0.1, 0.4, up * (1 - down)),
      fx.reduced ? 0 : fx.time / 1000 + hash(x),
    );
  });
};

export const tideDouble: MoveFx = { cast, lasting };
