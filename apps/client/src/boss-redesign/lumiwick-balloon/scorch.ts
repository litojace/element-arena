// What its temper burns: soot up its skirt, seams that smolder, holes with a
// burning edge; and the patches it has sewn on by then. Laid over its paper.
import type { Ctx } from "../kit/brush";
import { clamp, lerp, smooth, type Paint, type Rgb } from "../kit/color";
import { rough } from "../kit/noise";
import { blend } from "../kit/solid";
import { paintField } from "../own-kit/march";
import { CHAR, SCORCH } from "./palette";
import { toSeam } from "./cloth";
import {
  FOOT,
  VIEWS,
  angleOf,
  balloonIn,
  goreAt,
  ridgeAt,
  type Fill,
} from "./shape";

/** Soot leaves its mouth clear: this much of it climbs its face. */
const CLEAR = 0.42;
const offFace = (turn: number) => smooth(0.7, 1.7, Math.abs(turn));
const HOT: Rgb = [255, 168, 56],
  WHITE_HOT: Rgb = [255, 236, 150];
/** A place on it: degrees round from its face to its left, and how high. */
interface Mark {
  a: number;
  y: number;
}
interface Hole extends Mark {
  r: number;
}
interface Patch extends Mark {
  /** Half its side, how it is turned, and its cloth. */
  half: number;
  turn: number;
  dyed: Rgb;
}
interface Burnt {
  /** How far its soot climbs from the hoop, and how its edge burns. */
  soot: number;
  hot: number;
  /** How far a seam has burned to either side. */
  seam: number;
  holes: Hole[];
  /** How far the patches have burned in from a corner, 0 to 1. */
  patches: number;
}
const TEAL: Rgb = [70, 142, 150],
  PLUM: Rgb = [140, 70, 128];
const PATCHES: Patch[] = [
  { a: -54, y: 200, half: 14, turn: 0.32, dyed: TEAL },
  { a: 55, y: 152, half: 12, turn: -0.24, dyed: PLUM },
  { a: 128, y: 196, half: 13, turn: 0.2, dyed: TEAL },
  { a: 172, y: 150, half: 15, turn: -0.3, dyed: PLUM },
  { a: -118, y: 160, half: 13, turn: 0.26, dyed: TEAL },
];
const BURNT: Record<2 | 3, Burnt> = {
  2: { soot: 34, hot: 0.25, seam: 2.6, holes: [], patches: 0 },
  3: {
    soot: 52,
    hot: 1,
    seam: 6.2,
    holes: [
      { a: 58, y: 206, r: 10 },
      { a: -76, y: 148, r: 9 },
      { a: 88, y: 190, r: 8 },
      { a: 150, y: 176, r: 11 },
      { a: -150, y: 196, r: 9 },
      { a: -104, y: 200, r: 8 },
    ],
    patches: 0.55,
  },
};
export const BURNT_CHAPTERS = [2, 3] as const;

/** A place on the paper as seen from a mark: across and up, in units. */
function from({ a, y }: Mark, angle: number, high: number, r: number) {
  const turn = angle - (a * Math.PI) / 180;
  return {
    x: Math.atan2(Math.sin(turn), Math.cos(turn)) * r,
    y: high - y,
  };
}
/** The sewn-on patch at a place, if there is one. */
function patchAt(angle: number, y: number, r: number, burned: number) {
  for (const patch of PATCHES) {
    const at = from(patch, angle, y, r),
      c = Math.cos(patch.turn),
      s = Math.sin(patch.turn),
      u = at.x * c - at.y * s,
      v = at.x * s + at.y * c,
      inside = patch.half - Math.max(Math.abs(u), Math.abs(v));
    if (inside < -4) continue;
    // Big stitches go over its edge.
    const along = Math.abs(u) > Math.abs(v) ? v : u,
      stitch =
        smooth(3.6, 2.8, Math.abs(inside - 0.4)) *
        smooth(1.7, 1, Math.abs(((along + 40) % 6.4) - 3.2)),
      weave = 0.5 + 0.5 * Math.sin(u * 1.5) * Math.sin(v * 1.5),
      gone = smooth(
        -3,
        3,
        burned * patch.half * 2.4 - (patch.half - u + patch.half - v) * 0.75,
      );
    return { inside, stitch, weave, gone, dyed: patch.dyed };
  }
  return undefined;
}
export function paintBurns(ctx: Ctx, view: number, chapter: 2 | 3, fill: Fill) {
  const { soot, hot, seam: spread, holes, patches } = BURNT[chapter];
  paintField(ctx, balloonIn(fill), VIEWS[view], ({ p, seen }): Paint => {
    const angle = angleOf(view, fill, p),
      { turn, off } = goreAt(angle),
      r = ridgeAt(fill, p.y),
      up = p.y - FOOT,
      ragged = rough(
        { x: Math.sin(angle) * 5, y: p.y * 0.035, z: Math.cos(angle) * 5 },
        12,
      );
    // How far inside a burn a point is, in units: the soot, a seam, a hole.
    let deep =
      soot * (0.35 + 0.9 * ragged) * lerp(CLEAR, 1, offFace(turn)) - up;
    const seam =
      spread * (0.3 + 1.5 * ragged) * smooth(236, 190, p.y) -
      toSeam(turn, off, r);
    let open = -99;
    for (const hole of holes) {
      const at = from(hole, angle, p.y, r);
      open = Math.max(
        open,
        hole.r *
          (0.72 +
            0.56 * rough({ x: at.x * 0.2, y: at.y * 0.2, z: hole.a }, 4)) -
          Math.hypot(at.x, at.y),
      );
    }
    deep = Math.max(deep, seam, open);
    const brown = smooth(-10, 0, deep) * 0.62,
      black = smooth(-0.4, 3, deep) * 0.9,
      glowing = smooth(-1.8, 0, deep) * smooth(3.4, 1, deep) * hot,
      facing = 0.7 + 0.3 * clamp(seen.z);
    let c = blend([...SCORCH], [...CHAR], black),
      solid = Math.max(brown, black);
    // Its fire shows through a hole.
    const through = smooth(3, 5.5, open);
    c = blend(c, [255, 140, 40], through);
    c = blend(blend(c, HOT, glowing), WHITE_HOT, glowing ** 3 * 0.7);
    solid = Math.max(solid, glowing, through);
    const patch = patchAt(angle, p.y, r, patches);
    if (patch) {
      const cloth = blend(
          patch.dyed,
          [250, 226, 170],
          patch.weave * 0.2 + facing * 0.12,
        ),
        burning = smooth(0, 0.4, patch.gone) * smooth(1, 0.6, patch.gone),
        on = smooth(-0.8, 0.4, patch.inside),
        rim = smooth(-2, -1, patch.inside) * (1 - on);
      let sewn = blend(cloth, [...CHAR], patch.gone);
      sewn = blend(sewn, HOT, burning * hot);
      c = blend(c, blend([70, 18, 12], sewn, on), Math.max(on, rim));
      c = blend(c, [255, 238, 196], patch.stitch * (1 - patch.gone));
      solid = Math.max(solid, on, rim * 0.9, patch.stitch);
    }
    return [...c, solid];
  });
}
