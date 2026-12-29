/** How Voltkit is at a lid: its ear on the wood; and one arm up from there
 *  for "hush". A scene takes one of these, or is on its way between two. */
import type { TailPose } from "../engine/tail-chain";
import { tailBetween } from "../engine/tail-moves";
import type { Point } from "../engine/arms";
import { between } from "../engine/skeleton";
import { mix } from "../engine/time";
import type { LidBody } from "./lid-body";
import type { LidArm, OverTheLid } from "./over-the-lid";

/** On the way from one lean to another. */
const leaning = (a: LidBody, b: LidBody, k: number): LidBody => ({
  x: mix(a.x, b.x, k),
  y: mix(a.y, b.y, k),
  turn: mix(a.turn, b.turn, k),
  deep: mix(a.deep, b.deep, k),
  soles: {
    x: mix(a.soles.x, b.soles.x, k),
    y: mix(a.soles.y, b.soles.y, k),
  },
});
const goingTo = (a: LidArm, b: LidArm, k: number): LidArm => ({
  ...{ arm: a.arm, bones: between(a.bones, b.bones, k) },
  goes: k > 0 ? b.goes : a.goes,
});
/** From one way it is at the lid to another. */
export const onItsWay = (
  a: OverTheLid,
  b: OverTheLid,
  k: number,
): OverTheLid => ({
  ...b,
  neck: {
    x: mix(a.neck.x, b.neck.x, k),
    y: mix(a.neck.y, b.neck.y, k),
    turn: mix(a.neck.turn, b.neck.turn, k),
  },
  onLid: k > 0 ? b.onLid : a.onLid,
  bent: mix(a.bent, b.bent, k),
  body: leaning(a.body, b.body, k),
  arms: a.arms.map((it, i) => goingTo(it, b.arms[i], k)),
  tail: tailBetween(a.tail, b.tail, k),
});
/** The bundle of letters it stands on, at the box's right end. */
export const POST_AT: Point = { x: 655, y: 571 };
const SOLES: Point = { x: 651, y: 542 };
const L = "armL",
  R = "armR";
/** Its tail, off the letters behind it, the tip up again: clear of its feet. */
export const OFF_THE_LETTERS: TailPose = { bends: [-10, -8, 34, 74, 100, 112] };
/** Up at the box, before its ear goes down. */
export const UP: OverTheLid = {
  ...{ box: 562, onLid: true, bent: 0, pricked: 0 },
  neck: { x: 648, y: 460, turn: -0.08 },
  body: { x: 1, y: -2, turn: -0.06, deep: 1, soles: SOLES },
  arms: [
    { arm: L, bones: { upper: 44, fore: 58 }, goes: "onLid" },
    { arm: R, bones: { upper: 30, fore: 10 }, goes: "up" },
  ],
  tail: OFF_THE_LETTERS,
};
/** Bowing to the lid: its ear flat on the wood, an arm along the edge. */
export const LISTENS: OverTheLid = {
  ...UP,
  neck: { x: 640, y: 463, turn: -0.5 },
  bent: 1,
  body: { x: 3, y: -3, turn: -0.18, deep: 1, soles: SOLES },
  arms: [{ ...UP.arms[0], bones: { upper: 48, fore: 66 } }, UP.arms[1]],
};
/** The same, one paw up by its mouth. */
export const HUSHES: OverTheLid = {
  ...LISTENS,
  arms: [
    LISTENS.arms[0],
    { arm: R, bones: { upper: 62, fore: 166 }, goes: "up" },
  ],
};
