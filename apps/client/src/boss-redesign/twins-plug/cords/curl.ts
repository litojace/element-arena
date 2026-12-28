// A limb that hangs loose from the bell, then rolls up at its end as the first
// Storm Twins' did: a true spiral, always tighter, drawn whole. Each of a twin's
// four is at another moment of its curl, and all are one length.
import type { PieceSpec } from "../../kit/atlas";
import { clamp, lerp, smooth } from "../../kit/color";
import { DEG, vec, type Pt } from "../../kit/view";
import type { Ball } from "../../kit/tube";
import type { Pre } from "../../twins/shape";
import type { TwinStage } from "../../twins/skeleton";
import { LIMBS, ROOTS, type Limb } from "../arm";
import { cords, depthOf, mooded, moodIn, PRE } from "../parts";
import type { LimbsPainted } from "../pieces";
import { SIZE } from "../shape";
import { paintAlong, type CordLook } from "./along";

export interface Curl {
  /** Which way it leaves the bell: 0 straight out, 90 straight down. */
  aim: number;
  /** Which way it hangs by the end of its loose stretch, its weight on it. */
  falls: number;
  /** How far round it rolls up, in degrees. */
  turn: number;
  /** How late it rolls up: 1 a ring, more a sweep and then a curl. */
  late: number;
}
/** What a twin's four limbs roll like, in LIMBS' order. */
export interface Curls {
  /** How long each is, in the sheet's units. */
  long: number;
  /** How much of that hangs loose before it starts to roll up. */
  hang: number;
  /** The end that stays straight: something stiff is on it. */
  stiff?: number;
  limbs: Record<Pre, Curl[]>;
}
const STEPS = 160;
/** Its middle from its root: x out, y up. */
export function curlOf(curls: Curls, pre: Pre, n: number): Ball[] {
  const { long, hang, stiff = 0, limbs } = curls,
    { aim, falls, turn, late } = limbs[pre][n],
    step = long / STEPS,
    at: Pt = { x: 0, y: 0 };
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const ball = { at: vec(at.x, at.y, 0), r: 1 },
      run = (i + 0.5) * step,
      rolled = clamp((run - hang) / (long - stiff - hang)),
      way =
        (lerp(aim, falls, smooth(0, hang, run)) - turn * rolled ** late) * DEG;
    at.x += Math.cos(way) * step;
    at.y -= Math.sin(way) * step;
    return ball;
  });
}

const BOX: PieceSpec["box"] = [-24, -66, 92, 92];
/** Each limb its own piece, whole. */
export const curlsPainted =
  (curls: Curls, look: CordLook): LimbsPainted =>
  (pre, mood) =>
    LIMBS.map(({ reach }, n) => ({
      name: `curl_${n}_${mood}`,
      box: BOX,
      paint(c) {
        c.scale(SIZE, SIZE);
        paintAlong(c, look, curlOf(curls, pre, n), { pre, mood, reach });
      },
    }));
/** How close together they leave the bell: a tuft under it, not one a corner. */
const GATHER = 0.79;
/** Turned to its side a limb swings with the body, but the arm behind trails
 * low: the other twin's face is often right behind it. */
const SWINGS = { leg: 0.14, ahead: 0.2, behind: -0.12 };
function swung(yaw: number, { reach, way }: Limb) {
  const side = Math.sin(yaw);
  if (reach === "leg") return side * SWINGS.leg;
  return side * (side * way < 0 ? SWINGS.behind : SWINGS.ahead);
}
/** Afloat they sway; moving, they stream out behind. */
export function curlsLaid(stage: TwinStage) {
  const { q, twin, yaw, raw } = stage,
    pre = PRE[twin];
  if (q.holds || q.trails) return cords(stage);
  LIMBS.forEach((limb, n) => {
    const { reach, way } = limb,
      root = ROOTS[pre][reach],
      rot =
        swung(yaw, limb) -
        way * q.spread * (reach === "arm" ? 0.35 : 0.25) +
        Math.sin(q.clock * 2.4 + n * 1.3 + twin) * 0.07;
    mooded(stage, moodIn, (mood, alpha, was) =>
      raw(
        `curl${n}${was}`,
        `${pre}_curl_${n}_${mood}`,
        root.x * GATHER * way,
        root.y,
        {
          rot,
          sx: way,
          alpha,
          dz: depthOf(stage, limb, n),
        },
      ),
    );
  });
}
