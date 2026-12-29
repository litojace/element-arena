import { smooth } from "../../../champion-redesign/kit";
import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import { sideOf } from "../alma-mexicana/garment";
import { fabric } from "../fabric";
import { fold, seam } from "../folds";
import { cutTo } from "../nova-vanguard/kit/cuts";
import { endingAt, pairOfSleeves } from "../pair-of-sleeves";
import { frontOf, openVest } from "../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../types";
import { SNOW } from "./kit/cloth";
import { fleeceEdge } from "./kit/fluff";
import { knitRoll } from "./kit/knit";
import { roundNeck } from "./kit/scarf";

const INK = "#13245c";
const FELT = fabric("cotton", "#24408f", { light: "#7f9fe8", deep: "#101f52" }),
  ICE = fabric("cotton", "#b4e4fa", { light: "#f4fdff", deep: "#5b9cc8" });
const ON = cutTo({ hem: 151, wide: [34, 33] }).on,
  HEM = 151,
  GAP = [0.3, 0.44] as const;
const { front, left, side, far } = ARM_POSES.cindrake;
const LONG = 0.72;
const sleeves = pairOfSleeves(
  {
    fabric: FELT,
    ink: INK,
    ease: [2.8, 3.6, 3.6],
    cuff: { fabric: SNOW, share: 0.24, line: SNOW.deep },
  },
  {
    front: endingAt(front, LONG),
    left: endingAt(left, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
const jacket = (k: Kit, dir: RedesignView) => {
  const on = ON[sideOf(dir)],
    c = frontOf(dir);
  const edges =
    dir === "up"
      ? on.level(HEM)
      : ([-1, 1] as const)
          .map((way) => {
            const from = Math.max(-0.97, c + way * GAP[0]),
              to = Math.max(-0.97, c + way * GAP[1]);
            const run = [108, 120, 132, 143].map((v) => {
              const { x, y } = on.spot(
                from + ((to - from) * (v - 106)) / (HEM - 106),
                v,
              );
              return [x, y] as const;
            });
            return smooth(
              [...run, ...on.along(HEM - 1, to + way * 0.03, way, 4)],
              false,
            );
          })
          .join("");
  return (
    openVest(k, dir, on, {
      cloth: FELT,
      hem: HEM,
      gap: GAP,
      sewnOn: () =>
        [-0.74, 0.74]
          .map((u, i) =>
            fold(k, `j${i}`, on.down(u, 126, 158), 6, FELT, { depth: 0.6 }),
          )
          .join("") +
        (dir === "up" ? seam(on.down(0, 116, 152), FELT, 1.5) : ""),
    }) + fleeceEdge(edges, SNOW, INK, 6.4)
  );
};

const neckWarmer = (dir: RedesignView) =>
  knitRoll(roundNeck(dir, 1), ICE, INK, 8.6, [1.3, 2.7]);

/**
 * Cindrake "Blue Flame": an open felt jacket edged in fleece, and a slim wool
 * neck warmer; the blue fire on its head and tail stays bare.
 */
export const CINDRAKE: TailoredCostume = {
  overTail: { hem: [153.6, 160.4], longer: 3, rides: 4 },
  bareWrists: true,
  ownCrest: true,
  onShoulders: true,
  dress: (view) => {
    const { dir } = view,
      back = dir === "up";
    return {
      ...sleeves(view),
      body: { over: (k) => jacket(k, dir) + (back ? neckWarmer(dir) : "") },
      // Over the sleeves, as the jacket went on first.
      ...(!back && { shoulder: { over: () => neckWarmer(dir) } }),
    };
  },
};
