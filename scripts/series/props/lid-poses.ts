/** How Voltkit is at a lid: its ear on the wood; and one arm up from there
 *  for "hush". A scene takes one of these, or is on its way between two. */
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
  tail: { sway: mix(a.tail.sway, b.tail.sway, k) },
});
interface Way {
  /** Up at the box, before its ear goes down. */
  up: OverTheLid;
  listens: OverTheLid;
  hushes: OverTheLid;
  /** The bundle of letters it stands on, if it has to be higher. */
  post?: Point;
}
const L = "armL",
  R = "armR";
/** D. On a high bundle of letters at the box's right end, bowing to the lid:
 *  its ear flat on the wood, an arm along the edge. */
const LEANING: Way = (() => {
  const post = { x: 655, y: 571 },
    soles = { x: 651, y: 542 };
  const up: OverTheLid = {
    ...{ box: 562, side: "end", onLid: true, bent: 0, pricked: 0 },
    neck: { x: 648, y: 460, turn: -0.08 },
    body: { x: 1, y: -2, turn: -0.06, deep: 1, soles },
    arms: [
      { arm: L, bones: { upper: 44, fore: 58 }, goes: "onLid" },
      { arm: R, bones: { upper: 30, fore: 10 }, goes: "up" },
    ],
    tail: { sway: -0.16 },
  };
  const listens: OverTheLid = {
    ...up,
    neck: { x: 640, y: 463, turn: -0.5 },
    bent: 1,
    body: { x: 3, y: -3, turn: -0.18, deep: 1, soles },
    arms: [{ ...up.arms[0], bones: { upper: 48, fore: 66 } }, up.arms[1]],
  };
  return {
    ...{ up, listens, post },
    hushes: {
      ...listens,
      arms: [
        listens.arms[0],
        { arm: R, bones: { upper: 62, fore: 166 }, goes: "up" },
      ],
    },
  };
})();
/** E. On its feet close beside the box, upright, its ear on the lid's end and
 *  an arm round its front. */
const HUGGING: Way = (() => {
  const soles = { x: 653, y: 570 };
  const up: OverTheLid = {
    ...{ box: 546, side: "before", onLid: true, bent: 0, pricked: 0 },
    neck: { x: 652, y: 489, turn: 0 },
    body: { x: 0, y: 0, turn: 0, deep: 1, soles },
    arms: [
      { arm: L, bones: { upper: 60, fore: 80 }, goes: "onLid" },
      { arm: R, bones: { upper: 30, fore: 10 }, goes: "up" },
    ],
    tail: { sway: -0.09 },
  };
  const listens: OverTheLid = {
    ...up,
    neck: { x: 640, y: 489, turn: -0.24 },
    bent: 1,
    body: { x: 1.5, y: -2.5, turn: -0.12, deep: 1, soles },
    arms: [{ ...up.arms[0], bones: { upper: 84, fore: 104 } }, up.arms[1]],
  };
  return {
    ...{ up, listens },
    hushes: {
      ...listens,
      arms: [
        listens.arms[0],
        { arm: R, bones: { upper: 62, fore: 160 }, goes: "up" },
      ],
    },
  };
})();
const WAYS = { D: LEANING, E: HUGGING };
const WAY: Way = WAYS.D;
export const { up: UP, listens: LISTENS, hushes: HUSHES, post: POST_AT } = WAY;
