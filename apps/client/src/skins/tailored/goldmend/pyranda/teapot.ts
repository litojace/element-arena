import { flat, group, line } from "../../../../champion-redesign/kit";
import { livingLight } from "../../glow";
import type { Kit, TailorView } from "../../types";
import { haft, type Held } from "../../vestment/held";
import { gloss, goldLine, goldwork, tile } from "../../vestment/porcelain";
import { HEARTH_FIRE, INK, WARE } from "./ware";

/**
 * What it carries: Everwarm, a round teapot with one long handle. There is a
 * small fire inside instead of tea leaves, and it has never once gone cold.
 */
const BELLY = "M-20 0Q-20 -15 -9 -18H9Q20 -15 20 0Q19 13 9 16H-9Q-19 13 -20 0Z",
  POURED =
    "M-24 -22H24V-4Q20 1 16.6 -4Q12 -11 9 -5Q6 2 2 -3Q-2 -11 -6 -6Q-9 1 -13 -3Q-17 -9 -24 -2Z",
  SPOUT =
    "M-15 7Q-27 6 -30 -6Q-31 -13 -36 -17L-28 -21Q-22 -14 -21 -7Q-19 -4 -14 -5Z",
  LID = "M-11 -17Q-9 -25 0 -25Q9 -25 11 -17Q0 -14 -11 -17Z";
const STEAM = [
  "M-33 -24Q-39 -31 -33 -37Q-28 -43 -33 -50",
  "M-26 -27Q-31 -34 -26 -40Q-21 -46 -25 -53",
];
const steam = (stage: number) =>
  STEAM.slice(0, stage < 3 ? 1 : 2)
    .map((d) => line(d, INK, 6.4) + line(d, "#ffffff", 3.4))
    .join("");
const pot = (k: Kit, stage: number) =>
  steam(stage) +
  tile(k, "spout", SPOUT, WARE, { span: [-34, -16, -14, 6], rim: 1.1 }) +
  tile(k, "belly", BELLY, WARE, {
    span: [-16, -15, 17, 14],
    rim: 1.4,
    inner:
      flat(POURED, WARE.glaze) +
      line(POURED, WARE.pool, 1.4, 0.7) +
      gloss("M-15.6 -4Q-14.6 -11.6 -8 -14", 2.4) +
      (stage < 2 ? "" : goldLine("M-22 11Q0 16 22 11", 1.8)),
  }) +
  livingLight(
    group(
      line(HEARTH_FIRE, INK, 4) +
        flat(HEARTH_FIRE, WARE.glaze) +
        flat("M0 8Q-6 7 -5 1Q-3 -3 0 -7Q0 -2 4 1Q6 7 0 8Z", "#fff2c4"),
      "translate(0 3) scale(.86)",
    ),
    WARE.light,
  ) +
  tile(k, "lid", LID, WARE, {
    span: [-8, -24, 8, -16],
    colored: true,
    rim: 1.1,
  }) +
  goldwork(
    k,
    "ball",
    "M-4.4 -28.4A4.4 4.4 0 1 1 4.4 -28.4A4.4 4.4 0 1 1 -4.4 -28.4Z",
    [-4, -32, 4, -25],
  );
/** Where the paw has the handle, how it leans, and how long it is. */
const HELD = {
  down: { at: [83.1, 144.8], lean: -74, handle: 34, size: 1 },
  up: { at: [116.9, 144.8], lean: 74, handle: 34, size: 1 },
  left: { at: [69, 149], lean: -96, handle: 26, size: 0.93 },
} as const;
const SIZE = [0.82, 0.92, 1] as const;
export const everwarm = ({ dir, stage }: TailorView): Held => {
  const { at, lean, handle, size: far } = HELD[dir],
    size = SIZE[stage - 1]! * far,
    turn = dir === "up" ? -1 : 1;
  return {
    at,
    lean,
    draw: (k) =>
      haft({ ink: INK, ware: WARE, above: handle, below: 13, thick: 5.4 }) +
      group(
        pot(k, stage),
        `translate(0 ${-handle}) rotate(${-lean}) scale(${size * turn} ${size}) translate(-12 -5)`,
      ),
  };
};
