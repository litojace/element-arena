// The cloud it lies in: big and small billows, heaped higher as it turns to
// storm. The moon is set down into it, so it is laid in two halves.
import type { Field } from "../sculpt/field";
import { vec, type View } from "../kit/view";
import type { Part } from "../sculpt/scene";
import { lumps, type Lump } from "../sculpt/shapes";
import { finishes, type Stuff } from "./palette";

export type Chapter = 1 | 2 | 3;
export const CHAPTERS: Chapter[] = [1, 2, 3];
/** The cloud is calm, and darkens, till it heaps up into a storm. */
export type Weather = "calm" | "storm";
export const WEATHERS: Weather[] = ["calm", "storm"];
type Billow = [x: number, y: number, z: number, r: number];
/** A few big billows, smaller ones caught between them, no two alike. */
const BILLOWS: Billow[] = [
  // Before the moon, low: its mouth is over them.
  [-82, 23, 42, 31],
  [-47, 13, 62, 19],
  [-10, 18, 62, 28],
  [24, 10, 70, 15],
  [47, 14, 58, 21],
  [84, 25, 38, 34],
  // Its two ends.
  [-120, 18, 6, 24],
  [-128, 12, -12, 16],
  [-106, 40, -8, 23],
  [122, 14, 10, 19],
  [135, 10, -4, 14],
  [108, 38, -10, 26],
  // Behind.
  [-66, 32, -42, 32],
  [-22, 24, -58, 24],
  [28, 32, -54, 34],
  [74, 24, -44, 24],
  // What it lies on.
  [-52, 16, 2, 40],
  [0, 14, 0, 42],
  [54, 16, 2, 40],
];
/** What the storm heaps on top, at its ends. */
const HEAPED: Billow[] = [
  [-126, 46, -4, 21],
  [-100, 60, -16, 17],
  [126, 40, -2, 18],
  [106, 64, -14, 22],
];
/** The storm's billows are this much larger. */
const SWOLLEN = 1.07;
const heap = (weather: Weather): Lump[] =>
  (weather === "storm" ? [...BILLOWS, ...HEAPED] : BILLOWS).map(
    ([x, y, z, r], id) => ({
      at: vec(x, y, z),
      r: weather === "storm" ? r * SWOLLEN : r,
      id,
    }),
  );
/** It lies flat on the floor, rounded where it meets it. */
const FLAT = 6,
  EDGE = 12;
const flattened =
  (field: Field): Field =>
  (x, y, z) => {
    const d = field(x, y, z),
      under = FLAT - y,
      h = Math.max(EDGE - Math.abs(d - under), 0) / EDGE;
    return Math.max(d, under) + h * h * EDGE * 0.25;
  };
const MELT = 7;
const part = (list: Lump[], weather: Weather, m: Stuff): Part => {
  const finish = finishes(m).cloud[weather];
  return {
    // One name: no pen between its halves.
    name: "cloud",
    field: flattened(lumps(list, MELT).field),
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
