/**
 * The lie of the land at the brook: numbers only. The camera looks along it,
 * over the bridge, toward the low sun; everything on its ground narrows to one
 * spot of the eye line. Its units are the woods'.
 */
import { ease, mix } from "../engine/time";
import { EYE_LINE } from "./woods-ground";

/** Where the camera stands along the road: what goes straight away from it
 *  narrows to here. */
export const AHEAD_X = 1540;
/** The sun, low in the gap between two hills. */
export const SUN = { x: 1619, y: 455, r: 15 } as const;

/** A spot on the ground: so many champions to the right, where a champion
 *  would be `tall`; and so many champions above it. */
export const spot = (across: number, tall: number, up = 0) =>
  [AHEAD_X + across * tall, EYE_LINE + (1 - up) * tall] as const;

/** The deck: from its far edge to its near one, by a champion's height there,
 *  and half as long as it is across the picture, in champions. */
export const DECK = { far: 164, near: 302, half: 0.92 } as const;
/** The water lies this much lower than the road, in champions; up in the
 *  meadow it runs nearly level with the grass. */
export const DROP = 0.38;
export const SHALLOW = 0.07;
export const dropAt = (tall: number) =>
  mix(SHALLOW, DROP, ease(tall, 70, DECK.far));

/** How far off its straight line the brook runs, by how tall a champion there
 *  would be: it winds down from the hills. */
const WINDS = [
  [5, -6],
  [9, -16],
  [22, 34],
  [58, 92],
  [110, 38],
  [160, 0],
] as const;
export function middleAt(tall: number) {
  const next = WINDS.findIndex(([at]) => at >= tall);
  if (next < 0) return AHEAD_X;
  if (next === 0) return AHEAD_X + WINDS[0][1];
  const [a, from] = WINDS[next - 1],
    [b, to] = WINDS[next],
    k = (1 - Math.cos((Math.PI * (tall - a)) / (b - a))) / 2;
  return AHEAD_X + from + (to - from) * k;
}
/** Where the brook begins to be seen, and the nearest of it. */
export const BROOK = { from: WINDS[0][0], to: 640 } as const;
/** Its two edges, from far to near: the turf's, or the water's under it. */
export function edgesOf(what: "turf" | "water") {
  const left: [number, number][] = [],
    right: [number, number][] = [];
  for (let tall = BROOK.from; tall <= BROOK.to; tall *= 1.02) {
    // Worn by the water, but built straight at the bridge.
    const worn =
      tall > DECK.far * 0.96 && tall < DECK.near * 1.02
        ? 0
        : 0.05 * Math.sin(Math.log(tall) * 21) +
          0.03 * Math.sin(Math.log(tall) * 47);
    const y = EYE_LINE + (1 + (what === "water" ? dropAt(tall) : 0)) * tall,
      mid = middleAt(tall);
    left.push([mid - (DECK.half + worn) * tall, y]);
    right.push([mid + (DECK.half - worn * 0.8) * tall, y]);
  }
  return [...left, ...right.reverse()];
}
