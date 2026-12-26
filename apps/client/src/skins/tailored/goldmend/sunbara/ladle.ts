import { flat, group, line } from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import { livingLight } from "../../glow";
import type { Kit, TailorView } from "../../types";
import { gloss, goldLine, goldRod, tile } from "../../vestment/porcelain";
import { INK, WARE } from "./ware";

/**
 * Firstlight, a bath ladle: it dips it in the bowl on its head, and pours the
 * morning over whoever is still cold.
 */
const CUP = "M-15 -7Q0 -2 15 -7L12 9Q0 15 -12 9Z",
  MOUTH = "M-15 -7Q-14 -13 0 -13Q14 -13 15 -7Q0 -2 -15 -7Z",
  LIP = "M-15 -7Q0 -2 15 -7";
/** Light runs over the edge and hangs there in drops. */
const POUR =
    "M-15.6 -7Q-11 -4 -6 -4Q-5 2 -8 5Q-7 14 -10.6 18Q-14.6 14 -13.6 5Q-17 0 -15.6 -7Z",
  DROP = "M-11 22Q-7 28 -11 31Q-15 28 -11 22Z";
const cup = (k: Kit, stage: number) =>
  tile(k, "cup", CUP, WARE, {
    span: [-13, -6, 13, 10],
    rim: 1.3,
    inner: line("M-15 4Q0 10 15 4", WARE.glaze, 5) + gloss("M7 -1L6 5", 2),
  }) +
  livingLight(
    line(MOUTH, INK, 4) +
      flat(
        MOUTH,
        k.radial(
          "light",
          [0, -8, 15],
          [
            [0, "#ffffff"],
            [0.5, "#fff3a8"],
            [1, WARE.glaze],
          ],
        ),
      ) +
      line(POUR, INK, 3.6) +
      flat(POUR, "#fff0a0") +
      (stage < 2 ? "" : line(DROP, INK, 3.4) + flat(DROP, "#fff0a0")),
    WARE.light,
  ) +
  goldLine(LIP, 2);
const HELD = {
  down: { at: [86, 149], lean: -58, handle: 40 },
  up: { at: [114, 149], lean: 58, handle: 40 },
  left: { at: [66, 150], lean: -56, handle: 28 },
} as const;
const SIZE = [0.94, 1.04, 1.14] as const;
export const ladle =
  ({ dir, stage }: TailorView) =>
  (k: Kit) => {
    const { at, lean, handle } = HELD[dir],
      size = SIZE[stage - 1]!,
      turn = dir === "up" ? -1 : 1;
    return heldUp(
      group(
        goldRod(`M0 18V${-handle}`, INK, 5.4) +
          line("M-3 -9L3 -12M-3 -4L3 -7M-3 1L3 -2M-3 6L3 3", WARE.pool, 1.6) +
          group(
            cup(k, stage),
            `translate(0 ${-handle}) rotate(${-lean}) scale(${size * turn} ${size}) translate(-10 0)`,
          ),
        `translate(${at.join(" ")}) rotate(${lean})`,
      ),
    );
  };
