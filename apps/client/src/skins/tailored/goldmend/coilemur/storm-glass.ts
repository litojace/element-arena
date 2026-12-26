import { flat, group, line } from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import { livingLight } from "../../glow";
import type { Kit, TailorView } from "../../types";
import { gloss, goldRod, goldwork, tile } from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { INK, STORM, WARE } from "./ware";

/**
 * What it carries: the Storm Glass, a bell jar on a staff with a small storm
 * of its own inside. It feeds it, and lets it out for thunderclaps.
 */
const DOME = "M-15 0V-19Q-15 -36 0 -36Q15 -36 15 -19V0Z",
  PUFF =
    "M-9.6 -14Q-14 -15 -12.6 -20Q-10.6 -23.6 -7 -22.6Q-5 -28.6 1 -27.6Q5 -27 6.4 -23.4Q12 -24 12.6 -18.6Q12.4 -14 8.6 -14Z",
  BOLT = "M1.6 -15L-4.6 -7H-.6L-2.6 -.6L5 -9.4H.8L3.6 -15Z";
const jar = (k: Kit, stage: number) =>
  k.form(
    DOME,
    k.linear(
      "glass",
      [-14, -34, 14, 0],
      [
        [0, "#ffffff"],
        [0.4, "#e4e6fb"],
        [1, "#8f90c4"],
      ],
    ),
    flat("M-16 -6Q0 -2 16 -6V2H-16Z", WARE.glaze, 0.55) +
      (stage < 2 ? "" : line("M-8 -12L-9.4 -8M9 -12L7.6 -8", STORM.deep, 1.7)),
  ) +
  line(PUFF, INK, 2.4) +
  flat(
    PUFF,
    k.linear(
      "puff",
      [-8, -27, 8, -14],
      [
        [0, "#ffffff"],
        [0.45, STORM.light],
        [1, STORM.base],
      ],
    ),
  ) +
  livingLight(
    line(BOLT, INK, 2.2) +
      flat(BOLT, WARE.glaze) +
      line("M.6 -13L-1.8 -8H1L0 -4", "#ffffff", 1.1),
    WARE.light,
  ) +
  gloss("M-10.6 -12V-20Q-10.4 -28 -4.6 -31", 2.4) +
  goldwork(
    k,
    "knob",
    "M-6 -35Q-5 -40 0 -40Q5 -40 6 -35Q0 -33 -6 -35Z",
    [-5, -40, 5, -34],
  ) +
  stone(k, "tip", WARE, [0, -43], 2.6 + stage * 0.5) +
  tile(k, "base", "M-18 -2H18L14 6.4H-14Z", WARE, {
    span: [-16, -2, 16, 6],
    colored: true,
    rim: 1.3,
  }) +
  goldwork(k, "socket", "M-6 5H6L4 13H-4Z", [-5, 5, 5, 13]);
const HELD = {
  down: { at: "translate(64 155)", lean: -64, staff: 30 },
  up: { at: "translate(136 155)", lean: 64, staff: 30 },
  left: { at: "translate(71 156)", lean: -84, staff: 30 },
} as const;
/** How much of the lean the jar keeps: a storm must stand level. */
const UPRIGHT = 0.1;
const SIZE = [0.84, 0.92, 1] as const;
export const stormGlass =
  ({ dir, stage }: TailorView) =>
  (k: Kit) => {
    const { at, lean, staff } = HELD[dir],
      size = SIZE[stage - 1]!;
    return heldUp(
      group(
        goldRod(`M0 15V${-staff}`, INK, 5) +
          line("M-3 -9L3 -12M-3 -4L3 -7M-3 1L3 -2M-3 6L3 3", WARE.pool, 1.6) +
          group(
            jar(k, stage),
            `translate(0 ${-staff}) rotate(${-lean * (1 - UPRIGHT)}) scale(${size}) translate(0 -12)`,
          ),
        `${at} rotate(${lean})`,
      ),
    );
  };
