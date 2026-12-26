import { flat, group, line } from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import { livingLight } from "../../glow";
import type { Kit, TailorView } from "../../types";
import {
  beads,
  gloss,
  goldLine,
  goldRod,
  goldwork,
  tile,
} from "../../vestment/porcelain";
import { flame, INK, WARE } from "./ware";

/**
 * Its sacred thing: the Vigil, a lamp of pierced ware on three gold chains,
 * hanging from a crook. The crook leans; the lamp hangs straight down.
 */
const BOWL = "M-15 8Q-14 24 0 27Q14 24 15 8Q0 13 -15 8Z";
const lamp = (k: Kit, stage: number) =>
  line("M0 -9L-13 8M0 -9L13 8M0 -9V4", INK, 3.6) +
  goldLine("M0 -9L-13 8M0 -9L13 8", 1.2) +
  livingLight(
    group(flame(k, "vigil"), `translate(0 9) scale(${0.86 + stage * 0.08})`),
    WARE.light,
  ) +
  tile(k, "bowl", BOWL, WARE, {
    span: [-12, 8, 12, 26],
    rim: 1.4,
    inner:
      flat(
        "M-10 14L-7 19L-10 23L-13 18ZM0 16L3 21L0 25L-3 21ZM10 14L13 18L10 23L7 19Z",
        "#ffe58a",
      ) + gloss("M-11 13Q-10.4 18 -7 22", 1.6),
  }) +
  goldwork(
    k,
    "lip",
    "M-16.6 5.6Q0 11.4 16.6 5.6L16 10.4Q0 16 -16 10.4Z",
    [-14, 6, 14, 14],
  ) +
  goldLine("M0 27V31", 2) +
  beads([[0, 33]], 2.8);
const CROOK = "M0 16V-34Q0 -52 -15 -52Q-28 -51 -26.6 -39";
const HELD = {
  down: { at: "translate(63 152)", lean: -22 },
  up: { at: "translate(137 152)", lean: 22 },
  left: { at: "translate(71 153)", lean: -40 },
} as const;
const SIZE = [0.86, 0.96, 1.06] as const;
export const vigil =
  ({ dir, stage }: TailorView) =>
  (k: Kit) => {
    const { at, lean } = HELD[dir],
      size = SIZE[stage - 1]!,
      out = dir === "up" ? -1 : 1;
    return heldUp(
      group(
        group(
          goldRod(CROOK, INK, 4.8) +
            line("M-3 -9L3 -12M-3 -4L3 -7M-3 1L3 -2M-3 6L3 3", WARE.pool, 1.6) +
            beads([[0, -34]], 3) +
            group(
              lamp(k, stage),
              `translate(-26.6 -38) rotate(${-lean * out}) scale(${size}) translate(0 9)`,
            ),
          `scale(${out} 1)`,
        ),
        `${at} rotate(${lean})`,
      ),
    );
  };
