import { carriedLayer } from "../../../../art/creature-part-order";
import { proportioned } from "../../../../art/creature-scale";
import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { CreaturePart } from "../../../../creature-design";
import type { RaisedArms } from "../../../../champion-redesign/rig-limbs";
import { slungProp } from "../../../modern-designs";
import { ribbonBow, RIBBON_RED } from "../../props/ong-dia-mask";
import {
  bambooRod,
  starLantern,
  type LanternPlace,
} from "../../props/star-lantern";
import { INK } from "./cloth";
import {
  type Candle,
  type Kit,
  type TailoredLayers,
  type TailorView,
} from "../../types";

type Dir = TailorView["dir"];
/** A point of the art of `part`, in the finished picture. */
const pictured = (part: CreaturePart, [x, y]: Pt): Candle => {
  const [px, py] = proportioned(part, x, y);
  return { part, x: px, y: py };
};

// ------------------------------------------------- Slung on the back
/**
 * The lantern on its rod, slung over the shoulder that the tail leaves free;
 * a red ribbon from under the scarf ties the rod on, so both paws are free in
 * every pose. `tie`: the ribbon's run, its knot on the rod at the end.
 */
export const POLE: Record<Dir, { lantern: LanternPlace; foot: Pt; tie: Pt[] }> =
  {
    down: {
      lantern: { x: 16, y: 77, r: 21, lean: -10 },
      foot: [90, 156],
      tie: [
        [84, 118],
        [74, 115.4],
        [61, 124.4],
      ],
    },
    left: {
      lantern: { x: 178, y: 52, r: 21, facing: 0.9, lean: 12 },
      foot: [100, 150],
      tie: [
        [112, 119],
        [119, 116],
        [128, 115],
      ],
    },
    up: {
      lantern: { x: 184, y: 77, r: 21, lean: 10 },
      foot: [100, 164],
      tie: [
        [115, 121],
        [117.4, 134],
        [115, 148.6],
      ],
    },
  };
/** Behind the torso, and from the front behind the arms too. */
export const slungOn = (dir: Dir): CreaturePart =>
  dir === "down" ? carriedLayer("voltkit") : "body";
export const slung =
  ({ dir, small }: TailorView) =>
  (k: Kit) => {
    const { lantern, foot } = POLE[dir];
    return (
      bambooRod(foot, [lantern.x, lantern.y], 3.6) +
      slungProp("star-lantern", starLantern(k, "star", { ...lantern, small }))
    );
  };
/** The ribbon that ties the rod on: under the scarf's roll, over all else. */
export const rodTie = (dir: Dir) => {
  const run = POLE[dir].tie,
    d = smooth(run, false);
  return (
    line(d, INK, 7.4) +
    line(d, RIBBON_RED, 4) +
    ribbonBow(run[run.length - 1], 0.62)
  );
};
export const slungCandle = (dir: "down" | "left"): Candle => {
  const { x, y } = POLE[dir].lantern;
  return pictured(slungOn(dir), [x, y]);
};

// ------------------------------------------------------ Held out in front
/**
 * The lantern carried in the arm the tail leaves free: where the paw is, where
 * the star hangs from there, and how far the drawing is turned back on an arm
 * drawn to be raised.
 */
interface Carried {
  paw: Pt;
  star: Pt;
  r: number;
  turn?: number;
  facing?: number;
}
const carried =
  ({ paw, star, r, turn = 0, facing = 1 }: Carried, small: boolean) =>
  (k: Kit) => {
    const [x, y] = star,
      long = Math.hypot(x, y);
    const grip: Pt = [(-x / long) * 12, (-y / long) * 12];
    return `<g transform="translate(${paw[0]} ${paw[1]})${turn ? ` rotate(${turn})` : ""}">${
      bambooRod(grip, star, 4) +
      starLantern(k, "star", { x, y, r, facing, small })
    }</g>`;
  };
/**
 * In profile the far arm, and from behind the one that casts, would swing the
 * star up behind the head: there the rod is stuck through the sash, and goes
 * with the body.
 */
const TUCKED: Record<"left" | "up", Carried> = {
  left: { paw: [71, 151], star: [-54, -20], r: 24, facing: 0.92 },
  up: { paw: [130, 149], star: [50, -48], r: 25 },
};
export const tuckedLantern = ({ dir, small }: TailorView) =>
  dir === "down" ? () => "" : carried(TUCKED[dir], small);
/** How far a raised arm is turned back (IN_PAWS, raised-arm.ts). */
const RAISED_TURN = -95;
/** From the front: in the paw. */
const held = (raised: boolean): Carried => ({
  paw: [raised ? 84 : 68, 151],
  star: [-48, -50],
  r: 25,
  turn: raised ? RAISED_TURN : 0,
});
export const lanternArm = ({ dir, arms, small }: TailorView): TailoredLayers =>
  dir === "down"
    ? { armL: { under: carried(held(arms === "raised"), small) } }
    : {};
export const heldCandle = (
  dir: "down" | "left",
  raised?: RaisedArms,
): Candle => {
  const inPaw = dir === "down",
    {
      paw,
      star: [x, y],
      turn = 0,
    } = inPaw ? held(!!raised?.armL) : TUCKED.left;
  const a = (turn * Math.PI) / 180;
  return pictured(inPaw ? "armL" : "body", [
    paw[0] + x * Math.cos(a) - y * Math.sin(a),
    paw[1] + x * Math.sin(a) + y * Math.cos(a),
  ]);
};
