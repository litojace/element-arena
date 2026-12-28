import { flat, group, line } from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import { livingLight } from "../../glow";
import type { Kit, Piece, TailorView } from "../../types";
import {
  gloss,
  goldLine,
  goldRod,
  goldwork,
  tile,
} from "../../vestment/porcelain";
import { INK, WARE } from "./ware";

/**
 * First Draft, a brush as long as it is tall: a porcelain handle, and hair
 * that has never been dry. Its smaller sister, Second Thoughts, is in the tail
 * from Stage II on. The foot of the hair is at (0, 0) and it points up.
 */
const HAIR = "M-7 1Q-14 -10 -10 -20Q-6 -29 2 -40Q3 -29 9 -20Q14 -10 7 1Z",
  WET_TO =
    "M-11.6 -13Q-8 -18 -4 -14Q0 -10 4 -15Q8 -19 11.4 -14Q11 -18 9 -20Q3 -29 2 -40Q-6 -29 -10 -20Q-12 -16.6 -11.6 -13Z",
  SHINE = "M1 -33Q-3 -26 -5.6 -20";
const hair = (k: Kit) =>
  k.form(
    HAIR,
    k.linear(
      "hair",
      [-10, 0, 10, 0],
      [
        [0, "#fff8ea"],
        [0.6, "#ecdcc4"],
        [1, "#b49b86"],
      ],
    ),
    line("M-4 0Q-7 -8 -6 -14M3 0Q5 -8 4 -14", "#b49b86", 1.3, 0.8) +
      flat(WET_TO, WARE.pool),
  ) +
  livingLight(
    line(SHINE, WARE.light, 3) + line(SHINE, "#ffffff", 1.2),
    WARE.light,
  );
const handle = (k: Kit, long: number) =>
  tile(
    k,
    "handle",
    `M-4.4 2H4.4L3.4 ${long}Q0 ${long + 4} -3.4 ${long}Z`,
    WARE,
    {
      span: [-4, 0, 4, 1],
      rim: 1,
      inner:
        line(
          `M-5 ${long * 0.34}Q0 ${long * 0.34 + 4} 5 ${long * 0.34}M-5 ${long * 0.72}Q0 ${long * 0.72 + 4} 5 ${long * 0.72}`,
          WARE.glaze,
          5,
        ) + gloss(`M-1.6 8V${long - 8}`, 1.2),
    },
  );
const brush = (k: Kit, long: number) =>
  goldRod(
    `M0 ${long + 2}Q-6 ${long + 6} 0 ${long + 10}Q6 ${long + 6} 0 ${long + 2}`,
    INK,
    2.6,
  ) +
  handle(k, long) +
  hair(k) +
  goldwork(k, "ferrule", "M-7.6 -3H7.6L6 8H-6Z", [-7, -2, 7, 6]);

const HELD = {
  down: { at: [50, 127], lean: -37, up: 33, long: 72 },
  up: { at: [150, 127], lean: 37, up: 33, long: 72 },
  left: { at: [64, 131], lean: -74, up: 26, long: 60 },
} as const;
const SIZE = [0.94, 1.06, 1.2] as const;
export const firstDraft =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    const { at, lean, up, long } = HELD[dir];
    return heldUp(
      group(
        brush(k, long),
        `translate(${at.join(" ")}) rotate(${lean}) translate(0 ${-up}) scale(${SIZE[stage - 1]} 1)`,
      ),
    );
  };
/** Held by the tail, so no light of its own: one thing glows at a time. */
export const secondThoughts: Piece = (k) =>
  group(
    goldRod("M0 44Q-6 48 0 52Q6 48 0 44", INK, 2.6) +
      handle(k, 42) +
      flat(HAIR, INK) +
      group(flat(HAIR, WARE.pool), "translate(0 -.6) scale(.8 .88)") +
      line(SHINE, "#8d7fe0", 2) +
      goldwork(k, "ferrule", "M-7.6 -3H7.6L6 8H-6Z", [-7, -2, 7, 6]) +
      goldLine("M-3.6 30H3.6", 1),
    "translate(160 95) rotate(40) scale(.74)",
  );
