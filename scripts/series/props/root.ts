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
  [108, -122, 15],
  [101, -100, 14],
  [112, -80, 13],
  [96, -62, 12.5],
  [68, -54, 12],
  [54, -40, 10.5],
  [50, -26, 8],
];
/** Up out of the road and down into it again. */
const HOOP: readonly Point[] = [
  [36, 10, 9.4],
  [33, -8, 9.6],
  [19, -23, 10],
  [-1, -27, 10.4],
  [-21, -21, 10],
  [-34, -4, 9.4],
  [-37, 14, 9],
];
/** And once more, by its tip. */
const TIP: readonly Point[] = [
  [-60, 30, 6.4],
  [-74, 27, 7.4],
  [-90, 35, 6],
  [-108, 37, 4],
  [-122, 46, 1.6],
];
const BARK = "#7d5231";

const moved = (spine: readonly Point[], dx: number, dy: number, k: number) =>
  spine.map(([x, y, half]): Point => [
    x + half * dx,
    y + half * dy,
    Math.max(0.6, half * k),
  ]);
/** One length of it: round, lit from above, its bark across it. */
const length = (spine: readonly Point[], rings: number) =>
  `<path d="${ribbon(spine)}" fill="${BARK}"/>
<path d="${ribbon(moved(spine, 0.1, 0.46, 0.44))}" fill="${INK}" opacity=".22"/>
<path d="${ribbon(moved(spine, -0.12, -0.46, 0.2))}" fill="#fff" opacity=".28"/>
<path d="${bars(alongSpine(spine, rings, [0.1, 0.9]), 0.4)}" fill="none" ${K} stroke-width="1.8" stroke-opacity=".32" stroke-linecap="round"/>
<path d="${ribbonEdge(spine, [0, 0])}" fill="none" ${K} stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
/** The earth it has pushed up where it goes in, a few crumbs round it. */
const mound = (x: number, y: number, r: number) =>
  `<path d="M${x - r} ${y + 3}C${x - r * 0.8} ${y - 5} ${x - r * 0.3} ${y - 8} ${x} ${y - 6}C${x + r * 0.4} ${y - 9} ${x + r * 0.8} ${y - 4} ${x + r} ${y + 3}C${x + r * 0.5} ${y + 8} ${x - r * 0.5} ${y + 8} ${x - r} ${y + 3}Z" fill="#b08a5c" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M${x - r * 0.6} ${y}q${r * 0.3} -5 ${r * 0.7} -3" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2.2" stroke-linecap="round"/><circle cx="${x + r + 5}" cy="${y + 5}" r="2.6" fill="#b08a5c" ${K} stroke-width="2"/><circle cx="${x - r - 4}" cy="${y + 7}" r="1.8" fill="#b08a5c" ${K} stroke-width="1.8"/>`;
const shadeOf = (spine: readonly Point[]) =>
  `<path d="${ribbon(moved(spine, -0.3, 0.75, 1))}" fill="${INK}" opacity=".2"/>`;
const moss = `<path d="M92 -108C100 -120 118 -116 118 -104C112 -96 96 -98 92 -108Z" fill="#7f9b45" ${K} stroke-width="2.6" stroke-linejoin="round"/>`;
/** All that lies under a foot. */
const underArt = `${shadeOf(RIDGE)}${shadeOf(TIP)}<ellipse cx="-2" cy="14" rx="44" ry="8" fill="${INK}" opacity=".26"/>
${length(RIDGE, 7)}${moss}${mound(50, -20, 15)}${length(TIP, 4)}${mound(-59, 32, 11)}`;
/** What closes over it. */
const hoopArt = `${length(HOOP, 9)}${mound(37, 14, 14)}${mound(-38, 18, 14)}`;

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
