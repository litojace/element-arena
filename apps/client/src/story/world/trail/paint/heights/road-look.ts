/**
 * What the Heights' road is made of: the dock's planks at its start, then
 * pale flagstones set in the turf of each stone. Between the stones it is a
 * bridge (ways.ts), not a road.
 */
import {
  clamp01,
  fbm,
  hash01,
  mix,
  tone,
  valueNoise,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { HEIGHTS } from "../../../../comic/scenery/paint/heights-light";
import { blossom } from "./blossom";
import type { RoadLook } from "../trail-road";

const BOARD = 17;

/** A deck's planks, laid across the way. */
export function planksAt(x: number, y: number): RGB {
  const n = Math.floor(x / BOARD),
    into = x - n * BOARD;
  if (into < 1.5) return HEIGHTS.woodDeep;
  const streak = fbm(into / 2.6 + n * 7, y / 24, 92, 3) - 0.5;
  return tone(
    mix(HEIGHTS.wood, HEIGHTS.woodLit, 0.2 + hash01(n, 4) * 0.5),
    streak * 0.36 + (into < 3.2 ? 0.14 : 0),
  );
}

/** How wide a flagstone is, and how deep as the ground recedes. */
const FLAG = { w: 31, h: 14 } as const;

/** The flagstone at a point: how far in from its edge, and its own number. */
function flagUnder(x: number, y: number) {
  const u = x / FLAG.w,
    v = y / FLAG.h;
  let near = Infinity,
    next = Infinity,
    id = 0;
  for (let i = Math.floor(u) - 1; i <= Math.floor(u) + 1; i++)
    for (let j = Math.floor(v) - 1; j <= Math.floor(v) + 1; j++) {
      const d = Math.hypot(
        u - i - 0.5 - (hash01(i, j + 71) - 0.5) * 0.62,
        v - j - 0.5 - (hash01(i + 37, j) - 0.5) * 0.62,
      );
      if (d < near) {
        next = near;
        near = d;
        id = hash01(i, j + 5);
      } else if (d < next) next = d;
    }
  return { edge: next - near, id };
}

/** Worn flagstones, no two of one shape, the turf come up between them. */
function flagsAt(s: number, x: number, y: number): RGB {
  const wavy = (fbm(x / 9, y / 9, 41, 2) - 0.5) * 3;
  const { edge, id } = flagUnder(x + wavy, y + wavy);
  const worn = clamp01(0.75 - Math.abs(s)) * 0.2;
  let col = tone(HEIGHTS.path, (id - 0.62) * 0.26 + worn);
  col = tone(col, (fbm(x / 8, y / 4, 43, 2) - 0.5) * 0.2);
  const joint = mix(
    HEIGHTS.pathDeep,
    HEIGHTS.turfDeep,
    0.35 + Math.abs(s) * 0.4,
  );
  if (edge < 0.16) col = mix(joint, col, clamp01(edge / 0.16) ** 1.6);
  // The turf creeps over its sides.
  const grown = clamp01((Math.abs(s) - 0.55) * 2.6) * fbm(x / 12, y / 7, 44, 3);
  return mix(col, HEIGHTS.turf, clamp01(grown * 2.8 - 0.5));
}

const grainy = (col: RGB, x: number, y: number) =>
  tone(col, (valueNoise(x / 1.6, y / 1.6, 614) - 0.5) * 0.1);

/** The dock's planks, out over the cloud. */
export const DOCK_WAY: RoadLook = {
  base: HEIGHTS.wood,
  shade: HEIGHTS.plumDeep,
  wear: 1.5,
  side: { deep: 9, colours: [{ from: 0, colour: HEIGHTS.woodDeep }] },
  at: (_s, x, y) => grainy(planksAt(x, y), x, y),
  litter: () => {},
};

/** The flagged path over a stone's turf. */
export const FLAG_WAY: RoadLook = {
  base: HEIGHTS.path,
  shade: HEIGHTS.turfDeep,
  wear: 9,
  at: (s, x, y) => grainy(flagsAt(s, x, y), x, y),
  litter: blossom,
};
