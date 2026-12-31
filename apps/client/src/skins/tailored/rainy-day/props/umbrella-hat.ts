import type { CharacterId } from "@arena/shared";
import { dot } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Fabric } from "../../fabric";
import { sides } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { canopy, type Canopy } from "./canopy";

/**
 * A little umbrella worn as a hat: its canopy rests on the crown of the head,
 * a hand's breadth wider than the skull all round.
 */
export interface UmbrellaHat extends Pick<Canopy, "panels"> {
  head: CharacterId;
  knob: Fabric;
  /** The height of its edge at the sides, how far past the head, how tall. */
  y: number;
  reach: number;
  tall: number;
}
/** In profile it is seen turned, its middle rib toward the brow. */
const TURNED = [-1, -0.56, -0.1, 0.36, 0.76, 1];

export const umbrellaHat = (
  k: Kit,
  dir: RedesignView,
  { head, panels, knob, y, reach, tall }: UmbrellaHat,
) => {
  const [a, b] = sides(head, dir, y),
    middle = +((a! + b!) / 2).toFixed(1),
    top = y - tall;
  return `<g data-hat="worn">${
    canopy(k, {
      at: [middle, y],
      half: (b! - a!) / 2 + reach,
      tall,
      bow: 6,
      scallop: 5,
      inside: 15,
      panels,
      ribs: dir === "left" ? TURNED : undefined,
    }) +
    dot(middle, top - 1.4, 4.4, 3.8, panels[0].deep) +
    dot(middle, top - 1.8, 3.2, 2.7, knob.base) +
    dot(middle - 1, top - 2.6, 1.1, 0.8, knob.light)
  }</g>`;
};
