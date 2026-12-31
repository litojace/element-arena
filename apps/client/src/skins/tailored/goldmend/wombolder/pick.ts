import { group, line } from "../../../../champion-redesign/kit";
import type { Kit, TailorView } from "../../types";
import { haft, type Held } from "../../vestment/held";
import { gloss, goldwork, tile } from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { INK, WARE } from "./ware";

/**
 * Knock Knock, a small pick: a long point that curves down on one side, a
 * square hammer on the other. It taps first, in case somebody is in.
 */
const HEAD = "M-10 -7H8Q24 -5 35 11Q22 5 8 6.4H-10Z",
  BLOCK = "M-22 -8.6H-8V8H-22Z";
const head = (k: Kit) =>
  goldwork(
    k,
    "point",
    HEAD,
    [-8, -8, 22, 10],
    line("M-6 -2.6H8Q20 -1 28 6", "#fff6cc", 1.8, 0.9),
  ) +
  tile(k, "block", BLOCK, WARE, {
    span: [-21, -8, -9, 8],
    rim: 1.3,
    inner: line("M-10 -9V9", WARE.glaze, 6) + gloss("M-18.6 -5V2", 1.6),
  }) +
  tile(k, "eye", "M-7 -10H7L6 10H-6Z", WARE, {
    span: [-6, -9, 6, 9],
    colored: true,
    rim: 1.2,
  }) +
  stone(k, "gem", WARE, [0, 0], 3.8);
const HELD = {
  down: { at: [63.5, 150.5], lean: -46, above: 31, size: 1 },
  up: { at: [136.5, 150.5], lean: 46, above: 31, size: 1 },
  left: { at: [71, 153], lean: -82, above: 26, size: 0.78 },
} as const;
const SIZE = [0.9, 0.98, 1.06] as const;
export const knockKnock = ({ dir, stage }: TailorView): Held => {
  const { at, lean, above, size } = HELD[dir],
    far = +(size * SIZE[stage - 1]!).toFixed(2),
    // The point hangs down, whichever side it is held on.
    way = dir === "up" ? 1 : -1;
  return {
    at,
    lean,
    draw: (k) =>
      haft({ ink: INK, ware: WARE, above, below: 14, thick: 5.6 }) +
      group(head(k), `translate(0 ${-above}) scale(${way * far} ${far})`),
  };
};
