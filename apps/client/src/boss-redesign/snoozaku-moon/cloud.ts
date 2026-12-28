// The cloud it lies in: one ring of round lumps, heaped higher as it turns to
// storm. The moon is set down into it, so it is laid in two halves.
import { seeded } from "../kit/color";
import { vec, type View } from "../kit/view";
import type { Part } from "../sculpt/scene";
import { lumps, type Lump } from "../sculpt/shapes";
import { finishes, type Stuff } from "./palette";

export type Chapter = 1 | 2 | 3;
export const CHAPTERS: Chapter[] = [1, 2, 3];
/** The cloud is calm, and darkens, till it heaps up into a storm. */
export type Weather = "calm" | "storm";
export const WEATHERS: Weather[] = ["calm", "storm"];
/** How far out it reaches, to its sides and to us. */
const WIDE = 120,
  DEEP = 72;
/** Its rings, from the rim in: how many lumps, how far out, how much larger,
 * how much higher. */
const RINGS: [count: number, out: number, more: number, up: number][] = [
  [17, 1, 0, 0],
  [15, 0.8, 1, 13],
  [9, 0.4, 3, 8],
];
/** How the storm heaps it: how much higher at its ends, how much larger. */
const HEAPED: Record<Weather, { rise: number; swell: number }> = {
  calm: { rise: 0, swell: 0 },
  storm: { rise: 20, swell: 3 },
};
function heap(weather: Weather): Lump[] {
  const rand = seeded(11),
    { rise, swell } = HEAPED[weather];
  return RINGS.flatMap(([count, out, more, up], ring) =>
    Array.from({ length: count }, (_, i): Lump => {
      const a = ((i + ring * 0.5) / count) * Math.PI * 2,
        end = Math.abs(Math.cos(a)) ** 3 * out,
        high = rand(),
        size = rand();
      return {
        at: vec(
          Math.cos(a) * WIDE * out,
          13 + up + high * 7 + (17 + rise * (i % 2 ? 1 : 0.35)) * end,
          Math.sin(a) * DEEP * out,
        ),
        r: 14 + size * 11 + more + swell,
        id: ring * 100 + i,
      };
    }),
  );
}
const MELT = 7;
const part = (list: Lump[], weather: Weather, m: Stuff): Part => {
  const finish = finishes(m).cloud[weather];
  return {
    // One name: no pen between its halves.
    name: "cloud",
    field: lumps(list, MELT).field,
    paint: (h) => finish(h, 0.05),
    ink: m.nightPen,
    fold: 6,
  };
};
export const cloud = (weather: Weather, m: Stuff) =>
  part(heap(weather), weather, m);
/** The half of it nearer to us than the moon's middle, and the other. */
export function halves(view: View, weather: Weather, m: Stuff) {
  const list = heap(weather),
    isNear = (l: Lump) => view.turn(vec(l.at.x, 0, l.at.z)).z > -8;
  return {
    near: part(list.filter(isNear), weather, m),
    far: part(
      list.filter((l) => !isNear(l)),
      weather,
      m,
    ),
  };
}
