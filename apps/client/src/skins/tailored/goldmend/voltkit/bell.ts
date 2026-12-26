import { flat, group, line } from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import { livingLight } from "../../glow";
import type { Kit, TailorView } from "../../types";
import {
  gloss,
  goldLine,
  goldRod,
  goldwork,
  tile,
} from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { cloud, goldBolt, INK, WARE } from "./ware";

/**
 * Its sacred thing: the Thunder Bell, painted porcelain with a bolt for a
 * clapper, hanging in a gold yoke on a staff. The staff leans; the bell
 * hangs straight down whatever the staff does.
 */
const BELL =
  "M-13.4 27Q-10.6 21 -9.8 12Q-9 .6 0 .6Q9 .6 9.8 12Q10.6 21 13.4 27Q0 32 -13.4 27Z";
const bell = (k: Kit) =>
  livingLight(
    group(
      flat("M0 0L-4.6 9H-.8L-3.4 17L5 6.6H1L3.6 0Z", "#ffffff") +
        line("M0 0L-4.6 9H-.8L-3.4 17L5 6.6H1L3.6 0Z", WARE.light, 1.6),
      "translate(0 27)",
    ),
    WARE.light,
  ) +
  tile(k, "bell", BELL, WARE, {
    span: [-10, 4, 11, 26],
    rim: 1.3,
    inner:
      line("M-13 21.6Q0 26.4 13 21.6", WARE.pool, 5) +
      goldLine("M-12.4 18.4Q0 23 12.4 18.4", 1.2) +
      cloud("translate(0 12) scale(.62)") +
      gloss("M-5.6 6.6Q-7 11 -7 15.4", 1.8),
  }) +
  goldwork(
    k,
    "crown",
    "M-4.6 2.4Q-4.4 -3.4 0 -3.4Q4.4 -3.4 4.6 2.4Q0 4 -4.6 2.4Z",
    [-4, -3, 4, 3],
  );
/** The yoke: two horns of gold that meet over the staff. */
const HORN = "M0 24Q21 20 21.6 0Q21.4 -13 12.4 -18.6Q8.6 -20.4 7.4 -17.4";
const yoke = (k: Kit, lean: number, stage: number, out: 1 | -1) =>
  // Rays on its outer side: on the other are the cheek and the veil.
  (stage < 3
    ? ""
    : [58 * out, 92 * out]
        .map((a, i) =>
          goldBolt(
            k,
            `yr${i}`,
            `rotate(${a}) translate(${a > 0 ? 0 : -2} -20.6) scale(.5 .44)`,
          ),
        )
        .join("")) +
  goldRod(HORN, INK, 4.4) +
  group(goldRod(HORN, INK, 4.4), "scale(-1 1)") +
  goldRod("M-15.6 -14.6Q0 -21 15.6 -14.6", INK, 4) +
  group(bell(k), `translate(0 -14.6) rotate(${-lean}) scale(${0.92})`) +
  (stage < 2 ? "" : stone(k, "ys", WARE, [0, -21], 3.4 + stage * 0.4)) +
  goldwork(k, "knob", "M-5 22Q0 18.6 5 22L4 30Q0 32.6 -4 30Z", [-4, 20, 4, 30]);

const HELD = {
  down: { at: "translate(65 151)", lean: -58, staff: 36.8 },
  up: { at: "translate(135 151)", lean: 58, staff: 36.8 },
  left: { at: "translate(71 152)", lean: -90, staff: 31.5 },
} as const;
const SIZE = [0.98, 1.04, 1.1] as const;
/** How much of the lean the yoke keeps; it stands up on its staff. */
const UPRIGHT = 0.4;
export const thunderBell =
  ({ dir, stage }: TailorView) =>
  (k: Kit) => {
    const { at, lean, staff } = HELD[dir],
      size = SIZE[stage - 1];
    return heldUp(
      group(
        goldRod(`M0 15V${-staff}`, INK, 5) +
          line("M-3 -9L3 -12M-3 -4L3 -7M-3 1L3 -2M-3 6L3 3", WARE.pool, 1.6) +
          group(
            yoke(k, lean * UPRIGHT, stage, dir === "up" ? 1 : -1),
            `translate(0 ${-staff}) rotate(${-lean * (1 - UPRIGHT)}) scale(${size}) translate(0 -25)`,
          ),
        `${at} rotate(${lean})`,
      ),
    );
  };
