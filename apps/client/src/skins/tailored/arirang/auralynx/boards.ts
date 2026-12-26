import type { Pt } from "../../../../champion-redesign/kit";
import { closedOn, gripOf, type HandOf } from "../../closed-paw";
import type { TailoredLayers, TailorView } from "../../types";
import { pineBoard } from "../props/pine-board";
import { INK, PAW } from "./cloth";

/** Where each paw closes on its half, and how that leans, at rest and raised. */
interface Held {
  at: Pt;
  lean: number;
  size: number;
}
const REST: Record<"front" | "near" | "far", Held> = {
  front: { at: [139, 153], lean: 14, size: 0.94 },
  near: { at: [108, 155], lean: -20, size: 0.96 },
  far: { at: [69, 153], lean: -16, size: 0.86 },
};
/**
 * A raised arm is drawn hanging and turned out by the rig: held level there the
 * half stands upright in the lifted paw.
 */
const RAISED: Record<"front" | "near", Held> = {
  front: { at: [119.4, 152.6], lean: 80, size: 1.04 },
  near: { at: [91.8, 153.2], lean: -128, size: 1.04 },
};
const half = (
  whose: HandOf,
  { at, lean, size }: Held,
  raised: boolean,
): TailoredLayers[string & keyof TailoredLayers] =>
  closedOn(
    whose,
    {
      ...PAW,
      at,
      lean,
      wrist: raised
        ? [at[0], at[1] - 14]
        : [at[0] - gripOf(whose).knuckles * 3, at[1] - 9],
      size: raised ? 1.24 : 1,
    },
    (k) =>
      pineBoard(k, `pine${whose.arm}`, {
        at,
        turn: lean,
        size,
        // Torn toward the other half.
        flip: whose.arm === "armR",
        ink: INK,
      }),
  );
export const boards = ({ dir, arms }: TailorView): TailoredLayers => {
  const raised = arms === "raised";
  if (dir === "left")
    return {
      armR: half({ dir, arm: "armR" }, (raised ? RAISED : REST).near, raised),
      ...(raised ? {} : { armL: half({ dir, arm: "armL" }, REST.far, false) }),
    };
  const held = (raised ? RAISED : REST).front,
    { at, lean, size } = held,
    mirror: Held = { at: [200 - at[0], at[1]], lean: -lean, size };
  return {
    armR: half({ dir, arm: "armR" }, held, raised),
    armL: half({ dir, arm: "armL" }, mirror, raised),
  };
};
