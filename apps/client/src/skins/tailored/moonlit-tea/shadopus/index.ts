import {
  FAR_REACH,
  NEAR_REACH,
  REACH,
} from "../../../../champion-redesign/plush/shadopus";
import type { TailoredCostume, TailoredLayers, TailorView } from "../../types";
import { endingAt } from "../../pair-of-sleeves";
import { otherArm, sleeved, type SleeveCut } from "../../sleeve";
import { CUT, ROUND } from "../../wa-no-kokoro/shadopus/jacket";
import { tied } from "../bow";
import { BLEACHED, INDIGO } from "../cloth";
import type { Fit } from "../fits";
import { hairpin } from "../hairpin";
import { hemPrint } from "../hem-print";
import { longEnds } from "../knots";
import { yukata } from "../yukata";
import { blossom, INK, PRINT } from "./blossom";

const dye = INDIGO.darkest;
/** Cut short over eight busy arms. */
const SHORT_SKIRT: Fit = {
  cut: CUT,
  on: ROUND,
  waist: 145,
  foot: 160,
  obi: [133, 145],
};
const SLEEVE: SleeveCut = {
  fabric: dye,
  ink: INK,
  ease: [2.4, 3.6, 5],
  cuff: { fabric: dye, share: 0.14, line: BLEACHED },
  bow: 3,
  crush: 0.55,
};
/** Past them its arms are bare, or no suckers would show. */
const LONG = 0.44;
const onArm = (spine: typeof REACH) => endingAt({ spine, wrist: LONG }, LONG);
const FRONT = onArm(REACH),
  NEAR = onArm(NEAR_REACH),
  FAR = onArm(FAR_REACH);
const sleeves = ({ dir }: TailorView): TailoredLayers =>
  dir === "left"
    ? {
        armR: sleeved("near", NEAR, SLEEVE, "across"),
        armL: sleeved("far", FAR, SLEEVE, "under"),
      }
    : {
        armR: sleeved("r", FRONT, SLEEVE, "under"),
        armL: sleeved("l", otherArm(FRONT), SLEEVE, "under"),
      };
const robe = yukata({
    dye,
    ink: INK,
    fit: SHORT_SKIRT,
    printed: hemPrint(PRINT),
  }),
  bow = tied(longEnds, { up: [100, 138], left: [130, 138], size: 0.76 }),
  // On the mantle, above its own blindfold.
  pin = hairpin(blossom, 0.9, {
    down: [131, 56, 8],
    left: [118, 54, 4],
    up: [69, 56, -8],
  });
/** Shadopus "Indigo Tea": the darkest dye, ringed where the cloth was tied. */
export const SHADOPUS: TailoredCostume = {
  overTail: { hem: [159, 165] },
  ownRight: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        keep: CUT[dir === "left" ? "side" : "front"],
        ...(dir === "left" && { under: bow(dir) }),
        over: (k) => robe(view)(k) + (dir === "up" ? bow(dir)(k) : ""),
      },
      head: { over: pin(dir) },
    };
  },
};
