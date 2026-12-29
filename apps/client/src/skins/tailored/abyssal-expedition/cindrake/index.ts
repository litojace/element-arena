import { line } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { SHIRT } from "../../alma-mexicana/garment";
import { flapOverTail, WHOLE } from "../../over-tail/flap";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { diveSuit } from "../props/dive-suit";
import { hose } from "../props/hose";
import { COPPER } from "../props/metal";
import { neckRing } from "../props/neck-ring";
import { weightBelt } from "../props/weight-belt";
import { EMBER, INK, QUILT } from "./cloth";
import { ventCap } from "./vent-cap";

const LONG = 0.68;
const { front, left, side, far } = ARM_POSES.cindrake;
const sleeves = pairOfSleeves(
  {
    fabric: QUILT,
    ink: INK,
    ease: [3, 4, 3.4],
    cuff: { fabric: EMBER, share: 0.18, line: EMBER.light },
    // Padded in rings, like the arms of an old suit.
    worn: (spots) =>
      [3, 5, 7]
        .map((i) => {
          const { x, y, half, dx, dy } = spots[i];
          return line(
            `M${(x - dy * half).toFixed(1)} ${(y + dx * half).toFixed(1)}Q${(x + dx * 4).toFixed(1)} ${(y + dy * 4).toFixed(1)} ${(x + dy * half).toFixed(1)} ${(y - dx * half).toFixed(1)}`,
            QUILT.deep,
            1.7,
          );
        })
        .join(""),
  },
  {
    front: endingAt(front, LONG),
    left: endingAt(left, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
/** Quilted in diamonds, a stitch at each crossing. */
const quilting = (on: Drape) => {
  const step = 0.3,
    tall = 11;
  const at = (u: number, v: number) => {
    const { x, y } = on.spot(u, v);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  let d = "";
  for (let v = 112; v < 162; v += tall)
    for (let u = -1.2; u < 1; u += step)
      d += `M${at(u, v)}L${at(u + step, v + tall)}M${at(u + step, v)}L${at(u, v + tall)}`;
  return line(d, QUILT.deep, 1.5, 0.75);
};
const HOSE: Record<"down" | "left", string> = {
  down: "M84 121Q73 132 83 148",
  left: "M78 121Q70 134 76 148",
};
const BELT = { web: EMBER, metal: COPPER, ink: INK };
/** Its tail flap, quilted like the suit and bound in ember. */
const OVER_TAIL = flapOverTail({
  top: 150,
  foot: 165,
  out: WHOLE,
  wide: [19.4, 18.4],
  cut: "round",
  cloth: QUILT,
  worn: (_, on, edge) =>
    quilting(on) +
    line(edge, EMBER.deep, 7.4, 0.8) +
    line(edge, EMBER.base, 5.2) +
    line(edge, EMBER.light, 1.1, 0.7),
  belt: {
    art: () => weightBelt(SHIRT.on.front, "up", BELT),
    at: [150.4, 156.6],
  },
});
const suit = (k: Kit, dir: RedesignView) =>
  diveSuit(k, dir, {
    cloth: QUILT,
    ink: INK,
    tape: EMBER.base,
    woven: (_, on) => quilting(on),
    sewnOn: (_, on) => weightBelt(on, dir, BELT),
  }) +
  (dir === "up" ? "" : hose(HOSE[dir], COPPER, INK)) +
  neckRing(k, dir, COPPER, INK);

/**
 * Cindrake "Thermal Vent": quilted against the heat of the sea floor's vents,
 * with one of them on its copper cap for the flame to come out of.
 */
export const CINDRAKE: TailoredCostume = {
  overTail: OVER_TAIL,
  bareWrists: true,
  ownCrest: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, QUILT),
      ...sleeves(view),
      body: { over: (k) => suit(k, dir) },
      // Its flame starts in the chimney, never under the cap's edge.
      flame: { keep: "M0 -60H200V62H0Z" },
      // Before its flame from every side: in profile that is the head's layer.
      ...(dir === "left"
        ? { head: { over: (k: Kit) => ventCap(k, dir) } }
        : { hat: { over: (k: Kit) => ventCap(k, dir) } }),
    };
  },
};
