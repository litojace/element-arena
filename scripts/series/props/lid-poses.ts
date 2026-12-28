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
  legs:
    "hang" in a.legs && "hang" in b.legs
      ? { hang: mix(a.legs.hang, b.legs.hang, k) }
      : b.legs,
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
/** C. Behind the box, both forearms folded on the lid, its cheek on them. */
const FOLDED: Way = (() => {
  const up: OverTheLid = {
    ...{ box: 600, side: "behind", onLid: true, bent: 0, pricked: 0 },
    neck: { x: 604, y: 461, turn: 0 },
    body: { x: 0, y: -5, turn: 0, deep: 1, legs: { hang: 0 } },
    arms: [
      { arm: L, bones: { upper: 64, fore: -62 }, goes: "onLid" },
      { arm: R, bones: { upper: 64, fore: -62 }, goes: "onLid" },
    ],
    tail: { sway: 0.1 },
  };
  const listens: OverTheLid = {
    ...up,
    neck: { x: 602, y: 469, turn: -0.44 },
    bent: 1,
    body: { x: 19, y: -14, turn: -0.08, deep: 1, legs: { hang: 0 } },
  };
  return {
    ...{ up, listens },
    hushes: {
      ...listens,
      arms: [
        listens.arms[0],
        { arm: R, bones: { upper: 92, fore: 160 }, goes: "up" },
      ],
      tail: { sway: 0.3 },
    },
  };
})();
/** D. On its feet at the box's right end, leaning over so that its ear and its
 *  cheek are on the lid, an arm along it. */
const LEANING: Way = (() => {
  // (On top of the letters, the middle of them.)
  const legs = { stand: 553 },
    post = { x: 656, y: 571 };
  const up: OverTheLid = {
    ...{ box: 562, side: "end", onLid: true, bent: 0, pricked: 0 },
    neck: { x: 636, y: 474, turn: -0.06 },
    body: { x: 1, y: -6, turn: -0.18, deep: 1.1, legs },
    arms: [
      { arm: L, bones: { upper: 128, fore: 100 }, goes: "onLid" },
      { arm: R, bones: { upper: 30, fore: 10 }, goes: "up" },
    ],
    tail: { sway: 0.3 },
  };
  const listens: OverTheLid = {
    ...up,
    neck: { x: 612, y: 474.5, turn: -0.42 },
    bent: 1,
    body: { x: 8, y: -8.5, turn: -0.47, deep: 1.2, legs },
    arms: [{ ...up.arms[0], bones: { upper: 124, fore: 108 } }, up.arms[1]],
  };
  return {
    ...{ up, listens, post },
    hushes: {
      ...listens,
      arms: [
        listens.arms[0],
        { arm: R, bones: { upper: 104, fore: 168 }, goes: "up" },
      ],
    },
  };
})();
/** E. On its feet close beside the box, upright, its ear bent over the lid's
 *  end and an arm round its front. */
const HUGGING: Way = (() => {
  const legs = { stand: 570 };
  const up: OverTheLid = {
    ...{ box: 552, side: "before", onLid: true, bent: 0, pricked: 0 },
    neck: { x: 652, y: 489, turn: 0 },
    body: { x: 0, y: -4, turn: 0, deep: 1.05, legs },
    arms: [
      { arm: L, bones: { upper: 60, fore: 80 }, goes: "onLid" },
      { arm: R, bones: { upper: 30, fore: 10 }, goes: "up" },
    ],
    tail: { sway: 0.1 },
  };
  const listens: OverTheLid = {
    ...up,
    neck: { x: 640, y: 489, turn: -0.24 },
    bent: 1,
    body: { x: 0, y: -5, turn: -0.16, deep: 1.05, legs },
    arms: [{ ...up.arms[0], bones: { upper: 84, fore: 104 } }, up.arms[1]],
  };
  return {
    ...{ up, listens },
    hushes: {
      ...listens,
      arms: [
        listens.arms[0],
        { arm: R, bones: { upper: 98, fore: 152 }, goes: "up" },
      ],
    },
  };
})();
const WAYS = { C: FOLDED, D: LEANING, E: HUGGING };
const WAY: Way = WAYS.D;
export const { up: UP, listens: LISTENS, hushes: HUSHES, post: POST_AT } = WAY;
