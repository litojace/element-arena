import { flat, group } from "../../../../champion-redesign/kit";
import { livingLight } from "../../glow";
import type { Kit, TailorView } from "../../types";
import { haft, type Held } from "../../vestment/held";
import {
  beads,
  gloss,
  goldLine,
  goldwork,
  tile,
} from "../../vestment/porcelain";
import { INK, tongue, WARE } from "./ware";

/**
 * What it carries: the Hearth, a bottle kiln no bigger than a lamp, carried
 * alight on a gold staff. The staff leans; the kiln stands up on it.
 */
const BODY =
  "M-13 0Q-16 -12 -9.4 -20Q-5.6 -24.6 -5.2 -32H5.2Q5.6 -24.6 9.4 -20Q16 -12 13 0Q0 4.4 -13 0Z";
const DOOR =
  "M-5.2 -.6V-6.6Q-5.2 -12.4 0 -12.4Q5.2 -12.4 5.2 -6.6V-.6Q0 .6 -5.2 -.6Z";
/** Glaze run down from its neck. */
const POUR =
  "M-12 -40H12V-17Q10.4 -11 8.4 -15.4Q6.4 -19 4 -16.4Q1 -14.6 -1.4 -17Q-4.4 -18 -6 -13.6Q-8.6 -8.4 -10.4 -14Q-11.6 -17 -14 -14V-40Z";
const kiln = (k: Kit, stage: number) =>
  group(tongue(k, "kf"), `translate(0 -31) scale(${0.6 + stage * 0.16})`) +
  tile(k, "kiln", BODY, WARE, {
    span: [-11, -28, 12, -2],
    rim: 1.2,
    inner:
      flat(
        POUR,
        k.linear(
          "pour",
          [0, -32, 0, -9],
          [
            [0, "#ffa45c"],
            [0.6, WARE.glaze],
            [1, WARE.pool],
          ],
        ),
      ) + gloss("M-7.6 -18Q-10.4 -13 -10 -7", 1.7),
  }) +
  livingLight(
    flat(DOOR, "#ffcf5a") +
      flat(
        "M-3 -.4Q-4.4 -5 -1.6 -8Q-.6 -5.6 .6 -5.6Q.8 -8 2 -10Q4.6 -4 3 -.4Z",
        "#fffbe0",
      ),
    WARE.light,
  ) +
  goldLine(DOOR, 1.5) +
  goldwork(
    k,
    "lip",
    "M-7.2 -34Q0 -36.4 7.2 -34L6.6 -29.6Q0 -27.6 -6.6 -29.6Z",
    [-7, -34, 7, -30],
  ) +
  goldwork(
    k,
    "dish",
    "M-16 -1Q0 5.4 16 -1L11.4 6Q0 10 -11.4 6Z",
    [-14, 0, 14, 8],
  ) +
  (stage < 2
    ? ""
    : beads(
        [
          [-9, 3.4],
          [0, 5.6],
          [9, 3.4],
        ],
        1.6,
      ));

const HELD = {
  down: { at: [65.3, 146.8], lean: -62, staff: 35 },
  up: { at: [134.7, 146.8], lean: 62, staff: 35 },
  left: { at: [72.4, 152], lean: -100, staff: 35 },
} as const;
const SIZE = {
  front: [0.92, 1, 1.08],
  // In profile it stands under the muzzle, clear of it.
  side: [0.74, 0.78, 0.82],
} as const;
export const hearth = ({ dir, stage }: TailorView): Held => {
  const { at, lean, staff } = HELD[dir];
  return {
    at,
    lean,
    draw: (k) =>
      haft({ ink: INK, ware: WARE, above: staff }) +
      group(
        kiln(k, stage),
        `translate(0 ${-staff}) rotate(${-lean}) scale(${SIZE[dir === "left" ? "side" : "front"][stage - 1]}) translate(0 -5)`,
      ),
  };
};
