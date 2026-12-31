/** Mossloth's rain cap, a big leaf that landed on its head, as the game draws
 *  it (rainy-day/props/leaf-hat.ts), worn: 0 is the middle of the skull. */
import { along, curve, insideOut, rod, sheet, type Spot } from "../engine/mesh";
import type { Look, Mark, Piece, Thing } from "../engine/thing";
import {
  HEAD_UNIT,
  ringOf,
  roundHead,
  skullAt,
  smoothly,
  worn,
  type Slid,
} from "./head";

const LEAF: Look = {
    ...{ flat: "#5cb54a", shade: "#2f7d3a", light: "#a2da92" },
    ...{ shadeAt: 0.32, lightAt: 0.96, soft: 0.5 },
  },
  UNDER: Look = { flat: "#3f8f42", shade: "#2a6a37" },
  VEIN = { deep: "#37873b", light: "#b4e0a4" } as const,
  INK = "#46351f";
/** Its middle, where the stem comes out, and how thick it is. */
const TOP = 51,
  THICK = 0.9,
  ROUND = 144;
/** How low its edge hangs: over the brow, over its left ear (its tip), at the
 *  nape, on its right; and how it waves. */
const HANGS = [
    [0, 25],
    [0.5, 13.5],
    [1, 20.6],
    [1.5, 21],
    [2, 25],
  ] as const,
  WAVES = 12,
  WAVE = 1.5;
function edgeAt(a: number) {
  const way = a / Math.PI,
    i = Math.min(3, Math.floor(way / 0.5)),
    k = (1 - Math.cos(((way - HANGS[i][0]) / 0.5) * Math.PI)) / 2;
  return (
    HANGS[i][1] +
    (HANGS[i + 1][1] - HANGS[i][1]) * k +
    WAVE * Math.cos(WAVES * a)
  );
}
/** A low dome, broader than the skull and clear of it. */
const DOME = [
  ...([
    [TOP, 0],
    [50.3, 9],
    [47.6, 17.5],
    [43, 25.5],
  ] as const),
  ...([
    [36.5, 31],
    [29, 34.5],
    [21, 38.5],
    [11, 43],
  ] as const),
] as const;
/** `k` out from its middle to its edge; its cloth ripples more the further. */
function onLeaf(a: number, k: number, under = 0): Spot {
  const y = TOP - (TOP - edgeAt(a)) * k ** 1.7,
    half = Math.max(skullAt(y) + 2.3, smoothly(DOME, y));
  return roundHead(
    a,
    k ? half - under + 0.4 * k ** 3 * Math.cos(WAVES * a) : 0,
    y - (k < 0.6 ? under : 0),
  );
}
const ring = (k: number, under = 0) =>
  ringOf(ROUND, (a) => onLeaf(a, k, under));
/** Each ends in a point of its edge. */
const VEINS = along(8, (k) => k * 7).map(
  (i) => (Math.round((i * WAVES) / 8) / WAVES) * 2 * Math.PI,
);
const veins: Mark[] = VEINS.flatMap((a) => {
  const line = along(22, (k) => onLeaf(a, 0.1 + 0.83 * k));
  return [
    { on: "leaf", line, color: VEIN.deep, wide: 2.6, much: 0.6 },
    { on: "leaf", line, color: VEIN.light, wide: 1.1, much: 0.9 },
  ];
});
const pieces: Piece[] = [
  {
    ...{ name: "leaf", look: { ...LEAF, inside: UNDER.flat } },
    mesh: insideOut(
      sheet(
        [...along(28, (k) => ring(k)), ...along(24, (k) => ring(1 - k, THICK))],
        true,
      ),
    ),
  },
  {
    ...{ name: "stem", look: { ...LEAF, shadeAt: -0.1 } },
    mesh: rod(
      along(
        18,
        curve<Spot>(
          [0, 49.5, 0],
          [0.4, 56, 0],
          [2.4, 60, -1.8],
          [7.6, 62, -5.6],
        ),
      ),
      (k) => 2.1 - 0.35 * Math.sin(k * Math.PI),
    ),
  },
];
export const leafCap: Thing = {
  ...{ unit: HEAD_UNIT, pieces, marks: veins },
  ink: { color: INK, wide: 1.45, inner: 1.1 },
  weight: [0, 34, 0],
  grips: {
    ...{ skull: [0, 0, 0], stem: [5, 61, -3.6], tip: onLeaf(Math.PI / 2, 1) },
    brow: onLeaf(0, 1),
  },
};
/** On its head, slid so far (things/head.ts). */
export const leafCapWorn = (slid?: Slid) =>
  worn(leafCap, (a) => onLeaf(a, 1), slid);
