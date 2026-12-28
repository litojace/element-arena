import type { CreaturePart } from "../../../../creature-design";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { carryingPole, type CarryingPole } from "../../props/carrying-pole";
import type { TailoredLayers, TailorView } from "../../types";

/** Hot chestnuts through the Old Quarter: a stove one end, nuts the other. */
const POLE: Record<RedesignView, CarryingPole> = {
  down: {
    ends: [
      [20, 123],
      [182, 123],
    ],
    loads: ["brazier", "chestnuts"],
    size: 1.2,
  },
  left: {
    ends: [
      [36, 123],
      [172, 123],
    ],
    loads: ["brazier", "chestnuts"],
    size: 1.2,
  },
  up: {
    ends: [
      [18, 123],
      [180, 123],
    ],
    loads: ["chestnuts", "brazier"],
    size: 1.2,
  },
};
/**
 * It rests on both shoulders behind the neck: the body hides its middle in
 * front, and from behind it lies over the back, under the ends of the scarf. It goes on layers its rig
 * draws in a match: a `backpiece` it would not (animation/assets.ts, partsFor).
 */
const PLACE: Record<RedesignView, [CreaturePart, "under" | "over"]> = {
  down: ["body", "under"],
  left: ["body", "over"],
  up: ["body", "over"],
};
export const load = ({ dir }: TailorView): TailoredLayers => ({
  [PLACE[dir][0]]: {
    [PLACE[dir][1]]: (k: never) => carryingPole(k, POLE[dir]),
  },
});
