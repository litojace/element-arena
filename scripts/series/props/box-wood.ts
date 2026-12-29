/**
 * The box's bare wood, each side drawn flat, once: three planks high all round,
 * nailed at its corners, a lid of two boards. No side but the front says
 * anything. Drawn about the middle of its foot, like the front (box.ts).
 */
import { INK, K, thinInk } from "../../../apps/client/src/lobby-dens/kit";
import { paintProp, rasterize } from "../engine/paint";
import { BOX, ROPE } from "./box-size";

const DENSE = 10;
const { tall, lid, over } = BOX;
/** Half as wide as each side is: across the front, and from front to back. */
const HALF = { long: BOX.half, short: BOX.deep / 2 } as const;

/** What one board tells from the next. */
interface Grain {
  /** Thin lines along the wood. */
  lines: string;
  knots: readonly (readonly [x: number, y: number])[];
}
/** How high its middle plank begins and ends. */
export const PLANK_SEAMS = [20, 39] as const;
const GRAIN = {
  front: {
    lines:
      "M-46 -50c16 2 30-2 44 0M10 -47c12 2 22 0 34 1M-44 -30c10-2 22 2 34 0M14 -28c10 2 18-1 30 0M-40 -10c14 2 26-2 42 0M16 -8c8 1 18-1 26 0",
    knots: [
      [-27.6, -29],
      [-1, -10],
    ],
  },
  back: {
    lines:
      "M-34 -51c20-2 34 2 52 0M22 -45c6 1 10 0 14 0M-36 -33c14 2 26-1 38 1M8 -27c10-2 18 1 28 0M-34 -13c8-2 16 1 26 0M0 -8c12 2 22-2 36 0",
    knots: [
      [14, -49],
      [-18, -30],
      [27, -11],
    ],
  },
  right: {
    lines:
      "M-36 -50c14 2 26-2 40 0M12 -45c8 1 14-1 22 0M-34 -28c18-2 30 2 48 0M-36 -11c10 2 20-1 32 1M8 -8c10-1 18 1 27 0",
    knots: [
      [22, -30],
      [-14, -12],
    ],
  },
  left: {
    lines:
      "M-35 -46c10-2 20 1 30 0M4 -51c12 2 20-1 31 0M-30 -32c16 2 34-2 62 0M-34 -9c18-2 30 2 42 0M18 -13c6 1 11 0 16 0",
    knots: [
      [-20, -49],
      [8, -29],
    ],
  },
} satisfies Record<string, Grain>;

const linesOf = ({ lines, knots }: Grain) =>
  `<path d="${lines}" fill="none" ${K} stroke-width="1.6" stroke-opacity=".32" stroke-linecap="round"/>
<path d="${knots.map(([x, y]) => `M${x - 3.4} ${y}a3.4 2.4 0 1 0 6.8 0a3.4 2.4 0 1 0-6.8 0`).join("")}" fill="none" ${K} stroke-width="1.6" stroke-opacity=".45"/>`;
/** Heads of nails, each with its glint. */
const nails = (at: readonly (readonly [x: number, y: number])[]) =>
  at
    .map(
      ([x, y]) =>
        `<circle cx="${x}" cy="${y}" r="1.3" fill="#5d3c22" ${K} stroke-width="1.2"/><circle cx="${x - 0.4}" cy="${y - 0.5}" r=".45" fill="#e6c08c"/>`,
    )
    .join("");
/** Three planks high, `half` as wide to each side, the lid's shade on top. */
const planks = (half: number, grain: Grain, nailed = "") =>
  `<rect x="${-half}" y="${-tall}" width="${half * 2}" height="${tall}" fill="#b27a45" ${K} stroke-width="3.6" stroke-linejoin="round"/>
<path d="${PLANK_SEAMS.map((up) => `M${-half} ${-up}h${half * 2}`).join("")}" ${K} stroke-width="2.6" stroke-opacity=".75"/>
<path d="${[-58, -39, -20].map((y) => `M${-half + 3} ${y + 3}h${half * 2 - 6}`).join("")}" stroke="#fff" stroke-opacity=".3" stroke-width="1.6"/>
${linesOf(grain)}${nailed}
<path d="M${-half} -5h${half * 2}v5h${-half * 2}Z" fill="${INK}" opacity=".16"/><path d="M${-half} ${-tall + 0.8}h${half * 2}" ${K} stroke-width="2.4" stroke-opacity=".5"/>`;
const CORNER_NAILS = [-1, 1].flatMap((side) =>
  [-52, -44, -33.5, -25.5, -14.5, -7].map(
    (y) => [side * (HALF.short - 3.6), y] as const,
  ),
);
/** The lid's edge on one side. */
const rim = (half: number, line: string) => {
  const out = half + over;
  return `<rect x="${-out}" y="${-lid}" width="${out * 2}" height="${lid}" rx="1.5" fill="#a56d3a" ${K} stroke-width="3.6"/>
<path d="M${-out + 3} ${-lid + 3}h${out * 2 - 6}" stroke="#fff" stroke-opacity=".32" stroke-width="1.8"/>
<path d="${line}" fill="none" ${K} stroke-width="1.5" stroke-opacity=".35" stroke-linecap="round"/>`;
};
/** Between the boards of what lies flat, from its middle. Their lines are drawn
 *  as it is seen (box-in-view.ts): on a lid seen from the side a painted one
 *  is thinner than a hair. */
