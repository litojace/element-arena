// A low wall of water that runs round Tidelotl or out from it: lit from the
// upper left, foam along its lip and its foot. A real solid, cut in slices,
// so it turns and grows smoothly and closes on itself without a seam.
import type Phaser from "phaser";
import { mixColour } from "../../animation/colour-cycle";
import { clamp, easeOut, hash, mix, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { dot } from "../kit/round";
import { RISE } from "./water";

const WATER = {
  deep: 0x0b4d6b,
  sea: 0x1f93b4,
  glass: 0x7be6e6,
  shallow: 0x55c6d6,
  foam: 0xf2ffff,
} as const;

export interface Swell {
  x: number;
  y: number;
  /** Its outermost edge (px). */
  radius: number;
  /** How high it stands at most (px). */
  high: number;
  /** Where its head is, and how far it reaches back from there (radians). */
  head: number;
  arc: number;
  /** How high a part of it stands: 0 its end, 1 its head. A share of `high`. */
  shape?: (along: number) => number;
  seed: number;
}
/** Its outline: from its outer foot, up its face, over the lip, down its back. */
const OUTLINE = [
  { out: 0, up: 0 },
  { out: -7, up: 0.42 },
  { out: -5, up: 0.82 },
  { out: 0, up: 1 },
  { out: -6, up: 1.08 },
  { out: -15, up: 0.72 },
  { out: -27, up: 0.26 },
  { out: -40, up: 0 },
];
/** The water between one point of the outline and the next. */
const STRIPS = [
  WATER.deep,
  WATER.sea,
  WATER.glass,
  WATER.foam,
  WATER.shallow,
  WATER.sea,
  WATER.deep,
];
const LIP = 3;
/** Layers it is drawn on, one for each so many px down the court. */
const BAND = 44;

interface Slice {
  a: number;
  up: number;
  pts: { x: number; y: number }[];
}
function slice(s: Swell, along: number, i: number): Slice {
  const a = s.head - s.arc * (1 - along),
    // Whole turns only, so a ring's end meets its start.
    chop =
      1 + 0.08 * Math.sin(a * 5 + s.seed) + 0.06 * Math.sin(a * 11 - s.seed),
    up = s.high * chop * (s.shape?.(along) ?? 1),
    // A low one is not as deep.
    deep = Math.min(1, 0.25 + up / 34);
  return {
    a,
    up,
    pts: OUTLINE.map(({ out, up: v }) => {
      const r = Math.max(0, s.radius + out * deep);
      return {
        x: s.x + Math.cos(a) * r,
        y: s.y + Math.sin(a) * r - v * up * RISE,
      };
    }),
  };
}
const quad = (
  g: Phaser.GameObjects.Graphics,
  a: Slice,
  b: Slice,
  n: number,
) => {
  const [p, q, r, t] = [a.pts[n], b.pts[n], b.pts[n + 1], a.pts[n + 1]];
  g.fillTriangle(p.x, p.y, q.x, q.y, r.x, r.y);
  g.fillTriangle(p.x, p.y, r.x, r.y, t.x, t.y);
};

export function drawSwell(stage: Stage, s: Swell, alpha: number) {
  if (alpha <= 0.01 || s.high < 1 || s.arc < 0.05) return;
  const n = Math.max(3, Math.round((s.arc / TAU) * (stage.low ? 26 : 56))),
    whole = s.arc > TAU - 0.01,
    slices = Array.from({ length: n + 1 }, (_, i) => slice(s, i / n, i)),
    mid = (i: number) => (slices[i].a + slices[i + 1].a) / 2,
    order = Array.from({ length: n }, (_, i) => i).sort(
      (i, j) => Math.sin(mid(i)) - Math.sin(mid(j)),
    ),
    { floorSolid } = stage.fx;
  for (const i of order) {
    const a = slices[i],
      b = slices[i + 1];
    const way = mid(i),
      toward = Math.sin(way),
      ground = s.y + toward * s.radius,
      // Whoever it passes stays in front of it.
      g = stage.fx.stand(Math.round((ground - a.up) / BAND) * BAND),
      // Its face looks outward: how far that is into the light.
      lit = -0.84 * Math.cos(way) - 0.54 * toward,
      own = hash((whole ? i % n : i) * 7 + s.seed);
    // Its shadow, and the foam it pushes ahead of it.
    floorSolid
      .fillStyle(WATER.deep, 0.3 * alpha)
      .fillEllipse(a.pts[0].x + 3, s.y + Math.sin(a.a) * s.radius + 3, 20, 11);
    // The far side of it first, whichever that is from here.
    for (let k = 0; k < STRIPS.length; k++) {
      const strip = toward > 0 ? STRIPS.length - 1 - k : k,
        face = strip < LIP ? lit : -lit;
      g.fillStyle(
        mixColour(
          STRIPS[strip],
          face > 0 ? WATER.foam : WATER.deep,
          Math.abs(face) * 0.26,
        ),
        alpha,
      );
      quad(g, a, b, strip);
    }
    // Water drawn up its face into the lip.
    const [foot, , under] = a.pts;
    if (toward > -0.2 && own > 0.55)
      g.lineStyle(1 + 1.4 * own, WATER.foam, 0.6 * alpha).lineBetween(
        foot.x,
        foot.y,
        under.x,
        under.y,
      );
    froth(stage, g, a, b, own, alpha);
  }
}
/** Heaped foam along the lip from one slice to the next, a thin line at its foot. */
function froth(
  stage: Stage,
  g: Phaser.GameObjects.Graphics,
  a: Slice,
  b: Slice,
  own: number,
  alpha: number,
) {
  const [foot, next] = [a.pts[0], b.pts[0]],
    [lip, on] = [a.pts[LIP], b.pts[LIP]],
    // Close enough that one heap runs into the next.
    heaps = stage.low
      ? 2
      : Math.max(2, Math.ceil(Math.hypot(on.x - lip.x, on.y - lip.y) / 6));
  g.lineStyle(2.4 * clamp(a.up / 20), WATER.foam, 0.8 * alpha).lineBetween(
    foot.x,
    foot.y,
    next.x,
    next.y,
  );
  for (const [colour, lower] of [
    [WATER.shallow, 1.8],
    [WATER.foam, 0],
  ] as const) {
    for (let i = 0; i < heaps; i++) {
      const t = i / heaps,
        lump = hash(own * 90 + i * 7),
        size = clamp(mix(a.up, b.up, t) / 26) * (2.6 + 2.4 * lump);
      dot(g, colour, alpha, {
        x: mix(lip.x, on.x, t),
        y: mix(lip.y, on.y, t) - lump + lower,
        r: size,
      });
    }
  }
}
/** One ring of water, whole, that runs over the floor and sinks into it (`u` 0 to 1). */
export function drawRingOut(
  stage: Stage,
  from: { x: number; y: number; seed: number },
  u: number,
  o: { reach: readonly [number, number]; high: number },
) {
  if (u <= 0 || u >= 1) return;
  drawSwell(
    stage,
    {
      ...from,
      radius: mix(...o.reach, easeOut(u)),
      high: o.high * smooth(u / 0.1) * (1 - 0.75 * smooth(u)),
      head: 0,
      arc: TAU,
    },
    1 - smooth((u - 0.55) / 0.45),
  );
}
