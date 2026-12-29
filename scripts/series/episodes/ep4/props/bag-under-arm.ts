/** Pyranda's bag of chestnuts under its left arm, on its own sheet: from the
 *  front between its body and that arm; walking right it is on its far side,
 *  and comes out before its belly. */
import { put, type Picture } from "../../../engine/paint";
import type { DrawsOn } from "../../ep3/cast/roof-actors";
import { inCm } from "../../ep3/props/metal-things";
import { penAt, type OnSheet } from "../../ep3/props/on-sheet";

const draws =
  (bag: Picture, at: OnSheet, turn: number, size: number): DrawsOn =>
  ({ c, p }) => {
    c.save();
    penAt(c, p, at, turn);
    c.scale(size, size);
    put(c, inCm(bag));
    c.restore();
  };
const SIZE = 0.76;
export const bagUnderArm = (bag: Picture) => ({
  front: draws(bag, { x: 19, up: 10.5 }, 5, SIZE),
  walking: draws(bag, { x: 13, up: 17 }, 6, SIZE),
});
