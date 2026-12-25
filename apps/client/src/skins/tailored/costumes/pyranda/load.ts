import { carriedLayer } from "../../../../art/creature-part-order";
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
const LAYER: Record<RedesignView, CreaturePart> = {
  down: carriedLayer("pyranda"),
  left: "body",
  up: "scarf",
};
export const load = ({ dir }: TailorView): TailoredLayers => ({
  [LAYER[dir]]: {
    [dir === "down" ? "under" : "over"]: (k: never) =>
      carryingPole(k, POLE[dir]),
  },
});
