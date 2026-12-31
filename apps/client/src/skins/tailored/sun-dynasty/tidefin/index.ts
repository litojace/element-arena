import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { onStick } from "../../hua-yun/held-out";
import { sash } from "../../hua-yun/sash";
import { sideOf } from "../../hua-yun/middle-jacket";
import type { Kit, TailoredCostume, TailorView } from "../../types";
import { waves } from "../../wa-no-kokoro/patterns";
import { courtArms } from "../arms";
import { headCloth } from "../head-cloth";
import { kilt, KILT } from "../kilt";
import { CARNELIAN, LAPIS, TURQUOISE } from "../metal";
import { waterLily } from "../props/water-lily";
import { collared } from "../worn-collar";
import { INK, LILY, PAW, SASH, STRIPE, WRAP } from "./cloth";
import { soundingPole } from "./pole";

const { front, side } = ARM_POSES.tidefin;
const bareArms = courtArms({ paw: PAW, front, side });
const HELD = {
  down: {
    top: [36.6, 107.3],
    foot: [70.7, 160.3],
    paw: [60.6, 144.9],
    wrist: [67.7, 133.3],
  },
  left: {
    top: [37.4, 112.4],
    foot: [70.3, 161.4],
    paw: [61, 147.4],
    wrist: [70.3, 134.4],
  },
} as const;
const arms = (view: TailorView) =>
  holding(
    bareArms({ ...view, dir: view.armsDir }),
    onStick(view, HELD, PAW, (_, { top, foot }) =>
      slungProp("sounding-pole", soundingPole(top, foot, INK)),
    ),
  );
/** Bare to the waist: a kilt with the river round its hem, a sash over it. */
const clothes = (dir: RedesignView) => (k: Kit) =>
  kilt(k, dir, {
    edge: TURQUOISE,
    worn: (_, on) =>
      waves(
        on,
        { from: 153, rows: 2, tall: 5.4, count: 9 },
        { ground: "#3f7fe0", foam: "#f2fbff" },
      ),
  }) +
  sash(k, KILT.on[sideOf(dir)], dir, {
    cloth: SASH,
    from: 137,
    to: 145,
    tip: "#ffe08a",
  });
/** The lily tucked in the wrap, on the wearer's left. */
const TUCKED: Record<RedesignView, readonly [Pt, number]> = {
  down: [[126, 66], 26],
  left: [[106, 64], 14],
  up: [[74, 66], -26],
};
/**
 * Tidefin "River Pilot": the pilot in the bow of a river boat, bare-chested
 * under the court's collar, a striped wrap on the head and the sounding pole in
 * the paw.
 */
export const TIDEFIN: TailoredCostume = {
  overTail: { hem: [161, 168] },
  onShoulders: true,
  dress: (view) => {
    const { dir } = view,
      [at, turn] = TUCKED[dir];
    return {
      ...arms(view),
      ...collared(dir, clothes(dir), {
        rows: [LAPIS, "#fff3d6", TURQUOISE],
        drops: CARNELIAN,
        ink: INK,
      }),
      head: {
        over: (k) =>
          headCloth(k, dir, {
            cloth: WRAP,
            stripe: STRIPE,
            band: SASH,
            ink: INK,
          }),
        leftSide: (k) =>
          waterLily(k, "lily", { at, turn, size: 0.92, tones: LILY, ink: INK }),
      },
    };
  },
};
