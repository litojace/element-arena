// Snoozaku's trunk: it grows out of the brow between the eyes, bends, and
// ends in two rosy nostrils. One drawing for each way it holds it.
import { dot, wash, type Ctx } from "../kit/brush";
import { alpha, clamp, rgb, smooth, tone } from "../kit/color";
import { noise } from "../kit/noise";
import { blend, tones } from "../kit/solid";
import { curveOf, paintTubes, type Ball, type TubeSkin } from "../kit/tube";
import { add, unit, vec, type Pt } from "../kit/view";
import type { SnoozakuTrunk } from "../../boss-snoozaku";
import type { Box } from "./body";
import type { Materials } from "./palette";
import { HEAD_VIEWS } from "./shape";

const ball = (y: number, z: number, r: number): Ball => ({
  at: vec(0, y, z),
  r,
});
/** From inside the brow to the tip. */
const POSES: Record<SnoozakuTrunk, Ball[]> = {
  rest: [
    ball(0, 46, 10.5),
    ball(-3, 54, 13.5),
    ball(-13, 63, 12.5),
    ball(-25, 68, 11),
    ball(-32, 77, 11.5),
  ],
  up: [
    ball(0, 46, 10.5),
    ball(-3, 56, 13.5),
    ball(-8, 70, 12.5),
    ball(0, 81, 11),
    ball(14, 83, 12),
  ],
  slam: [
    ball(0, 46, 10.5),
    ball(-7, 56, 13.5),
    ball(-26, 68, 13),
    ball(-47, 79, 12),
    ball(-61, 92, 14),
  ],
};
export const TRUNK_POSES = Object.keys(POSES) as SnoozakuTrunk[];
export const TRUNK_BOX: Box = [-34, -60, 122, 96];
const LINES = {
  rest: curveOf(POSES.rest),
  up: curveOf(POSES.up),
  slam: curveOf(POSES.slam),
};
const END = Object.fromEntries(
  TRUNK_POSES.map((pose) => {
    const line = LINES[pose],
      last = line[line.length - 1],
      way = unit(add(last.at, line[line.length - 6].at, -1));
    return [pose, { ...last, way }];
  }),
) as Record<SnoozakuTrunk, Ball & { way: ReturnType<typeof vec> }>;
/** Its tip in a view, on the head. */
export const trunkTip = (view: number, pose: SnoozakuTrunk): Pt => {
  const { at, r, way } = END[pose];
  return HEAD_VIEWS[view].at(add(at, way, r * 0.6));
};
/** Where it melts into the face. */
export const trunkRoot = (view: number) => {
  const { x, y } = HEAD_VIEWS[view].at(vec(0, 8, 44));
  return { x, y, r: 14 };
};

function hide(m: Materials) {
  const fur = tones(m.fur),
    rose = tones(m.rose),
    sun = rgb(m.sun);
  return ({ s, around, p, seen, light }: TubeSkin) => {
    // Folds across it, deeper towards the tip, none quite even.
    const wander = noise(vec(around * 1.4, s * 9, 2), 21) * 0.05,
      fold = Math.abs((((s + wander) * 11) % 1) - 0.5) * 2,
      crease =
        smooth(0.8, 1, fold) *
        smooth(0.2, 0.45, s) *
        (1 - smooth(0.88, 0.96, s)),
      swell = smooth(0.8, 0.45, fold) * 0.07 * smooth(0.2, 0.45, s),
      grain = (noise(vec(p.x / 1.6, p.y / 2.6, p.z / 2.6), 23) - 0.5) * 0.09,
      level = clamp(
        0.03 + 0.9 * smooth(0.12, 0.98, light) + swell + grain - crease * 0.17,
      );
    let color = blend(
      fur(level),
      rose(0.2 + level * 0.8),
      smooth(0.66, 1.02, s) * 0.8,
    );
    const edge = Math.pow(1 - clamp(seen.z), 1.8);
    color = blend(
      color,
      sun,
      edge * clamp(0.7 * -seen.x + 0.4 * seen.y + 0.15) * 0.8,
    );
    return color;
  };
}
export function paintTrunk(
  ctx: Ctx,
  view: number,
  pose: SnoozakuTrunk,
  m: Materials,
) {
  const V = HEAD_VIEWS[view];
  paintTubes(ctx, [{ balls: LINES[pose], material: hide(m) }], V);
  const { at, r, way } = END[pose],
    // The end's own up and across, for the two nostrils on it.
    up = unit(vec(0, way.z, -way.y));
  for (const side of [1, -1]) {
    const out = unit(add(add(way, vec(side, 0, 0), 0.5), up, 0.12)),
      face = V.turn(out),
      q = V.at(add(at, out, r * 0.97));
    if (face.z < 0.08) continue;
    const [w, h] = [r * 0.29, r * 0.34],
      turn = Math.atan2(-face.y, face.x) + Math.PI,
      flat = 0.35 + 0.65 * face.z;
    dot(ctx, q.x, q.y, w * 1.75 * flat, h * 1.6, tone(m.rose, 0.86), turn);
    dot(ctx, q.x, q.y, w * flat, h, tone(m.rose, 0.02), turn);
    wash(
      ctx,
      q.x + 0.4,
      q.y + h * 0.7,
      w * 0.8 * flat,
      h * 0.4,
      alpha(m.blush, 0.8),
      alpha(m.blush, 0),
    );
  }
}
