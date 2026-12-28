// Its fleece: round curls, each wound like a snail, over the whole body; and
// the topknot, the tail and the locks over its chest in the same curls.
import { vec, type Vec } from "../kit/view";
import { at, blend, noise, rgb, smooth, wool } from "../sculpt/materials";
import type { Part } from "../sculpt/scene";
import { ball, lumps, near, spread, type Lump } from "../sculpt/shapes";
import type { Anger } from "./anger";
import { heated } from "./heat";
import { BODY } from "./measures";
import type { Stuff } from "./palette";

const curls: Lump[] = spread(150).map((d, i) => {
  const wide = 1 + 0.05 * Math.sin(i * 7.3);
  return {
    at: vec(
      BODY.at.x + d.x * BODY.size.x * wide,
      BODY.at.y + d.y * BODY.size.y * wide,
      BODY.at.z + d.z * BODY.size.z * wide,
    ),
    r: 15.5 + 3.5 * Math.sin(i * 3.1),
    id: i,
  };
});
const coat = lumps(curls),
  inner = ball(BODY.at, vec(BODY.size.x + 3, BODY.size.y + 3, BODY.size.z + 3));
/** How far a curl reaches past the body it covers. */
const PAST = 24;

export function fleece(
  m: Stuff,
  { seam, over }: Anger["wool"] = { seam: 0, over: 0 },
): Part {
  const paint = wool(m.fleece, coat.of, BODY.at),
    burning = heated(m),
    warm = rgb(m.crack[1]);
  /** How deep in a seam of light between two curls: 0 none, 1 its heart. */
  const lit = (p: Vec, wide: number) =>
    wide * smooth(1 - over, 1.12 - over, noise(at(p, 0.021), 31));
  return {
    name: "fleece",
    field(x, y, z) {
      const d = inner(x, y, z);
      return d > PAST + 8 ? d - PAST : Math.min(d, coat.field(x, y, z));
    },
    paint(h) {
      const own = paint(h),
        open = seam && lit(h.p, seam);
      if (!open) return own;
      const gap = coat.between(h.p);
      return burning(
        // Its light falls on the curls beside it.
        blend(own, warm, 0.5 * smooth(open * 3.4, 0, gap)),
        smooth(open, open * 0.2, gap),
      );
    },
    ink: m.pen,
    fold: 7,
    feel: 1,
  };
}

/** A few curls that hang together. Each: x, y, z, how round. */
type Curl = [x: number, y: number, z: number, r: number];
function tuftOf(
  name: string,
  list: Curl[],
  ramp: (m: Stuff) => Stuff["fleece"],
) {
  const own = lumps(
      list.map(([x, y, z, r], i) => ({ at: vec(x, y, z), r, id: i * 3 + 1 })),
    ),
    n = list.length,
    middle: Vec = vec(
      list.reduce((s, c) => s + c[0], 0) / n,
      list.reduce((s, c) => s + c[1], 0) / n,
      list.reduce((s, c) => s + c[2], 0) / n,
    ),
    reach = Math.max(
      ...list.map(
        ([x, y, z, r]) =>
          Math.hypot(x - middle.x, y - middle.y, z - middle.z) + r,
      ),
    );
  return (m: Stuff): Part => {
    const paint = wool(ramp(m), own.of);
    return {
      name,
      field: near(middle, reach, own.field),
      paint: (h) => paint(h),
      ink: m.pen,
      fold: 5,
    };
  };
}
const cream = (m: Stuff) => m.cream,
  plainly = (m: Stuff) => m.fleece;

/** Its topknot, squashed out in front of the crown, from the head's middle. */
export const topknot = tuftOf(
  "topknot",
  [
    [-30, 38, 14, 10],
    [-17, 35, 28, 11.5],
    [0, 32, 34, 12.5],
    [16, 35, 29, 11.5],
    [30, 39, 16, 10],
    [-10, 45, 24, 12],
    [11, 45, 24, 12],
  ],
  cream,
);
/** Its mane, behind the head: the crown sits in it, so from behind it is worn. */
export const mane = tuftOf(
  "mane",
  [
    [-46, 34, -30, 14],
    [-31, 42, -50, 14],
    [-11, 41, -60, 15],
    [11, 42, -60, 15],
    [32, 40, -50, 14],
    [47, 33, -30, 14],
    [-38, 18, -40, 16],
    [-14, 20, -52, 17],
    [14, 19, -52, 17],
    [38, 17, -40, 16],
    [-16, 1, -42, 14],
    [16, 1, -42, 14],
  ],
  cream,
);
/** Its tail, from its own middle. */
export const tail = tuftOf(
  "tail",
  [
    [0, 0, 0, 15],
    [-9, -8, -6, 11],
    [9, -9, -5, 11],
    [0, -16, -8, 12],
    [1, 6, -10, 11],
    [-3, -25, -9, 8],
  ],
  plainly,
);
/** The wool drawn aside from its open heart, on one side of it. */
export const flap = (side: 1 | -1) =>
  tuftOf(
    `flap${side}`,
    [
      [side * 3, 15, 0, 9],
      [side * 9, 4, 0, 10],
      [side * 8, -8, 0, 9.5],
      [side * 2, -17, 0, 9],
      // Under the crystal the two meet.
      [side * -10, -23, 3, 9.5],
    ],
    plainly,
  );
