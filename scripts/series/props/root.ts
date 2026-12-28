/**
 * The root over the road: it leaves a pine's foot, dives at the road's edge
 * and comes up in the road's middle in one round hoop, right where a toe
 * goes. Drawn about the hoop's middle on the ground (0, 0), in den units; the
 * pine stands up and to the right.
 */
import { INK, K, thinInk } from "../../../apps/client/src/lobby-dens/kit";
import {
  alongSpine,
  bars,
  ribbon,
  ribbonEdge,
} from "../../../apps/client/src/champion-redesign/kit";
import { paintProp, put } from "../engine/paint";

type Point = readonly [x: number, y: number, half: number];
/** From the pine's foot, over the grass, and into the road's far edge. */
const RIDGE: readonly Point[] = [
  [112, -122, 16],
  [106, -100, 15.5],
  [116, -78, 14.5],
  [108, -56, 13.5],
  [90, -36, 12.5],
  [74, -18, 11.5],
  [60, 0, 9.5],
  [51, 11, 7.5],
];
/** Up out of the road and down into it again. */
const HOOP: readonly Point[] = [
  [47, 17, 8.6],
  [38, 1, 9.4],
  [22, -14, 10],
  [1, -20, 10.2],
  [-20, -14, 9.8],
  [-37, 2, 9],
  [-48, 19, 8],
];
/** And once more, by its tip. */
const TIP: readonly Point[] = [
  [-62, 28, 6.4],
  [-78, 26, 7.4],
  [-95, 34, 6],
  [-113, 36, 4],
  [-128, 45, 1.6],
];
const BARK = "#7d5231";

const moved = (spine: readonly Point[], dx: number, dy: number, k: number) =>
  spine.map(([x, y, half]): Point => [
    x + half * dx,
    y + half * dy,
    Math.max(0.6, half * k),
  ]);
/** One length of it: round, lit from above, its bark across it; with no line
 *  where it is `open`, so many points of it, to run on into the trunk. */
const length = (spine: readonly Point[], rings: number, open = 0) =>
  `<path d="${ribbon(spine)}" fill="${BARK}"/>
<path d="${ribbon(moved(spine, 0.1, 0.46, 0.44))}" fill="${INK}" opacity=".22"/>
<path d="${ribbon(moved(spine, -0.12, -0.46, 0.2))}" fill="#fff" opacity=".28"/>
<path d="${bars(alongSpine(spine, rings, [0.1, 0.9]), 0.4)}" fill="none" ${K} stroke-width="1.8" stroke-opacity=".32" stroke-linecap="round"/>
<path d="${ribbonEdge(spine, [open, open])}" fill="none" ${K} stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
/** The earth it has pushed up where it goes in, a few crumbs round it. */
const mound = (x: number, y: number, r: number) =>
  `<path d="M${x - r} ${y + 3}C${x - r * 0.8} ${y - 5} ${x - r * 0.3} ${y - 8} ${x} ${y - 6}C${x + r * 0.4} ${y - 9} ${x + r * 0.8} ${y - 4} ${x + r} ${y + 3}C${x + r * 0.5} ${y + 8} ${x - r * 0.5} ${y + 8} ${x - r} ${y + 3}Z" fill="#b08a5c" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M${x - r * 0.6} ${y}q${r * 0.3} -5 ${r * 0.7} -3" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2.2" stroke-linecap="round"/><circle cx="${x + r + 5}" cy="${y + 5}" r="2.6" fill="#b08a5c" ${K} stroke-width="2"/><circle cx="${x - r - 4}" cy="${y + 7}" r="1.8" fill="#b08a5c" ${K} stroke-width="1.8"/>`;
const shadeOf = (spine: readonly Point[]) =>
  `<path d="${ribbon(moved(spine, -0.3, 0.75, 1))}" fill="${INK}" opacity=".2"/>`;
const moss = `<path d="M90 -112C94 -124 106 -122 112 -128C122 -128 131 -120 132 -111C126 -103 119 -108 113 -104C106 -100 95 -102 90 -112Z" fill="#7f9b45" ${K} stroke-width="2.6" stroke-linejoin="round"/>`;
/** All that lies under a foot. */
const underArt = `${shadeOf(RIDGE)}${shadeOf(TIP)}<ellipse cx="-2" cy="14" rx="44" ry="8" fill="${INK}" opacity=".26"/>
${length(RIDGE, 7, 1)}${moss}${mound(56, 13, 13)}${length(TIP, 4)}${mound(-62, 30, 11)}`;
/** What closes over it. */
const hoopArt = `${length(HOOP, 9)}${mound(48, 21, 17)}${mound(-49, 23, 16)}`;

export async function paintRoot() {
  const [under, hoop] = await Promise.all([
    paintProp("root", thinInk(underArt), 6),
    paintProp("root's hoop", thinInk(hoopArt), 6),
  ]);
  return {
    under: (c: CanvasRenderingContext2D) => put(c, under),
    hoop: (c: CanvasRenderingContext2D) => put(c, hoop),
  };
}
