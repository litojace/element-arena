import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { stickInPaw } from "../kit/held";
import { baton } from "./baton";
import { CARBON, INK, LANE, PAW, WHITE } from "./cloth";
import { goggles } from "./goggles";
import { racingSuit } from "./suit";

const { front, side } = ARM_POSES.coilemur;
/** They end above the coils it wears on its arms. */
const sleeves = sleevesPawOut(
  {
    fabric: WHITE,
    ink: INK,
    ease: [2.2, 2.4, 2.4],
    cuff: { fabric: CARBON, share: 0.26, line: LANE },
  },
  { front, side, long: 0.4 },
);
const relay = stickInPaw(
  "relay-baton",
  PAW,
  {
    down: { foot: [62, 163], top: [36, 119], at: [55, 151], wrist: [63, 137] },
    left: { foot: [64, 163], top: [30, 126], at: [56, 151], wrist: [66, 137] },
  },
  baton,
);

/**
 * Coilemur "Flux Runner": the crew's sprinter, in a one-piece racing suit with
 * its lane of light across it, and the baton it never drops.
 */
export const COILEMUR: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, CARBON),
      ...holding(sleeves(view), relay(view)),
      body: { over: (k) => racingSuit(k, dir) },
      flame: { keep: "", over: (k) => goggles(k, dir) },
    };
  },
};
