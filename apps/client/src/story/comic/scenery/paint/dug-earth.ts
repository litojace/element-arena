/**
 * Earth dug out in a hurry, heaped on the near side of a hole in the road
 * (the finale's panel 3): who jumps in goes down behind it. Lit from the
 * west, as all the Vale is. A prop.
 */
import {
  clamp01,
  fbm,
  grain,
  ink,
  mix,
  rng,
  tone,
  trace,
  valueNoise,
  type Ctx,
} from "./brush";
import { rubble } from "./crystals";
import { VALE } from "./palette";

export const DUG_EARTH_SIZE = { w: 1200, h: 420 } as const;

const { w: W, h: H } = DUG_EARTH_SIZE;
const FOOT = H - 46;
/** Two throws of it, one over the other, as two dug: middle, half width, height. */
const HEAPS = [
  { x: 470, half: 420, tall: 236 },
  { x: 790, half: 360, tall: 176 },
] as const;

/** How high the earth stands at `x`, over its foot: loose, so rounded. */
const high = (x: number) => {
  let sum = 0;
  for (const { x: mid, half, tall } of HEAPS) {
    const k = clamp01(1 - Math.abs(x - mid) / half);
    const dome = tall * k * k * (3 - 2 * k);
    sum = Math.hypot(sum, dome * (0.72 + 0.28 * k));
  }
  const rough =
    (fbm(x / 60, 3, 71, 3) - 0.5) * 34 + (fbm(x / 14, 5, 77, 2) - 0.5) * 16;
  return Math.max(0, sum + rough * clamp01(sum / 70));
};

const outline = () => {
  const top: [number, number][] = [];
  for (let x = 60; x <= W - 60; x += 8) top.push([x, FOOT - high(x)]);
  // Its foot bulges toward us.
  for (let x = W - 60; x >= 60; x -= 24) {
    const u = (x - W / 2) / (W / 2 - 60);
    top.push([x, FOOT + 30 * (1 - u * u) + (fbm(x / 40, 9, 72, 2) - 0.5) * 12]);
  }
  return top;
};

export function dugEarth(c: Ctx) {
  const shape = outline();
  trace(c, shape);
  grain(c, { x: 0, y: 0, w: W, h: H }, 1.5, (x, y) => {
    const tall = high(x) || 1;
    const up = clamp01((FOOT - y) / tall);
    // Which way its side faces: the west is lit.
    const slope = (high(x + 60) - high(x - 60)) / 120;
    const slid = fbm(x / 40 + y / 60, y / 70, 73, 3) - 0.5;
    const lump = fbm(x / 22, y / 17, 74, 4) - 0.5;
    const light = clamp01(
      0.62 + slope * 0.42 + up * 0.2 + slid * 0.5 + lump * 0.7,
    );
    const col = mix(VALE.soilDeep, mix(VALE.soil, VALE.road, 0.3), light);
    return [...tone(col, (valueNoise(x / 2, y / 2, 75) - 0.5) * 0.18), 255];
  });
  trace(c, shape);
  ink(c, 2.2, 0.7);
  // Lumps in it, and what rolled off.
  const r = rng(76);
  const lump = (x: number, y: number, s: number, seed: number) =>
    rubble(c, x, y, s, seed, {
      lit: tone(mix(VALE.soil, VALE.road, 0.35), 0.1),
      shade: VALE.soilDeep,
    });
  for (let i = 0; i < 46; i++) {
    const x = 90 + r() * (W - 180);
    lump(x, FOOT - high(x) * r() ** 0.7, 5 + r() ** 2 * 20, 300 + i);
  }
  for (let i = 0; i < 24; i++)
    lump(30 + r() * (W - 60), FOOT + 8 + r() * 30, 4 + r() * 9, 360 + i);
}