export const SEAMS = { top: [0], foot: [-22, 0, 22] } as const;
/** A side that lies flat, of boards along the box: `out` over each edge. */
const boards = (
  out: number,
  color: string,
  seams: readonly number[],
  grain: Grain,
  nailed: string,
) => {
  const wide = HALF.long + out,
    deep = HALF.short + out;
  return `<rect x="${-wide}" y="${-deep}" width="${wide * 2}" height="${deep * 2}" fill="${color}" ${K} stroke-width="3.2" stroke-linejoin="round"/>
<path d="${[-deep, ...seams].map((y) => `M${-wide + 4} ${y + 3}h${wide * 2 - 8}`).join("")}" stroke="#fff" stroke-opacity=".26" stroke-width="1.6"/>
${linesOf(grain)}${nailed}`;
};
const LID_GRAIN: Grain = {
  lines:
    "M-34 -36c18 3 34-3 60 0M-48 -25c10 1 12 0 20 0M-30 -14c22-3 40 3 64 0M-34 11c16 3 30-2 48 0M22 17c6 1 10 0 14 0M-30 27c22-3 40 3 62 0M-34 39c10 1 18-1 26 0",
  knots: [
    [-12, -24],
    [24, 30],
  ],
};
const FOOT_GRAIN: Grain = {
  lines:
    "M-32 -34c20 2 40-2 62 0M-34 -8c24-3 40 2 60 0M-30 8c14 2 26-1 34 0M-32 34c18-2 40 3 64 0",
  knots: [
    [10, -29],
    [-20, 24],
  ],
};
const nailRows = (x: number, ys: readonly number[]) =>
  nails([-x, x].flatMap((side) => ys.map((y) => [side, y] as const)));

const wood = (what: string, art: string) =>
  paintProp(`box ${what}`, thinInk(art), DENSE);
export const frontWood = () => wood("front", planks(HALF.long, GRAIN.front));

/** Every side but the front, which has more on it. */
export async function paintWood() {
  const nailed = nails(CORNER_NAILS);
  const longRim = rim(HALF.long, "M-44 -4c18 1 34-2 50 0s26 0 40-1"),
    shortRim = rim(HALF.short, "M-40 -4c16-2 30 1 44 0s22-1 34 0");
  return {
    right: await wood("right side", planks(HALF.short, GRAIN.right, nailed)),
    left: await wood("left side", planks(HALF.short, GRAIN.left, nailed)),
    back: await wood("back", planks(HALF.long, GRAIN.back)),
    foot: await wood(
      "foot",
      boards(
        0,
        "#a8733f",
        SEAMS.foot,
        FOOT_GRAIN,
        nailRows(33, [-37, -30, -15, -8, 8, 15, 30, 37]),
      ),
    ),
    longRim: await wood("lid's long edge", longRim),
    shortRim: await wood("lid's short edge", shortRim),
    top: await wood(
      "lid",
      boards(
        over,
        "#cd985d",
        SEAMS.top,
        LID_GRAIN,
        nailRows(49.5, [-40, -10, 10, 40]),
      ),
    ),
    under: await wood(
      "lid from below",
      boards(over, "#96632f", SEAMS.top, { lines: "", knots: [] }, ""),
    ),
  };
}
/** One bow of the rope, its knot at (0, 0). Flat, in the rope's own colors: it
 *  is too small for the painter's shade, which only makes it gray. */
export const paintBow = () => {
  const line = `stroke="${ROPE.line}"`,
    tails = "M0 1l-5 9M0 1l5 8";
  return rasterize(
    "box bow",
    `<g stroke-linecap="round" stroke-linejoin="round"><path d="${tails}" fill="none" ${line} stroke-width="2.8"/><path d="${tails}" fill="none" stroke="${ROPE.rope}" stroke-width="1.7"/><path d="M0 0c-9-8-13-1-9 3s7 0 9-3c9-8 13-1 9 3s-7 0-9-3Z" fill="${ROPE.rope}" ${line} stroke-width=".9"/><path d="M-3 -.6l-3.4 -1M-3 1l-3 .8M3 -.6l3.4 -1M3 1l3 .8" stroke="${ROPE.dark}" stroke-width=".7" fill="none"/><circle r="3" fill="#c9a46a" ${line} stroke-width=".9"/></g>`,
    { x: -13, y: -6, w: 26, h: 19 },
    DENSE,
  );
};
