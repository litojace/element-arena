/**
 * The Gardens' arched bridge over its brook, whole, as the trail sees
 * it from a little above: the near face and its arch, the walk over it, a
 * rail each side, and the water dark under it. (The comic's own bridge
 * shows its far side only: people stand on it there.)
 */
import {
  castShade,
  css,
  ink,
  trace,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { stoneBlock } from "../../../../comic/scenery/paint/gardens-build";
import { GARDEN } from "../../../../comic/scenery/paint/gardens-palette";
import type { Stand } from "../stand";
import { brook } from "./brook";

type P = [number, number];

/** Half its length, and how high its walk climbs, in units at size 1. */
const HALF = 82;
const RISE = 38;
/** How far its foot stands up the picture from the pond's front. */
const FOOT = 13;
/** How deep the walk is, seen from here. */
const DEEP = 13;
const RAIL = 15;
/** How tall it stands upside down in the water, seen from so high. */
const MIRROR = 0.5;
/** Where the arch opens and closes along it, and how high it is. */
const ARCH = { from: 0.17, to: 0.83, high: 31 } as const;

export function drumBridge(c: Ctx, s: Stand) {
  const at = (x: number, up: number): P => [s.x + x * s.k, s.y - up * s.k];
  const climb = (t: number) => FOOT + Math.sin(t * Math.PI) * RISE;
  const near = (t: number, up = 0) => at(-HALF + 2 * HALF * t, climb(t) + up);
  const far = (t: number, up = 0) =>
    at((-HALF + 2 * HALF * t) * 0.94, climb(t) + DEEP + up);
  const under = (t: number): P => {
    const a = (t - ARCH.from) / (ARCH.to - ARCH.from);
    const open = a > 0 && a < 1 ? Math.sin(a * Math.PI) ** 0.8 : 0;
    return at(-HALF + 2 * HALF * t, FOOT - 7 + open * ARCH.high);
  };
  /** Points along `edge` between two spots of it. */
  const along = (edge: (t: number) => P, a: number, b: number, n = 24) =>
    Array.from({ length: n + 1 }, (_, i) => edge(a + ((b - a) * i) / n));

  // Its shade on the grass, east of each foot as every other thing's.
  castShade(c, (g) => {
    for (const foot of [-HALF, HALF]) {
      const [x, y] = at(foot + 9, FOOT - 4);
      g.beginPath();
      g.ellipse(x, y, 22 * s.k, 6 * s.k, 0, 0, Math.PI * 2);
      g.fill();
    }
  });
  brook(c, s, () => {
    // The arch's own shade on the water under it, and the bridge upside
    // down in the pool before it.
    trace(c, [
      ...along(under, ARCH.from, ARCH.to),
      ...along((t) => at(-HALF + 2 * HALF * t, FOOT - 9), ARCH.to, ARCH.from),
    ]);
    c.fillStyle = css(GARDEN.waterDeep, 0.7);
    c.fill();
    const mirrored = ([x, y]: P): P => {
      const line = s.y - (FOOT - 7) * s.k;
      return [x, line + (line - y) * MIRROR];
    };
    trace(c, [
      ...along(near, 0, 1).map(mirrored),
      ...along(under, 1, 0).map(mirrored),
    ]);
    c.fillStyle = css(GARDEN.stoneShade, 0.42);
    c.fill();
  });

  const rail = (edge: (t: number, up?: number) => P, seed: number) => {
    const posts = 7;
    for (let i = 0; i < posts; i++) {
      const [x, y] = edge(0.03 + (i / (posts - 1)) * 0.94);
      const half = (i % (posts - 1) ? 1.7 : 2.6) * s.k,
        tall = (RAIL + (i % (posts - 1) ? 2 : 5)) * s.k;
      stoneBlock(
        c,
        [
          [x - half, y - tall],
          [x + half, y - tall],
          [x + half, y + 1],
          [x - half, y + 1],
        ],
        seed + i,
        0.08,
        0.04,
        1.1,
      );
    }
    stoneBlock(
      c,
      [
        ...along((t) => edge(t, RAIL), 0.03, 0.97),
        ...along((t) => edge(t, RAIL - 3.6), 0.97, 0.03),
      ],
      seed + 20,
      0.24,
      0.02,
      1.1,
    );
  };

  rail(far, s.seed + 60);
  // The walk: slabs across it, the moon on them.
  const slabs = 16;
  for (let i = 0; i < slabs; i++) {
    const a = i / slabs,
      b = (i + 1) / slabs;
    stoneBlock(c, [far(a), far(b), near(b), near(a)], s.seed + i, 0.2, 0.05, 1);
  }
  // Its near face, the arch's stones wedged round the opening.
  const stones = 15;
  for (let i = 0; i < stones; i++) {
    const a = i / stones,
      b = (i + 1) / stones;
    stoneBlock(
      c,
      [near(a), near(b), under(b), under(a)],
      s.seed + 30 + i,
      -0.14,
      0.12,
      1.1,
    );
  }
  // The arch's lip, so the opening reads as cut through.
  c.beginPath();
  for (const [x, y] of along(under, ARCH.from, ARCH.to)) c.lineTo(x, y);
  ink(c, 2.4, 0.6);
  rail(near, s.seed + 90);
}
