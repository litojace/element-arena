/** Pyranda's bag of chestnuts, on its own sheet, always with an arm round it:
 *  under its left arm from the front, before its belly from the side, and at
 *  its chest in both mitts. For an actor's `hugs`: all of it is under the
 *  chin. */
import { put, type Picture } from "../../../engine/paint";
import type { Place } from "../../ep2/kitchen/lens";
import { SPARED, type DrawsOn } from "../../ep3/cast/roof-actors";
import { shadowUnder, upright, type Thing } from "../../ep3/roof/placed-art";
import { inCm } from "../../ep3/props/metal-things";
import { penAt, type OnSheet } from "../../ep3/props/on-sheet";
import { armOver } from "./arm-over";

const SIZE = 0.76;
const draws =
  (bag: Picture, at: OnSheet, turn = 0): DrawsOn =>
  ({ c, p }) => {
    c.save();
    penAt(c, p, at, turn);
    c.scale(SIZE, SIZE);
    put(c, inCm(bag));
    c.restore();
  };
/** Where nobody holds it: how wide its shade is, in cm, and how high the middle
 *  of its paper, in units. */
const STANDS = { shade: [36, 20], middle: 0.075 } as const;
export const bagOnIce = (bag: Picture) => {
  const { canvas, x, y, w, h } = inCm(bag),
    small = {
      ...{ canvas, x: x * SIZE, y: y * SIZE, w: w * SIZE, h: h * SIZE },
    };
  return (at: Place, turn = 0): Thing =>
    (lens) => [
      shadowUnder(lens, at, STANDS.shade),
      upright(lens, small, {
        at: { ...at, up: at.up + STANDS.middle },
        ...{ turn, spared: SPARED, foot: -STANDS.middle },
      }),
    ];
};
export const bagUnderArm = (bag: Picture) => {
  const under = draws(bag, { x: 19, up: 10.5 }, 5),
    mitt = armOver("armR", { solid: true });
  return {
    /** (The engine keeps a front arm under its coat; this one lies over the
     *  bag, and still under the chin.) */
    front: ((on) => {
      under(on);
      mitt(on);
    }) satisfies DrawsOn,
    walking: draws(bag, { x: 15.5, up: 15 }, 4),
    chest: draws(bag, { x: 0, up: 12 }),
  };
};
